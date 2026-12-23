import * as T from "three";

// Keep the silicon at arm's length sharp. Diffuse distant highlights and
// out-of-focus foreground using the depth buffer of the moving camera.
export function lens() {
  const color = new T.WebGLRenderTarget(1, 1, {
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1),
  });
  const halo = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const uniforms = {
    image: { value: color.texture },
    depth: { value: color.depthTexture },
    diffusion: { value: halo.texture },
    stepUV: { value: new T.Vector2() },
    focal: { value: 5 },
    clock: { value: 0 },
  };
  const vertexShader = `
  varying vec2 st;
  void main(){ st=uv;gl_Position=vec4(position.xy,0.,1.); }
  `;
  const common = `
  varying vec2 st;
  uniform sampler2D image,depth,diffusion;
  uniform vec2 stepUV;
  uniform float focal,clock;
  `;
  const gather = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader:
      common +
      `
  void main(){
    vec3 c=vec3(0.);
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) {
      vec3 p=texture2D(image,st+vec2(float(x),float(y))*stepUV*2.).rgb;
      c+=p*p*p;
    }
    gl_FragColor=vec4(c/9.,1.);
  }`,
  });
  const develop = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader:
      common +
      `
  float eyeDistance(vec2 xy){
    return 2.7 / (60.-texture2D(depth,xy).x*59.955);
  }
  void main(){
    vec3 center=texture2D(image,st).rgb;
    float depthHere=eyeDistance(st);
    float coc=smoothstep(.23,.95,abs(1.-focal/depthHere));
    vec2 delta=vec2(1.,0.);
    vec3 bloom=vec3(0.);
    vec3 accum=center;
    float count=1.;
    mat2 rotate=mat2(-.737,.675,-.675,-.737);
    for(int i=0;i<9;i++){
      float radius=sqrt((float(i)+.5)/9.);
      vec2 disk=radius*stepUV*delta;
      vec3 q=texture2D(diffusion,st+disk*26.).rgb;
      bloom+=q;
      if(coc>.025){
        vec2 tap=st+disk*3.8*coc;
        float w=smoothstep(.4,.87,eyeDistance(tap)/depthHere);
        accum+=w*texture2D(image,tap).rgb;
        count+=w;
      }
      delta=rotate*delta;
    }
    vec3 c=mix(center,accum/count,coc*.93);
    c+=bloom*.06+texture2D(diffusion,st).rgb*.105;
    vec2 vignette=st*(1.-st);
    c*=.62+.38*pow(16.*vignette.x*vignette.y,.42);
    c=c*(1.18-.19*c);
    float grain=fract(52.982*fract(.06711*gl_FragCoord.x+.00584*gl_FragCoord.y+floor(clock*18.)*.22));
    gl_FragColor=vec4(c+(grain-.5)*.019,1.);
  }`,
  });
  const screen = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), gather);
  quad.frustumCulled = false;
  screen.add(quad);
  return {
    resize(w: number, h: number) {
      color.setSize(w, h);
      halo.setSize(Math.ceil(w / 6), Math.ceil(h / 6));
      uniforms.stepUV.value.set(1 / w, 1 / h);
    },
    render(
      gl: T.WebGLRenderer,
      scene: T.Scene,
      camera: T.Camera,
      focus: number,
      t: number,
    ) {
      uniforms.focal.value = focus;
      uniforms.clock.value = t;
      gl.setRenderTarget(color);
      gl.render(scene, camera);
      quad.material = gather;
      gl.setRenderTarget(halo);
      gl.render(screen, cam);
      quad.material = develop;
      gl.setRenderTarget(null);
      gl.render(screen, cam);
    },
    dispose() {
      color.dispose();
      halo.dispose();
      gather.dispose();
      develop.dispose();
      quad.geometry.dispose();
    },
  };
}
