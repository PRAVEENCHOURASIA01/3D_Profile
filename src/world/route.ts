import * as T from "three";
import { map, V, batch, type Kit } from "./materials";
import { end, stops, clamp } from "../route";
const path = new T.CatmullRomCurve3(stops.map((s) => new V(s.x, 0, -s.at)));
export function point(d: number, x = 0, y = 0) {
  const v = path.getPointAt(clamp(d / end));
  v.x += x;
  v.y = y;
  v.z -= d - clamp(d, 0, end);
  return v;
}
export function heading(d: number) {
  return -Math.atan2(point(d + 0.2).x - point(d - 0.2).x, 0.4);
}
export function landscape(k: Kit) {
  const { mat: m, mesh, cyl, rand } = k;
  const deckPlate = m.iron.clone();
  const etch = map(1024, (c) => {
    c.fillStyle = "#aaa";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 90000; i++) {
      c.fillStyle = "rgba(22,19,13," + rand() * 0.35 + ")";
      c.fillRect(rand() * 1024, rand() * 1024, rand() * 22, 1);
    }
    for (const s of [0, 1]) {
      c.save();
      if (s) {
        c.translate(1024, 0);
        c.scale(-1, 1);
      }
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = i === 0 ? "#bbb" : "#626262";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(18 + i * 12, 0);
        c.lineTo(18 + i * 12, 428 - i * 28);
        c.lineTo(116 + i * 12, 600 - i * 28);
        c.lineTo(116 + i * 12, 1024);
        c.stroke();
      }
      const grad = c.createLinearGradient(0, 0, 200, 0);
      grad.addColorStop(0, "#000a");
      grad.addColorStop(1, "#0000");
      c.fillStyle = grad;
      c.fillRect(0, 0, 200, 1024);
      c.fillStyle = "#494949";
      c.fillRect(2, 3, 511, 7);
      for (let j = 0; j < 3; j++) {
        c.fillRect(212 + j * 13, 100, 7, 90);
      }
      for (let j = 0; j < 2; j++) {
        c.fillStyle = "#333";
        c.beginPath();
        c.ellipse(85, 80 + 860 * j, 11, 20, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#aaa";
        c.fillRect(78, 78 + 860 * j, 14, 4);
      }
      c.restore();
    }
  });
  etch.anisotropy = 8;
  deckPlate.map = etch;
  deckPlate.bumpMap = etch;
  deckPlate.bumpScale = 0.007;
  const g = new T.Group(),
    sectors: T.Group[] = [];
  for (let j = -1; j < 7; j++) {
    const group = new T.Group();
    g.add(group);
    sectors.push(group);
    for (let n = 0; n < 12; n++) {
      const d = j * 18 + n * 1.5 - 9,
        a = point(d),
        b = point(d + 1.5),
        len = a.distanceTo(b),
        mid = a.clone().lerp(b, 0.5);
      function deck(
        mat: T.Material,
        x: number,
        y: number,
        w: number,
        h: number,
        depth = len,
        offset = 0,
      ) {
        const o = mesh(group, mat, mid.x + x, y, mid.z + offset, w, h, depth);
        o.rotation.y = heading(d + 0.75);
        return o;
      }
      deck(m.black, 0, -0.26, 4.7, 0.48, len + 0.24);
      deck(m.copper, 0, -0.055, 3.94, 0.1, len + 0.056);
      deck(deckPlate, 0, -0.028, 2.86, 0.056, len + 0.035);
      for (const s of [-1, 1]) {
        deck(m.black, s * 1.17, 0.002, 0.034, 0.006);
        deck(m.gold, s * 1.395, 0.004, 0.03, 0.007);
        deck(m.iron, s * 2.14, -0.063, 0.34, 0.12, len - 0.05);
        deck(m.amber, s * 1.8, 0.004, 0.029, 0.006);
        deck(m.black, s * 1.56, 0.002, 0.102, 0.006, 0.07, -0.53);
        deck(m.silver, s * 2.14, 0.007, 0.084, 0.016, 0.094);
        if (n % 3 === 0) {
          deck(m.black, s * 2.16, 0.09, 0.24, 0.2, 0.54);
          deck(m.white, s * 2.16, 0.2, 0.145, 0.022, 0.36);
        }
        if (n % 2 === 0) {
          const x = mid.x + s * 3.4;
          mesh(group, m.iron, x, -1.03, mid.z, 0.54, 1.78, 0.54, cyl);
          mesh(group, m.copper, x, -0.22, mid.z, 0.57, 0.26, 0.57, cyl);
          mesh(group, m.silver, x, -0.045, mid.z, 0.5, 0.09, 0.5, cyl);
        }
        for (let l = 0; l < 3; l++) {
          const x = mid.x + s * (6 + l * 5 + rand() * 1.4),
            h = rand() * 9 + l * 5;
          if (n % 3 !== 0) continue;
          mesh(group, m.black, x, h * 0.5 - 5, mid.z, 4, h + 5, 3.87);
          mesh(group, m.iron, x, h - 2.4, mid.z, 4.07, 0.15, 3.92);
          for (let i = 0; i < 12; i++)
            mesh(
              group,
              m.iron,
              x - 1.87 + i * 0.34,
              h - 1.2,
              mid.z,
              0.082,
              2.1,
              3.72,
            );
          for (let i = 0; i < 5; i++) {
            mesh(
              group,
              i === 1 ? m.amber : m.silver,
              x + i * 0.26 - 1.51,
              h - 3,
              mid.z + 1.96,
              0.139,
              0.054,
              0.1,
            );
            mesh(
              group,
              m.copper,
              x - s * 2,
              h - 5,
              mid.z + i * 0.39 - 0.83,
              0.14,
              4,
              0.15,
            );
          }
        }
      }
    }
    batch(group);
  }
  const lamp = new T.PointLight("#ff943c", 8, 5),
    signal = mesh(g, m.amber, 0, 0, 0, 0.105, 0.08, 0.72, k.round),
    glow = k.glow(g, 0, 0, 0, 1.5);
  g.add(lamp);
  const poles = stops.map((s) => {
    const post = new T.Group();
    g.add(post);
    post.position.copy(point(s.at + 2.4, 2.29));
    mesh(post, m.black, 0, 0.96, 0, 0.14, 1.92, 0.143);
    mesh(post, m.cyan, 0, 0.83, 0.077, 0.027, 1.09, 0.01);
    mesh(post, m.iron, 0, 0.145, 0, 0.38, 0.29, 0.39);
    mesh(post, m.copper, 0, 0.285, 0, 0.4, 0.042, 0.41);
    return post;
  });
  return {
    g,
    poles,
    update(d: number, time: number, low: boolean) {
      sectors.forEach(
        (o, i) =>
          (o.visible =
            (i - 1) * 18 > d - 17 && (i - 1) * 18 < d + (low ? 34 : 54)),
      );
      const at = d + 3.1 + 1.7 * Math.sin(time * 1.7);
      signal.position.copy(point(at, -1.8, 0.054));
      signal.rotation.y = heading(at);
      lamp.position.copy(signal.position);
      lamp.position.y = 0.41;
      glow.position.copy(signal.position);
      poles.forEach(
        (p, i) => (p.visible = stops[i].at > d - 2 && stops[i].at < d + 13),
      );
    },
  };
}
