import { filaments } from "./filaments";
import {
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Object3D,
  ShaderMaterial,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Recessed stacks wrap around the optical axis. Instance transforms are
// non-uniform so normals must follow the inverse transpose of the basis.
const vertexShader = `
varying vec3 N;
varying vec3 P;
varying float alloy;
void main(){
 vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
 mat3 basis=mat3(modelMatrix*instanceMatrix);
 vec3 scale2=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
 N=normalize(basis*(normal/scale2));
 P=world.xyz;
 alloy=instanceColor.r;
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const fragmentShader = `
varying vec3 N;
varying vec3 P;
varying float alloy;
uniform float clock, strength;
uniform vec3 lightColor;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
void main(){
 vec3 V=cameraPosition-P;
 float depth=length(V);
 V/=depth;
 vec3 n=normalize(N);
 vec3 r=reflect(-V,n);
 float grazing=1.-abs(dot(n,V));
 float grain=hash(floor(P.xy*vec2(800.,2500.))+floor(P.z*600.));
 float hairline=.72+.28*hash(vec2(floor(P.y*480.),floor(P.x*2.)));
 float varnish=.25+.75*hairline;
 // Area lights reflected in the rolled edge and brushed contact.
 float key=pow(max(0.,dot(r,normalize(vec3(.4,.31,-.8)))),7.);
 float slot=exp(-24.*abs(r.y-r.z*.51+.14));
 float top=pow(max(0.,r.y),4.);
 float strip=exp(-23.*abs(r.x+.11));
 float spec=.015+top*.22+slot*.46+key*1.6+strip*.42;
 vec3 bronze=mix(vec3(.13,.13,.12),lightColor,alloy);
 vec3 color=bronze*spec*(.35+grazing*1.6)*varnish;
 float lip=1.-smoothstep(.84,.999,max(max(abs(n.x),abs(n.z)),abs(n.y)));
 color+=lightColor*lip*(.06+.67*key)*(.34+.66*alloy);
 float ribbon=pow(max(0.,cos(.89*P.z+clock*.83)),8.);
 color+=lightColor*(.13+grazing*.16)*ribbon*alloy;
 color+=grain*.009;
 color=mix(color*.47,lightColor*.29,1.-exp(-.0025*depth*depth));
 float feather=smoothstep(.02,.95,depth)*(1.-smoothstep(6.,16.,depth));
 gl_FragColor=vec4(color,strength*feather*.53);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export function passage() {
  const root = new Group(),
    wires = filaments();
  root.add(wires.mesh);
  const uniforms = {
    clock: { value: 0 },
    strength: { value: 0 },
    lightColor: { value: new Color() },
  };
  const foil = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
  });
  const parts: Array<[Matrix4, number]> = [];
  const jig = new Object3D();
  function plate(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: number,
    roll = 0,
  ) {
    jig.position.set(x, y, z);
    jig.scale.set(w, h, d);
    jig.rotation.z = roll;
    jig.updateMatrix();
    parts.push([jig.matrix.clone(), finish]);
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 94; j++) {
      const z = -j * 0.345 - 1.3;
      const opening =
        2.14 + 0.25 * Math.cos(z * 0.5) + 0.25 * Math.sin(z * 0.32 * side);
      const roll = -side * (0.095 + 0.075 * Math.cos(z * 0.28));
      plate(
        (opening + 1.02) * side,
        1,
        z,
        2.08,
        8.5,
        0.215,
        j % 8 === 0 ? 0.72 : 0.22,
        roll,
      );
      plate((opening - 0.04) * side, 1, z, 0.07, 8.43, 0.14, 0.84, roll);
      for (let step = 0; step < 3; step++) {
        plate(
          (opening + 0.08) * side,
          -0.45 + step * 0.093,
          z,
          0.48,
          0.041,
          0.243,
          0.89,
          roll,
        );
      }
    }
  }
  const g = new RoundedBoxGeometry(1, 1, 1, 1, 0.076);
  const plates = new InstancedMesh(g, foil, parts.length);
  parts.forEach(([mat, gold], i) => {
    plates.setMatrixAt(i, mat);
    plates.setColorAt(i, new Color(gold, gold, gold));
  });
  plates.renderOrder = 1;
  plates.frustumCulled = false;
  root.add(plates);
  return {
    root,
    wires,
    uniforms,
    dispose() {
      wires.dispose();
      plates.dispose();
      foil.dispose();
      g.dispose();
    },
  };
}
