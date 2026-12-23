import {
  AdditiveBlending,
  Color,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
} from "three";

// Subtle shafts of light over the distant set, independent of camera travel.
export function atmosphere() {
  const uniforms = {
    emitter: { value: new Vector2() },
    time: { value: 0 },
    aspect: { value: 1 },
    tint: { value: new Color() },
    power: { value: 0 },
    mode: { value: 0 },
  };
  const geo = new PlaneGeometry(2, 2);
  const mat = new ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    transparent: true,
    blending: AdditiveBlending,
    vertexShader: `varying vec2 screen;
 void main(){screen=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `
 varying vec2 screen;
 uniform vec2 emitter;
 uniform vec3 tint;
 uniform float time,aspect,power,mode;
 float hash(vec2 v){
 vec3 x=fract(v.xyx*vec3(.1031,.103,.0973));
 x+=dot(x,x.yzx+33.33);
 return fract((x.x+x.y)*x.z);
 }
 float noise(vec2 p){
 vec2 k=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(k),hash(k+vec2(1,0)),u.x),mix(hash(k+vec2(0,1)),hash(k+vec2(1)),u.x),u.y);
 }
 void main(){
 vec2 v=(screen-emitter)*vec2(aspect,1.);
 float a=atan(v.x,-v.y);
 float d=length(v);
 float shadow=noise(vec2(a*11.+.14*sin(time*.6),time*.081));
 float mask=.5*shadow+.25*noise(vec2(a*39.,time*.083));
 float fog=noise(v*vec2(4.,6.)+time*vec2(.055,-.027))+.35*noise(v*21.-time*.096);
 float energy=mask*exp(-4.*d)*.38 + .34*exp(-d*12.);
 if(mode==1.){
 float scan=abs(v.x*.25+v.y+.19*sin(time*.66));
 energy=exp(-scan*32.)*exp(-8.*d)*.34;
 }else if(mode==4.||mode==2.){
 float caustic=sin(42.*v.x+v.y*8.+time*.6)+.68*cos(51.*v.x-time*.93);
 energy*=.45;
 energy+=.08*max(0.,caustic)*exp(-d*3.);
 }else if(mode==3.){
 energy*=smoothstep(-.06,.08,-v.x)*exp(-v.y*v.y*275.);
 }
 gl_FragColor=vec4(tint,energy*fog*power);
 #include <colorspace_fragment>
 }`,
  });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;
  return {
    mesh,
    uniforms,
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
