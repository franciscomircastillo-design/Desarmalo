/* Reglas del juego, sin nada de pantalla: sirve igual en el teléfono y para simular miles de partidas.
   nivel = {T:[{p:parte, c:color, B:[[partes que tapan], ...]}], cola:[colores de bolsas], P:cantidad de partes}
   Un tornillo se puede sacar si existe al menos una dirección (una lista de B) en que ya cayeron todas las partes que lo tapan. */
(function(root){
const HUECOS=5,TOPE=7,RACHA=3;
function Motor(nv,g){
 const T=nv.T,quedan=new Set(T.map((_,i)=>i)),porParte=Array.from({length:nv.P},()=>new Set()),caidas=new Set();T.forEach((t,i)=>porParte[t.p].add(i));
 /* bolsa: {c,n} activa, {cerrada:1} con candado, null si ya no quedan bolsas */
 const M={bolsas:[null,null,{cerrada:1},{cerrada:1}],huecos:[],cap:HUECOS,frasco:[],meta:nv.racha||[RACHA,RACHA],cola:0,racha:0,llenas:0,pico:0,ayudas:0,fin:0,quedan,caidas,T,nv};
 const sigue=()=>M.cola<nv.cola.length?{c:nv.cola[M.cola++],n:0}:null;
 const tapado=i=>!T[i].B.some(b=>b.every(q=>caidas.has(q)));
 const accesible=i=>quedan.has(i)&&!tapado(i);
 const bolsaDe=c=>M.bolsas.findIndex(b=>b&&!b.cerrada&&b.c===c&&b.n<3);
 /* mete lo que espera en huecos y frasco a las bolsas que correspondan; las bolsas llenas se cambian */
 const acomoda=ev=>{for(let cambio=true;cambio;){cambio=false;
   for(let b=0;b<4;b++){const B=M.bolsas[b];if(!B||B.cerrada)continue;
    if(B.n===3){M.llenas++;M.racha++;ev.push({k:'llena',b,c:B.c});M.bolsas[b]=sigue();ev.push({k:'nueva',b,c:M.bolsas[b]?M.bolsas[b].c:-1});
     const l=M.bolsas.findIndex(z=>z&&z.cerrada);if(l>=0&&M.racha>=M.meta[l-2]){{M.racha=0;M.bolsas[l]=sigue();ev.push({k:'abre',b:l,c:M.bolsas[l]?M.bolsas[l].c:-1})}}ev.push({k:'racha',n:M.racha});cambio=true;break}
    let h=M.huecos.indexOf(B.c);if(h>=0){M.huecos.splice(h,1);ev.push({k:'absorbe',de:'h',i:h,b,s:B.n,c:B.c});B.n++;cambio=true;break}
    h=M.frasco.indexOf(B.c);if(h>=0){M.frasco.splice(h,1);ev.push({k:'absorbe',de:'f',i:h,b,s:B.n,c:B.c});B.n++;cambio=true;break}}}};
 const cae=(p,ev)=>{if(!caidas.has(p)&&!porParte[p].size){caidas.add(p);ev.push({k:'cae',p})}};
 const cierra=ev=>{if(!quedan.size){M.fin=1;ev.push({k:'gana'})}else if(M.huecos.length>=M.cap){let v=false;for(const i of quedan)if(!tapado(i)&&bolsaDe(T[i].c)>=0){v=true;break}if(!v){M.fin=-1;ev.push({k:'pierde'})}}return ev};
 const suelta=(i,ev,aFrasco)=>{const t=T[i],b=bolsaDe(t.c);if(b>=0){const B=M.bolsas[b];ev.push({k:'bolsa',t:i,b,s:B.n,c:t.c});B.n++}else if(aFrasco){M.frasco.push(t.c);ev.push({k:'frasco',t:i,c:t.c})}else{M.huecos.push(t.c);M.pico=Math.max(M.pico,M.huecos.length);if(M.racha){M.racha=0;ev.push({k:'corta'})}ev.push({k:'hueco',t:i,h:M.huecos.length-1,c:t.c})}
   quedan.delete(i);porParte[t.p].delete(i);cae(t.p,ev);acomoda(ev)};
 Object.assign(M,{accesible,bolsaDe,tapado,porParte,
  /* sacar un tornillo: null si está tapado, [{k:'lleno'}] si no tiene bolsa ni hueco */
  sacar(i,seVe){if(M.fin||!quedan.has(i)||!(seVe||accesible(i)))return null;if(bolsaDe(T[i].c)<0&&M.huecos.length>=M.cap)return[{k:'lleno'}];const ev=[];suelta(i,ev);return cierra(ev)},
  taladro(){if(M.fin||M.cap>=TOPE)return null;M.cap++;M.ayudas++;return[{k:'cap',n:M.cap}]},
  /* imán: completa la bolsa a la que menos le falta, con tornillos de cualquier parte */
  iman(){if(M.fin)return null;let b=-1;for(let q=0;q<4;q++){const B=M.bolsas[q];if(B&&!B.cerrada&&(b<0||B.n>M.bolsas[b].n))b=q}if(b<0)return null;const c=M.bolsas[b].c,f=3-M.bolsas[b].n,L=[...quedan].filter(i=>T[i].c===c).sort((x,y)=>tapado(x)-tapado(y)).slice(0,f);if(!L.length)return null;M.ayudas++;const ev=[];for(const i of L)suelta(i,ev,true);return cierra(ev)},
  escoba(){if(M.fin||!M.huecos.length)return null;M.ayudas++;const ev=[{k:'barre',L:M.huecos.slice()}];M.frasco.push(...M.huecos);M.huecos.length=0;acomoda(ev);return cierra(ev)},
  martillo(p){if(M.fin||caidas.has(p)||!porParte[p].size)return null;M.ayudas++;const ev=[];for(const i of[...porParte[p]])suelta(i,ev,true);return cierra(ev)},
  /* una segunda oportunidad con una ayuda después de perder */
  revive(){M.fin=0},revisa(){return cierra([])},
  guarda(){return{q:[...quedan],b:M.bolsas.map(b=>b?b.cerrada?-1:b.c*4+b.n:-2),h:M.huecos,k:M.cap,f:M.frasco,o:M.cola,r:M.racha,l:M.llenas,x:M.pico,a:M.ayudas}}});
 if(g){const Q=new Set(g.q);for(const i of[...quedan])if(!Q.has(i)){quedan.delete(i);porParte[T[i].p].delete(i)}porParte.forEach((s,p)=>{if(!s.size)caidas.add(p)});M.bolsas=g.b.map(v=>v===-1?{cerrada:1}:v===-2?null:{c:v>>2,n:v&3});M.huecos=g.h.slice();M.cap=g.k;M.frasco=g.f.slice();M.cola=g.o;M.racha=g.r;M.llenas=g.l;M.pico=g.x;M.ayudas=g.a}
 else{M.bolsas[0]=sigue();M.bolsas[1]=sigue()}
 return M}
root.Motor=Motor;Motor.HUECOS=HUECOS;Motor.TOPE=TOPE;Motor.RACHA=RACHA;if(typeof module!=='undefined')module.exports=Motor;
})(typeof globalThis!=='undefined'?globalThis:this);
