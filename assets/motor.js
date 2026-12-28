/* Física 1 · motor compartido: utilidades de dibujo, simuladores, lección paso a paso, autoevaluación y resoluciones */
(function(){
'use strict';
const F = window.F = {};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
F.fmt = (x,d)=> (Math.abs(x)<5e-10?0:x).toLocaleString('es-AR',{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d});
F._cols = new Set();
const mid = c=>'m'+c.replace(/\W/g,'');
F.T = (x,y,t,cls,extra)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" class="${cls||'f-t'}" ${extra||''}>${t}</text>`;
F.col = c=>`style="fill:${c};font-weight:600"`;
F.TC = (x,y,t,c,anc)=>F.T(x,y,t,'f-t',`text-anchor="${anc||'middle'}" ${F.col(c||'var(--fg)')}`);
F.N = (x,y,t,anc)=>F.T(x,y,t,'f-c',`text-anchor="${anc||'middle'}"`);
F.dash = (x1,y1,x2,y2,c)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||'var(--muted)'}" stroke-width="1" stroke-dasharray="4 4" opacity=".85"/>`;
F.ln = (x1,y1,x2,y2,c,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||'var(--fg)'}" stroke-width="${w||1.5}"/>`;
F.fl = (x1,y1,x2,y2,c,w)=>{ if (Math.hypot(x2-x1,y2-y1)<3) return ''; F._cols.add(c);
  return `<line x1="${(+x1).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x2).toFixed(1)}" y2="${(+y2).toFixed(1)}" stroke="${c}" stroke-width="${w||2.6}" marker-end="url(#${mid(c)})"/>`; };
/* vector con rótulo: desde (x,y), componentes en pantalla (dx,dy) */
F.vec = (x,y,dx,dy,c,lab,o)=>{ o=o||{}; const L=Math.hypot(dx,dy); if (L<3) return '';
  const ux=dx/L, uy=dy/L, k=o.k==null?12:o.k, s=o.lado||1;
  const lx=x+dx+ux*k*(o.punta===false?0:0.6)+(-uy)*k*s*(o.lat==null?0.9:o.lat), ly=y+dy+uy*k*(o.punta===false?0:0.6)+ux*k*s*(o.lat==null?0.9:o.lat)+5;
  return F.fl(x,y,x+dx,y+dy,c,o.w)+(lab?F.TC(lx,ly,lab,c):''); };
F.pt = (x,y,t,c,r)=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${r||4.5}" fill="${c||'var(--fg)'}"/>`+(t?F.TC(x,y+19,t,c||'var(--fg)'):'');
F.cota = (x,ya,yb,t,c,lado)=>{ c=c||'var(--muted)'; F._cols.add(c); return `<line x1="${x}" y1="${ya}" x2="${x}" y2="${yb}" stroke="${c}" stroke-width="1.5" marker-end="url(#${mid(c)})" marker-start="url(#${mid(c)})"/>`+(t?F.TC(x+(lado<0?-7:7),(ya+yb)/2+5,t,c,lado<0?'end':'start'):''); };
F.cotaH = (xa,xb,y,t,c,arriba)=>{ c=c||'var(--muted)'; F._cols.add(c); return `<line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" stroke="${c}" stroke-width="1.5" marker-end="url(#${mid(c)})" marker-start="url(#${mid(c)})"/>`+(t?F.TC((xa+xb)/2,y+(arriba?-7:18),t,c):''); };
F.defs = ()=>'<defs>'+[...F._cols].map(c=>`<marker id="${mid(c)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')+
  `<pattern id="raya" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="var(--muted)" stroke-width="1.6"/></pattern></defs>`;
F.suelo = (x1,x2,y)=>`<rect x="${x1}" y="${y}" width="${x2-x1}" height="9" fill="url(#raya)" opacity=".5"/><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="var(--fg)" stroke-width="2"/>`;
F.caja = (x,y,w,h,t,rot,c)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot||0})"><rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" rx="3" fill="${c||'var(--cuerpo)'}" stroke="var(--cuerpoO)" stroke-width="1.6"/>${t?`<text x="0" y="${-h/2+5}" class="f-t" text-anchor="middle" style="stroke:none">${t}</text>`:''}</g>`;
F.arco = (cx,cy,r,a0,a1,c,t)=>{ const p=a=>[cx+r*Math.cos(a),cy-r*Math.sin(a)]; const A=p(a0),B=p(a1); const big=Math.abs(a1-a0)>Math.PI?1:0, sw=a1>a0?0:1; const m=p((a0+a1)/2), mm=[cx+(r+13)*Math.cos((a0+a1)/2),cy-(r+13)*Math.sin((a0+a1)/2)];
  return `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)} A${r} ${r} 0 ${big} ${sw} ${B[0].toFixed(1)} ${B[1].toFixed(1)}" fill="none" stroke="${c||'var(--muted)'}" stroke-width="1.4"/>`+(t?F.TC(mm[0],mm[1]+5,t,c||'var(--muted)'):''); };
/* gráfico cartesiano: o={x,y,w,h,x0,x1,y0,y1,xl,yl,fn:[{f,c,w,dash}],pts:[{x,y,c,t}],vl:[{x,c}],area:{f,a,b,c}} */
F.graf = o=>{ const X=v=>o.x+(v-o.x0)/(o.x1-o.x0)*o.w, Y=v=>o.y+o.h-(v-o.y0)/(o.y1-o.y0)*o.h; let s='';
  const yz=Math.min(Math.max(0,o.y0),o.y1), xz=Math.min(Math.max(0,o.x0),o.x1);
  if (o.area){ let d=`M${X(o.area.a).toFixed(1)} ${Y(0).toFixed(1)}`; for(let i=0;i<=40;i++){ const v=o.area.a+(o.area.b-o.area.a)*i/40; d+=` L${X(v).toFixed(1)} ${Y(Math.max(o.y0,Math.min(o.y1,o.area.f(v)))).toFixed(1)}`; } d+=` L${X(o.area.b).toFixed(1)} ${Y(0).toFixed(1)}Z`; s+=`<path d="${d}" fill="${o.area.c}" opacity=".25"/>`; }
  s+=`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="none" stroke="var(--line)"/>`;
  s+=F.ln(o.x,Y(yz),o.x+o.w,Y(yz),'var(--muted)',1.2)+F.ln(X(xz),o.y,X(xz),o.y+o.h,'var(--muted)',1.2);
  const tk=(a,b)=>{ const r=b-a, st=Math.pow(10,Math.floor(Math.log10(r/3))); const m=r/st>12?5:r/st>6?2:1; const out=[]; for(let v=Math.ceil(a/(st*m))*st*m; v<=b+1e-9; v+=st*m) out.push(+v.toPrecision(10)); return out; };
  tk(o.x0,o.x1).forEach(v=>{ s+=`<text x="${X(v).toFixed(1)}" y="${o.y+o.h+12}" class="f-n" text-anchor="middle">${F.fmt(v,Math.abs(v)<10&&v%1?1:0)}</text>`; });
  tk(o.y0,o.y1).forEach(v=>{ s+=`<text x="${o.x-4}" y="${(Y(v)+4).toFixed(1)}" class="f-n" text-anchor="end">${F.fmt(v,Math.abs(v)<10&&v%1?1:0)}</text>`; });
  if (o.xl) s+=F.N(o.x+o.w,o.y+o.h+24,o.xl,'end'); if (o.yl) s+=F.T(o.x+4,o.y+13,o.yl,'f-c',o.yc?`style="fill:${o.yc}"`:'');
  (o.fn||[]).forEach(q=>{ let d='', pen=false; const a=q.a==null?o.x0:q.a, b=q.b==null?o.x1:q.b; for(let i=0;i<=120;i++){ const v=a+(b-a)*i/120, yv=q.f(v); if (!isFinite(yv)||yv<o.y0-1e-9||yv>o.y1+1e-9){ pen=false; continue; } d+=(pen?'L':'M')+X(v).toFixed(1)+' '+Y(yv).toFixed(1)+' '; pen=true; }
    s+=`<path d="${d}" fill="none" stroke="${q.c||'var(--fg)'}" stroke-width="${q.w||2.2}" ${q.dash?'stroke-dasharray="5 4"':''}/>`; });
  (o.vl||[]).forEach(q=>{ s+=F.dash(X(q.x),o.y,X(q.x),o.y+o.h,q.c); });
  (o.pts||[]).forEach(q=>{ if (q.x<o.x0||q.x>o.x1||q.y<o.y0-1e-9||q.y>o.y1+1e-9) return; s+=`<circle cx="${X(q.x).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="4.5" fill="${q.c||'var(--fg)'}" stroke="var(--panel)" stroke-width="1.5"/>`+(q.t?F.TC(X(q.x)+8,Y(q.y)-8,q.t,q.c,'start'):''); });
  return {svg:s,X,Y}; };
/* proyección 3D simple (z hacia arriba). cam={yaw,pitch,cx,cy,s} */
F.P3 = (cam,x,y,z)=>{ const cy=Math.cos(cam.yaw), sy=Math.sin(cam.yaw), xr=x*cy-y*sy, yr=x*sy+y*cy; const sp=Math.sin(cam.pitch), cp=Math.cos(cam.pitch);
  return [cam.cx+cam.s*xr, cam.cy+cam.s*(yr*sp)-cam.s*z*cp, yr*cp+z*sp]; };
F.poly3 = (cam,pts,fill,stroke,op)=>{ const q=pts.map(p=>F.P3(cam,p[0],p[1],p[2])); return {z:q.reduce((a,b)=>a+b[2],0)/q.length, svg:`<path d="M${q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')}Z" fill="${fill}" fill-opacity="${op==null?1:op}" stroke="${stroke||'var(--cuerpoO)'}" stroke-width="1.2" stroke-linejoin="round"/>`}; };
F.vec3 = (cam,a,b,c,lab,w)=>{ const p=F.P3(cam,a[0],a[1],a[2]), q=F.P3(cam,b[0],b[1],b[2]); return {z:(p[2]+q[2])/2+0.01, svg:F.fl(p[0],p[1],q[0],q[1],c,w||2.8)+(lab?F.TC(q[0]+(q[0]>=p[0]?9:-9),q[1]+(q[1]>p[1]?16:-5),lab,c,q[0]>=p[0]?'start':'end'):'')}; };
F.lin3 = (cam,a,b,c,w,dash)=>{ const p=F.P3(cam,a[0],a[1],a[2]), q=F.P3(cam,b[0],b[1],b[2]); return {z:(p[2]+q[2])/2, svg:`<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c||'var(--muted)'}" stroke-width="${w||1.2}" ${dash?'stroke-dasharray="4 4"':''}/>`}; };
F.txt3 = (cam,a,t,c)=>{ const p=F.P3(cam,a[0],a[1],a[2]); return {z:p[2]+0.02, svg:F.TC(p[0],p[1],t,c)}; };
F.pinta = arr=>arr.filter(Boolean).sort((a,b)=>a.z-b.z).map(o=>o.svg).join('');

/* ---------- simuladores ---------- */
const SIMS = window.SIMS = {};
F.reg = (n,s)=>{ SIMS[n]=s; };
function montar(cont, opt){
  opt=opt||{};
  cont.innerHTML = `<svg viewBox="0 0 420 380" role="img" aria-label="Figura interactiva"></svg><div class="figbar" hidden><button type="button" class="play"></button><span class="tt"></span></div><div class="ctrl" hidden></div><div class="lect" hidden></div>`;
  const svg=cont.querySelector('svg'), bar=cont.querySelector('.figbar'), bplay=cont.querySelector('.play'), tt=cont.querySelector('.tt'), ctrl=cont.querySelector('.ctrl'), lect=cont.querySelector('.lect');
  let sim=null, p={}, t=0, raf=null, last=0, playing=false, nombre='';
  function dur(){ return sim && sim.dur ? sim.dur(p) : 0; }
  function draw(){ if (!sim) return; F._cols=new Set(); let r; try{ r=sim.draw(p,t)||{}; }catch(e){ r={svg:F.T(20,40,'(error en la figura)')}; console.error(e); }
    svg.setAttribute('viewBox', r.vb||'0 0 420 380'); svg.innerHTML=F.defs()+(r.svg||'');
    if (r.lect && r.lect.length){ lect.hidden=false; lect.innerHTML=r.lect.map(l=>`<div style="--c:${l[2]||'var(--muted)'}"><b>${l[0]}</b><span>${l[1]}</span></div>`).join(''); } else lect.hidden=true;
    const D=dur(); if (D>0){ tt.textContent='t = '+F.fmt(Math.min(t,D),2)+' s'; } }
  function stop(){ cancelAnimationFrame(raf); raf=null; playing=false; bplay.textContent = t>=dur()-1e-6 && !sim.loop ? '↺ Repetir' : '▶ Reproducir'; }
  function tick(now){ const D=dur(), dt=Math.min(.05,(now-last)/1000); last=now; t+=dt*(sim.vel?sim.vel(p):1);
    if (t>=D){ if (sim.loop){ t=t%D; } else { t=D; draw(); stop(); return; } } draw(); raf=requestAnimationFrame(tick); }
  function play(){ if (dur()<=0) return; if (t>=dur()-1e-6) t=0; playing=true; bplay.textContent='⏸ Pausa'; last=performance.now(); raf=requestAnimationFrame(tick); }
  bplay.addEventListener('click',()=>{ playing?stop():play(); });
  function armarCtrl(keys){ ctrl.innerHTML=''; if (!keys||!keys.length){ ctrl.hidden=true; return; } ctrl.hidden=false;
    keys.forEach(k=>{ const c=sim.ctrl&&sim.ctrl[k]; if (!c) return; const d=document.createElement('div'); const id='c'+Math.random().toString(36).slice(2,8);
      if (Array.isArray(c[1])){ d.innerHTML=`<label for="${id}">${c[0]}</label><select id="${id}">${c[1].map(o=>`<option value="${o[0]}" ${String(p[k])===String(o[0])?'selected':''}>${o[1]}</option>`).join('')}</select>`;
        d.querySelector('select').addEventListener('change',e=>{ const v=e.target.value; p[k]=isNaN(+v)||v===''?v:+v; t=0; draw(); if (dur()>0 && !reduce){ cancelAnimationFrame(raf); play(); } }); }
      else { const dec=c[5]==null?(c[3]<1?(c[3]<0.1?2:1):0):c[5]; d.innerHTML=`<label for="${id}">${c[0]} <output>${F.fmt(p[k],dec)}${c[4]?' '+c[4]:''}</output></label><input id="${id}" type="range" min="${c[1]}" max="${c[2]}" step="${c[3]}" value="${p[k]}">`;
        const inp=d.querySelector('input'), out=d.querySelector('output');
        inp.addEventListener('input',()=>{ p[k]=+inp.value; out.textContent=F.fmt(p[k],dec)+(c[4]?' '+c[4]:''); if (dur()>0){ cancelAnimationFrame(raf); raf=null; playing=false; t = sim.tfijo? Math.min(t,dur()) : 0; bplay.textContent='▶ Reproducir'; } draw(); }); }
      ctrl.appendChild(d); }); }
  let drag=null;
  svg.addEventListener('pointerdown',e=>{ if (!sim||!sim.d3) return; drag={x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch}; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove',e=>{ if (!drag) return; p.yaw=drag.yaw+(e.clientX-drag.x)*0.01; p.pitch=Math.max(0.08,Math.min(1.45,drag.pitch+(e.clientY-drag.y)*0.008)); if (!playing) draw(); });
  svg.addEventListener('pointerup',()=>{ drag=null; }); svg.addEventListener('pointercancel',()=>{ drag=null; });
  return { set(n, params, keys, o){ o=o||{}; cancelAnimationFrame(raf); raf=null; playing=false; sim=SIMS[n]; nombre=n;
      if (!sim){ svg.innerHTML=F.T(20,40,'(figura no disponible: '+n+')'); return; }
      p=Object.assign({}, sim.def||{}, params||{}); if (sim.d3){ if (p.yaw==null) p.yaw=-0.6; if (p.pitch==null) p.pitch=0.45; }
      svg.classList.toggle('d3',!!sim.d3); t = o.t!=null ? o.t : (dur()>0 && (reduce||o.auto===false) ? (sim.tquieto?sim.tquieto(p):dur()) : 0);
      bar.hidden = !(dur()>0); armarCtrl(keys); draw();
      if (dur()>0){ if (!reduce && o.auto!==false && o.t==null) play(); else bplay.textContent='▶ Reproducir'; } },
    stop(){ cancelAnimationFrame(raf); raf=null; playing=false; } };
}
F.montar = montar;

/* ---------- lección paso a paso ---------- */
F.leccion = function(L){
  const $=id=>document.getElementById(id);
  const m=montar($('fig')); let i=0, simAct='';
  const barra=$('barra'); barra.innerHTML=L.pasos.map((_,k)=>`<button type="button" aria-label="Paso ${k+1}"></button>`).join('');
  [...barra.children].forEach((b,k)=>b.addEventListener('click',()=>ir(k,true)));
  function ir(k,scroll){ i=Math.max(0,Math.min(L.pasos.length-1,k)); const s=L.pasos[i];
    $('cont').textContent='Paso '+(i+1)+' de '+L.pasos.length; $('titulo').innerHTML=s.titulo; $('texto').innerHTML=s.html;
    if (s.ej){ $('ej').hidden=false; $('ej').innerHTML='<b class="t">'+(s.ejt||(i===0?'Para imaginarlo':'Ejemplo'))+'</b>'+s.ej; } else $('ej').hidden=true;
    [...barra.children].forEach((b,k2)=>{ b.className = k2<i?'hecho':k2===i?'act':''; });
    $('ant').disabled=i===0; $('sig').textContent = i===L.pasos.length-1 ? 'Volver al inicio ↺' : 'Siguiente →';
    $('chips').innerHTML = L.pasos.slice(0,i+1).map((q,k2)=>q.pz?`<span class="chip${k2===i?' nuevo':''}">${q.pz}</span>`:'').join('') || '<span class="vacio">Acá se van a ir guardando los resultados de cada paso.</span>';
    let j=i; while (j>0 && !L.pasos[j].sim) j--; const f=L.pasos[j];
    if (f.sim) m.set(f.sim, f.p, s.ctrl||(j===i?f.ctrl:null), {auto:f.auto});
    try{ localStorage.setItem('f1-lec-'+L.id, String(i)); }catch(e){}
    if (scroll && innerWidth<880){ const r=$('fig').getBoundingClientRect(); if (r.top<0||r.top>innerHeight*0.5) $('fig').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}); } }
  $('ant').addEventListener('click',()=>ir(i-1,true));
  $('sig').addEventListener('click',()=>ir(i===L.pasos.length-1?0:i+1,true));
  document.addEventListener('keydown',e=>{ if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key==='ArrowRight') ir(i+1,true); if (e.key==='ArrowLeft') ir(i-1,true); });
  ir(0);
};

/* ---------- autoevaluación ---------- */
F.quiz = function(Q, el, clave){
  const NIV=['','Básica','Intermedia','Difícil'];
  let orden=[], k=0, ok=0, mal=[];
  const mez=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  function mejor(){ try{ return +localStorage.getItem(clave)||0; }catch(e){ return 0; } }
  function inicio(){ const b=mejor(); el.innerHTML=`<div class="caja"><h2>Autoevaluación</h2><p>${Q.length} preguntas sobre lo indispensable de la unidad: primero las básicas y al final las más difíciles. Después de cada respuesta ves la explicación.</p>${b?`<p class="nota">Tu mejor resultado hasta ahora: ${b} de ${Q.length}.</p>`:''}<div class="botones"><button class="prim" type="button" id="qgo">Empezar</button></div></div>`;
    el.querySelector('#qgo').addEventListener('click',()=>empezar(Q.map((_,i)=>i))); }
  function empezar(ids){ orden=ids.slice().sort((a,b)=>(Q[a].d||1)-(Q[b].d||1)); k=0; ok=0; mal=[]; preg(); }
  function preg(){ const q=Q[orden[k]]; const ops=mez(q.o.map((t,i)=>({t,c:i===0})));
    el.innerHTML=`<div class="caja quiz"><div class="qtop"><span>Pregunta ${k+1} de ${orden.length}</span><span class="niv">${NIV[q.d||1]}</span></div><div class="qp">${q.q}</div><div class="ops">${ops.map((o,i)=>`<button type="button" data-i="${i}">${o.t}</button>`).join('')}</div><div id="qfb"></div></div>`;
    const bs=[...el.querySelectorAll('.ops button')];
    bs.forEach((b,i)=>b.addEventListener('click',()=>{ bs.forEach((x,j)=>{ x.disabled=true; if (ops[j].c) x.classList.add('bien'); }); const acierto=ops[i].c; if (!acierto){ b.classList.add('malo'); mal.push(orden[k]); } else ok++;
      el.querySelector('#qfb').innerHTML=`<div class="fb ${acierto?'':'no'}"><b>${acierto?'Correcto.':'No es esa.'}</b> ${q.e||''}</div><div class="botones" style="margin-top:12px"><button class="prim" type="button" id="qsig">${k===orden.length-1?'Ver resultado':'Siguiente →'}</button></div>`;
      const s=el.querySelector('#qsig'); s.addEventListener('click',()=>{ k++; k<orden.length?preg():fin(); }); s.focus(); })); }
  function fin(){ if (orden.length===Q.length){ try{ if (ok>mejor()) localStorage.setItem(clave,String(ok)); }catch(e){} }
    const pct=Math.round(ok/orden.length*100); const msg = pct===100?'Perfecto: tenés lo indispensable de esta unidad.': pct>=75?'Muy bien. Repasá las que fallaste y listo.': pct>=50?'Vas por la mitad: conviene volver a las lecciones y reintentar.':'Todavía falta base: mirá las lecciones con calma y volvé a intentar.';
    el.innerHTML=`<div class="caja"><h2>Resultado</h2><div class="punt">${ok} / ${orden.length}</div><p>${msg}</p>${mal.length?`<h3>Para repasar</h3><ul class="repaso">${mal.map(i=>`<li><b>${Q[i].q}</b><br>${Q[i].o[0]}. <span class="nota">${Q[i].e||''}</span></li>`).join('')}</ul>`:''}<div class="botones">${mal.length?'<button class="prim" type="button" id="qmal">Reintentar las que fallé</button>':''}<button type="button" id="qall">Empezar de nuevo</button></div></div>`;
    const a=el.querySelector('#qmal'); if (a) a.addEventListener('click',()=>empezar(mal.slice())); el.querySelector('#qall').addEventListener('click',()=>empezar(Q.map((_,i)=>i))); }
  inicio();
};

/* ---------- resoluciones del TP ---------- */
F.resoluciones = function(R, el){
  el.innerHTML = R.map((r,i)=>`<details class="res" data-i="${i}"><summary><span class="n">${r.n}</span><span class="t">${r.titulo}</span></summary><div class="rcuerpo"></div></details>`).join('');
  el.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{ if (!d.open||d.dataset.listo) return; d.dataset.listo='1'; const r=R[+d.dataset.i], c=d.querySelector('.rcuerpo'); let visto=0;
    c.innerHTML=`<div class="enun">${r.enun}</div><div class="rgrid ${r.sim?'config':''}"><div class="datos"><b class="t">Datos</b><ul>${r.datos.map(x=>`<li>${x}</li>`).join('')}</ul></div>${r.sim?'<div class="rfig"></div>':''}</div><div class="pasos" style="display:flex;flex-direction:column;gap:12px"></div><div class="botones"><button class="prim" type="button" data-a="sig">Mostrar el primer paso</button><button type="button" data-a="todo">Ver toda la resolución</button></div>`;
    if (r.sim){ const m=montar(c.querySelector('.rfig')); m.set(r.sim, r.p, r.ctrl, {auto:false}); }
    const ps=c.querySelector('.pasos'), bs=c.querySelector('[data-a=sig]'), bt=c.querySelector('[data-a=todo]');
    function mas(){ if (visto<r.pasos.length){ const s=r.pasos[visto]; const e=document.createElement('div'); e.className='rpaso'; e.innerHTML=`<b class="t">Paso ${visto+1} · ${s.t}</b>${s.h}`; ps.appendChild(e); visto++; }
      if (visto>=r.pasos.length){ const e=document.createElement('div'); e.className='rfin'; e.innerHTML=`<b class="t">Resultado</b>${r.res}`; ps.appendChild(e); bs.hidden=true; bt.hidden=true; } else bs.textContent='Siguiente paso →'; }
    bs.addEventListener('click',mas); bt.addEventListener('click',()=>{ while(!bs.hidden) mas(); }); }));
};

/* ---------- pestañas de la unidad ---------- */
F.tabs = function(ids, alAbrir){
  function ver(){ let h=(location.hash||'').slice(1); if (!ids.includes(h)) h=ids[0];
    ids.forEach(id=>{ document.getElementById(id).hidden = id!==h; const a=document.querySelector('.tabs a[href="#'+id+'"]'); if (a) a.classList.toggle('act',id===h); }); if (alAbrir) alAbrir(h); }
  addEventListener('hashchange',ver); ver();
};
})();
