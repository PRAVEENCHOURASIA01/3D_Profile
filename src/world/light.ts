import {
  AdditiveBlending,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  Group,
  Points,
  ShaderMaterial,
  Vector3,
} from "three";

// Optical paths are measured in plate coordinates, then reprojected to a
// camera-facing volume. Z determines perspective and circle of confusion.
const paths = [
  [
    [0.395, 1.056, 1],
    [0.493, 0.887, 1.9],
    [0.482, 0.793, 2.8],
    [0.51, 0.727, 4.3],
    [0.61, 0.685, 7],
    [0.678, 0.65, 11],
    [0.697, 0.61, 14],
    [0.76, 0.587, 21],
  ],
  [
    [0.534, 0.402, 6],
    [0.634, 0.354, 8],
    [0.727, 0.303, 10],
    [0.863, 0.247, 13],
  ],
  [
    [0.21, 1.042, 1],
    [0.423, 0.844, 2],
    [0.529, 0.739, 4],
    [0.676, 0.718, 6],
    [0.75, 0.662, 8],
    [0.808, 0.585, 10],
    [0.896, 0.515, 14],
  ],
  [
    [0.679, 0.447, 4],
    [0.709, 0.479, 5],
    [0.76, 0.51, 7],
    [0.8, 0.514, 8],
  ],
  [
    [0.618, 0.885, 3.7],
    [0.65, 0.774, 5.2],
    [0.687, 0.668, 7.6],
    [0.733, 0.551, 10],
  ],
  [
    [0.967, 1.06, 1],
    [0.891, 0.814, 2.5],
    [0.839, 0.708, 4.6],
    [0.782, 0.631, 8],
    [0.745, 0.585, 15],
  ],
];
export const curves = paths.map(
  (points) =>
    new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))),
);
const vertexShader = `
attribute float size;
attribute float seed;
uniform float t,px,speed;
uniform vec3 tint;
varying vec3 hue;
varying float opacity,defocus;
void main(){
 vec3 pos=position;
 #ifdef DUST
 pos.z=cameraPosition.z-mod(t*.38+seed*22.+max(0.,-cameraPosition.z)*.36,22.);
 pos.x+=.3*sin(t*.33+seed*124.);
 pos.y+=.25*cos(t*.41+seed*336.);
 #endif
 vec4 p=modelViewMatrix*vec4(pos,1.);
 float z=max(.05,-p.z);
 gl_Position=projectionMatrix*p;
 float blur=abs(1./z-1./5.);
 defocus=smoothstep(.15,1.,blur);
 #ifdef DUST
 float beam=exp(-.095*pow(abs(pos.x-pos.y*.42-1.8),2.));
 float light=.22+.78*pow(.5+.5*cos(t*.94+seed*640.),2.);
 opacity=(.06+beam*.86)*light*smoothstep(.32,1.65,z)*(1.-defocus*.66);
 gl_PointSize=px*clamp(size*(1.+blur*8.),1.,56.);
 #else
 opacity=seed;
 gl_PointSize=px*size;
 #endif
 hue=tint;
}`;
const fragmentShader = `
varying vec3 hue;
varying float opacity,defocus;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r=length(p);
 if(r>1.)discard;
 #ifdef DUST
 float hot=exp(-r*r*5.);
 float iris=(1.-smoothstep(.36,.94,r))*.32;
 float radiance=mix(hot,iris,defocus);
 #else
 float radiance=exp(-r*5.)+1.7*exp(-r*r*320.);
 #endif
 gl_FragColor=vec4(hue,opacity*radiance);
 #include <colorspace_fragment>
}`;
function lights(count: number, dust: boolean) {
  const points = new BufferGeometry();
  const positions = new Float32BufferAttribute(new Float32Array(count * 3), 3);
  const sizes = new Float32BufferAttribute(new Float32Array(count), 1);
  const seeds = new Float32BufferAttribute(new Float32Array(count), 1);
  let seed = 2467;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    positions.setXYZ(i, (rand() - 0.5) * 29, (rand() - 0.5) * 16, -rand() * 22);
    sizes.setX(i, 0.65 + rand() ** 3 * 3.5);
    seeds.setX(i, rand());
  }
  points.setAttribute("position", positions);
  points.setAttribute("size", sizes);
  points.setAttribute("seed", seeds);
  const uniforms = {
    px: { value: 1 },
    t: { value: 0 },
    tint: { value: new Color() },
  };
  const mat = new ShaderMaterial({
    defines: dust ? { DUST: 1 } : {},
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    depthTest: dust,
  });
  const group = new Points(points, mat);
  group.frustumCulled = false;
  group.renderOrder = dust ? 2 : 3;
  return {
    group,
    uniforms,
    positions,
    sizes,
    seeds,
    dispose() {
      points.dispose();
      mat.dispose();
    },
  };
}
export function lightField() {
  const root = new Group();
  const dust = lights(1750, true);
  const pulse = lights(132, false);
  root.add(dust.group, pulse.group);
  return {
    root,
    dust,
    pulse,
    dispose() {
      dust.dispose();
      pulse.dispose();
    },
  };
}
