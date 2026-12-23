import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const V = T.Vector3,
  pi = Math.PI;
export function map(
  size: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d")!);
  const t = new T.CanvasTexture(canvas);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
export function kit() {
  let seed = 872;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const brushed = map(512, (c) => {
    c.fillStyle = "#ccc";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 22000; i++) {
      c.fillStyle = "rgba(28,20,11," + rand() * 0.23 + ")";
      c.fillRect(rand() * 512, rand() * 512, rand() * 46, rand() * 1.2);
    }
    for (let i = 0; i < 600; i++) {
      c.fillStyle = "rgba(255,251,214,.26)";
      c.fillRect(rand() * 512, rand() * 512, rand() * 12, 1);
    }
  });
  brushed.anisotropy = 4;
  const weave = map(128, (c) => {
    c.fillStyle = "#999";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 128; i += 3) {
      c.fillStyle = "#ddd";
      c.fillRect(i, 0, 1, 128);
      c.fillRect(0, i, 128, 1);
    }
  });
  weave.repeat.set(3, 3);
  const metal = (color: string, m = 0.72, r = 0.45, tex = brushed) =>
    new T.MeshStandardMaterial({
      color,
      metalness: m,
      roughness: r,
      map: tex,
      roughnessMap: tex,
      bumpMap: tex,
      bumpScale: 0.002,
    });
  const light = (color: string) =>
    new T.MeshBasicMaterial({ color, toneMapped: false });
  const mat = {
    black: metal("#13191f", 0.4, 0.83),
    mask: metal("#193336", 0.52, 0.64),
    iron: metal("#44535a"),
    silver: metal("#b4c1c4", 0.82, 0.38),
    copper: metal("#eb8b54", 0.78, 0.46),
    gold: metal("#e8aa52", 0.8, 0.42),
    ivory: metal("#fff6da", 0.23, 0.52),
    cloth: metal("#323942", 0.12, 0.92, weave),
    orange: metal("#f87921", 0.24, 0.63),
    glass: metal("#132733", 0.89, 0.14),
    blue: metal("#296883", 0.65, 0.24),
    amber: light("#ffb34a"),
    white: light("#fff5db"),
    cyan: light("#88efff"),
    red: light("#ff502a"),
  };
  const box = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
    ball = new T.SphereGeometry(0.5, 24, 16),
    cyl = new T.CylinderGeometry(0.5, 0.5, 1, 28);
  const halo = map(128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.24, "#ffffff55");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const glow = (
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    size: number,
    color = "#ff9025",
    opacity = 0.55,
  ) => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        color,
        opacity,
        map: halo,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    s.scale.setScalar(size);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  };
  function mesh(
    parent: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    geo: T.BufferGeometry = box,
  ) {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  function shadow(parent: T.Object3D, w: number, d: number) {
    const s = mesh(
      parent,
      new T.MeshBasicMaterial({
        map: halo,
        transparent: true,
        color: 0,
        opacity: 0.94,
        depthWrite: false,
      }),
      0,
      0.009,
      0,
      w,
      d,
      1,
      new T.PlaneGeometry(),
    );
    s.rotation.x = -pi / 2;
    return s;
  }
  return { mat, box, round, ball, cyl, mesh, glow, shadow, rand };
}
export type Kit = ReturnType<typeof kit>;
// Batch rigid hardware by geometry and finish, retaining local transforms.
export function batch(parent: T.Group) {
  const sets = new Map<string, T.Mesh<T.BufferGeometry, T.Material>[]>();
  for (const o of parent.children)
    if (o instanceof T.Mesh && !o.material.transparent) {
      const key = o.geometry.uuid + o.material.uuid;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key)!.push(o);
    }
  for (const list of sets.values())
    if (list.length > 1) {
      const inst = new T.InstancedMesh(
        list[0].geometry,
        list[0].material,
        list.length,
      );
      list.forEach((o, i) => {
        o.updateMatrix();
        inst.setMatrixAt(i, o.matrix);
        parent.remove(o);
      });
      inst.receiveShadow = true;
      parent.add(inst);
    }
}
export function lighting(scene: T.Scene, renderer: T.WebGLRenderer) {
  const studio = new T.Scene();
  studio.background = new T.Color("#404b55");
  for (const [x, y, z, w, h, color, intensity] of [
    [0, 7, 0, 12, 4, 0xb3dafe, 4],
    [-7, 3, -4, 2, 7, 0xffc793, 7],
    [6, 4, -3, 2, 8, 0xd1faff, 10],
    [2, 2, 7, 6, 2, 0xffefe0, 2],
    [-4, -3, 0, 2, 8, 0xff7c32, 2],
  ]) {
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(intensity),
        side: T.DoubleSide,
      }),
    );
    plane.position.set(x, y, z);
    plane.lookAt(0, 0, 0);
    studio.add(plane);
  }
  const pm = new T.PMREMGenerator(renderer);
  const env = pm.fromScene(studio, 0.035, 0.1, 30, { size: 128 });
  scene.environment = env.texture;
  pm.dispose();
  const key = new T.DirectionalLight("#ffe6c7", 2.45);
  key.position.set(-4, 7, 3);
  key.name = "key";
  key.castShadow = true;
  key.shadow.bias = -0.00035;
  key.shadow.normalBias = 0.008;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -3,
    right: 3,
    top: 3,
    bottom: -3,
    near: 0.1,
    far: 24,
  });
  key.shadow.camera.updateProjectionMatrix();
  scene.add(key.target);
  const rim = new T.DirectionalLight("#b9e7ff", 3);
  rim.position.set(4, 4, -6);
  scene.add(key, rim, new T.HemisphereLight("#ceeaff", "#623a25", 0.68));
  return () => {
    key.shadow.dispose();
    env.dispose();
    dispose(studio);
  };
}
export function dispose(root: T.Object3D) {
  const used = new Set<{ dispose: () => void }>();
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Sprite || o instanceof T.Points) {
      if (o instanceof T.InstancedMesh) used.add(o);
      if (o instanceof T.SkinnedMesh) used.add(o.skeleton);
      used.add(o.geometry);
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        used.add(m);
        for (const v of Object.values(m))
          if (v instanceof T.Texture) used.add(v);
      }
    }
  });
  used.forEach((v) => v.dispose());
}
