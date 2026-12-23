import * as T from "three";
import { V, type Kit, pi, batch, map } from "./materials";
import { point, heading } from "./route";
import { stops, clamp } from "../route";

export function exhibits(k: Kit) {
  const { mesh, mat: m, glow, round, cyl, ball } = k;
  const root = new T.Group();
  const sites = stops.map((stop, index) => {
    const g = new T.Group();
    g.position.copy(point(stop.at + 3));
    g.rotation.y = heading(stop.at + 3);
    root.add(g);
    const mark = map(512, (c) => {
      c.fillStyle = "#0c1519";
      c.fillRect(0, 0, 512, 512);
      c.fillStyle = "#e7ded2";
      c.font = "bold 335px Arial";
      c.fillText("0" + (index + 1), 54, 333);
      c.fillStyle = "#dc8745";
      c.fillRect(62, 48, 377, 13);
      c.font = "bold 31px monospace";
      c.fillText(stop.name.toUpperCase(), 64, 399);
      for (let i = 0; i < 30; i++)
        c.fillRect(64 + 12 * i, 433, i % 4 ? 4 : 8, 31);
    });
    mark.colorSpace = T.SRGBColorSpace;
    const plaque = new T.MeshStandardMaterial({
      map: mark,
      metalness: 0.42,
      roughness: 0.54,
    });
    const tower = new T.Group();
    g.add(tower);
    tower.position.set(-3.48, 2, -1.96);
    tower.rotation.y = 0.46;
    mesh(tower, m.black, 0, -1.2, 0, 2.17, 5.18, 0.45, round);
    mesh(tower, plaque, 0, 0.07, 0.241, 1.96, 1.96, 0.052);
    mesh(tower, m.white, 0, 1.12, 0.28, 1.72, 0.036, 0.16);
    for (let i = 0; i < 10; i++)
      mesh(tower, m.iron, 0, -1.13 - i * 0.113, 0.25, 1.89, 0.061, 0.19);
    for (const s of [-1, 1])
      mesh(tower, m.copper, s * 0.97, -1, 0.23, 0.066, 4.62, 0.085);
    glow(tower, 0, 1.12, 0.4, 2.7, "#fff1ce", 0.27);
    batch(tower);
    return g;
  });
  function tube(g: T.Group, mat: T.Material, points: number[][], r: number) {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new V(x, y, z)),
    );
    mesh(g, mat, 0, 0, 0, 1, 1, 1, new T.TubeGeometry(curve, 36, r, 10, false));
    return curve;
  }
  const [landing, compute, memory, tools, vision, io] = sites;
  // Wound induction coils bring the signal up from beneath the substrate.
  for (const s of [-1, 1]) {
    const bank = new T.Group();
    landing.add(bank);
    bank.position.set(s * 4.74, 2.46, -4.6);
    bank.rotation.z = s * 0.46;
    for (let i = 0; i < 3; i++) {
      const z = i * 4.2;
      mesh(bank, m.black, 0, 0, z, 2.32, 10, 2.32, cyl);
      for (let j = 0; j < 22; j++)
        mesh(
          bank,
          j % 6 === 2 ? m.gold : m.copper,
          0,
          -2.4 + j * 0.27,
          z,
          2.61,
          0.18,
          2.61,
          cyl,
        );
      for (const y of [-2.74, 3.57]) {
        mesh(bank, m.iron, 0, y, z, 2.79, 0.44, 2.79, cyl);
        mesh(bank, m.amber, 0, y + 0.25, z, 2.64, 0.06, 2.64, cyl);
      }
    }
    batch(bank);
    for (let i = 0; i < 4; i++) {
      const x = i * 0.23;
      tube(
        landing,
        m.copper,
        [
          [s * (3 + x), -2, 4],
          [s * (3 + x), 0.1, 1],
          [s * (4 + x), 1.18, -3],
          [s * (4 + x), 4, -6],
          [s * (4 + x), 9, -7],
        ],
        0.085,
      );
    }
    glow(landing, s * 3.22, 2.6, -4, 5, "#ff7828", 0.52);
  }
  // Compute lanes, sequential illumination and token carriers.
  const lanes = Array.from({ length: 7 }, (_, i) => {
    const z = 4 - i * 1.84,
      h = 5 + i * 0.53;
    for (const s of [-1, 1]) {
      mesh(compute, m.iron, s * 3.7, h * 0.5 - 1, z, 1.21, h + 2, 1.25);
      mesh(compute, m.copper, s * 3.03, h * 0.5, z, 0.12, h, 0.74);
      mesh(compute, m.black, s * 3.58, h * 0.5, z + 0.67, 0.76, h, 0.17);
      for (let j = 0; j < 12; j++)
        mesh(
          compute,
          m.silver,
          s * 3.52,
          (j * h) / 12,
          z + 0.8,
          0.48,
          0.055,
          0.13,
        );
      mesh(compute, m.gold, s * 2.91, h * 0.5, z, 0.07, h, 0.06);
    }
    mesh(compute, m.iron, 0, h, z, 8.32, 0.45, 1.54);
    const light = new T.Group();
    compute.add(light);
    mesh(light, m.amber, 0, h - 0.24, z, 5.86, 0.042, 0.6);
    for (const s of [-1, 1])
      mesh(light, m.amber, s * 2.93, h * 0.5, z, 0.044, h, 0.34);
    batch(light);
    return light;
  });
  const tokens = new T.Group();
  compute.add(tokens);
  for (let j = 0; j < 9; j++) {
    mesh(tokens, m.gold, -2.59, 1.24, -j * 1.16, 0.44, 0.54, 0.86, round);
    mesh(tokens, m.white, -2.34, 1.24, -j * 1.16, 0.036, 0.27, 0.58);
  }
  batch(tokens);
  // DRAM shelves around three independent retrieval paths.
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const z = 3 - i * 2.54;
      for (let row = 0; row < 11; row++) {
        const y = 0.28 + row * 0.69;
        mesh(memory, m.mask, s * 4.23, y, z, 2.3, 0.13, 2.37);
        mesh(memory, m.black, s * 3.99, y + 0.31, z, 1.69, 0.43, 2.26);
        mesh(memory, m.iron, s * 3.114, y + 0.31, z, 0.073, 0.32, 2.19);
        for (let j = 0; j < 4; j++)
          mesh(
            memory,
            (row + i + j) % 6 ? m.gold : m.cyan,
            s * 3.061,
            y + 0.31,
            z + j * 0.18 - 0.83,
            0.058,
            0.089,
            0.09,
          );
      }
      mesh(memory, m.silver, s * 3.11, 3.64, z + 1.18, 0.18, 8, 0.105);
    }
  const branches = [-1, 0, 1].map((b, i) => {
    const curve = tube(
      memory,
      m.blue,
      [
        [-3, 0.25, 3],
        [-3.08, 1, 0],
        [-2.91, 2 + b * 1.57, -3],
        [b * 1.8, 4.47 + b * 0.42, -4.5],
        [2.65, 2.53, -3],
        [2.57, 1.32, -1],
      ],
      0.039,
    );
    const spark = mesh(memory, m.amber, 0, 0, 0, 0.185, 0.185, 0.185, ball);
    const aura = glow(memory, 0, 0, 0, 1.24);
    return { curve, spark, aura, i };
  });
  const citation = mesh(
    memory,
    m.cyan,
    2.57,
    1.32,
    -1,
    0.66,
    0.79,
    0.38,
    round,
  );
  // Twin policy rails, one passing packet and one rejected packet.
  for (const s of [-1, 1]) {
    mesh(tools, m.ivory, s * 3.4, 1.55, -1, 1.37, 6.6, 1.9, round);
    mesh(tools, m.iron, s * 3.4, 1.4, 0.01, 1.16, 4.91, 0.32, round);
    for (let i = 0; i < 15; i++)
      mesh(tools, m.black, s * 3.4, i * 0.22, 0.19, 0.86, 0.14, 0.13);
    mesh(tools, s === 1 ? m.red : m.cyan, s * 2.68, 2, -1, 0.064, 4.9, 0.68);
    mesh(tools, m.copper, s * 2.49, 0.66, -1, 0.19, 0.22, 15);
    glow(tools, s * 2.53, 2.16, -1, 3, s === 1 ? "#ff431a" : "#4dcdee", 0.52);
  }
  mesh(tools, m.iron, 0, 4.75, -1, 8.2, 0.73, 1.92);
  for (let i = 0; i < 18; i++)
    mesh(
      tools,
      i % 2 ? m.black : m.gold,
      -2.59 + 0.31 * i,
      4.71,
      0,
      0.26,
      0.48,
      0.05,
    ).rotation.z = 0.32;
  const pass = mesh(tools, m.cyan, -2.46, 1, 0, 0.38, 0.35, 0.69, round);
  const block = mesh(tools, m.red, 2.46, 1, 0, 0.38, 0.35, 0.69, round);
  // Cooling fan, reservoir, pressure hull and outriggers.
  const fan = new T.Group();
  vision.add(fan);
  fan.position.set(-0.65, 6.27, -5.83);
  fan.rotation.x = -0.24;
  mesh(
    vision,
    m.iron,
    -0.65,
    6.27,
    -5.83,
    1,
    1,
    1,
    new T.TorusGeometry(3.61, 0.26, 16, 64),
  ).rotation.x = -0.24;
  mesh(fan, m.black, 0, 0, 0, 1.97, 0.97, 1.97, cyl).rotation.x = pi / 2;
  mesh(fan, m.silver, 0, 0, 0.52, 1.51, 0.14, 1.51, cyl).rotation.x = pi / 2;
  for (let i = 0; i < 11; i++) {
    const a = (2 * pi * i) / 11;
    const blade = mesh(
      fan,
      m.iron,
      2.03 * Math.sin(a),
      2.03 * Math.cos(a),
      0,
      1.36,
      3.21,
      0.391,
      ball,
    );
    blade.rotation.order = "ZXY";
    blade.rotation.z = -a - 0.32;
    blade.rotation.y = 0.59;
  }
  batch(fan);
  const pool = m.blue.clone();
  pool.transparent = true;
  pool.opacity = 0.45;
  pool.depthWrite = false;
  mesh(vision, pool, -3.82, 0.58, 1.3, 3.1, 0.06, 7.1);
  mesh(vision, m.mask, -3.82, -0.83, 1.3, 3.1, 0.1, 7.1);
  const sub = new T.Group();
  vision.add(sub);
  sub.position.set(-3.53, 0.12, 1.72);
  sub.rotation.y = 0.59;
  mesh(sub, m.orange, 0, 0, 0, 1.12, 0.87, 2.94, ball);
  for (const s of [-1, 1]) {
    mesh(sub, m.silver, s * 0.61, 0.05, 0, 0.16, 0.18, 2.34, cyl).rotation.x =
      pi / 2;
    for (const z of [-0.73, 0.73])
      mesh(sub, m.iron, s * 0.51, 0.12, z, 0.48, 0.49, 0.48, cyl);
  }
  const scan = mesh(vision, m.cyan, -3.82, 0.629, 1.3, 3.1, 0.013, 0.04);
  for (let i = 0; i < 8; i++)
    mesh(
      vision,
      i % 3 ? m.blue : m.cyan,
      2.75 + i * 0.18,
      0.14,
      -1,
      0.073,
      0.058,
      13,
    );
  // Edge contacts and the final light.
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.26,
      h = 6 - Math.abs(i) * 0.48;
    mesh(io, m.gold, x, h * 0.5 - 1.8, -5.6, 1.08, h + 4, 0.62, round);
    mesh(io, m.copper, x, h * 0.5 - 1.8, -5.25, 0.81, h + 3, 0.034);
    mesh(io, m.black, x, h - 0.72, -5.19, 0.55, 0.55, 0.069, cyl).rotation.x =
      pi / 2;
    mesh(io, m.amber, x, h - 0.73, -5.125, 0.24, 0.24, 0.071, cyl).rotation.x =
      pi / 2;
    glow(io, x, h - 0.73, -5, 1.5);
  }
  const fanShadow = new T.Group();
  vision.add(fanShadow);
  fanShadow.position.set(0, 0.012, -3);
  const shade = new T.MeshBasicMaterial({
    color: "#071018",
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  for (let i = 0; i < 9; i++) {
    const a = (i * 2 * pi) / 9;
    mesh(
      fanShadow,
      shade,
      1.15 * Math.sin(a),
      0,
      1.15 * Math.cos(a),
      0.48,
      0.002,
      1.94,
      ball,
    ).rotation.y = a + 0.36;
  }
  for (const g of sites) batch(g);
  const accent = new T.PointLight(0xff9e50, 24, 8);
  root.add(accent);
  const dust = new T.BufferGeometry(),
    positions = [];
  for (let j = 0; j < 1150; j++)
    positions.push((k.rand() - 0.5) * 23, k.rand() * 9, -k.rand() * 116);
  dust.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.018,
      color: "#ffdfb6",
      transparent: true,
      opacity: 0.59,
      depthWrite: false,
    }),
  );
  root.add(motes);
  return {
    root,
    update(d: number, t: number, low: boolean) {
      sites.forEach((g, i) => {
        g.visible = d > stops[i].at - (low ? 24 : 37) && d < stops[i].at + 16;
      });
      motes.visible = !low;
      motes.position.y = 0.28 * Math.sin(t * 0.54);
      const u = (t % 3) / 3;
      lanes.forEach(
        (o, i) => (o.visible = i === Math.floor((t * 2.2 + d * 0.39) % 7)),
      );
      tokens.position.z = 4.7 - (t % 1.16);
      branches.forEach(({ curve, spark, aura }) => {
        curve.getPointAt(u, spark.position);
        aura.position.copy(spark.position);
      });
      citation.visible = u > 0.86 || u < 0.24;
      pass.position.z = 4 - 10 * u;
      block.position.z = 4 - 4.43 * clamp(u * 2);
      fan.rotation.z = t * 1.2;
      fanShadow.rotation.y = t * 1.2;
      sub.position.y = 0.08 + 0.08 * Math.sin(t * 1.4);
      scan.position.z = 4.7 - u * 6.83;
      accent.color.set(d > 27 && d < 81 ? "#46c8ff" : "#ff8b36");
      accent.position.copy(point(d, -1.87, 2));
      accent.intensity = 21 + Math.sin(t * 2) * 3;
    },
  };
}
