
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CHAIN_ID = 56;
const MIN_CONFIRMATIONS = 15;
const TOKEN_DECIMALS = 18;
const BLOCK_BATCH_SIZE = 500;

const USDT_CONTRACT =
  "0x55d398326f99059ff775485246999027b3197955";

const RECEIVING_ADDRESS =
  "0x67212308dc647b93d8a15450f70cd8ff28a02b20";

const TRANSFER_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

const RECIPIENT_TOPIC =
  "0x" + "0".repeat(24) + RECEIVING_ADDRESS.slice(2);

type RpcResponse<T> = {
  result?: T;
  error?: {
    code: number;
    message: string;
  };
};

type RpcLog = {
  address: string;
  topics: string[];
  data: string;
  blockNumber: string;
  transactionHash: string;
  logIndex: string;
  removed?: boolean;
};

type RpcBlock = {
  timestamp: string;
};

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    { status }
  );
}

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;

  if (!secret) return false;

  const provided =
    request.headers.get("x-cron-secret") ||
    request.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "");

  if (!provided) return false;

  const a = Buffer.from(secret);
  const b = Buffer.from(provided);

  return (
    a.length === b.length &&
    timingSafeEqual(a, b)
  );
}

async function rpc<T>(
  rpcUrl: string,
  method: string,
  params: unknown[]
): Promise<T> {
  const response = await fetch(rpcUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method,
      params,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    throw new Error(`RPC HTTP ${response.status}`);
  }

  const data = (await response.json()) as RpcResponse<T>;

  if (data.error) {
    throw new Error(
      `RPC ${data.error.code}: ${data.error.message}`
    );
  }

  if (
    data.result === undefined ||
    data.result === null
  ) {
    throw new Error(
      `Respuesta vacía del RPC: ${method}`
    );
  }

  return data.result;
}

function toHexBlock(block: bigint): string {
  return "0x" + block.toString(16);
}

function formatTokenAmount(value: bigint): string {
  const divisor =
    BigInt(10) ** BigInt(TOKEN_DECIMALS);

  const whole = value / divisor;
  const fraction = value % divisor;

  if (fraction === BigInt(0)) {
    return whole.toString();
  }

  const decimals = fraction
    .toString()
    .padStart(TOKEN_DECIMALS, "0")
    .replace(/0+$/, "");

  return `${whole.toString()}.${decimals}`;
}

async function processRequest(request: NextRequest) {
  if (!isAuthorized(request)) {
    return jsonError("No autorizado", 401);
  }

  const rpcUrl = process.env.BSC_RPC_URL;
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!rpcUrl || !supabaseUrl || !serviceKey) {
    return jsonError(
      "Faltan variables privadas de configuración",
      500
    );
  }

  const supabase = createClient(
    supabaseUrl,
    serviceKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  // Expirar automáticamente las reservas vencidas.
  const expirationTime = new Date().toISOString();

  const {
    data: expiredReservations,
    error: expirationError,
  } = await supabase
    .from("sg_deposit_requests")
    .update({
      status: "expired",
      updated_at: expirationTime,
    })
    .eq("status", "pending")
    .lte("expires_at", expirationTime)
    .select("id");

  if (expirationError) {
    throw new Error(
      `Error expirando reservas: ${expirationError.message}`
    );
  }

  const expiredCount =
    expiredReservations?.length ?? 0;

  // Comprobar que el RPC pertenece a BNB Smart Chain.
  const chainId = await rpc<string>(
    rpcUrl,
    "eth_chainId",
    []
  );

  if (BigInt(chainId) !== BigInt(CHAIN_ID)) {
    throw new Error(
      "El RPC no pertenece a BNB Smart Chain"
    );
  }

  // Obtener último bloque disponible.
  const latestHex = await rpc<string>(
    rpcUrl,
    "eth_blockNumber",
    []
  );

  const latestBlock = BigInt(latestHex);

  if (
    latestBlock <
    BigInt(MIN_CONFIRMATIONS - 1)
  ) {
    return NextResponse.json({
      success: true,
      message: "Esperando bloques suficientes",
      expiredReservations: expiredCount,
    });
  }

  const safeBlock =
    latestBlock - BigInt(MIN_CONFIRMATIONS - 1);

  // Leer cursor de escaneo.
  const { data: state, error: stateError } =
    await supabase
      .from("sg_chain_scan_state")
      .select("last_scanned_block")
      .eq("chain_id", CHAIN_ID)
      .maybeSingle();

  if (stateError) {
    throw new Error(
      `Error leyendo cursor: ${stateError.message}`
    );
  }

  if (!state) {
    throw new Error(
      "No existe el cursor de BSC en Supabase"
    );
  }

  const lastScanned = BigInt(
    state.last_scanned_block
  );

  // Primera inicialización: no escanear historial.
  if (lastScanned === BigInt(0)) {
    const {
      data: initialized,
      error,
    } = await supabase
      .from("sg_chain_scan_state")
      .update({
        last_scanned_block: safeBlock.toString(),
        updated_at: new Date().toISOString(),
      })
      .eq("chain_id", CHAIN_ID)
      .eq("last_scanned_block", "0")
      .select("last_scanned_block")
      .maybeSingle();

    if (error) {
      throw new Error(
        `Error guardando bloque inicial: ${error.message}`
      );
    }

    if (!initialized) {
      throw new Error(
        "Otro proceso inicializó el cursor. Reintenta."
      );
    }

    return NextResponse.json({
      success: true,
      initialized: true,
      referenceBlock: safeBlock.toString(),
      expiredReservations: expiredCount,
      message:
        "Referencia inicial establecida. No se escaneó historial.",
    });
  }

  // No hay bloques nuevos.
  if (safeBlock <= lastScanned) {
    return NextResponse.json({
      success: true,
      message: "No hay bloques nuevos para revisar",
      lastScannedBlock: lastScanned.toString(),
      expiredReservations: expiredCount,
    });
  }

  if (
    safeBlock - lastScanned >
    BigInt(10000)
  ) {
    throw new Error(
      "El monitor está demasiado atrasado. Requiere revisión antes de continuar."
    );
  }

  let currentBlock =
    lastScanned + BigInt(1);

  let processedLogs = 0;
  let creditedLogs = 0;
  let reviewLogs = 0;
  let detectedLogs = 0;
  let unmatchedLogs = 0;

  const timestampCache =
    new Map<string, string>();

  // Escanear bloques por lotes.
  while (currentBlock <= safeBlock) {
    const endBlock =
      currentBlock +
        BigInt(BLOCK_BATCH_SIZE - 1) >
      safeBlock
        ? safeBlock
        : currentBlock +
          BigInt(BLOCK_BATCH_SIZE - 1);

    const logs = await rpc<RpcLog[]>(
      rpcUrl,
      "eth_getLogs",
      [
        {
          fromBlock: toHexBlock(currentBlock),
          toBlock: toHexBlock(endBlock),
          address: USDT_CONTRACT,
          topics: [
            TRANSFER_TOPIC,
            null,
            RECIPIENT_TOPIC,
          ],
        },
      ]
    );

    for (const log of logs) {
      if (log.removed) {
        throw new Error(
          "El RPC devolvió un evento eliminado por reorganización"
        );
      }

      if (
        log.address.toLowerCase() !==
          USDT_CONTRACT ||
        log.topics.length < 3 ||
        log.topics[2].toLowerCase() !==
          RECIPIENT_TOPIC
      ) {
        continue;
      }

      if (
        !/^0x[a-f0-9]{64}$/i.test(
          log.transactionHash
        ) ||
        !/^0x[a-f0-9]{64}$/i.test(log.data)
      ) {
        throw new Error(
          "Evento blockchain inválido"
        );
      }

      const blockNumber =
        BigInt(log.blockNumber);

      const logIndex = BigInt(log.logIndex);

      if (
        blockNumber < currentBlock ||
        blockNumber > endBlock
      ) {
        throw new Error(
          "Bloque de evento fuera del rango"
        );
      }

      // Obtener fecha del bloque.
      const blockKey =
        blockNumber.toString();

      let blockTimestamp =
        timestampCache.get(blockKey);

      if (!blockTimestamp) {
        const block = await rpc<RpcBlock>(
          rpcUrl,
          "eth_getBlockByNumber",
          [toHexBlock(blockNumber), false]
        );

        const seconds =
          Number(BigInt(block.timestamp));

        if (!Number.isSafeInteger(seconds)) {
          throw new Error(
            "Fecha del bloque inválida"
          );
        }

        blockTimestamp = new Date(
          seconds * 1000
        ).toISOString();

        timestampCache.set(
          blockKey,
          blockTimestamp
        );
      }

      const rawAmount = BigInt(log.data);

      if (rawAmount <= BigInt(0)) {
        continue;
      }

      const amount =
        formatTokenAmount(rawAmount);

      const confirmations = Number(
        latestBlock -
          blockNumber +
          BigInt(1)
      );

      // Procesar transferencia mediante SQL seguro.
      const { data: result, error } =
        await supabase.rpc(
          "sg_process_usdt_transfer",
          {
            p_transaction_hash:
              log.transactionHash.toLowerCase(),
            p_log_index: logIndex.toString(),
            p_token_contract: USDT_CONTRACT,
            p_receiving_address:
              RECEIVING_ADDRESS,
            p_amount: amount,
            p_chain_id: CHAIN_ID,
            p_block_number:
              blockNumber.toString(),
            p_block_timestamp:
              blockTimestamp,
            p_confirmations: confirmations,
          }
        );

      if (error) {
        throw new Error(
          `Error procesando transferencia: ${error.message}`
        );
      }

      processedLogs++;

      if (result?.status === "credited") {
        creditedLogs++;
      } else if (
        result?.status === "review"
      ) {
        reviewLogs++;
      } else if (
        result?.status === "detected"
      ) {
        detectedLogs++;
      } else if (
        result?.status === "unmatched"
      ) {
        unmatchedLogs++;
      }
    }

    // Actualizar cursor con control de concurrencia.
    const expectedCursor = (
      currentBlock - BigInt(1)
    ).toString();

    const {
      data: updated,
      error: updateError,
    } = await supabase
      .from("sg_chain_scan_state")
      .update({
        last_scanned_block:
          endBlock.toString(),
        updated_at: new Date().toISOString(),
      })
      .eq("chain_id", CHAIN_ID)
      .eq(
        "last_scanned_block",
        expectedCursor
      )
      .select("last_scanned_block")
      .maybeSingle();

    if (updateError) {
      throw new Error(
        `Error actualizando cursor: ${updateError.message}`
      );
    }

    if (!updated) {
      throw new Error(
        "El cursor cambió durante el escaneo. Revisa y vuelve a ejecutar."
      );
    }

    currentBlock =
      endBlock + BigInt(1);
  }

  return NextResponse.json({
    success: true,
    chainId: CHAIN_ID,
    scannedUntil: safeBlock.toString(),
    processedLogs,
    creditedLogs,
    reviewLogs,
    detectedLogs,
    unmatchedLogs,
    expiredReservations: expiredCount,
  });
}

export async function GET(
  request: NextRequest
) {
  try {
    return await processRequest(request);
  } catch (error) {
    console.error(
      "SG INVEST USDT monitor:",
      error
    );

    return jsonError(
      error instanceof Error
        ? error.message
        : "Error interno del monitor",
      500
    );
  }
}

export async function POST(
  request: NextRequest
) {
  return GET(request);
}
