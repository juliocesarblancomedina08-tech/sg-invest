// Dentro de tu useEffect en dashboard/page.tsx
const savedBadgeId = localStorage.getItem("sg-equipped-badge");
if (savedBadgeId) {
  // Aquí buscas la info de la insignia. Como es un mock:
  const badgesData: Record<string, any> = {
    "1": { name: "Pro Trader", icon: "👑" },
    "2": { name: "Racha", icon: "🔥" },
    "3": { name: "Bots", icon: "🤖" }
  };
  setEquippedBadge(badgesData[savedBadgeId] || badgesData["1"]);
} else {
  setEquippedBadge({ name: "Pro Trader", icon: "👑" }); // Por defecto
}
