import * as T from "three";
import { type Kit, batch, V, pi } from "./materials";
import { clamp } from "../route";
import type { engineer } from "./engineer";
export function ease(t: number, a: number, b: number) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
export function bench(k: Kit) {
  const { mesh, mat: m, cyl, round, glow } = k;
  const g = new T.Group();
  mesh(g, m.black, 0, -0.075, 0.5, 3, 0.1, 1.5);
  mesh(g, m.mask, 0, -0.011, 0.413, 0.82, 0.018, 0.46);
  const shaft = mesh(g, m.black, 0, 0.003, 0.385, 0.144, 0.001, 0.14);
  const edges = [-1, 1].map((s) =>
    mesh(g, m.amber, s * 0.052, 0.004, 0.385, 0.002, 0.001, 0.128),
  );
  const flash = new T.PointLight("#62cffe", 0, 0.72);
  g.add(flash);
  for (let i = 0; i < 92; i++) {
    const x = (i - 46) * 0.0085,
      z = 0.38 + 0.18 * k.rand();
    mesh(g, i % 6 ? m.iron : m.copper, x, -0.001, z, 0.0015, 0.001, 0.13);
    mesh(g, m.gold, x, -0.001, 0.619, 0.006, 0.002, 0.04);
    for (const s of [-1, 1]) {
      const a = s * (0.142 + (i % 12) * 0.02),
        b = 0.24 + Math.floor(i / 12) * 0.043;
      mesh(g, m.black, a, 0.006, b, 0.014, 0.014, 0.023, round);
      for (const j of [-1, 1])
        mesh(g, m.silver, a, 0.006, b + j * 0.011, 0.0145, 0.015, 0.005);
    }
  }
  for (const s of [-1, 1]) {
    mesh(g, m.iron, s * 0.405, 0.012, 0.4, 0.019, 0.026, 0.449);
    for (let i = 0; i < 34; i++)
      mesh(
        g,
        m.silver,
        s * (0.28 + i * 0.0037),
        0.056,
        0.35,
        0.0017,
        0.108,
        0.183,
      );
    for (let i = 0; i < 3; i++) {
      const x = 0.158 + i * 0.027;
      const curve = new T.CatmullRomCurve3([
        new V(0.04 * s, 0.022, 0.51 + i * 0.023),
        new V(x * s, 0.024, 0.51 + i * 0.023),
        new V((x + 0.05) * s, 0.036, 0.46),
        new V((x + 0.05) * s, 0.045, 0.344),
        new V(0.32 * s, 0.048, 0.321 + i * 0.03),
      ]);
      mesh(
        g,
        m.copper,
        0,
        0,
        0,
        1,
        1,
        1,
        new T.TubeGeometry(curve, 42, 0.01, 12, false),
      );
    }
    for (let i = 0; i < 4; i++)
      mesh(
        g,
        m.black,
        s * 0.105,
        0.005,
        0.293 + i * 0.054,
        0.04,
        0.012,
        0.048,
        round,
      );
  }
  for (const side of [-1, 1])
    mesh(g, m.mask, side * 0.07, 0.002, 0.385, 0.049, 0.008, 0.17);
  const halves = [-1, 1].map((s) => {
    const part = new T.Group();
    g.add(part);
    mesh(part, m.silver, 0, 0.008, 0.385, 0.071, 0.006, 0.146);
    mesh(part, m.glass, 0, 0.012, 0.385, 0.066, 0.004, 0.137);
    for (let i = 0; i < 17; i++)
      mesh(
        part,
        i % 3 ? m.blue : m.copper,
        0,
        0.014,
        0.324 + i * 0.0076,
        0.06,
        0.0001,
        0.00045,
      );
    mesh(part, m.amber, -s * 0.033, 0.014, 0.385, 0.001, 0.0006, 0.13);
    batch(part);
    return part;
  });
  for (const x of [-0.065, 0.065])
    for (const z of [0.25, 0.49]) {
      mesh(g, m.copper, x, 0.003, z, 0.039, 0.008, 0.039, cyl);
      mesh(g, m.silver, x, 0.019, z, 0.03, 0.031, 0.03, cyl);
      for (let i = 0; i < 2; i++)
        mesh(g, m.black, x, 0.0346, z, 0.004, 0.0004, 0.022).rotation.y =
          (i * pi) / 2;
    }
  for (let i = 0; i < 12; i++) {
    mesh(g, m.iron, -1 + i * 0.2, 0.42, -0.85, 0.185, 1.3, 0.16);
    for (let j = 0; j < 6; j++)
      mesh(
        g,
        j === 0 ? m.white : m.black,
        -1 + i * 0.2,
        0.26 + j * 0.12,
        -0.76,
        0.13,
        0.016,
        0.1,
      );
    glow(g, -1 + i * 0.2, 0.26, -0.69, 0.28, "#ffae5b", 0.35);
  }
  mesh(g, m.white, 0.56, 0.64, -0.35, 0.038, 1.27, 0.06);
  glow(g, 0.56, 0.64, -0.32, 0.76, "#82e0ff", 0.45);
  for (let i = 0; i < 42; i++) {
    const x = -0.155 + i * 0.0075;
    mesh(g, m.gold, x, 0.003, 0.577, 0.002, 0.002, 0.046);
    mesh(g, m.silver, x, 0.003, 0.554, 0.003, 0.002, 0.003, cyl);
  }
  for (let j = 0; j < 4; j++) {
    mesh(
      g,
      m.iron,
      0.64,
      0.023,
      0.54 + j * 0.046,
      0.33,
      0.031,
      0.031,
      cyl,
    ).rotation.z = pi / 2;
    mesh(
      g,
      m.orange,
      0.7,
      0.023,
      0.54 + j * 0.046,
      0.22,
      0.035,
      0.035,
      cyl,
    ).rotation.z = pi / 2;
  }
  const workLight = new T.PointLight("#ffbc71", 0.31, 1.13);
  workLight.position.set(0.27, 0.33, 0.77);
  g.add(workLight);
  const pulse = new T.PointLight("#ff8526", 0.034, 0.24);
  g.add(pulse);
  const flare = glow(g, 0, 0, 0, 0.095);
  batch(g);
  return {
    g,
    update(
      t: number,
      cam: T.PerspectiveCamera,
      h: ReturnType<typeof engineer>,
    ) {
      workLight.intensity = 0.31 * (1 - ease(t, 0.87, 1.68));
      const shrink = ease(t, 0.94, 1.98),
        size = 0.028 ** shrink,
        step = ease(t, 2, 2.48),
        dive = ease(t, 2.5, 3.32),
        jump = clamp((t - 2.52) / 0.78);
      const x = -0.012,
        z = 0.057 + 0.184 * ease(t, 0.96, 1.88) + 0.042 * step + 0.103 * dive;
      const followYaw = ease(t, 1, 1.96),
        lift = 0.046 * Math.sin(pi * jump) - 0.067 * ease(t, 3.04, 3.32);
      h.root.position.set(
        x,
        -0.815 * size * (1 - ease(t, 0.96, 1.61)) + lift,
        z,
      );
      h.root.scale.setScalar(size);
      h.pose(
        t,
        step,
        step > 0 && step < 1 ? 1.5 : 0,
        pi - 0.29 + 0.29 * followYaw,
        -0.19,
        0.08 +
          0.16 * ease(t, 0.55, 0.94) -
          0.24 * shrink +
          0.59 * (ease(t, 2.32, 2.51) - ease(t, 2.51, 2.67)),
        ease(t, 2.51, 2.84),
        0.5 * (1 - shrink),
        0.41 * (1 - shrink),
      );
      h.shadow.visible = jump === 0;
      h.contacts.forEach((c) => (c.visible = c.visible && jump === 0));
      halves.forEach(
        (o, i) =>
          (o.position.x = (i * 2 - 1) * (0.036 + 0.075 * ease(t, 2.39, 2.92))),
      );
      shaft.visible = t > 2.39;
      edges.forEach((e) => (e.visible = shaft.visible));
      flash.position.set(-0.22, 0.13, 0.49);
      flash.intensity = 0.19 * (ease(t, 0.41, 0.86) - ease(t, 0.89, 1.34));
      pulse.position.set(0, 0.027, 0.21 + 0.2 * clamp(t / 3));
      flare.position.copy(pulse.position);
      const mobile = cam.aspect < 0.85,
        w = mobile ? 1.24 : 1,
        lag = 0.028 ** ease(t, 1.18, 2.03);
      const focus = new V(
        x - (mobile ? 0.025 : 0.53) * size,
        (0.98 - 0.815 * (1 - shrink) - (mobile ? -0.58 : 0)) * size +
          0.054 * size * (1 - shrink) +
          lift * 0.74,
        z + 0.16 * size,
      );
      const follow = ease(t, 1.08, 2.04),
        drop = ease(t, 2.56, 3.19);
      cam.position.set(
        x + (0.12 + 1.3 * Math.sin(follow * pi)) * lag * w + 0.048 * follow,
        (0.87 + 0.58 * shrink) * lag +
          0.024 * shrink +
          0.095 * ease(t, 2.39, 2.98) -
          0.184 * ease(t, 3.01, 3.3),
        z +
          1.69 * lag * w * Math.cos(follow * pi) -
          0.109 * follow +
          0.114 * drop,
      );
      cam.position.x -= 0.05 * drop;
      focus.z += follow * 0.02 - 0.014 * drop;
      cam.lookAt(focus);
    },
  };
}
