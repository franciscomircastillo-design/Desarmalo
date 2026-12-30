/* materiales del juego: un solo sombreado que cambia según el tipo de cada vértice (plástico, metal, vidrio, madera...) */
import {MeshPhysicalMaterial,Color,DirectionalLight,Scene,Mesh,BoxGeometry,MeshBasicMaterial,PMREMGenerator} from './three.mini.js';
const TB=`const vec4 TB[9]=vec4[9](vec4(.40,0.,.85,.16),vec4(.74,0.,.12,.5),vec4(.27,.78,.35,.2),vec4(.05,0.,1.,.03),vec4(.56,0.,.42,.3),vec4(.62,0.,.3,.4),vec4(.35,0.,.8,.15),vec4(.6,0.,.34,.34),vec4(.24,.82,.45,.14));
float hs(vec3 p){p=fract(p*.3183099+vec3(.1,.7,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rd(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const hazMate=(o={},extra={})=>{const m=new MeshPhysicalMaterial({vertexColors:true,roughness:.5,metalness:0,clearcoat:1,clearcoatRoughness:.2,specularIntensity:.55,...o});
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec2 ext;varying vec2 vExt;varying vec3 vOb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvExt=ext;vOb=position;');
  s.fragmentShader='varying vec2 vExt;varying vec3 vOb;\n'+TB+'\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
 int tp=int(vExt.x+.5);float oc=vExt.y;vec4 tb=TB[tp];
 if(tp==4){float a=rd(vec3(vOb.x*5.,vOb.y*30.,vOb.z*5.)),b=rd(vec3(vOb.x*9.,vOb.y*86.,vOb.z*9.));diffuseColor.rgb*=.80+.28*a+.12*b;}
 else if(tp==1){diffuseColor.rgb*=.93+.13*rd(vOb*58.);}
 else if(tp==7){float a=rd(vOb*24.),b=rd(vOb*7.);diffuseColor.rgb*=.86+.16*a+.12*b;}
 else if(tp==2||tp==8){diffuseColor.rgb*=.94+.10*rd(vec3(vOb.x*12.,vOb.y*130.,vOb.z*12.));}
 {vec3 n0=normalize(vNormal),px=dFdx(vViewPosition),py=dFdy(vViewPosition);float k=-(dot(dFdx(n0),px)+dot(dFdy(n0),py))/max(1e-7,dot(px,px)+dot(py,py))*2.;diffuseColor.rgb=mix(diffuseColor.rgb,min(vec3(1.),diffuseColor.rgb*1.35+.10),smoothstep(5.,26.,k)*.55);diffuseColor.rgb*=1.-smoothstep(5.,26.,-k)*.35;}
 diffuseColor.rgb=max(vec3(0.),mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,1.14))*oc;${extra.vidrio?'if(tp==3){diffuseColor.a=.17;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.96,1.),.4);}':''}${extra.fantasma?'{float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);diffuseColor.a=.07+.50*fr;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.25);}':''}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=tb.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=tb.y;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(tp==6)totalEmissiveRadiance+=diffuseColor.rgb*.42;')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.clearcoat=tb.z*mix(.35,1.,oc);material.clearcoatRoughness=max(tb.w,.0525);')};
 m.customProgramCacheKey=()=>'mate'+(extra.vidrio?1:0)+(extra.fantasma?2:0);return m};
/* luz de estudio: ventanales que se reflejan en el barniz */
export const luces=(R,esc)=>{const s=new Scene();s.background=new Color('#a9bbd2');const caja=(x,y,z,a,b,c,i,col='#fff')=>{const m=new Mesh(new BoxGeometry(a,b,c),new MeshBasicMaterial({color:new Color(col).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m)};
 for(const x of[-3.2,0,3.2])caja(x,9,2.5,2.4,.4,7,3.1);for(const y of[1.2,4.6])caja(-9,y,4,.4,2.6,5,2.2,'#fff1da');caja(9,2.6,1,.4,6,3,2.2,'#dbeaff');caja(3,3,-9,7,4,.4,1.5,'#cfe4ff');caja(0,-9,0,18,.4,18,.62,'#ffdcb4');caja(0,1,10,3,3,.4,.9);
 esc.environment=new PMREMGenerator(R).fromScene(s,.025).texture;esc.environmentIntensity=.86;
 const sol=new DirectionalLight('#fff0dc',2.55);sol.position.set(-2.8,5.2,4.8);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:1,far:14});sol.shadow.normalBias=.022;sol.shadow.radius=5;esc.add(sol);
 const contra=new DirectionalLight('#a8d4ff',1.1);contra.position.set(3.5,2.2,-5);esc.add(contra);return sol};
