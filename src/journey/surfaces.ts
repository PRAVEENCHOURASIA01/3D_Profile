import * as T from "three";

// Etch at texture resolution, then let mip maps filter subpixel copper at grazing angles.
function paint(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  draw(c);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}
export function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function etching(die: boolean) {
  const rand = random(die ? 407 : 11);
  return paint(1024, (c) => {
    c.fillStyle = "#151619";
    c.fillRect(0, 0, 1024, 1024);
    if (die) {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const dx = x * 64 + 3,
            dy = y * 64 + 3;
          const a = rand() * 360;
          c.fillStyle = "hsl(" + a + ",26%,23%)";
          c.fillRect(dx, dy, 58, 58);
          for (let i = 0; i < 11; i++) {
            c.fillStyle =
              i % 4 === 0
                ? "#c99357"
                : "hsl(" + a + ",25%," + (29 + rand() * 44) + "%)";
            c.fillRect(dx + 2, dy + 2 + 5 * i, 54, 2);
          }
          c.fillStyle = "#06090b88";
          c.fillRect(dx + 29, dy, 4, 58);
        }
    }
    for (let b = 0; b < 8; b++) {
      const x = b * 128,
        level = rand() * 510 + 90;
      for (let l = 0; l < 8; l++) {
        const u = x + l * 11,
          v = level - l * 5;
        c.beginPath();
        c.moveTo(u, -4);
        c.lineTo(u, v);
        c.lineTo(u + 34, v + 34);
        c.lineTo(u + 34, v + 221);
        c.lineTo(u, v + 255);
        c.lineTo(u, 1028);
        c.lineWidth = 6;
        c.strokeStyle = "#090c0e";
        c.stroke();
        c.lineWidth = 3;
        c.strokeStyle = rand() > 0.5 ? "#b77a45" : "#605343";
        c.stroke();
        c.strokeStyle = "#ffc382";
        c.lineWidth = 0.9;
        c.stroke();
        for (const k of [34, 220]) {
          c.fillStyle = "#ba9666";
          c.beginPath();
          c.arc(u + 34, v + k, 4, 0, 2 * Math.PI);
          c.fill();
          c.fillStyle = "#100e0c";
          c.fillRect(u + 33, v + k - 1, 2, 2);
        }
      }
      for (let i = 0; i < 10; i++) {
        const y = i * 99 + Math.round(rand() * 30);
        if (y > level - 80 && y < level + 270) continue;
        c.fillStyle = "#05070a";
        c.fillRect(x + 91, y - 3, 26, 64);
        c.fillStyle = "#68696b";
        c.fillRect(x + 93, y, 21, 55);
        c.fillStyle = "#141516";
        c.fillRect(x + 92, y + 11, 23, 33);
      }
    }
  });
}
function identity() {
  return paint(512, (c) => {
    c.fillStyle = "#0e1013";
    c.fillRect(0, 0, 512, 512);
    c.translate(48, 83);
    c.scale(7, 7);
    c.fillStyle = "#ffdda4";
    c.fill(
      new Path2D(
        "M2 6h18c18 0 18 21 1 21h-8v11q0 3 6 3v1H2v-1q5 0 5-3V10Q7 7 2 7zm11 2v17h6c10 0 11-17 0-17Z",
      ),
      "evenodd",
    );
    c.fill(
      new Path2D(
        "M51 8v12h-1C46 4 28 7 28 25c0 17 14 21 23 9l1 1C42 51 21 43 21 26 21 11 34 5 46 10l3 1Z",
      ),
    );
    c.beginPath();
    c.arc(55, 40, 2.5, 0, 2 * Math.PI);
    c.fill();
    c.resetTransform();
    c.textAlign = "center";
    c.font = "19px monospace";
    c.fillText("P C   /   0 1", 256, 465);
  });
}
const sky = /*glsl*/ `
uniform float time, cold, focus;
uniform vec3 sun;
uniform sampler2D horizon;
vec3 air(vec3 dir){
 float falloff=length(dir-sun);
 vec2 st=dir.xy/max(.4,-dir.z)-sun.xy;
 vec2 skyCoord=clamp(vec2(.79,.67)+st*vec2(.51,.79),.001,.999);
 vec3 base=texture2D(horizon,skyCoord).rgb;
 vec3 tone=mix(vec3(1.,.56,.28),vec3(.28,.74,1.),cold);
 float angle=atan(st.y,st.x);
 float rays=.7+.16*sin(38.*angle+time*.15)+.1*sin(60.*angle-time*.08)+.08*cos(105.*angle);
 vec3 film=mix(base,base.rrr*tone,cold);
 return film*.58 + vec3(.022,.031,.044) + tone*(.10+.29*exp(-falloff*4.)*rays)
    + mix(vec3(1.,.85,.6),vec3(.76,.96,1.),cold)*1.4*exp(-falloff*34.);
}
`;
const vertexShader = /*glsl*/ `
varying vec3 world, norm;
varying vec2 coord;
void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 im=mat3(instanceMatrix);
    n=im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
  #endif
  world=(modelMatrix*p).xyz;
  norm=normalize(inverseTransformDirection(normalMatrix*n,viewMatrix));
  coord=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
// Light strips in reflection space give the brushed edges a continuous highlight
// as the eye passes each pair of fins. Shading values below are display-referred.
const fragmentShader = /*glsl*/ `
varying vec3 world,norm;
varying vec2 coord;
uniform vec3 tint;
uniform sampler2D grain,board,die,stamp;
uniform float kind,gloss,lum;
${sky}
void main(){
 vec3 eye=cameraPosition-world;
 float d=length(eye);
 vec3 v=normalize(eye);
 vec3 n=normalize(norm);
 vec3 viewSky=air(-v);
 if(kind==9.){gl_FragColor=vec4(viewSky,1.);return;}
 vec3 pos=world;
 vec3 light=mix(vec3(1.,.64,.34),vec3(.38,.81,1.),cold);
 vec2 plane=pos.xz;
 vec2 localUV=coord;
 if(kind==1.)localUV=plane*vec2(.142,.119);
 vec2 rub=vec2(pos.x+pos.z,pos.y+pos.z*.4);
 float scratch=texture2D(grain,rub*vec2(.013,.48)).r-.5;
 float noise=texture2D(grain,rub*.26).r-.5;
 float aged=texture2D(grain,rub*.009).r-.5;
 float polish=clamp(gloss+scratch*.22+noise*.2+aged*.13,.0,1.);
 n=normalize(n+vec3(noise,scratch,0.)*.022);
 vec3 ref=reflect(-v,n);
 float rim=pow(1.-abs(dot(n,v)),3.);
 float key=max(0.,dot(n,normalize(vec3(.45,.92,.33))));
 float back=max(0.,dot(n,sun));
 float side=max(0.,dot(n,vec3(-.84,.34,-.39)));
 vec3 paint=tint;
 vec3 emit=vec3(0.);
 vec3 env=texture2D(horizon,vec2(.72,.52)+ref.xy*.46).rgb;
 float bands=pow(.5+.5*cos(ref.x*18.+ref.z*7.),9.)*smoothstep(.0,.5,ref.y);
 float strip=pow(max(0.,dot(ref,normalize(vec3(-.62,.5,.45)))),14.);
 float strip2=pow(max(0.,dot(ref,normalize(vec3(.76,.55,-.41)))),35.);
 vec3 refl=env*env*light*.8+bands*vec3(.21,.27,.34)+
    vec3(.71,.82,.94)*strip*.83 + strip2*light*1.7 +
    pow(max(0.,dot(ref,sun)),28.)*light*1.9;
 float occlusion=1.;
 if(kind==1.||kind==2.||kind==3.){
   vec3 etch=kind==3.?texture2D(die,localUV).rgb:texture2D(board,localUV).rgb;
   paint*=etch*(kind==1.?1.05:1.9);
   polish*=.31+etch.r*.83;
   if(kind==1.){
     float path=pos.x-.38*sin(pos.z*.36);
     float reflection=exp(-abs(v.x+sun.x)*5.)*(.55+noise*.48+aged*.49);
     refl+=reflection*light*1.6;
     occlusion=.13+.87*(1.-smoothstep(1.4,3.7,abs(pos.x)));
     vec2 base=vec2(pos.x-1.78,mod(pos.z+13.25,16.)-8.);
     occlusion*=.09+.91*smoothstep(.91,1.65,length(base));
     occlusion*=1.-.53*exp(-length((base-vec2(-.14,1.1))*vec2(1.36,.53)));
     float line=exp(-abs(path)*24.)+.14*exp(-abs(path)*3.);
     float flow=pow(.5+.5*cos(pos.z*.82+time*2.1),12.);
     emit+=line*(.26+1.9*flow)*vec3(1.,.49,.19);
   } else if(kind==3.) {
     vec3 wafer=.55+.45*cos(vec3(1.,3.,5.)+dot(v,n)*28.+coord.x*1.6+coord.y*4.);
     emit=etch*(wafer+.35)*(.21+.51*focus);
     refl+=wafer*.25;
   }
 }else if(kind==4.){
    vec3 logo=texture2D(stamp,coord).rgb;
    paint=logo;emit=logo*logo*(.64+.28*focus);
 }else if(kind==5.){
    float z=length(coord-.5)*2.;
    vec3 spectral=.5+.5*cos(vec3(3.,5.,7.)+z*12.+ref.x*2.);
    emit=vec3(.14,.37,.54)*(.2+z*.66)*spectral;
    refl*=spectral+.26;
    emit+=vec3(.54,.86,1.)*pow(max(0.,dot(ref,normalize(vec3(-.23,.68,.72)))),140.);
    emit+=vec3(.27,.59,.91)*pow(max(0.,dot(ref,normalize(vec3(-.58,.3,.76)))),60.);
    emit+=vec3(.06,.16,.31)*pow(.5+.5*cos(z*75.),13.);
    emit*=.13+.87*smoothstep(.08,.45,z);
 }else if(kind==6.){
    emit=mix(vec3(1.,.67,.32),vec3(.44,.89,1.),cold)*(lum+focus*.28);
 }else if(kind==7.){
    paint*=.48+.52*texture2D(board,vec2((pos.x+pos.z)*.26,pos.y*.25)).rgb;
 }
 float halation=pow(max(0.,dot(-v,sun)),8.);
 float distanceFade=smoothstep(1.,12.,d);
 vec3 albedo=paint*(.17+key*.55+side*.15+back*light*1.1);
 vec3 lit=albedo*(.92+noise*.16+scratch*.15+aged*.21)+emit+
   refl*polish*(.27+rim*1.12)*mix(vec3(1.),paint,.46)
   + rim*light*(.07+.72*halation)*polish;
 lit*=occlusion;
 if(kind!=1.) lit*=.5+.5*smoothstep(.0,.85,pos.y);
 float fog=1.-exp(-pow(max(0.,d-5.)*.056,1.85));
 lit=mix(lit,viewSky,fog);
 lit+=halation*light*distanceFade*.15;
 gl_FragColor=vec4(lit,1.);
}`;

export function surfaces(fail: () => void) {
  const rand = random(796);
  const grain = paint(256, (c) => {
    const data = c.createImageData(256, 256);
    for (let i = 0; i < data.data.length; i += 4) {
      data.data[i] = Math.floor(rand() * 255);
      data.data[i + 3] = 255;
    }
    c.putImageData(data, 0, 0);
  });
  // Use the poster's same-origin request mode so the preload is reused.
  const photo = new Image();
  const horizon = new T.Texture(photo);
  photo.onload = () => {
    horizon.needsUpdate = true;
  };
  photo.onerror = fail;
  photo.src =
    innerWidth > 780 ? "/film/landing.webp" : "/film/landing-small.webp";
  const maps = {
    grain,
    board: etching(false),
    die: etching(true),
    stamp: identity(),
    horizon,
  };
  const uniforms = {
    time: { value: 0 },
    cold: { value: 0 },
    focus: { value: 0 },
    sun: { value: new T.Vector3() },
    ...Object.fromEntries(
      Object.entries(maps).map(([key, value]) => [key, { value }]),
    ),
  };
  function finish(color: string, gloss: number, kind = 0, lum = 0) {
    const tint = new T.Color(color).convertLinearToSRGB();
    return new T.ShaderMaterial({
      uniforms: {
        ...uniforms,
        tint: { value: tint },
        kind: { value: kind },
        gloss: { value: gloss },
        lum: { value: lum },
      },
      vertexShader: "#include <common>\n" + vertexShader,
      fragmentShader,
      side: kind === 9 ? T.BackSide : T.FrontSide,
    });
  }
  const materials = {
    black: finish("#12161b", 0.49),
    iron: finish("#303744", 0.72),
    graphite: finish("#252933", 0.5, 7),
    gold: finish("#cc8d50", 1),
    copper: finish("#99532e", 0.94),
    nickel: finish("#a09b91", 0.86),
    board: finish("#a6998d", 0.92, 2),
    die: finish("#fecc9f", 1, 3),
    face: finish("#efdbc5", 0.7, 4),
    glass: finish("#091824", 0.97, 5),
    hot: finish("#88735f", 0.88, 6, 0.86),
    dim: finish("#332516", 0.67, 6, 0.35),
    ground: finish("#84766c", 0.91, 1),
    sky: finish("#ffffff", 0, 9),
  };
  return {
    materials,
    uniforms,
    dispose() {
      photo.onload = photo.onerror = null;
      Object.values(maps).forEach((m) => m.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    },
  };
}
export type Finishes = ReturnType<typeof surfaces>["materials"];
