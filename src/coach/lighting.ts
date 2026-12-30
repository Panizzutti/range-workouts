import { DoubleSide, ShaderMaterial, Vector4 } from 'three'
import { sides, type Joints } from './pose'
import type { V } from '../data/types'

// A small set of moving blockers gives soft contact shadows when limbs
// approach the trunk, even in a paused, rotated or mirrored demonstration.
// Centers are in metres, using the same joint coordinates as the skin.
const count = 19
function place(out: Vector4, a: V, b: V, t: number, radius: number) {
  out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, radius)
}
export function updateLights(centers: Vector4[], j: Joints) {
  let i = 0
  place(centers[i++], j.head, j.head, 0, 0.102)
  place(centers[i++], j.chest, j.waist, 0.31, 0.142)
  place(centers[i++], j.waist, j.hip, 0.07, 0.122)
  place(centers[i++], j.hip, j.waist, 0.03, 0.125)
  place(centers[i++], j.chest, j.head, 0.12, 0.07)
  for (const s of sides) {
    place(
      centers[i++],
      j[('shoulder' + s) as keyof Joints],
      j[('elbow' + s) as keyof Joints],
      0.22,
      0.077,
    )
    place(
      centers[i++],
      j[('shoulder' + s) as keyof Joints],
      j[('elbow' + s) as keyof Joints],
      0.79,
      0.06,
    )
    place(centers[i++], j[('elbow' + s) as keyof Joints], j[('wrist' + s) as keyof Joints], 0.45, 0.058)
    place(centers[i++], j[('wrist' + s) as keyof Joints], j[('hand' + s) as keyof Joints], 0.55, 0.046)
    place(centers[i++], j[('thigh' + s) as keyof Joints], j[('knee' + s) as keyof Joints], 0.33, 0.098)
    place(centers[i++], j[('thigh' + s) as keyof Joints], j[('knee' + s) as keyof Joints], 0.88, 0.079)
    place(centers[i++], j[('knee' + s) as keyof Joints], j[('ankle' + s) as keyof Joints], 0.39, 0.072)
  }
}
// All lighting for the athlete stays in one draw. View-relative soft boxes
// and grazing strips keep the motion readable when turning to a back view.
// See scripts/raster.ts for the CPU renderer used by the stills and reel.
export function studioFinish() {
  const centers = Array.from({ length: count }, () => new Vector4())
  const material = new ShaderMaterial({
    uniforms: { centers: { value: centers } },
    vertexColors: true,
    side: DoubleSide,
    vertexShader: `
      uniform vec4 centers[19];
      varying vec3 vSurface, vViewNormal;
      varying float vLight;
      void main() {
        vec3 n=normalize(normal);
        float shade = 0.;
        for(int i=0;i<19;++i){
          vec3 d=centers[i].xyz-position;
          float d2=dot(d,d)+0.0004;
          float toward=max(dot(d,n)*inversesqrt(d2),0.);
          float r=centers[i].w;
          shade+=toward*r*r/(d2+r*r);
        }
        vLight=max(0.27,1.-0.78*shade)*(.48+.52*smoothstep(0.,0.07,position.y));
        vSurface=color;
        vViewNormal=normalMatrix*n;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec3 vSurface, vViewNormal;
      varying float vLight;
      void main() {
        vec3 n=normalize(vViewNormal);
        float key=max(0.,dot(n,vec3(-.562,.694,.449)));
        float fill=max(0.,dot(n,vec3(.317,.382,.867)));
        float rim=max(0.,dot(n,vec3(.921,.343,-.18)));
        float back=max(0.,dot(n,vec3(-.953,.170,-.249)));
        float edge=pow(clamp(1.-abs(n.z),0.,1.),4.);
        float gloss=pow(max(0.,dot(n,vec3(-.389,.507,.768))),22.);
        float glint=pow(max(0.,dot(n,vec3(.765,.301,.569))),35.);
        vec3 base=vSurface*(vec3(.116,.144,.186)+key*.785+fill*.235+rim*.375);
        vec3 strips=vec3(.49,.85,1.)*(.46*pow(rim,4.)+glint*.13)+vec3(.31,.98,.80)*(.36*pow(back,3.)+edge*.091);
        float tint=step(.24,max(vSurface.g-vSurface.r,vSurface.b-vSurface.g));
        base+=tint*.23*vSurface;
        gl_FragColor=vec4((base + strips + gloss*.103) * vLight,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  return { material, centers }
}
