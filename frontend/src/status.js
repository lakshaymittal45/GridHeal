export const colors = {
  Energized: "#40f3a0",
  Transfer: "#22e1ff",
  Fault: "#ff5069",
  Overload: "#ff923f",
  Isolated: "#77859a",
  Switching: "#ffda57",
};
export function status(e, g) {
  if (g.issues.includes(e.id)) return "Overload";
  if (g.faults.includes(e.id)) return "Fault";
  if (g.pending.includes(e.id)) return "Switching";
  if (!e.live) return "Isolated";
  return e.id.startsWith("X") ? "Transfer" : "Energized";
}
export const fmt = (n, k = 2) => (n == null ? "—" : Number(n).toFixed(k));
