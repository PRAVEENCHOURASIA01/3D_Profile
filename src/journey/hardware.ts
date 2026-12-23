import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { random, type Finishes } from "./surfaces";
import { span } from "./drive";

const tau = Math.PI * 2;
const across = Math.PI / 2;
type Metal = T.ShaderMaterial;
export function hardware(m: Finishes) {
  const geometries = new Map<string, T.BufferGeometry>();
  const instances: T.InstancedMesh[] = [];
  function shape(key: string, make: () => T.BufferGeometry) {
    if (!geometries.has(key)) geometries.set(key, make());
    return geometries.get(key)!;
  }
  const unit = shape("unit", () => new T.BoxGeometry());
  const round = shape("round", () => new RoundedBoxGeometry(1, 1, 1, 2, 0.083));
  const flat = shape("flat", () => new T.PlaneGeometry());
  const cylinder = shape("shaft", () => new T.CylinderGeometry(1, 1, 1, 24));
  const disc = shape("disk", () => new T.CircleGeometry(1, 72));
  const temp = new T.Object3D();
  function batch(parent: T.Object3D) {
    const packs = new Map<
      string,
      { geo: T.BufferGeometry; mat: Metal; list: T.Matrix4[] }
    >();
    function add(
      mat: Metal,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      geo = unit,
      rx = 0,
      ry = 0,
      rz = 0,
    ) {
      const key = mat.id + "-" + geo.id;
      if (!packs.has(key)) packs.set(key, { mat, geo, list: [] });
      temp.position.set(x, y, z);
      temp.scale.set(w, h, d);
      temp.rotation.set(rx, ry, rz);
      temp.updateMatrix();
      packs.get(key)!.list.push(temp.matrix.clone());
    }
    function rod(
      mat: Metal,
      x: number,
      y: number,
      z: number,
      r: number,
      l: number,
      rx = 0,
      rz = 0,
    ) {
      add(mat, x, y, z, r, l, r, cylinder, rx, 0, rz);
    }
    function ring(mat: Metal, r: number, wire: number, z: number) {
      const ratio = wire / r;
      const geo = shape(
        "ring" + ratio.toFixed(3),
        () => new T.TorusGeometry(1, ratio, 9, 88),
      );
      add(mat, 0, 0, z, r, r, r, geo);
    }
    function finish() {
      for (const { geo, mat, list } of packs.values()) {
        const obj = new T.InstancedMesh(geo, mat, list.length);
        list.forEach((mx, j) => obj.setMatrixAt(j, mx));
        obj.computeBoundingSphere();
        instances.push(obj);
        parent.add(obj);
      }
    }
    return { add, rod, ring, finish };
  }
  function cable(parent: T.Group, mat: Metal, pts: number[][], radius: number) {
    const geo = new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
      40,
      radius,
      8,
      false,
    );
    geometries.set(geo.uuid, geo);
    parent.add(new T.Mesh(geo, mat));
  }
  // The transit lane is clear through every circuit, including behind each plinth.
  function district(i: number) {
    const group = new T.Group();
    const rand = random(322 + i * 74);
    const { add, rod, finish } = batch(group);
    group.position.z = -i * span;
    const fin = i === 0 || i === 1 || i === 5;
    for (const side of [-1, 1]) {
      const wall = side * (4.65 + rand() * 0.9);
      const height = [9, 6, 7, 8, 5, 6][i] + rand() * 2;
      add(
        m.graphite,
        wall + side * 0.83,
        height * 0.5,
        -4,
        1.25,
        height,
        15.96,
        round,
      );
      for (let j = 0; j < 4; j++) {
        const z = 2 - j * 4;
        add(m.black, wall - side * 0.5, 0.42, z, 1.65, 0.84, 3.93, round);
        add(m.iron, wall - side * 0.5, 0.82, z, 1.7, 0.085, 3.8, round);
        for (let k = 0; k < 12; k++) {
          add(
            m.copper,
            wall - 1.37 * side,
            0.24,
            z + 1.7 - 0.31 * k,
            0.13,
            0.47,
            0.094,
          );
          add(
            m.nickel,
            wall - 1.41 * side,
            0.04,
            z + 1.7 - 0.31 * k,
            0.32,
            0.08,
            0.11,
          );
        }
        for (let n = 0; n < 5; n++) {
          const x = side * (2.75 + rand() * 0.43);
          const l = rand() * 0.4 + 0.15;
          const at = z + 1.56 - 0.78 * n;
          rod(m.iron, x, l * 0.5, at, 0.21, l);
          rod(m.nickel, x, l, at, 0.218, 0.045);
          rod(m.black, x, l + 0.023, at, 0.153, 0.03);
          add(m.graphite, x - 0.43 * side, 0.075, at, 0.25, 0.15, 0.33);
          add(m.gold, x - 0.43 * side, 0.092, at + 0.14, 0.255, 0.14, 0.055);
        }
        if (fin) {
          const top =
            i === 5 ? height - j * 1.28 : height + 0.5 * Math.sin(j * 1.2);
          const count = i === 1 ? 5 : 8;
          for (let n = 0; n < count; n++) {
            const at = z + 2 - ((n + 0.5) * 4) / count;
            const x = wall - 0.53 * side;
            add(
              n % 5 === 0 ? m.iron : m.black,
              x,
              top * 0.5 + 0.86,
              at,
              1.45,
              top,
              0.232,
              round,
            );
            add(
              n % 4 === 0 ? m.copper : m.iron,
              x - 0.725 * side,
              top * 0.5 + 1.08,
              at,
              0.02,
              top - 0.6,
              0.102,
            );
            if (i === 1) {
              for (let t = 0; t < 9; t++) {
                const y = 1.3 + t * 0.63;
                add(
                  m.graphite,
                  x - 0.72 * side,
                  y,
                  at,
                  0.34,
                  0.58,
                  0.46,
                  round,
                );
                add(
                  (t + n) % 5 === 0 ? m.hot : m.gold,
                  x - 0.91 * side,
                  y,
                  at,
                  0.048,
                  0.021,
                  0.4,
                );
              }
            }
          }
        } else {
          for (let n = 0; n < 9; n++) {
            const y = 1.2 + n * 0.79;
            add(m.graphite, wall - 0.43 * side, y, z, 1.64, 0.72, 3.94, round);
            add(
              n % 4 === 1 ? m.gold : m.iron,
              wall - 1.27 * side,
              y - 0.26,
              z,
              0.09,
              0.12,
              3.98,
            );
            add(
              i === 2 && n % 2 === 0 ? m.hot : m.dim,
              wall - 1.31 * side,
              y + 0.23,
              z,
              0.06,
              0.024,
              3.67,
            );
            for (let k = 0; k < 9; k++)
              add(
                m.black,
                wall - 1.3 * side,
                y,
                z + 1.68 - k * 0.42,
                0.12,
                0.28,
                0.35,
              );
          }
        }
      }
      for (let n = 0; n < 3; n++) {
        const x = side * (3.45 + n * 0.26);
        rod(
          n === 2 ? m.gold : m.copper,
          x,
          0.97 + n * 0.25,
          -4,
          0.127,
          16,
          across,
        );
        for (let j = 0; j < 8; j++) {
          rod(m.iron, x, 0.97 + n * 0.25, 3.2 - 2 * j, 0.155, 0.19, across);
        }
      }
      for (let j = 0; j < 3; j++) {
        const z = 2 - j * 5.6;
        for (let n = 0; n < 3; n++) {
          const u = 3.15 + n * 0.24;
          cable(
            group,
            n === 0 ? m.copper : m.iron,
            [
              [side * (u - 0.58), 0.05, z + 1.3],
              [side * (u - 0.58), 0.18, z + 0.54],
              [side * u, 0.8, z],
              [side * u, 2.7, z],
              [side * (u + 0.26), 3.85, z],
              [wall + side, 4.4 + n * 0.25, z],
            ],
            0.098,
          );
          for (const h of [1.3, 1.4, 2.2])
            rod(m.gold, u * side, h, z, 0.108, 0.067);
        }
      }
    }
    // Four banks of routed copper with raised edges and travelling light.
    for (const side of [-1, 1]) {
      for (let k = 0; k < 11; k++) {
        const offset = side * (0.7 + k * 0.113),
          z = -2.7 + k * side * 0.05;
        const bump = i === 2 ? 1.3 : 0.46,
          y = i === 2 ? k * 0.018 : 0.0;
        const path = [
          [offset, 0.023, 4],
          [offset, 0.023, 1.2],
          [offset + 0.3, 0.023, 0],
          [offset + 0.3, 0.023, z],
          [offset + 0.4 * side, y + 0.035, z - 1.3],
          [offset + side * bump, y + 0.05, z - 3.3],
          [offset + side * bump, y + 0.034, z - 5],
          [offset, 0.023, -10.5],
          [offset, 0.023, -12],
        ];
        cable(
          group,
          k === 1 || k === 8 ? m.dim : k % 2 ? m.gold : m.copper,
          path,
          k % 3 === 0 ? 0.038 : 0.022,
        );
      }
    }
    if (i === 3 || i === 4) {
      for (let n = 0; n < 3; n++) {
        const gate = shape(
          "arch",
          () => new T.TorusGeometry(3.63, 0.15, 12, 80, Math.PI),
        );
        const z = 2 - n * 5.8;
        add(m.iron, 0, 1, z, 1, 1, 1, gate);
        add(i === 3 ? m.copper : m.dim, 0, 1, z - 0.18, 0.99, 0.99, 0.35, gate);
      }
    }
    finish();
    return group;
  }

  function exhibit(i: number) {
    const mount = new T.Group(),
      body = new T.Group(),
      rotor = new T.Group();
    mount.position.set(1.78, 0, -i * span - 5.25);
    mount.add(body);
    body.add(rotor);
    const base = batch(mount),
      { add, rod, ring, finish } = batch(body),
      moving = batch(rotor);
    for (let j = 0; j < 4; j++) {
      base.rod(
        [m.black, m.copper, m.iron, m.black][j],
        0,
        0.055 + j * 0.084,
        0,
        1.24 - j * 0.067,
        0.093,
      );
    }
    base.rod(m.hot, 0, 0.33, 0, 0.96, 0.024);
    for (let j = 0; j < 52; j++) {
      const a = (tau * j) / 52;
      base.add(
        j % 4 === 0 ? m.gold : m.iron,
        0.87 * Math.sin(a),
        0.382,
        0.87 * Math.cos(a),
        0.055,
        0.035,
        0.18,
        unit,
        0,
        a,
      );
    }
    base.rod(m.dim, 0, 0.357, 0, 0.62, 0.014);
    base.finish();
    if (i === 0 || i === 1) {
      // A ceramic substrate, solder contacts, a routed interposer and a polished die.
      add(m.black, 0, 0, 0, 1.97, 1.97, 0.24, round);
      add(m.gold, 0, 0, 0.095, 1.94, 1.94, 0.084, round);
      add(m.board, 0, 0, 0.16, 1.903, 1.903, 0.05);
      add(m.iron, 0, 0, 0.213, 1.572, 1.572, 0.09, round);
      add(m.gold, 0, 0, 0.259, 1.438, 1.438, 0.044, round);
      add(m.die, 0, 0, 0.29, 1.385, 1.385, 0.037);
      for (let side = 0; side < 4; side++) {
        const sign = side < 2 ? -1 : 1;
        for (let j = 0; j < 30; j++) {
          const s = -0.89 + j * 0.06135;
          function detail(
            mat: Metal,
            r: number,
            w: number,
            h: number,
            z: number,
            d: number,
          ) {
            if (side % 2) add(mat, r * sign, s, z, h, w, d);
            else add(mat, s, r * sign, z, w, h, d);
          }
          detail(m.gold, 1.024, 0.034, 0.138, -0.04, 0.075);
          detail(m.nickel, 0.857, 0.039, 0.096, 0.2, 0.06);
          detail(m.black, 0.854, 0.04, 0.052, 0.225, 0.04);
          detail(
            j % 6 === 0 ? m.hot : m.copper,
            0.753,
            0.022,
            0.095,
            0.257,
            0.024,
          );
        }
      }
      if (i === 0) {
        add(m.iron, 0, 0, 0.324, 1.102, 1.102, 0.045, round);
        add(m.gold, 0, 0, 0.348, 1.063, 1.063, 0.016);
        add(m.face, 0, 0, 0.359, 1.039, 1.039, 1, flat);
      } else {
        for (let y = 0; y < 2; y++) {
          moving.add(m.gold, 0, 0, 0.58 + y * 0.26, 1.61, 1.61, 0.033);
          moving.add(m.die, 0, 0, 0.612 + y * 0.26, 1.56, 1.56, 0.03);
          for (let j = 0; j < 20; j++)
            moving.add(
              j % 4 === 0 ? m.hot : m.gold,
              j * 0.076 - 0.72,
              -0.793,
              0.59 + y * 0.26,
              0.04,
              0.04,
              0.19,
            );
        }
      }
    }
    if (i === 2) {
      // A memory stack with a sliding read head and amber optical bonds.
      for (let k = 0; k < 6; k++) {
        const y = (k - 2.5) * 0.31;
        add(m.iron, 0, y, 0, 1.98, 0.22, 1.22, round);
        add(m.board, 0, y + 0.12, 0, 1.86, 0.023, 1.14);
        add(m.black, 0, y, 0.6, 1.91, 0.144, 0.049);
        for (let j = 0; j < 24; j++) {
          add(
            j % 7 === 0 ? m.hot : m.gold,
            -0.86 + j * 0.075,
            y,
            0.64,
            0.05,
            0.078,
            0.046,
          );
        }
        for (let n = 0; n < 3; n++) {
          const x = 1 - n * 0.025;
          cable(
            body,
            n === 2 ? m.hot : m.copper,
            [
              [x, y, 0.38],
              [1.28, y + 0.05, 0.32],
              [1.36, y * 0.57, 0.2 - n * 0.15],
              [1.28, y * 0.19, -0.25],
              [x, 0.02, -0.45],
            ],
            0.014,
          );
        }
      }
      moving.add(m.hot, 0, 0, 0.67, 1.94, 0.04, 0.06);
    }
    if (i === 3 || i === 4) {
      rod(m.black, 0, 0, 0, 1.175, 0.7, across);
      ring(m.copper, 1.1, 0.095, 0.32);
      ring(m.gold, 1.04, 0.043, 0.4);
      ring(m.iron, 0.914, 0.137, 0.39);
      ring(m.gold, 0.82, 0.045, 0.47);
      ring(m.black, 0.71, 0.087, 0.44);
      for (let k = 0; k < 72; k++) {
        const a = (k * tau) / 72;
        const cs = Math.cos(a),
          sn = Math.sin(a);
        add(
          k % 4 === 0 ? m.gold : m.iron,
          1.2 * cs,
          1.2 * sn,
          -0.02,
          0.127,
          0.076,
          0.62,
          unit,
          0,
          0,
          a,
        );
        if (k % 6 === 0) {
          rod(m.nickel, 0.948 * cs, 0.948 * sn, 0.533, 0.048, 0.065, across);
          add(
            m.black,
            0.948 * cs,
            0.948 * sn,
            0.567,
            0.06,
            0.013,
            0.005,
            unit,
            0,
            0,
            a,
          );
        }
      }
      if (i === 3) {
        for (let j = 0; j < 12; j++) {
          const a = (tau * j) / 12;
          const blade = shape(
            "blade",
            () => new T.RingGeometry(0.163, 0.811, 18, 2, 0, tau / 12 - 0.012),
          );
          moving.add(
            j % 3 === 0 ? m.graphite : m.iron,
            0,
            0,
            0.44,
            1,
            1,
            1,
            blade,
            0,
            0,
            a,
          );
          moving.add(
            m.copper,
            Math.cos(a) * 0.47,
            Math.sin(a) * 0.47,
            0.45,
            0.61,
            0.016,
            0.044,
            unit,
            0,
            0,
            a,
          );
        }
        add(m.hot, 0, 0, 0.41, 0.185, 0.185, 1, disc);
        ring(m.gold, 0.18, 0.016, 0.455);
      } else {
        for (let n = 0; n < 7; n++)
          ring(
            n % 3 === 0 ? m.copper : m.black,
            0.76 - n * 0.023,
            0.02,
            0.516 + n * 0.028,
          );
        const optic = shape("optic", () => new T.SphereGeometry(1, 64, 40));
        add(m.glass, 0, 0, 0.59, 0.635, 0.635, 0.298, optic);
        ring(m.hot, 0.638, 0.009, 0.69);
        for (let j = 0; j < 34; j++) {
          const a = (tau * j) / 34;
          moving.add(
            m.nickel,
            0.851 * Math.cos(a),
            0.851 * Math.sin(a),
            0.509,
            0.045,
            0.009,
            0.009,
            unit,
            0,
            0,
            a,
          );
        }
      }
    }
    if (i === 5) {
      // A folded envelope inlaid into the gold fingers of the output connector.
      add(m.iron, 0, 0, 0, 2.43, 1.55, 0.18, round);
      add(m.gold, 0, 0, 0.082, 2.364, 1.486, 0.09, round);
      add(m.board, 0, 0, 0.139, 2.29, 1.402, 0.034);
      add(m.black, 0, 0, 0.172, 2.07, 1.17, 0.066, round);
      for (const side of [-1, 1]) {
        add(
          m.gold,
          0.51 * side,
          0.207,
          0.231,
          1.281,
          0.056,
          0.042,
          unit,
          0,
          0,
          0.622 * side,
        );
        add(
          m.copper,
          0.718 * side,
          -0.262,
          0.214,
          0.808,
          0.044,
          0.043,
          unit,
          0,
          0,
          -0.726 * side,
        );
      }
      for (let k = 0; k < 30; k++)
        add(m.gold, -1.086 + k * 0.075, -0.825, 0, 0.052, 0.194, 0.092);
      moving.rod(m.copper, 0, -0.132, 0.248, 0.156, 0.065, across);
      moving.rod(m.hot, 0, -0.132, 0.287, 0.113, 0.025, across);
    }
    finish();
    moving.finish();
    function animate(t: number, attention: number) {
      body.scale.setScalar([0.87, 0.84, 0.87, 0.86, 0.86, 0.87][i]);
      body.position.y =
        1.67 + 0.055 * Math.sin(t * 1.13 + i) + attention * 0.075;
      body.rotation.set(
        [0.13, -1.07, 0.31, 0.08, -0.08, 0.12][i] + Math.sin(t * 0.7) * 0.042,
        -0.57 + 0.156 * Math.sin(t * 0.49 + i) - 0.18 * attention,
        [0.22, 0.16, -0.11, -0.19, 0.13, 0.103][i] + 0.044 * Math.sin(0.42 * t),
      );
      if (i === 1)
        rotor.position.z = 0.1 * Math.sin(t * 1.8) + 0.15 * attention;
      if (i === 2) rotor.position.y = 0.781 * Math.cos(t * 0.98);
      if (i === 3 || i === 4) rotor.rotation.z = t * 0.13 + attention * 0.46;
      if (i === 5) rotor.position.z = 0.026 * Math.sin(t * 2.3);
    }
    return { mount, body, animate };
  }
  const root = new T.Group();
  const sectors = Array.from({ length: 6 }, (_, i) => {
    const shells = district(i),
      art = exhibit(i);
    root.add(shells, art.mount);
    return { shells, ...art };
  });
  const plane = shape("floor", () => new T.PlaneGeometry(24, 140));
  const deck = new T.Mesh(plane, m.ground);
  deck.rotation.x = -across;
  deck.position.z = -41;
  const backdrop = new T.Mesh(
    shape("sky", () => new T.SphereGeometry(47, 40, 18)),
    m.sky,
  );
  backdrop.renderOrder = 10;
  root.add(deck, backdrop);
  return {
    root,
    sectors,
    backdrop,
    dispose() {
      geometries.forEach((g) => g.dispose());
      instances.forEach((obj) => obj.dispose());
    },
  };
}
