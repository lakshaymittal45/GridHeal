// Static batches use world coordinates. Instance IDs map back to electrical assets.
import { Object3D, Color } from "three";
export function build(nodes, edges) {
  const batches = {},
    tmp = new Object3D();
  let id,
    seed = 13;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function box(
    x,
    y,
    z,
    w,
    h,
    d,
    c,
    rz = 0,
    shape = "box",
    lit = false,
    rx = 0,
  ) {
    tmp.position.set(x, y, z);
    tmp.rotation.set(rx, 0, rz);
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    const key = shape + (lit ? "Light" : "");
    (batches[key] ??= []).push([tmp.matrix.clone(), new Color(c), id]);
  }
  const light = (x, y, z, w, h, d, c) =>
    box(x, y, z, w, h, d, c, 0, "box", true);
  const post = (x, y, z, r, h, c) => box(x, y, z, r, h, r, c, 0, "post");
  const steel = "#8196ac",
    dark = "#23374d",
    pale = "#b9cbd4";
  box(0, -0.66, 0, 61, 1, 34, "#1a3147");
  box(0, -0.15, 0, 61, 0.15, 34, "#334356");
  for (let i = -30; i <= 30; i += 10) {
    for (let z = -16; z < 17; z += 1.25)
      box(i, -0.06, z, 0.06, 0.02, 0.56, "#9ba7b4");
    for (let z of [-5.5, 5.5])
      for (let j = 0; j < 6; j++)
        box(i + j * 1.65, -0.06, z, 0.84, 0.02, 0.06, "#a6afba");
  }
  function tree(x, z) {
    const h = 0.65 + random() * 0.71;
    post(x, h * 0.42, z, 0.08, h * 0.85, "#594941");
    box(
      x,
      h,
      z,
      h * 0.41,
      h * 0.64,
      h * 0.41,
      ["#22604d", "#3a8160", "#1a5249"][Math.floor(random() * 3)],
      0,
      "leaf",
    );
  }
  for (let x = -25; x <= 25; x += 10)
    for (let z of [-11, 0, 11]) {
      const n = nodes.find((a) => a.x === x && a.z === z);
      id = n?.id;
      box(x, 0, z, 8.45, 0.21, 9.24, "#687887");
      box(x, 0.11, z, 8.1, 0.05, 8.95, n ? "#435462" : "#245548");
      for (let j = 0; j < 8; j++) tree(x - 3.5 + j, z - 4);
      for (let j = 0; j < 4; j++) tree(x - 3.65, z - 2.7 + j * 1.5);
      for (let j of [-1, 1]) {
        post(x + 3.96, 1, z + 3.8 * j, 0.043, 1.8, steel);
        light(x + 3.96, 1.92, z + 3.8 * j, 0.15, 0.1, 0.25, "#ffdf9b");
        for (let k = 0; k < 5; k++)
          box(
            x + 4.52,
            0.012,
            z + 4.1 * j + k * 0.18 * j,
            0.87,
            0.03,
            0.08,
            "#bbc4cc",
          );
      }
      if (!n) {
        for (let j = 0; j < 22; j++)
          tree(x + random() * 6 - 3, z + random() * 6 - 3);
        box(x, 0.16, z, 6, 0.05, 0.7, "#a6afaf");
        continue;
      }
      const win = n.live ? "#ffe5ac" : "#1a2532",
        cool = n.live ? "#9ae8ff" : "#1a2532";
      function tower(a, b, w, d, f, glass = false) {
        const h = f * 0.6 + 0.35;
        box(
          a,
          h / 2 + 0.14,
          b,
          w,
          h,
          d,
          n.live ? (glass ? "#244968" : "#899cac") : "#263040",
        );
        box(a, h + 0.2, b, w + 0.15, 0.13, d + 0.15, pale);
        box(a, h + 0.34, b, w * 0.49, 0.21, d * 0.48, steel);
        for (let j = 0; j < 3; j++)
          box(
            a - w * 0.3 + j * 0.48,
            h + 0.37,
            b + d * 0.35,
            0.32,
            0.24,
            0.3,
            dark,
          );
        for (let j = 0; j < f; j++) {
          const y = 0.6 + j * 0.6;
          box(a, y - 0.21, b, w + 0.04, 0.08, d + 0.04, dark);
          for (let k = 0; k < Math.floor(w / 0.46); k++)
            light(
              a - w / 2 + 0.28 + k * 0.46,
              y,
              b,
              0.32,
              0.25,
              d + 0.06,
              random() < 0.36 ? dark : glass ? cool : win,
            );
          for (let k = 0; k < Math.floor(d / 0.5); k++)
            light(
              a,
              y,
              b - d / 2 + 0.28 + k * 0.5,
              w + 0.06,
              0.25,
              0.32,
              random() < 0.4 ? dark : glass ? cool : win,
            );
        }
        return h + 0.5;
      }
      if (["G", "A1", "B1"].includes(id)) {
        for (let j of [-2, 0, 2]) {
          box(x + j, 0.9, z - 1, 1.65, 1.5, 2.7, steel);
          for (let i = -3; i <= 3; i++)
            box(x + j + i * 0.21, 0.97, z + 0.44, 0.08, 1.33, 0.27, dark);
          for (let i = -1; i <= 1; i++) {
            post(x + j + i * 0.49, 2, z, 0.11, 0.72, dark);
            for (let k = 0; k < 4; k++)
              post(x + j + i * 0.49, 1.8 + k * 0.15, z, 0.17, 0.05, pale);
          }
        }
        for (let i of [-3, 3]) box(x + i, 2, z + 1.5, 0.15, 4, 0.15, steel);
        box(x, 4, z + 1.5, 6.3, 0.19, 0.24, pale);
        for (let j = -3; j < 4; j += 0.45)
          box(x + j, 0.62, z + 2.1, 0.045, 1, 0.045, steel);
      } else if (id === "A5") {
        for (let i = -3; i <= 3; i++)
          for (let j = 0; j < 5; j++) {
            box(
              x + i,
              0.62,
              z - 2.8 + j * 1.16,
              0.96,
              0.08,
              1.1,
              steel,
              0,
              "box",
              false,
              0.35,
            );
            box(
              x + i,
              0.68,
              z - 2.8 + j * 1.16,
              0.89,
              0.05,
              1.03,
              "#1857aa",
              0,
              "box",
              false,
              0.35,
            );
          }
      } else if (id === "B3") {
        for (let i of [-2, 0, 2])
          for (let j of [-1.8, 1]) {
            box(x + i, 1, z + j, 1.65, 1.65, 2.45, pale);
            for (let k = 0; k < 6; k++)
              box(x + i, 1.1 + k * 0.09, z + j + 1.24, 1.28, 0.045, 0.02, dark);
            light(x + i, 0.6, z + j + 1.24, 1.1, 0.1, 0.02, cool);
          }
      } else if (id.endsWith("6")) {
        tower(x, z - 0.4, 6, 4, 3);
        for (let i of [1, 2.2]) {
          post(x + i, 3, z - 2, 0.36, 5.65, pale);
          for (let j = 0; j < 3; j++)
            post(x + i, 4 + j * 0.67, z - 2, 0.37, 0.31, "#cb5545");
        }
        for (let i = -2; i <= 2; i++)
          box(x + i, 2.73, z, 0.78, 0.3, 3.5, steel);
      } else if (["A2", "B2", "A3"].includes(id)) {
        const h = tower(x, z - 1.45, 6.3, 2.8, id === "A2" ? 7 : 4);
        tower(x - 2, z + 1, 2.3, 2.5, 3);
        tower(x + 2, z + 1, 2.3, 2.5, 3);
        if (id !== "A3") {
          light(x, h + 0.58, z - 0.02, 1.5, 0.44, 0.14, "#ff4954");
          light(x, h + 0.58, z - 0.02, 0.44, 1.5, 0.14, "#ff4954");
        } else
          for (let j = -2; j <= 2; j++)
            post(x + j * 0.4, 1.3, z + 0.17, 0.1, 2.5, pale);
      } else if (id.endsWith("4")) {
        tower(x - 1.6, z - 0.8, 2.8, 3.3, id === "A4" ? 16 : 10, true);
        tower(x + 1.6, z + 0.4, 2.6, 3.6, id === "A4" ? 10 : 7, true);
      } else {
        for (let i of [-1.6, 1.65])
          for (let j of [-1.66, 1.1])
            tower(x + i, z + j, 2.8, 2.22, 3 + Math.floor(random() * 5));
      }
      // Local bus mast on the front easement.
      post(x, 2.32, z + 3.45, 0.11, 4.5, steel);
      for (let y of [3.9, 4.4]) box(x, y, z + 3.45, 1.54, 0.1, 0.12, pale);
      for (let j of [-0.63, 0.63])
        post(x + j, 4.55, z + 3.45, 0.08, 0.29, dark);
    }
  for (const e of edges) {
    id = e.id;
    const a = nodes.find((n) => n.id === e.a),
      b = nodes.find((n) => n.id === e.b);
    const x = (a.x + b.x) / 2,
      z = (a.z + b.z) / 2 + 3.45;
    if (id.startsWith("T")) {
      for (let side of [-0.64, 0.64])
        for (let j of [-1, 1]) {
          box(x + j * 0.58, 2.25, z + side, 0.12, 4.6, 0.12, steel, j * 0.13);
          for (let k = 0; k < 4; k++)
            box(x, 0.55 + k, z + side, 0.069, 1.62, 0.07, pale, j * 0.92);
        }
      box(x, 4.48, z, 3, 0.14, 0.2, pale);
    } else post(x, 2, z, 0.09, 4, steel);
    box(x, 4.16, z, 0.87, 0.65, 0.74, dark);
  }
  return batches;
}
