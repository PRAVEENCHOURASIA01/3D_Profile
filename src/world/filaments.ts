import {
  AdditiveBlending,
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
} from "three";

// Three bundles of fine bonding wire. A ribbon's projected width grows out
// of the focus plane, with a weaker core to conserve apparent brightness.
const vertexShader = `
attribute vec3 variant;
varying float edge,arc,blur,intensity,phase,distanceToEye;
vec3 filament(float along) {
 float band=variant.x;
 float splay=variant.y;
 float q=variant.z;
 float a=along*.39;
 vec2 curve=vec2(1.42*sin(a*.49+.54),.19*sin(a));
 float lobe=sin(a+q*.34);
 curve+=vec2((band-1.)*.96,-.93+abs(band-1.)*.68);
 curve+=vec2(.38*splay+.15*lobe,.15*splay+.22*cos(a*1.64+q*.21));
 curve.y+=.49*band*sin(a*.66+band*.46);
 return vec3(curve,-along);
}
void main(){
 arc=uv.x*45.-6.;
 phase=variant.z;
 vec4 here=modelViewMatrix*vec4(filament(arc),1.);
 vec4 next=modelViewMatrix*vec4(filament(arc+.025),1.);
 distanceToEye=-here.z;
 vec2 tangent=next.xy*here.z-here.xy*next.z;
 vec2 lateral=normalize(vec2(-tangent.y,tangent.x));
 blur=clamp(abs(1./max(.2,-here.z)-.22)*.75,0.,1.);
 intensity=.32+.68*fract(phase*143.456);
 edge=uv.y*2.-1.;
 here.xy+=lateral*edge*(.014+.021*intensity+.048*blur);
 gl_Position=projectionMatrix*here;
}`;
const fragmentShader = `
uniform float clock,strength;
uniform vec3 hue;
varying float edge,arc,blur,intensity,phase,distanceToEye;
void main(){
 float dist=abs(edge);
 float aa=max(fwidth(edge)*.58,.026);
 float core=aa+.004+.27*blur;
 float halo=exp(-4.4*dist);
 float hot=exp(-dist/core)*.035/core;
 float pulse=pow(max(0.,cos(arc*.56+phase*1.1-clock*2.8)),23.);
 float amp=(.36+pulse*3.9)*intensity;
 vec3 light=mix(hue,vec3(1.,.81,.5),hot*.72);
 float fog=(1.-smoothstep(4.,22.,distanceToEye))*smoothstep(.14,.86,distanceToEye);
 gl_FragColor=vec4(light,clamp((hot+.17*halo)*amp*fog*strength,0.,1.));
 #include <colorspace_fragment>
}`;
export function filaments() {
  const strip = new PlaneGeometry(1, 1, 250);
  const geo = new InstancedBufferGeometry();
  geo.setIndex(strip.index);
  geo.setAttribute("position", strip.attributes.position);
  geo.setAttribute("uv", strip.attributes.uv);
  const samples = [];
  for (let i = 0; i < 48; i++)
    samples.push(
      Math.floor(i / 16),
      (i % 16) / 16 - 0.5,
      Math.sin(i * 42.785) * 4,
    );
  geo.setAttribute(
    "variant",
    new InstancedBufferAttribute(new Float32Array(samples), 3),
  );
  geo.instanceCount = 48;
  const uniforms = {
    strength: { value: 0 },
    clock: { value: 0 },
    hue: { value: new Color("#ff9845") },
  };
  const mat = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    blending: AdditiveBlending,
    side: DoubleSide,
    transparent: true,
    forceSinglePass: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new Mesh(geo, mat);
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;
  return {
    mesh,
    uniforms,
    dispose() {
      geo.dispose();
      strip.dispose();
      mat.dispose();
    },
  };
}
