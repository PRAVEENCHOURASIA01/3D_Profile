import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { type Kit, pi } from "./materials";
import { clamp } from "../route";

export function engineer(k: Kit) {
  const { mat: m, round, ball, cyl, mesh } = k;
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const bones: T.Bone[] = [];
  function joint(
    parent: T.Object3D,
    name: string,
    x: number,
    y: number,
    z = 0,
  ) {
    const b = new T.Bone();
    b.name = name;
    b.position.set(x, y, z);
    bones.push(b);
    parent.add(b);
    return b;
  }
  const pelvis = joint(body, "hips", 0, 0.96),
    spine = joint(pelvis, "spine", 0, 0.08),
    head = joint(spine, "head", 0, 0.503);
  // Elliptical rings follow the anatomical cross sections of each garment.
  function suit(parent: T.Bone, rows: number[][], mat = m.cloth) {
    const vertices = [],
      uv = [],
      indices = [];
    for (const [i, [y, w, d, z = 0]] of rows.entries())
      for (let j = 0; j <= 24; j++) {
        const a = (j * pi) / 12;
        vertices.push(Math.sin(a) * w, y, z + Math.cos(a) * d);
        uv.push(j / 24, i / (rows.length - 1));
        const n = i * 25 + j;
        if (i && j) indices.push(n - 26, n - 25, n, n - 26, n, n - 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(parent, mat, 0, 0, 0, 1, 1, 1, geo);
  }
  mesh(pelvis, m.cloth, 0, 0, 0, 0.365, 0.262, 0.275, ball);
  suit(spine, [
    [-0.09, 0.15, 0.114],
    [0.02, 0.177, 0.128],
    [0.09, 0.158, 0.115],
    [0.16, 0.17, 0.125],
    [0.28, 0.205, 0.133, -0.01],
    [0.365, 0.228, 0.14, -0.014],
    [0.417, 0.202, 0.11],
    [0.45, 0.102, 0.09],
    [0.5, 0.078, 0.075],
  ]);
  mesh(spine, m.black, 0, 0.042, 0, 0.37, 0.068, 0.302, cyl);
  mesh(spine, m.silver, 0, 0.042, -0.154, 0.083, 0.047, 0.012, round);
  for (let i = 0; i < 4; i++)
    mesh(
      spine,
      m.iron,
      0,
      0.118 + i * 0.036,
      -0.119,
      0.18 + i * 0.024,
      0.029,
      0.032,
      round,
    );
  mesh(spine, m.iron, 0, 0.46, 0, 0.286, 0.068, 0.25, cyl);
  mesh(spine, m.copper, 0, 0.488, 0, 0.26, 0.017, 0.25, cyl);
  // Visor gasket, shell, ear seals and occipital safety band
  mesh(head, m.ivory, 0, 0.132, 0, 0.303, 0.312, 0.329, ball);
  mesh(head, m.black, 0, 0.126, -0.055, 0.312, 0.232, 0.306, ball);
  mesh(head, m.glass, 0, 0.134, -0.072, 0.303, 0.198, 0.306, ball);
  mesh(head, m.ivory, 0, 0.036, -0.058, 0.263, 0.076, 0.272, ball);
  for (const s of [-1, 1]) {
    mesh(head, m.iron, s * 0.088, 0.195, 0.11, 0.024, 0.035, 0.037, round);
    mesh(
      head,
      m.black,
      s * 0.09,
      0.195,
      0.129,
      0.009,
      0.011,
      0.006,
      cyl,
    ).rotation.x = pi / 2;
    for (let j = 0; j < 4; j++)
      mesh(
        head,
        m.iron,
        s * (0.069 + 0.014 * j),
        0.122,
        0.143 - j * 0.011,
        0.007,
        0.038,
        0.011,
        round,
      ).rotation.z = -0.19 * s;
  }
  mesh(head, m.iron, 0, 0.065, 0.127, 0.2, 0.073, 0.056, round);
  mesh(head, m.amber, 0, 0.074, 0.158, 0.118, 0.009, 0.006);
  for (let j = -2; j <= 2; j++)
    mesh(head, m.black, j * 0.018, 0.046, -0.188, 0.009, 0.025, 0.012, round);
  for (let i = 0; i < 6; i++)
    mesh(
      spine,
      m.iron,
      0,
      0.228 + i * 0.019,
      -0.137,
      0.202,
      0.011,
      0.021,
      round,
    );
  mesh(spine, m.black, 0, 0.263, 0.146, 0.314, 0.375, 0.125, round);
  mesh(spine, m.iron, 0, 0.266, 0.206, 0.272, 0.32, 0.068, round);
  mesh(spine, m.copper, 0, 0.286, 0.244, 0.148, 0.23, 0.044, round);
  for (let j = 0; j < 13; j++)
    mesh(
      spine,
      j === 9 ? m.amber : m.black,
      0,
      0.19 + j * 0.016,
      0.267,
      0.141,
      0.006,
      0.007,
    );
  mesh(spine, m.ivory, 0, 0.127, 0.242, 0.188, 0.05, 0.034, round);
  const limbs = [-1, 1].map((s) => {
    mesh(
      head,
      m.iron,
      s * 0.145,
      0.111,
      0,
      0.092,
      0.038,
      0.092,
      cyl,
    ).rotation.z = pi / 2;
    mesh(
      head,
      m.copper,
      s * 0.166,
      0.111,
      0,
      0.065,
      0.012,
      0.065,
      cyl,
    ).rotation.z = pi / 2;
    mesh(spine, m.ivory, s * 0.111, 0.3, 0.249, 0.036, 0.268, 0.043, round);
    mesh(
      spine,
      m.black,
      s * 0.147,
      0.315,
      -0.116,
      0.044,
      0.25,
      0.046,
      round,
    ).rotation.z = -s * 0.22;
    mesh(spine, m.silver, s * 0.136, 0.272, -0.143, 0.05, 0.04, 0.014, round);
    mesh(pelvis, m.black, s * 0.19, 0.032, 0.018, 0.065, 0.118, 0.154, round);
    const thigh = joint(pelvis, "thigh" + s, s * 0.102, 0),
      shin = joint(thigh, "knee" + s, 0, -0.44),
      foot = joint(shin, "boot" + s, 0, -0.44);
    suit(thigh, [
      [-0.45, 0.07, 0.075],
      [-0.39, 0.078, 0.088],
      [-0.33, 0.084, 0.085],
      [-0.27, 0.089, 0.098],
      [-0.24, 0.087, 0.099],
      [-0.2, 0.095, 0.103],
      [-0.11, 0.103, 0.121],
      [0, 0.093, 0.106],
      [0.04, 0.068, 0.085],
    ]);
    mesh(thigh, m.iron, s * 0.072, -0.203, 0, 0.061, 0.17, 0.143, round);
    mesh(thigh, m.copper, s * 0.102, -0.15, 0, 0.006, 0.023, 0.129);
    suit(shin, [
      [-0.44, 0.06, 0.057],
      [-0.313, 0.064, 0.073],
      [-0.235, 0.078, 0.092, 0.014],
      [-0.14, 0.086, 0.09, 0.012],
      [-0.05, 0.071, 0.078],
      [0, 0.068, 0.074],
    ]);
    mesh(shin, m.black, 0, 0, 0, 0.158, 0.176, 0.175, ball);
    mesh(shin, m.iron, 0, -0.015, -0.077, 0.129, 0.161, 0.07, round);
    for (let i = 0; i < 5; i++)
      mesh(shin, m.black, 0, -0.26 - i * 0.027, 0, 0.149, 0.019, 0.16, cyl);
    mesh(shin, m.orange, 0, -0.255, 0, 0.152, 0.026, 0.171, cyl);
    mesh(foot, m.black, 0, 0.01, -0.047, 0.154, 0.15, 0.293, round);
    mesh(foot, m.iron, 0, -0.052, -0.05, 0.163, 0.048, 0.308, round);
    mesh(foot, m.copper, 0, 0.012, 0.099, 0.109, 0.022, 0.016);
    const arm = joint(spine, "arm" + s, s * 0.225, 0.365),
      fore = joint(arm, "elbow" + s, 0, -0.308),
      hand = joint(fore, "hand" + s, 0, -0.26);
    suit(arm, [
      [-0.329, 0.055, 0.059],
      [-0.28, 0.065, 0.069],
      [-0.22, 0.073, 0.075],
      [-0.16, 0.078, 0.078],
      [-0.08, 0.071, 0.076],
      [0.01, 0.078, 0.072],
      [0.057, 0.03, 0.04],
    ]);
    mesh(arm, m.ivory, 0, -0.02, 0, 0.183, 0.205, 0.213, ball);
    mesh(arm, m.black, s * 0.086, -0.023, 0, 0.019, 0.089, 0.112, round);
    for (let j = 0; j < 3; j++)
      mesh(arm, m.ivory, s * 0.097, -0.036 + j * 0.014, 0, 0.006, 0.007, 0.065);
    mesh(arm, m.iron, 0, -0.17, 0, 0.156, 0.014, 0.165, cyl);
    mesh(arm, m.orange, 0, -0.113, 0, 0.165, 0.041, 0.17, cyl);
    mesh(fore, m.black, 0, 0, 0, 0.14, 0.16, 0.15, ball);
    suit(
      fore,
      [
        [-0.267, 0.05, 0.054],
        [-0.18, 0.059, 0.068],
        [-0.066, 0.077, 0.08],
        [0, 0.055, 0.063],
      ],
      m.iron,
    );
    mesh(fore, m.black, 0, -0.137, -0.06, 0.089, 0.12, 0.031, round);
    for (let j = 0; j < 3; j++)
      mesh(fore, m.silver, 0, -0.101 - 0.017 * j, -0.078, 0.064, 0.007, 0.008);
    mesh(fore, m.black, 0, -0.237, 0, 0.127, 0.061, 0.136, cyl);
    mesh(
      fore,
      s === 1 ? m.cyan : m.orange,
      0,
      -0.218,
      0,
      0.13,
      0.013,
      0.139,
      cyl,
    );
    mesh(hand, m.black, 0, -0.046, 0, 0.088, 0.15, 0.113, ball);
    for (let i = 0; i < 4; i++)
      mesh(
        hand,
        m.cloth,
        -s * 0.012,
        -0.122,
        -0.038 + i * 0.026,
        0.032,
        0.096 - 0.01 * Math.abs(i - 1),
        0.027,
        round,
      ).rotation.z = -s * 0.38;
    mesh(hand, m.black, -s * 0.032, -0.056, -0.055, 0.046, 0.077, 0.042, ball);
    return { thigh, shin, foot, arm, fore, hand };
  });
  mesh(spine, m.iron, -0.213, 0.47, 0.032, 0.076, 0.091, 0.087, round);
  mesh(spine, m.amber, -0.213, 0.524, 0.032, 0.059, 0.045, 0.06, cyl);
  // Bind garment and armour sections to a single skinned draw per finish.
  body.updateMatrixWorld(true);
  const pieces = new Map<T.Material, T.BufferGeometry[]>();
  bones.forEach((bone, i) => {
    for (const part of [...bone.children])
      if (part instanceof T.Mesh) {
        const g: T.BufferGeometry = part.geometry.index
          ? part.geometry.toNonIndexed()
          : part.geometry.clone();
        g.applyMatrix4(part.matrixWorld);
        const count = g.attributes.position.count;
        const ids = new Uint16Array(count * 4),
          weights = new Float32Array(count * 4);
        for (let j = 0; j < count; j++) {
          ids[j * 4] = i;
          weights[j * 4] = 1;
          if (bone.name.startsWith("knee") && part.material === m.cloth) {
            const blend =
              0.45 * clamp((g.attributes.position.getY(j) - 0.44) / 0.08);
            ids[j * 4 + 1] = i - 1;
            weights[j * 4] = 1 - blend;
            weights[j * 4 + 1] = blend;
          }
        }
        g.setAttribute("skinIndex", new T.Uint16BufferAttribute(ids, 4));
        g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
        if (!pieces.has(part.material)) pieces.set(part.material, []);
        pieces.get(part.material)!.push(g);
        bone.remove(part);
      }
  });
  const skeleton = new T.Skeleton(bones);
  pieces.forEach((gs, mat) => {
    const skin = new T.SkinnedMesh(mergeGeometries(gs), mat);
    skin.castShadow = true;
    skin.frustumCulled = false;
    body.add(skin);
    skin.bind(skeleton);
    gs.forEach((g) => g.dispose());
  });
  k.glow(spine, -0.213, 0.528, 0.067, 0.37);
  const shadow = k.shadow(root, 1.48, 1.1);
  const contacts = limbs.map(() => k.shadow(root, 0.39, 0.5));
  function pose(
    time: number,
    phase: number,
    speed: number,
    yaw: number,
    look: number,
    bend = 0,
    air = 0,
    lean = 0,
    brace = 0,
  ) {
    const gait = clamp(speed / 0.8),
      wave = Math.sin(phase * pi * 2),
      swing = Math.cos(phase * pi * 2 - 0.19);
    body.rotation.y = yaw;
    const hip =
      0.956 -
      0.047 * gait -
      0.036 * Math.cos(phase * 4 * pi) * gait -
      bend * 0.35;
    pelvis.position.set(-0.024 * wave * gait, hip, 0.09 * bend);
    spine.rotation.set(
      -0.04 - speed * 0.05 - bend * 0.45 - air * 0.64 - lean,
      Math.sin(time * 0.87) * 0.035 - swing * 0.13 * gait,
      -0.033 * wave * gait,
    );
    spine.scale.y = 1 + 0.009 * Math.sin(time * 2.3);
    head.rotation.set(
      0.062 + 0.07 * Math.sin(time * 1.43) + air * 0.3,
      look + swing * 0.088 * gait + 0.12 * Math.sin(time * 0.78),
      0,
    );
    limbs.forEach(({ thigh, shin, foot, arm, fore }, i) => {
      const s = i * 2 - 1,
        t = (phase + 0.5 * i) % 1,
        stance = t < 0.5,
        u = stance ? t * 2 : t * 2 - 1;
      const lift = stance ? 0 : Math.sin(pi * u) ** 2 * (0.128 + speed * 0.026);
      const z =
        (stance ? u - 0.5 : 0.5 - u + Math.sin(2 * pi * u) / pi) * 0.78 * gait +
        0.09 * air * s -
        0.09 * bend;
      const dy = hip - 0.081 - lift * gait - air * (i ? 0.29 : 0.12);
      const flex = Math.acos(clamp(Math.hypot(dy, z) / 0.88));
      thigh.rotation.x = flex - Math.atan2(z, dy);
      shin.rotation.x = -2 * flex;
      foot.rotation.x = -thigh.rotation.x - shin.rotation.x - 0.3 * lift;
      arm.rotation.z = s * (0.117 + 0.36 * air + 0.03 * Math.sin(time * 1.4));
      arm.rotation.x =
        0.43 * swing * gait * s -
        0.125 +
        air * s * 1.23 +
        lean +
        brace * (i ? 1.3 : 1.54);
      fore.rotation.x =
        0.29 +
        speed * 0.13 +
        0.16 * swing * gait * s +
        0.48 * bend +
        brace * (i ? 0.49 : 0.82);
      const c = contacts[i];
      c.position
        .set(s * 0.102 - 0.024 * wave * gait, 0.006, z + 0.09 * bend - 0.045)
        .applyAxisAngle(new T.Vector3(0, 1, 0), yaw);
      c.rotation.z = yaw;
      c.visible = lift * gait < 0.06;
    });
  }
  return { root, pose, shadow, contacts };
}
