import { create } from "zustand";
import axios from "axios";
export const base = import.meta.env.VITE_API_URL || "";
export const useGrid = create((set) => ({
  g: null,
  error: "",
  online: false,
  busy: false,
  scenarios: {},
  history: [],
  accept(g) {
    set((s) =>
      s.g && s.g.version > g.version
        ? {}
        : {
            g,
            history:
              g.time === 0 &&
              g.events.length <= 2 &&
              g.events.at(-1)?.stage !== "Manual"
                ? [g]
                : s.history.at(-1)?.events.length === g.events.length
                  ? s.history
                  : [...s.history, g].slice(-80),
          },
    );
  },
}));
export const set = useGrid.setState;
export async function command(path, body) {
  set({ busy: true, error: "", replay: null });
  try {
    useGrid
      .getState()
      .accept((await axios.post(base + "/api/" + path, body)).data);
  } catch (e) {
    const d = e.response?.data?.detail;
    set({ error: typeof d === "string" ? d : d?.[0]?.msg || e.message });
  } finally {
    set({ busy: false });
  }
}
export function connect() {
  const ws = new WebSocket(
    (base || location.origin).replace(/^http/, "ws") + "/ws/simulation",
  );
  ws.onopen = () => {
    set({ online: true, g: null });
    axios
      .get(base + "/api/scenarios")
      .then((r) => set({ scenarios: r.data }))
      .catch(() => set({ error: "Unable to load scenarios" }));
  };
  ws.onmessage = (e) => useGrid.getState().accept(JSON.parse(e.data));
  ws.onclose = () => {
    set({ online: false });
    setTimeout(connect, 1800);
  };
}
