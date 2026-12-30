import { test, expect } from "vitest";
import { status, fmt } from "./status";
import { useGrid } from "./store";
const g = { issues: [], pending: [], faults: ["FA1"] };
test("open fault remains red", () =>
  expect(status({ id: "FA1", live: false }, g)).toBe("Fault"));
test("tie must be live for cyan", () => {
  expect(status({ id: "X2", live: true }, g)).toBe("Transfer");
  expect(status({ id: "X1", live: false }, g)).toBe("Isolated");
});
test("missing percentages are distinct from zero", () =>
  expect(fmt(null)).not.toBe(fmt(0)));
test("ignore stale websocket snapshots", () => {
  const accept = useGrid.getState().accept;
  for (const version of [3, 2]) accept({ version, events: [], time: 0 });
  expect(useGrid.getState().g.version).toBe(3);
});
