/* parte instalable: guarda el juego en el teléfono, ofrece instalarlo y baja todos los niveles para jugar sin internet */
const $=i=>document.getElementById(i),inApp=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,C='desarma-formas';
document.documentElement.classList.add(inApp?'app':'web');
let pide=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();pide=e});addEventListener('appinstalled',()=>document.documentElement.classList.remove('web'));
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch?.(()=>{});
const listo=()=>{const D=window.desarma,todas=[...new Set(D.LISTA.map((_,i)=>D.urlF(i+1)))];
 $('inst').onclick=async()=>{D.boton();if(pide){pide.prompt();await pide.userChoice;pide=null}else $('iosd').showModal()};
 const faltan=async()=>{const c=await caches.open(C),T=new Set((await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()+new URL(r.url).search));return todas.filter(u=>!T.has(u.split('/').pop()))};
 const mete=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status);await(await caches.open(C)).put(u,r)};
 /* deja listos los próximos niveles mientras juegas con conexión */
 const proximos=async()=>{if(!navigator.onLine)return;const F=new Set(await faltan());for(let n=D.n;n<=Math.min(D.LISTA.length,D.n+7);n++){const u=D.urlF(n);if(F.has(u))await mete(u).catch(()=>{})}};setTimeout(proximos,6000);setInterval(proximos,60000);
 const b=$('todo');let va=false;const pinta=async()=>{const f=await faltan();b.classList.toggle('ok',!f.length);b.querySelector('small').textContent=f.length?`Faltan ${f.length} de ${todas.length} · unos ${Math.max(1,Math.round(f.length*MB))} MB`:'Los 400 niveles están en tu teléfono';return f};
 $('aj').addEventListener('click',()=>{if(!va)pinta()});$('aj2').addEventListener('click',()=>{if(!va)pinta()});
 b.onclick=async()=>{if(va)return;D.boton();va=true;const f=await pinta(),t=f.length;let k=0,mal=0;const Q=f.slice();await Promise.all([0,1,2,3].map(async()=>{while(Q.length&&mal<4){const u=Q.shift();try{await mete(u);k++}catch{mal++;Q.push(u);await new Promise(r=>setTimeout(r,900))}b.querySelector('small').textContent=`Bajando… ${k} de ${t}`}}));va=false;await pinta();if(mal>=4)b.querySelector('small').textContent='Se cortó la conexión. Toca para continuar.'}};
const MB=0.167;if(window.desarma)listo();else addEventListener('desarma',listo,{once:true});
