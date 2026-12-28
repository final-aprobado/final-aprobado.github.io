/* Simuladores · unidades 1 a 3 (cinemática lineal y dinámica) */
(function(){
'use strict';
const {T,TC,N,fl,vec,pt,dash,ln,cota,cotaH,graf,suelo,caja,arco,fmt,reg}=F;
const G=9.8, V='var(--vel)', A='var(--acel)', FZ='var(--fza)', PE='var(--peso)', NO='var(--norm)', RZ='var(--roz)', TE='var(--ten)', PO='var(--pos)', MU='var(--muted)', FG='var(--fg)';
const auto=(x,y,c,et)=>`<g transform="translate(${x.toFixed(1)} ${y})"><path d="M-22 -8 h8 l6 -9 h16 l6 9 h8 v8 h-44z" fill="${c||'var(--cuerpo)'}" stroke="var(--cuerpoO)" stroke-width="1.5"/><circle cx="-11" cy="0" r="5" fill="var(--fg)"/><circle cx="11" cy="0" r="5" fill="var(--fg)"/>${et?`<text x="0" y="-22" class="f-t" text-anchor="middle" style="font-weight:600">${et}</text>`:''}</g>`;
const rango=(f,a,b)=>{ let lo=Infinity,hi=-Infinity; for(let i=0;i<=60;i++){ const v=f(a+(b-a)*i/60); lo=Math.min(lo,v); hi=Math.max(hi,v); } return [lo,hi]; };
const marg=(lo,hi,m)=>{ if (hi-lo<1e-6){ lo-=1; hi+=1; } const d=(hi-lo)*(m||.12); return [lo-d,hi+d]; };

/* ---- movimiento rectilíneo: x(t)=x0+v0 t+½ a t² ---- */
reg('mov1d',{
  def:{x0:0,v0:4,a:0,T:6,g:'xv',area:0,tan:0,vecs:1},
  ctrl:{x0:['Posición inicial x₀',-20,20,1,'m'],v0:['Velocidad inicial v₀',-12,12,0.5,'m/s'],a:['Aceleración a',-4,4,0.25,'m/s²',2]},
  dur:p=>p.T,
  draw(p,t){ const x=u=>p.x0+p.v0*u+.5*p.a*u*u, v=u=>p.v0+p.a*u; let [xa,xb]=marg(...rango(x,0,p.T)); let [va,vb]=marg(...rango(v,0,p.T),.2); va=Math.min(va,-1); vb=Math.max(vb,1); xa=Math.min(xa,-1); xb=Math.max(xb,1);
    const X=q=>40+(q-xa)/(xb-xa)*350; let s='';
    s+=ln(30,74,400,74,FG,2); for(let k=0;k<=5;k++){ const q=xa+(xb-xa)*k/5; s+=ln(X(q),74,X(q),80,MU,1)+`<text x="${X(q)}" y="93" class="f-n" text-anchor="middle">${fmt(q,0)}</text>`; }
    s+=N(400,106,'x (m)','end'); if (xa<0&&xb>0) s+=ln(X(0),66,X(0),82,PO,2);
    const cx=X(x(t)); s+=auto(cx,66);
    if (p.vecs){ const sv=v(t)*5, sa=p.a*9; s+=vec(cx,34,Math.max(-90,Math.min(90,sv)),0,V,'v',{lat:-.9}); if (Math.abs(p.a)>1e-6) s+=vec(cx,20,Math.max(-70,Math.min(70,sa)),0,A,'a',{lat:-.9}); }
    const dos=p.g==='xv', h=dos?92:200;
    if (p.g.includes('x')){ const g1=graf({x:48,y:124,w:350,h:h,x0:0,x1:p.T,y0:xa,y1:xb,yl:'x (m)',yc:PO,xl:dos?'':'t (s)',fn:[{f:x,c:PO}],pts:[{x:t,y:x(t),c:PO}],vl:[{x:t}]}); s+=g1.svg;
      if (p.tan){ const m=v(t), dt=p.T*0.16; const y1=x(t)-m*dt, y2=x(t)+m*dt; s+=ln(g1.X(t-dt),g1.Y(y1),g1.X(t+dt),g1.Y(y2),V,2)+TC(g1.X(t)+10,g1.Y(x(t))-14,'pendiente = v',V,'start'); } }
    if (p.g.includes('v')){ const y0=dos?250:124; const g2=graf({x:48,y:y0,w:350,h:h,x0:0,x1:p.T,y0:va,y1:vb,yl:'v (m/s)',yc:V,xl:'t (s)',fn:[{f:v,c:V}],pts:[{x:t,y:v(t),c:V}],vl:[{x:t}],area:p.area?{f:v,a:0,b:t,c:V}:null}); s+=g2.svg; if (p.area&&t>0.3) s+=TC(g2.X(t/2),g2.Y(v(t/2)/2)+5,'área = Δx',V); }
    return {svg:s,lect:[['Tiempo',fmt(t,2)+' s'],['Posición x',fmt(x(t),1)+' m',PO],['Velocidad v',fmt(v(t),1)+' m/s',V],['Aceleración a',fmt(p.a,2)+' m/s²',A]]}; }
});

/* ---- de la velocidad media a la instantánea ---- */
reg('medinst',{
  def:{t1:1,dt:2},
  ctrl:{t1:['Instante t₁',0.5,3,0.1,'s'],dt:['Intervalo Δt',0.05,3,0.05,'s',2]},
  draw(p){ const x=u=>1.5*u*u, t2=p.t1+p.dt, vm=(x(t2)-x(p.t1))/p.dt, vi=3*p.t1;
    const g=graf({x:52,y:30,w:340,h:300,x0:0,x1:6.2,y0:0,y1:60,yl:'x (m)',yc:PO,xl:'t (s)',fn:[{f:x,c:PO},{f:u=>x(p.t1)+vm*(u-p.t1),c:V,w:1.8},{f:u=>x(p.t1)+vi*(u-p.t1),c:A,w:1.4,dash:1}],pts:[{x:p.t1,y:x(p.t1),c:PO},{x:t2,y:x(t2),c:PO}]});
    let s=g.svg; const xa=g.X(p.t1), xb=g.X(t2), ya=g.Y(x(p.t1)), yb=g.Y(x(t2));
    if (p.dt>0.35){ s+=dash(xa,ya,xb,ya,MU)+dash(xb,ya,xb,yb,MU)+TC((xa+xb)/2,ya+16,'Δt',MU)+TC(xb+8,(ya+yb)/2+5,'Δx',MU,'start'); }
    s+=TC(60,360,'secante (verde): velocidad media · tangente (naranja): instantánea',MU,'start').replace('f-t','f-c');
    return {svg:s,lect:[['Δx',fmt(x(t2)-x(p.t1),2)+' m',PO],['Δt',fmt(p.dt,2)+' s'],['v media = Δx/Δt',fmt(vm,2)+' m/s',V],['v instantánea en t₁',fmt(vi,2)+' m/s',A]]}; }
});

/* ---- caída libre y tiro vertical: y(t)=y0+v0 t−½ g t² ---- */
reg('caida',{
  def:{y0:20,v0:0,g:G,graf:1,hq:0},
  ctrl:{y0:['Altura inicial y₀',0,60,1,'m'],v0:['Velocidad inicial v₀ (+ hacia arriba)',-15,30,1,'m/s'],hq:['Altura que consultamos',1,40,0.5,'m']},
  dur:p=>{ const d=p.v0*p.v0+2*p.g*p.y0; return Math.max(0.6,(p.v0+Math.sqrt(d))/p.g); },
  draw(p,t){ const y=u=>p.y0+p.v0*u-.5*p.g*u*u, v=u=>p.v0-p.g*u, Tf=this.dur(p); const ym=p.y0+(p.v0>0?p.v0*p.v0/(2*p.g):0), top=Math.max(ym*1.12,5);
    const Y=q=>340-q/top*290; let s=suelo(20,150,340);
    s+=ln(40,340,40,44,MU,1.2); for(let k=0;k<=4;k++){ const q=top*k/4; s+=ln(36,Y(q),44,Y(q),MU,1)+`<text x="32" y="${Y(q)+4}" class="f-n" text-anchor="end">${fmt(q,0)}</text>`; } s+=N(30,36,'y (m)','start');
    if (p.y0>0.5) s+=`<rect x="50" y="${Y(p.y0)}" width="34" height="${340-Y(p.y0)}" fill="var(--suelo)" stroke="var(--cuerpoO)"/>`;
    if (p.v0>0) s+=dash(86,Y(ym),150,Y(ym),MU)+N(150,Y(ym)-5,'altura máx.','end');
    const by=Y(Math.max(0,y(t))); s+=pt(106,by-7,'',FG,7);
    const sv=-v(t)*3.2; s+=vec(106,by-7,0,Math.max(-80,Math.min(80,sv)),V,'v',{lado:-1}); s+=vec(128,by-7,0,34,A,'g',{lado:-1});
    if (p.graf){ const [va,vb]=marg(v(Tf),Math.max(p.v0,1),.15);
      const hp=[]; if (p.hq){ const dd=p.v0*p.v0-2*p.g*(p.hq-p.y0); if (dd>=0) [(p.v0-Math.sqrt(dd))/p.g,(p.v0+Math.sqrt(dd))/p.g].forEach((u,i)=>{ if (u>=0&&u<=Tf) hp.push({x:u,y:p.hq,c:FZ,t:'t'+(i?'₂':'₁')}); }); s+=dash(44,Y(p.hq),150,Y(p.hq),FZ)+TC(150,Y(p.hq)-5,'y = '+fmt(p.hq,1)+' m',FZ,'end'); }
      s+=graf({x:196,y:40,w:200,h:120,x0:0,x1:Tf,y0:0,y1:top,yl:'y (m)',yc:PO,fn:[{f:y,c:PO}].concat(p.hq?[{f:()=>p.hq,c:FZ,w:1.4,dash:1}]:[]),pts:hp.concat([{x:t,y:Math.max(0,y(t)),c:PO}]),vl:[{x:t}]}).svg;
      s+=graf({x:196,y:200,w:200,h:130,x0:0,x1:Tf,y0:va,y1:vb,yl:'v (m/s)',yc:V,xl:'t (s)',fn:[{f:v,c:V}],pts:[{x:t,y:v(t),c:V}],vl:[{x:t}]}).svg; }
    return {svg:s,lect:[['Tiempo',fmt(t,2)+' s'],['Altura y',fmt(Math.max(0,y(t)),1)+' m',PO],['Velocidad v',fmt(v(t),1)+' m/s',V],['Llega al suelo en',fmt(Tf,2)+' s']]}; }
});

/* ---- encuentro de dos móviles ---- */
reg('encuentro',{
  def:{xa:0,va:20,aa:0,xb:100,vb:-10,ab:0,T:0},
  ctrl:{va:['Velocidad de A',0,30,1,'m/s'],aa:['Aceleración de A',0,4,0.25,'m/s²',2],xb:['Posición inicial de B',20,200,5,'m'],vb:['Velocidad de B',-25,20,1,'m/s']},
  te(p){ const a=.5*(p.aa-p.ab), b=p.va-p.vb, c=p.xa-p.xb; let r=[]; if (Math.abs(a)<1e-9){ if (Math.abs(b)>1e-9) r=[-c/b]; } else { const d=b*b-4*a*c; if (d>=0) r=[(-b-Math.sqrt(d))/(2*a),(-b+Math.sqrt(d))/(2*a)]; } r=r.filter(u=>u>1e-6).sort((x,y)=>x-y); return r.length?r[0]:null; },
  dur(p){ if (p.T) return p.T; const te=this.te(p); return te?Math.min(60,te*1.35):10; },
  draw(p,t){ const xA=u=>p.xa+p.va*u+.5*p.aa*u*u, xB=u=>p.xb+p.vb*u+.5*p.ab*u*u, Tf=this.dur(p), te=this.te(p);
    let [lo,hi]=marg(Math.min(...rango(xA,0,Tf),...rango(xB,0,Tf)),Math.max(...rango(xA,0,Tf),...rango(xB,0,Tf)),.08); const X=q=>40+(q-lo)/(hi-lo)*350;
    let s=ln(30,84,400,84,FG,2); for(let k=0;k<=5;k++){ const q=lo+(hi-lo)*k/5; s+=`<text x="${X(q)}" y="102" class="f-n" text-anchor="middle">${fmt(q,0)}</text>`; } s+=N(400,116,'x (m)','end');
    s+=auto(X(xA(t)),76,'var(--agua2)','A')+auto(X(xB(t)),76,'var(--cuerpo)','B');
    const g=graf({x:48,y:136,w:350,h:200,x0:0,x1:Tf,y0:lo,y1:hi,yl:'x (m)',xl:'t (s)',fn:[{f:xA,c:PO},{f:xB,c:FZ}],pts:[{x:t,y:xA(t),c:PO},{x:t,y:xB(t),c:FZ}].concat(te&&te<=Tf?[{x:te,y:xA(te),c:FG,t:'encuentro'}]:[]),vl:[{x:t}]}); s+=g.svg;
    s+=TC(g.X(Tf*0.06),g.Y(xA(Tf*0.06))-8,'A',PO)+TC(g.X(Tf*0.06),g.Y(xB(Tf*0.06))-8,'B',FZ);
    return {svg:s,lect:[['Tiempo',fmt(t,2)+' s'],['x de A',fmt(xA(t),1)+' m',PO],['x de B',fmt(xB(t),1)+' m',FZ],['Se encuentran',te?('t = '+fmt(te,2)+' s, x = '+fmt(xA(te),1)+' m'):'no se encuentran']]}; }
});

/* ---- bloque sobre superficie horizontal: fuerza aplicada, normal, peso y roce ---- */
function estadoH(p){ const th=p.ang*Math.PI/180, P=p.m*G, Nn=Math.max(0,P-p.F*Math.sin(th)), Fx=p.F*Math.cos(th), fmax=p.mue*Nn; let f,a,est;
  if (Fx<=fmax+1e-9){ f=Fx; a=0; est=p.F>0?'en reposo (roce estático)':'en reposo'; } else { f=p.muk*Nn; a=(Fx-f)/p.m; est=p.muk>0?'acelera (roce cinético)':'acelera'; } return {th,P,Nn,Fx,fmax,f,a,est}; }
reg('dcl',{
  def:{m:5,F:20,ang:0,mue:0,muk:0,ver:'PNFf',acel:1,sumas:0,gf:0},
  ctrl:{m:['Masa m',1,20,0.5,'kg'],F:['Fuerza aplicada F',0,120,1,'N'],ang:['Ángulo de F',0,60,1,'°'],mue:['μ estático',0,1,0.05,'',2],muk:['μ cinético',0,1,0.05,'',2]},
  dur:p=>estadoH(p).a>1e-6?3:0, loop:true,
  draw(p,t){ const e=estadoH(p), k=p.gf?0.4:(e.P>110?0.55:1.15), esc=q=>Math.min(120,q*k); const dx=e.a>0?Math.min(150,.5*e.a*t*t*14):0; const bx=140+dx, by=p.gf?168:250; let s=suelo(20,400,by);
    s+=caja(bx,by,80,60,'m');
    const cx=bx, cy=by-30;
    if (p.ver.includes('P')) s+=vec(cx,cy,0,esc(e.P),PE,'P',{lado:-1});
    if (p.ver.includes('N')) s+=vec(cx,cy,0,-esc(e.Nn),NO,'N',{lado:1});
    if (p.ver.includes('F')&&p.F>0){ s+=vec(cx+40,cy,esc(p.F)*Math.cos(e.th),-esc(p.F)*Math.sin(e.th),FZ,'F',{lado:-1}); if (p.ang>3) s+=arco(cx+40,cy,26,0,e.th,MU,'θ'); }
    if (p.ver.includes('f')&&e.f>0.01) s+=vec(cx-40,by-6,-esc(e.f),0,RZ,'f',{lado:1});
    if (p.acel&&e.a>1e-6) s+=vec(bx-20,by-84,Math.min(90,e.a*14),0,A,'a',{lat:-.9});
    if (p.acel&&e.a<=1e-6) s+=TC(bx,by-80,'a = 0',A);
    if (p.gf){ const xm=Math.max(60,e.fmax*1.7,p.F*1.15), fk=p.muk*e.Nn; const g=graf({x:56,y:268,w:330,h:84,x0:0,x1:xm,y0:0,y1:Math.max(10,e.fmax*1.25),yl:'roce f (N)',yc:RZ,xl:'fuerza aplicada F (N)',fn:[{f:q=>q,c:RZ,a:0,b:e.fmax},{f:q=>fk,c:RZ,a:e.fmax,b:xm}],pts:[{x:e.Fx,y:e.f,c:RZ}],vl:[{x:e.fmax}]}); s+=g.svg+N(g.X(e.fmax)-4,264,'f máx = μₑ·N','end')+N(g.X(xm)-4,g.Y(fk)-6,'f = μ꜀·N','end'); }
    if (p.sumas){ s+=N(20,330,'EJE X:  F·cos θ − f = m·a','start')+N(20,350,'EJE Y:  N + F·sen θ − P = 0','start'); }
    return {svg:s,lect:[['Peso P = m·g',fmt(e.P,1)+' N',PE],['Normal N',fmt(e.Nn,1)+' N',NO],['Roce f',fmt(e.f,1)+' N'+(p.mue>0&&e.a===0?' (máx. '+fmt(e.fmax,1)+')':''),RZ],['Aceleración',fmt(e.a,2)+' m/s²',A],['Estado',e.est]]}; }
});

/* ---- plano inclinado ---- */
function estadoI(p){ const th=p.ang*Math.PI/180, P=p.m*G, Px=P*Math.sin(th), Py=P*Math.cos(th), Nn=Py, emp=p.F-Px; let f,a,est; const fmax=p.mue*Nn;
  if (Math.abs(emp)<=fmax+1e-9){ f=-emp; a=0; est='en reposo'; } else { const sg=Math.sign(emp); f=-sg*p.muk*Nn; a=(emp+f)/p.m; est=a>0?'sube acelerando':'baja acelerando'; } return {th,P,Px,Py,Nn,f,a,est,fmax}; }
reg('inclinado',{
  def:{ang:30,m:5,mue:0,muk:0,F:0,ver:'PNfF',desc:1,ejes:0,acel:1},
  ctrl:{ang:['Ángulo del plano θ',0,60,1,'°'],m:['Masa m',1,20,0.5,'kg'],mue:['μ estático',0,1,0.05,'',2],muk:['μ cinético',0,1,0.05,'',2],F:['Fuerza F (paralela, hacia arriba)',0,120,1,'N']},
  dur:p=>Math.abs(estadoI(p).a)>1e-6?2.6:0, loop:true,
  draw(p,t){ const e=estadoI(p), th=e.th, L=330, x0=40, y0=330, x1=x0+L*Math.cos(th), y1=y0-L*Math.sin(th), ux=Math.cos(th), uy=-Math.sin(th), nx=-Math.sin(th), ny=-Math.cos(th);
    let s=`<path d="M${x0} ${y0} L${x1.toFixed(1)} ${y0} L${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="var(--suelo)" stroke="var(--fg)" stroke-width="1.8"/>`+arco(x0,y0,44,0,th,MU,'θ');
    let d=L*0.5+(e.a?Math.sign(e.a)*Math.min(L*0.3,.5*Math.abs(e.a)*t*t*16):0); const bx=x0+d*ux, by=y0+d*uy;
    s+=caja(bx,by,64,44,'m',-p.ang); const cx=bx+nx*22, cy=by+ny*22; const k=Math.min(2.2,105/e.P), esc=q=>Math.min(125,q*k);
    if (p.ejes){ s+=fl(cx-ux*90,cy-uy*90,cx+ux*120,cy+uy*120,MU,1.2)+fl(cx-nx*60,cy-ny*60,cx+nx*100,cy+ny*100,MU,1.2)+N(cx+ux*128,cy+uy*128+4,'x')+N(cx+nx*108,cy+ny*108+4,'y'); }
    if (p.ver.includes('P')) s+=vec(cx,cy,0,esc(e.P),PE,'P',{lado:-1});
    if (p.desc&&p.ang>0){ const ax=-esc(e.Px)*ux, ay=-esc(e.Px)*uy, bx2=-esc(e.Py)*nx, by2=-esc(e.Py)*ny; s+=`<g opacity=".9">`+vec(cx,cy,ax,ay,PE,'Pₓ',{w:1.8,lado:1})+vec(cx,cy,bx2,by2,PE,'P_y',{w:1.8,lado:1})+`</g>`+dash(cx+ax,cy+ay,cx,cy+esc(e.P),PE)+dash(cx+bx2,cy+by2,cx,cy+esc(e.P),PE); }
    if (p.ver.includes('N')) s+=vec(cx,cy,esc(e.Nn)*nx,esc(e.Nn)*ny,NO,'N',{lado:-1});
    if (p.ver.includes('F')&&p.F>0) s+=vec(cx+ux*32,cy+uy*32,esc(p.F)*ux,esc(p.F)*uy,FZ,'F',{lado:1});
    if (p.ver.includes('f')&&Math.abs(e.f)>0.01) s+=vec(bx+ux*(e.f>0?32:-32)+nx*4,by+uy*(e.f>0?32:-32)+ny*4,esc(e.f)*ux,esc(e.f)*uy,RZ,'f',{lado:1});
    if (p.acel&&Math.abs(e.a)>1e-6) s+=vec(cx+nx*52,cy+ny*52,Math.sign(e.a)*Math.min(70,Math.abs(e.a)*12)*ux,Math.sign(e.a)*Math.min(70,Math.abs(e.a)*12)*uy,A,'a',{lado:-1});
    return {svg:s,lect:[['Pₓ = m·g·sen θ',fmt(e.Px,1)+' N',PE],['P_y = m·g·cos θ',fmt(e.Py,1)+' N',PE],['Normal N',fmt(e.Nn,1)+' N',NO],['Roce f',fmt(Math.abs(e.f),1)+' N',RZ],['Aceleración',fmt(Math.abs(e.a),2)+' m/s²',A],['Estado',e.est]]}; }
});

/* ---- dos bloques en contacto empujados por F (acción y reacción) ---- */
reg('contacto',{
  def:{ma:2,mb:4,F:3,pares:1},
  ctrl:{ma:['Masa de A',1,10,0.5,'kg'],mb:['Masa de B',1,10,0.5,'kg'],F:['Fuerza F sobre A',0,40,1,'N']},
  dur:p=>p.F>0?3:0, loop:true,
  draw(p,t){ const a=p.F/(p.ma+p.mb), C=p.mb*a, dx=Math.min(120,.5*a*t*t*20), wa=44+p.ma*5, wb=44+p.mb*5, xa=90+dx, y=230; let s=suelo(20,400,y);
    s+=caja(xa+wa/2,y,wa,56,'A')+caja(xa+wa+wb/2,y,wb,56,'B'); const k=4, esc=q=>Math.min(90,Math.max(14,q*k));
    if (p.F>0){ s+=vec(xa-esc(p.F)-4,y-28,esc(p.F),0,FZ,'F',{lat:-.9,punta:false});
      if (p.pares){ s+=vec(xa+wa,y-40,esc(C),0,TE,'',{})+vec(xa+wa,y-16,-esc(C),0,RZ,'',{})+TC(xa+wa+wb/2+10,y-66,'F de A sobre B',TE)+TC(xa+wa/2-10,y+28,'F de B sobre A',RZ); }
      s+=vec(xa+wa-20,y-100,Math.min(80,a*30),0,A,'a',{lat:-.9}); }
    s+=N(20,320,'Las dos fuerzas de contacto valen lo mismo y son opuestas (3.ª ley).','start')+N(20,340,'Cada una actúa sobre un cuerpo distinto: no se cancelan.','start');
    return {svg:s,lect:[['Aceleración a = F/(m_A+m_B)',fmt(a,2)+' m/s²',A],['Fuerza de contacto',fmt(C,2)+' N',TE],['Neta sobre A',fmt(p.ma*a,2)+' N'],['Neta sobre B',fmt(p.mb*a,2)+' N']]}; }
});

/* ---- máquina de Atwood ---- */
reg('atwood',{
  def:{m1:3,m2:5},
  ctrl:{m1:['Masa m₁ (izquierda)',0.5,10,0.5,'kg'],m2:['Masa m₂ (derecha)',0.5,10,0.5,'kg']},
  dur:p=>{ const a=Math.abs(p.m2-p.m1)*G/(p.m1+p.m2); return a>1e-6?Math.sqrt(2*1.1/a):0; },
  draw(p,t){ const a=(p.m2-p.m1)*G/(p.m1+p.m2), Tn=2*p.m1*p.m2*G/(p.m1+p.m2), d=Math.max(-1.1,Math.min(1.1,.5*a*t*t))*70; const cx=210, cy=70, R=38; let s='';
    s+=ln(cx,20,cx,cy,FG,3)+ln(150,20,270,20,FG,3)+`<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--suelo)" stroke="var(--fg)" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="4" fill="var(--fg)"/>`;
    const y1=220-d, y2=220+d, s1=30+p.m1*3, s2=30+p.m2*3;
    s+=ln(cx-R,cy,cx-R,y1-s1,TE,2)+ln(cx+R,cy,cx+R,y2-s2,TE,2)+caja(cx-R,y1,s1+14,s1,'m₁')+caja(cx+R,y2,s2+14,s2,'m₂');
    const k=1.3, esc=q=>Math.min(100,q*k);
    s+=vec(cx-R-30,y1-s1/2,0,-esc(Tn),TE,'T',{lado:1})+vec(cx-R-30,y1-s1/2,0,esc(p.m1*G),PE,'P₁',{lado:-1});
    s+=vec(cx+R+30,y2-s2/2,0,-esc(Tn),TE,'T',{lado:-1})+vec(cx+R+30,y2-s2/2,0,esc(p.m2*G),PE,'P₂',{lado:1});
    if (Math.abs(a)>1e-6){ s+=vec(cx-R-74,220,0,-Math.sign(a)*36,A,'a',{lado:1})+vec(cx+R+74,220,0,Math.sign(a)*36,A,'a',{lado:-1}); }
    return {svg:s,lect:[['Aceleración',fmt(Math.abs(a),2)+' m/s²',A],['Tensión T',fmt(Tn,1)+' N',TE],['P₁',fmt(p.m1*G,1)+' N',PE],['P₂',fmt(p.m2*G,1)+' N',PE]]}; }
});

/* ---- bloque sobre mesa unido por una cuerda a otro que cuelga ---- */
reg('mesa',{
  def:{m1:4,m2:2,mu:0},
  ctrl:{m1:['Masa sobre la mesa m₁',0.5,10,0.5,'kg'],m2:['Masa que cuelga m₂',0.5,10,0.5,'kg'],mu:['μ entre m₁ y la mesa',0,1,0.05,'',2]},
  a(p){ const f=p.mu*p.m1*G; return p.m2*G>f?(p.m2*G-f)/(p.m1+p.m2):0; },
  dur(p){ const a=this.a(p); return a>1e-6?Math.sqrt(2*1.2/a):0; },
  draw(p,t){ const a=this.a(p), Tn=a>0?p.m2*(G-a):p.m2*G, f=a>0?p.mu*p.m1*G:Math.min(p.m2*G,p.mu*p.m1*G), d=Math.min(1.2,.5*a*t*t)*70; const my=150, px=300; let s='';
    s+=`<rect x="20" y="${my}" width="${px-20}" height="14" fill="var(--suelo)" stroke="var(--fg)" stroke-width="1.6"/>`+ln(40,my+14,40,340,FG,2)+ln(px-20,my+14,px-20,340,FG,2);
    s+=`<circle cx="${px+10}" cy="${my-12}" r="14" fill="var(--suelo)" stroke="var(--fg)" stroke-width="2"/>`;
    const bx=120+d, s1=36+p.m1*3, s2=30+p.m2*3, y2=230+d;
    s+=caja(bx,my,s1+16,s1,'m₁')+ln(bx+(s1+16)/2,my-26,px+10,my-26,TE,2)+ln(px+24,my-12,px+24,y2-s2,TE,2)+caja(px+24,y2,s2+12,s2,'m₂');
    const k=1.4, esc=q=>Math.min(90,q*k);
    s+=vec(bx,my-s1/2,0,esc(p.m1*G)*.6,PE,'P₁',{lado:-1})+vec(bx,my-s1/2,0,-esc(p.m1*G)*.6,NO,'N',{lado:1})+vec(bx+(s1+16)/2,my-s1/2,esc(Tn),0,TE,'T',{lat:-.9});
    if (f>0.01) s+=vec(bx-(s1+16)/2,my-5,-esc(f),0,RZ,'f',{lat:.9});
    s+=vec(px+62,y2-s2/2,0,-esc(Tn),TE,'T',{lado:-1})+vec(px+62,y2-s2/2,0,esc(p.m2*G),PE,'P₂',{lado:1});
    if (a>1e-6) s+=vec(bx-10,my-s1-22,34,0,A,'a',{lat:-.9})+vec(px-10,y2-s2/2,0,34,A,'a',{lado:1});
    return {svg:s,lect:[['Aceleración',fmt(a,2)+' m/s²',A],['Tensión T',fmt(Tn,1)+' N',TE],['Roce f',fmt(f,1)+' N',RZ],['Estado',a>0?'se mueven':'en reposo']]}; }
});

/* ---- ascensor: peso aparente ---- */
reg('ascensor',{
  def:{m:70,a:0},
  ctrl:{m:['Masa de la persona',40,120,1,'kg'],a:['Aceleración del ascensor (↑ positiva)',-9.8,6,0.2,'m/s²']},
  dur:()=>3, loop:true,
  draw(p,t){ const Nn=Math.max(0,p.m*(G+p.a)), P=p.m*G; const d=Math.sin(t/3*2*Math.PI)*0; const ey=60-Math.max(-30,Math.min(30,p.a*4))*Math.sin(Math.min(1,t/3)*Math.PI); let s='';
    s+=ln(110,10,110,370,MU,1)+ln(310,10,310,370,MU,1)+`<rect x="120" y="${ey}" width="180" height="270" rx="4" fill="var(--panel)" stroke="var(--fg)" stroke-width="2.4"/>`+ln(210,10,210,ey,TE,2);
    const fy=ey+270; s+=`<rect x="170" y="${fy-22}" width="80" height="14" rx="3" fill="var(--suelo)" stroke="var(--cuerpoO)"/>`+TC(210,fy-26+16,'','');
    s+=`<circle cx="210" cy="${fy-150}" r="16" fill="var(--cuerpo)" stroke="var(--cuerpoO)" stroke-width="1.6"/><path d="M210 ${fy-134} V${fy-70} M210 ${fy-70} L196 ${fy-22} M210 ${fy-70} L224 ${fy-22} M210 ${fy-120} L186 ${fy-90} M210 ${fy-120} L234 ${fy-90}" stroke="var(--cuerpoO)" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    const k=0.11, esc=q=>Math.min(120,q*k);
    s+=vec(250,fy-95,0,esc(P),PE,'P',{lado:1})+vec(170,fy-95,0,-esc(Nn),NO,'N',{lado:-1});
    if (Math.abs(p.a)>0.05) s+=vec(340,200,0,-Math.sign(p.a)*Math.min(70,Math.abs(p.a)*9),A,'a',{lado:1}); else s+=TC(350,200,'a = 0',A);
    s+=N(210,fy+18,'la balanza marca N');
    return {svg:s,lect:[['Peso real P = m·g',fmt(P,0)+' N',PE],['Normal (lo que marca)',fmt(Nn,0)+' N',NO],['Equivale a',fmt(Nn/G,1)+' kg'],['Sensación',p.a>0.05?'más pesado':p.a<-9.75?'ingravidez':p.a<-0.05?'más liviano':'normal']]}; }
});
})();

/* Simuladores · unidades 2 a 5 (equilibrio, vectores, proyectil, movimiento circular) */
(function(){
'use strict';
const {T,TC,N,fl,vec,pt,dash,ln,cota,cotaH,graf,suelo,caja,arco,fmt,reg,P3,poly3,vec3,lin3,txt3,pinta}=F;
const G=9.8, V='var(--vel)', A='var(--acel)', FZ='var(--fza)', PE='var(--peso)', NO='var(--norm)', RZ='var(--roz)', TE='var(--ten)', PO='var(--pos)', MU='var(--muted)', FG='var(--fg)';
const rad=d=>d*Math.PI/180;

/* ---- cuerpo colgado de dos cuerdas ---- */
reg('cables',{
  def:{P:125,a2:37,a3:53,comp:0},
  ctrl:{P:['Peso del cuerpo',20,500,5,'N'],a2:['Ángulo de la cuerda izquierda',5,85,1,'°'],a3:['Ángulo de la cuerda derecha',0,85,1,'°']},
  draw(p){ const a=rad(p.a2), b=rad(p.a3), T2=p.P*Math.cos(b)/Math.sin(a+b), T3=p.P*Math.cos(a)/Math.sin(a+b); const cx=210, cy=170, L=150;
    const ax=cx-L*Math.cos(a), ay=cy-L*Math.sin(a), bx=cx+L*Math.cos(b), by=cy-L*Math.sin(b); let s='';
    const anc=(x,y)=>`<rect x="${x-14}" y="${y-12}" width="28" height="12" fill="url(#raya)" opacity=".6"/><line x1="${x-14}" y1="${y}" x2="${x+14}" y2="${y}" stroke="var(--fg)" stroke-width="2"/>`;
    s+=anc(ax,ay)+(p.a3<3?`<rect x="${bx}" y="${by-16}" width="12" height="32" fill="url(#raya)" opacity=".6"/><line x1="${bx}" y1="${by-16}" x2="${bx}" y2="${by+16}" stroke="var(--fg)" stroke-width="2"/>`:anc(bx,by));
    s+=ln(ax,ay,cx,cy,FG,2)+ln(bx,by,cx,cy,FG,2)+ln(cx,cy,cx,cy+70,FG,2)+caja(cx,cy+118,62,48,'P');
    s+=dash(cx-70,cy,cx+70,cy,MU)+arco(cx,cy,34,Math.PI-a,Math.PI,MU,'θ₂')+(p.a3>=3?arco(cx,cy,34,0,b,MU,'θ₃'):'');
    const k=Math.min(0.7,110/Math.max(T2,T3,p.P)), e=q=>q*k;
    s+=vec(cx,cy,-e(T2)*Math.cos(a),-e(T2)*Math.sin(a),TE,'T₂',{lado:-1})+vec(cx,cy,e(T3)*Math.cos(b),-e(T3)*Math.sin(b),FZ,'T₃',{lado:1})+vec(cx,cy,0,e(p.P),PE,'T₁ = P',{lado:-1,k:20});
    if (p.comp){ s+=`<g opacity=".85">`+vec(cx,cy,-e(T2)*Math.cos(a),0,TE,'',{w:1.6})+vec(cx,cy,0,-e(T2)*Math.sin(a),TE,'',{w:1.6})+vec(cx,cy,e(T3)*Math.cos(b),0,FZ,'',{w:1.6})+vec(cx,cy,0,-e(T3)*Math.sin(b),FZ,'',{w:1.6})+`</g>`; }
    s+=pt(cx,cy,'',FG,4)+N(20,350,'En el nudo: lo horizontal se cancela y lo vertical sostiene el peso.','start');
    return {svg:s,lect:[['Tensión T₂ (izquierda)',fmt(T2,1)+' N',TE],['Tensión T₃ (derecha)',fmt(T3,1)+' N',FZ],['T₂·cos θ₂ = T₃·cos θ₃',fmt(T2*Math.cos(a),1)+' N'],['T₂·sen θ₂ + T₃·sen θ₃',fmt(T2*Math.sin(a)+T3*Math.sin(b),1)+' N',PE]]}; }
});

/* ---- pares de acción y reacción: libro sobre la mesa ---- */
reg('pares',{
  def:{ver:'PN',reac:0},
  draw(p){ let s=''; s+=`<path d="M-40 420 A 330 330 0 0 1 460 420" fill="var(--suelo)" stroke="var(--cuerpoO)"/>`+TC(210,372,'Tierra',MU);
    s+=`<rect x="90" y="200" width="240" height="14" fill="var(--cuerpo)" stroke="var(--cuerpoO)"/>`+ln(110,214,110,300,'var(--cuerpoO)',6)+ln(310,214,310,300,'var(--cuerpoO)',6)+N(338,212,'mesa','start');
    s+=`<rect x="165" y="170" width="90" height="30" rx="3" fill="var(--agua2)" stroke="var(--cuerpoO)" stroke-width="1.6"/>`+N(210,189,'libro');
    if (p.ver.includes('P')) s+=vec(236,185,0,84,PE,'',{})+TC(246,262,'P: la Tierra atrae al libro',PE,'start');
    if (p.ver.includes('N')) s+=vec(184,185,0,-84,NO,'',{})+TC(196,112,'N: la mesa empuja al libro',NO,'start');
    if (p.reac){ s+=`<g class="hl">`+vec(236,352,0,-52,PE,'',{})+TC(246,330,'el libro atrae a la Tierra',PE,'start')+vec(150,216,0,58,NO,'',{})+TC(140,262,'el libro empuja',NO,'end')+TC(140,280,'a la mesa',NO,'end')+`</g>`; }
    return {svg:s}; }
});

/* ---- suma de vectores y componentes ---- */
reg('vectores',{
  def:{A:6,aA:30,B:4,aB:120,solo:0},
  ctrl:{A:['Módulo de A',0,9,0.5,''],aA:['Ángulo de A',0,360,5,'°'],B:['Módulo de B',0,9,0.5,''],aB:['Ángulo de B',0,360,5,'°']},
  draw(p){ const k=15, ox=200, oy=215; const ax=p.A*Math.cos(rad(p.aA)), ay=p.A*Math.sin(rad(p.aA)), bx=p.solo?0:p.B*Math.cos(rad(p.aB)), by=p.solo?0:p.B*Math.sin(rad(p.aB)), rx=ax+bx, ry=ay+by;
    let s=fl(20,oy,400,oy,MU,1.2)+fl(ox,360,ox,30,MU,1.2)+N(404,oy+14,'x','end')+N(ox+8,36,'y','start');
    for(let i=-12;i<=13;i++){ if(i&&ox+i*k>24&&ox+i*k<396) s+=ln(ox+i*k,oy-2,ox+i*k,oy+2,MU,1); if(i&&oy-i*k>34&&oy-i*k<356) s+=ln(ox-2,oy-i*k,ox+2,oy-i*k,MU,1); }
    if (p.solo){ s+=dash(ox+ax*k,oy,ox+ax*k,oy-ay*k,PO)+dash(ox,oy-ay*k,ox+ax*k,oy-ay*k,PO)+vec(ox,oy,ax*k,0,PO,'Aₓ',{w:2,lat:Math.sign(ay||1)*1.1,punta:false})+vec(ox,oy,0,-ay*k,PO,'A_y',{w:2,lat:Math.sign(ax||1)*1.1,punta:false})+vec(ox,oy,ax*k,-ay*k,FZ,'A',{lado:-1})+(p.A>1?arco(ox,oy,26,0,rad(p.aA),MU,'θ'):'');
      return {svg:s,lect:[['Aₓ = A·cos θ',fmt(ax,2),PO],['A_y = A·sen θ',fmt(ay,2),PO],['Módulo √(Aₓ²+A_y²)',fmt(Math.hypot(ax,ay),2),FZ],['Ángulo',fmt(p.aA,0)+'°']]}; }
    s+=vec(ox,oy,ax*k,-ay*k,FZ,'A',{lado:-1})+vec(ox+ax*k,oy-ay*k,bx*k,-by*k,TE,'B',{lado:-1})+`<g opacity=".35">`+vec(ox,oy,bx*k,-by*k,TE,'',{w:1.8})+`</g>`+vec(ox,oy,rx*k,-ry*k,FG,'R = A + B',{lado:1,k:16});
    s+=dash(ox+rx*k,oy,ox+rx*k,oy-ry*k,MU)+dash(ox,oy-ry*k,ox+rx*k,oy-ry*k,MU);
    let ang=Math.atan2(ry,rx)*180/Math.PI; if (ang<0) ang+=360;
    return {svg:s,lect:[['Rₓ = Aₓ + Bₓ',fmt(ax,2)+' + '+fmt(bx,2)+' = '+fmt(rx,2)],['R_y = A_y + B_y',fmt(ay,2)+' + '+fmt(by,2)+' = '+fmt(ry,2)],['Módulo de R',fmt(Math.hypot(rx,ry),2)],['Ángulo de R',fmt(ang,1)+'°']]}; }
});

/* ---- tiro de proyectil ---- */
function proy(p){ const a=rad(p.ang), vx=p.v0*Math.cos(a), vy=p.v0*Math.sin(a), Tf=(vy+Math.sqrt(vy*vy+2*p.g*p.h0))/p.g; return {vx,vy,Tf,R:vx*Tf,H:p.h0+(vy>0?vy*vy/(2*p.g):0),ts:vy>0?vy/p.g:0}; }
reg('proyectil',{
  def:{v0:20,ang:45,h0:0,g:G,comp:1,estro:0,gemelo:0,marcas:1},
  ctrl:{v0:['Velocidad inicial v₀',5,100,1,'m/s'],ang:['Ángulo de lanzamiento',-30,90,1,'°'],h0:['Altura inicial',0,200,1,'m']},
  dur:p=>Math.max(0.3,proy(p).Tf), vel:p=>Math.max(1,proy(p).Tf/4.5),
  draw(p,t){ const q=proy(p), s0=Math.min(350/Math.max(q.R,q.H*0.4,1),255/Math.max(q.H,1)); const X=x=>40+x*s0, Y=y=>330-y*s0; const x=u=>q.vx*u, y=u=>p.h0+q.vy*u-.5*p.g*u*u;
    let s=suelo(20,410,330); if (p.h0>0) s+=`<rect x="14" y="${Y(p.h0)}" width="26" height="${330-Y(p.h0)}" fill="var(--suelo)" stroke="var(--cuerpoO)"/>`;
    let d=''; for(let i=0;i<=80;i++){ const u=q.Tf*i/80; d+=(i?'L':'M')+X(x(u)).toFixed(1)+' '+Y(y(u)).toFixed(1)+' '; } s+=`<path d="${d}" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="5 4"/>`;
    if (p.estro){ const n=10; for(let i=0;i<=n;i++){ const u=q.Tf*i/n; s+=`<circle cx="${X(x(u)).toFixed(1)}" cy="${Y(y(u)).toFixed(1)}" r="3.5" fill="var(--muted)" opacity=".7"/>`; if (p.gemelo) s+=`<circle cx="${X(0)+14}" cy="${Y(y(u)).toFixed(1)}" r="3.5" fill="${A}" opacity=".5"/>`+dash(X(0)+14,Y(y(u)),X(x(u)),Y(y(u)),MU); } }
    if (p.marcas){ if (q.ts>0){ s+=dash(X(x(q.ts)),Y(q.H),X(x(q.ts)),330,MU)+TC(X(x(q.ts)),Y(q.H)-8,'h máx = '+fmt(q.H,1)+' m',MU); } s+=cotaH(X(0),X(q.R),352,'alcance = '+fmt(q.R,1)+' m',PO); }
    const bx=X(x(t)), by=Y(y(t)), vy=q.vy-p.g*t, kv=Math.min(2.6,70/Math.max(p.v0,1));
    if (p.comp){ s+=vec(bx,by,q.vx*kv,0,V,'vₓ',{w:2,lat:1.1})+vec(bx,by,0,-vy*kv,V,'v_y',{w:2,lado:vy>0?-1:1}); }
    s+=vec(bx,by,q.vx*kv,-vy*kv,FG,'v',{lado:-1})+vec(bx-16,by,0,30,A,'g',{lado:1})+pt(bx,by,'',FZ,6);
    if (p.gemelo&&!p.estro) s+=pt(X(0)+14,by,'',A,6);
    return {svg:s,lect:[['Tiempo',fmt(t,2)+' s'],['x',fmt(x(t),1)+' m',PO],['y',fmt(Math.max(0,y(t)),1)+' m',PO],['vₓ (constante)',fmt(q.vx,1)+' m/s',V],['v_y',fmt(vy,1)+' m/s',V],['Rapidez',fmt(Math.hypot(q.vx,vy),1)+' m/s'],['Tiempo de vuelo',fmt(q.Tf,2)+' s']]}; }
});

/* ---- cruzar un río: velocidad relativa en el plano ---- */
reg('rio',{
  def:{vb:10,vr:5,ang:0,ancho:3},
  ctrl:{vb:['Velocidad del bote respecto del agua',2,20,0.5,'km/h'],vr:['Velocidad del río',0,12,0.5,'km/h'],ang:['Rumbo del bote (contra la corriente)',0,60,1,'°']},
  dur:p=>{ const vy=p.vb*Math.cos(rad(p.ang)); return vy>0.01?4:0; }, loop:true,
  draw(p,t){ const a=rad(p.ang), vx=p.vr-p.vb*Math.sin(a), vy=p.vb*Math.cos(a), tc=p.ancho/vy, deriva=vx*tc; const y0=300, y1=70, k=(y0-y1)/p.ancho; let s='';
    s+=`<rect x="10" y="${y1}" width="400" height="${y0-y1}" fill="var(--agua1)"/>`+ln(10,y0,410,y0,FG,2)+ln(10,y1,410,y1,FG,2)+N(20,y0+16,'orilla de salida','start')+N(20,y1-8,'orilla de llegada','start');
    for(let i=0;i<4;i++) s+=fl(40+i*100,y0-22,40+i*100+Math.min(60,p.vr*6),y0-22,'var(--agua2)',2);
    const x0=150, f=Math.min(1,t/4), bx=x0+deriva*k*f, by=y0-(y0-y1)*f; s+=dash(x0,y0,x0+deriva*k,y1,MU)+dash(x0,y0,x0,y1,MU);
    const kv=7; s+=vec(bx,by,-p.vb*Math.sin(a)*kv,-p.vb*Math.cos(a)*kv,FZ,'v bote/agua',{lado:-1,k:16})+vec(bx,by,p.vr*kv,0,'var(--agua2)','v río',{lat:1.1})+vec(bx,by,vx*kv,-vy*kv,FG,'v bote/tierra',{lado:1,k:16})+pt(bx,by,'',FG,5);
    if (Math.abs(deriva)>0.05) s+=cotaH(x0,x0+deriva*k,y1-22,'deriva '+fmt(Math.abs(deriva),2)+' km',MU,true);
    return {svg:s,lect:[['Velocidad respecto de la orilla',fmt(Math.hypot(vx,vy),2)+' km/h'],['Dirección respecto del norte',fmt(Math.atan2(vx,vy)*180/Math.PI,1)+'°'],['Tiempo de cruce',fmt(tc*60,1)+' min'],['Deriva río abajo',fmt(deriva,2)+' km']]}; }
});

/* ---- movimiento circular ---- */
reg('circular',{
  def:{R:0.5,w0:2,alfa:0,ver:'vn'},
  ctrl:{R:['Radio R',0.1,2,0.05,'m',2],w0:['Velocidad angular inicial ω₀',0,8,0.1,'rad/s'],alfa:['Aceleración angular α',-1,3,0.1,'rad/s²']},
  dur:p=>Math.abs(p.alfa)>1e-6?6:(p.w0>0.01?2*Math.PI/p.w0:0),
  draw(p,t){ const loop=Math.abs(p.alfa)<1e-6; const w=p.w0+p.alfa*t, th=p.w0*t+.5*p.alfa*t*t, v=w*p.R, an=w*w*p.R, at=p.alfa*p.R; const cx=170, cy=185, r=110; const x=cx+r*Math.cos(th), y=cy-r*Math.sin(th), tx=-Math.sin(th), ty=-Math.cos(th);
    let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="2"/>`+dash(cx,cy,cx+r+24,cy,MU)+ln(cx,cy,x,y,MU,1.4)+pt(cx,cy,'',MU,3)+TC((cx+x)/2+8*Math.sin(th),(cy+y)/2+8*Math.cos(th),'R',MU);
    const tm=((th%(2*Math.PI))+2*Math.PI)%(2*Math.PI); if (tm>0.15) s+=arco(cx,cy,26,0,tm,PO,'θ');
    const kv=Math.min(70,Math.abs(v)*22+12)*Math.sign(v||1), ka=Math.min(80,an*9+10), kt=Math.min(60,Math.abs(at)*40+10)*Math.sign(at);
    if (p.ver.includes('v')&&Math.abs(w)>1e-3) s+=vec(x,y,tx*kv,ty*kv,V,'v',{lado:-1});
    if (p.ver.includes('n')&&an>1e-3) s+=vec(x,y,(cx-x)/r*ka,(cy-y)/r*ka,A,'aₙ',{lado:1});
    if (p.ver.includes('t')&&Math.abs(at)>1e-3){ s+=vec(x,y,tx*kt,ty*kt,TE,'aₜ',{lado:1,w:2.2}); if (an>1e-3) s+=vec(x,y,(cx-x)/r*ka+tx*kt,(cy-y)/r*ka+ty*kt,FZ,'a',{lado:-1,w:2.2}); }
    s+=pt(x,y,'',FG,7);
    s+=N(300,60,'ω = '+fmt(w,2)+' rad/s','start')+N(300,78,'= '+fmt(w*60/(2*Math.PI),1)+' rpm','start')+N(300,104,'vueltas: '+fmt(th/(2*Math.PI),2),'start');
    return {svg:s,lect:[['Ángulo θ',fmt(th,2)+' rad',PO],['ω',fmt(w,2)+' rad/s'],['v = ω·R',fmt(v,2)+' m/s',V],['aₙ = ω²·R',fmt(an,2)+' m/s²',A],['aₜ = α·R',fmt(at,2)+' m/s²',TE],[loop?'Período T = 2π/ω':'a total',loop?(p.w0>0.01?fmt(2*Math.PI/p.w0,2)+' s':'—'):fmt(Math.hypot(an,at),2)+' m/s²']]}; }
});

/* ---- curva peraltada en 3D ---- */
reg('peralte',{
  def:{ang:20,v:20,R:80,mu:0.3,yaw:-0.5,pitch:0.5}, d3:true,
  ctrl:{ang:['Ángulo de peralte θ',0,45,1,'°'],v:['Velocidad del auto',2,45,1,'m/s'],R:['Radio de la curva',20,200,5,'m'],mu:['Coeficiente de roce μ',0,1,0.05,'',2]},
  dur:()=>8, loop:true,
  draw(p,t){ const th=rad(p.ang), cam={yaw:p.yaw,pitch:p.pitch,cx:210,cy:215,s:46}; const r1=2.4, r2=3.6, rm=3, zt=r=>(r-r1)*Math.tan(th); const obj=[]; const n=40;
    for(let i=0;i<n;i++){ const a0=2*Math.PI*i/n, a1=2*Math.PI*(i+1)/n; const c=(r,a)=>[r*Math.cos(a),r*Math.sin(a),zt(r)];
      obj.push(poly3(cam,[c(r1,a0),c(r2,a0),c(r2,a1),c(r1,a1)],'var(--suelo)','var(--line)'));
      if (p.ang>0) obj.push(poly3(cam,[[r2*Math.cos(a0),r2*Math.sin(a0),0],c(r2,a0),c(r2,a1),[r2*Math.cos(a1),r2*Math.sin(a1),0]],'var(--cuerpo)','var(--line)',.5)); }
    const ac=p.v*p.v/p.R, vid=Math.sqrt(G*p.R*Math.tan(th)), Nn=G*Math.cos(th)+ac*Math.sin(th), fn=ac*Math.cos(th)-G*Math.sin(th), ok=Math.abs(fn)<=p.mu*Nn+1e-9;
    const ph=(p.v/p.R)*t*2.2, cxp=rm*Math.cos(ph), cyp=rm*Math.sin(ph), cz=zt(rm)+0.12, er=[Math.cos(ph),Math.sin(ph),0];
    const nrm=[-Math.sin(th)*er[0],-Math.sin(th)*er[1],Math.cos(th)], slo=[Math.cos(th)*er[0],Math.cos(th)*er[1],Math.sin(th)], O=[cxp,cyp,cz], add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
    const tg=[-Math.sin(ph),Math.cos(ph),0], box=[]; [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j])=>box.push(add(add(O,tg,i*.28),slo,j*.16)));
    obj.push(Object.assign(poly3(cam,box,'var(--agua2)','var(--cuerpoO)'),{z:P3(cam,O[0],O[1],O[2])[2]+0.3}));
    const kf=1.25/G; const top=(o)=>Object.assign(o,{z:99});
    obj.push(top(vec3(cam,O,add(O,[0,0,-1],G*kf),'var(--peso)','P')));
    obj.push(top(vec3(cam,O,add(O,nrm,Nn*kf),'var(--norm)','N')));
    if (Math.abs(fn)>0.05&&p.mu>0) obj.push(top(vec3(cam,O,add(O,slo,-Math.sign(fn)*Math.min(Math.abs(fn),p.mu*Nn)*kf),'var(--roz)','f')));
    obj.push(top(vec3(cam,O,add(O,er,-Math.min(1.6,ac*kf)),'var(--acel)','a꜀')));
    obj.push(lin3(cam,[0,0,0],[0,0,1.2],MU,1,true)); obj.push(txt3(cam,[0,0,1.35],'centro',MU));
    let s=pinta(obj)+N(14,22,'Arrastrá para girar la vista','start');
    const est= ok ? (Math.abs(fn)<0.05?'velocidad ideal: no necesita roce':'toma la curva (el roce alcanza)') : (fn>0?'derrapa hacia afuera':'resbala hacia adentro');
    return {svg:s,lect:[['Velocidad ideal √(g·R·tan θ)',fmt(vid,1)+' m/s ('+fmt(vid*3.6,0)+' km/h)',V],['a꜀ = v²/R',fmt(ac,2)+' m/s²',A],['Roce necesario (por kg)',fmt(Math.abs(fn),2)+' N',RZ],['Roce máximo μ·N (por kg)',fmt(p.mu*Nn,2)+' N',RZ],['Estado',est]]}; }
});
})();

/* Simuladores didácticos de apoyo (figuras que se arman paso a paso) */
(function(){
'use strict';
const {T,TC,N,fl,vec,pt,dash,ln,cota,cotaH,graf,suelo,caja,arco,fmt,reg}=F;
const G=9.8, V='var(--vel)', A='var(--acel)', FZ='var(--fza)', PE='var(--peso)', NO='var(--norm)', RZ='var(--roz)', TE='var(--ten)', PO='var(--pos)', MU='var(--muted)', FG='var(--fg)';
const rad=d=>d*Math.PI/180;
const auto=(x,y,c,op)=>`<g transform="translate(${x.toFixed(1)} ${y})" opacity="${op||1}"><path d="M-22 -8 h8 l6 -9 h16 l6 9 h8 v8 h-44z" fill="${c||'var(--cuerpo)'}" stroke="var(--cuerpoO)" stroke-width="1.5"/><circle cx="-11" cy="0" r="5" fill="var(--fg)"/><circle cx="11" cy="0" r="5" fill="var(--fg)"/></g>`;
const sg=v=>(v>0?'+':v<0?'−':'')+fmt(Math.abs(v),0);

/* ---- eje de posiciones: sistema de referencia, posición, desplazamiento y distancia ---- */
reg('eje',{
  def:{xi:-10,xf:20,xm:30,ref:0,pos:0,desp:0,ida:0},
  ctrl:{xi:['Posición inicial xᵢ',-18,36,1,'m'],xf:['Posición final x_f',-18,36,1,'m'],xm:['Hasta dónde llega antes de volver',-18,38,1,'m']},
  dur:p=>p.ida?5:0, tquieto:()=>5,
  draw(p,t){ const X=x=>150+x*6, y=210; let s='';
    s+=fl(24,y,404,y,FG,2); for(let x=-20;x<=40;x+=10) s+=ln(X(x),y-5,X(x),y+5,FG,1.4)+`<text x="${X(x)}" y="${y+22}" class="f-n" text-anchor="middle">${x}</text>`; s+=N(404,y+38,'x (m)','end');
    s+=ln(X(0),y-12,X(0),y+12,PO,3);
    if (p.ref){ s+=`<g class="hl">`+TC(X(0),y+56,'origen: x = 0',PO)+fl(X(0),y+42,X(0),y+16,PO,1.6)+TC(330,y-70,'sentido positivo (+)',V)+fl(270,y-56,390,y-56,V,2.4)+TC(80,y-70,'lado negativo (−)',MU)+TC(210,60,'reloj: t = 0 cuando empezás a medir',MU)+`</g>`; }
    let xc=p.xf;
    if (p.ida){ const d1=Math.abs(p.xm-p.xi), d2=Math.abs(p.xf-p.xm), D=d1+d2||1, u=Math.min(1,t/5)*D; xc = u<=d1 ? p.xi+Math.sign(p.xm-p.xi)*u : p.xm+Math.sign(p.xf-p.xm)*(u-d1);
      s+=ln(X(p.xi),y-58,X(u<=d1?xc:p.xm),y-58,RZ,3)+(u>d1?ln(X(p.xm),y-58,X(p.xm),y-70,RZ,3)+ln(X(p.xm),y-70,X(xc),y-70,RZ,3):'')+TC(X((p.xi+p.xm)/2),y-84,'camino recorrido',RZ);
      s+=auto(X(p.xi),y-8,null,.35)+auto(X(xc),y-8,'var(--agua2)');
      if (t>=5-1e-6) s+=cotaH(X(p.xi),X(p.xf),y+62,'Δx = '+sg(p.xf-p.xi)+' m',PO);
      return {vb:'0 50 420 250',svg:s,lect:[['Distancia recorrida',fmt(Math.min(u,D),0)+' m',RZ],['Desplazamiento Δx',sg(xc-p.xi)+' m',PO],['Posición actual',sg(xc)+' m']]}; }
    if (p.desp){ s+=auto(X(p.xi),y-8,null,.4)+auto(X(p.xf),y-8,'var(--agua2)')+TC(X(p.xi),y-36,'xᵢ = '+sg(p.xi),MU)+TC(X(p.xf),y-36,'x_f = '+sg(p.xf),FG);
      if (p.xf!==p.xi){ F._cols.add(PO); s+=`<line x1="${X(p.xi)}" y1="${y-64}" x2="${X(p.xf)}" y2="${y-64}" stroke="${PO}" stroke-width="3" marker-end="url(#mvarpos)"/>`+TC(X((p.xi+p.xf)/2),y-74,'Δx = '+sg(p.xf)+' − ('+sg(p.xi)+') = '+sg(p.xf-p.xi)+' m',PO); }
      return {vb:'0 50 420 250',svg:s,lect:[['xᵢ',sg(p.xi)+' m'],['x_f',sg(p.xf)+' m'],['Δx = x_f − xᵢ',sg(p.xf-p.xi)+' m',PO],['Sentido',p.xf>p.xi?'hacia el lado positivo':p.xf<p.xi?'hacia el lado negativo':'no se desplazó']]}; }
    s+=auto(X(xc),y-8,'var(--agua2)');
    if (p.pos){ s+=TC(X(xc),y-36,'x = '+sg(xc)+' m',PO)+(xc?cotaH(X(0),X(xc),y-64,Math.abs(xc)+' m '+(xc>0?'a la derecha':'a la izquierda')+' del origen',PO,true):''); }
    return {vb:'0 50 420 250',svg:s,lect:p.pos?[['Posición x',sg(xc)+' m',PO],['Lado',xc>0?'positivo':xc<0?'negativo':'en el origen']]:[]}; }
});

/* ---- área bajo v–t: rectángulo + triángulo ---- */
reg('areavt',{
  def:{v0:3,a:1.5,t:4,parte:'rt',media:0,recta:1},
  ctrl:{v0:['Velocidad inicial v₀',0,8,0.5,'m/s'],a:['Aceleración a',0,3,0.25,'m/s²',2],t:['Tiempo t',0.5,6,0.25,'s',2]},
  draw(p){ const Tm=6, vf=p.v0+p.a*p.t, vmax=Math.max(4,(p.v0+p.a*Tm)*1.1); const gx=64, gy=36, gw=330, gh=268; const X=u=>gx+u/Tm*gw, Y=v=>gy+gh-v/vmax*gh; let s='';
    const r=p.parte.includes('r'), tr=p.parte.includes('t')&&p.a>0;
    if (r) s+=`<rect x="${X(0)}" y="${Y(p.v0)}" width="${X(p.t)-X(0)}" height="${Y(0)-Y(p.v0)}" fill="${PO}" opacity=".22"/>`;
    if (tr) s+=`<path d="M${X(0)} ${Y(p.v0)} L${X(p.t)} ${Y(p.v0)} L${X(p.t)} ${Y(vf)}Z" fill="${A}" opacity=".3"/>`;
    s+=fl(gx,gy+gh,gx+gw+14,gy+gh,FG,1.6)+fl(gx,gy+gh,gx,gy-12,FG,1.6)+N(gx+gw+12,gy+gh+30,'t (s)','end')+T(gx+8,gy-2,'v (m/s)','f-c',`style="fill:${V}"`);
    for(let u=1;u<=Tm;u++) s+=ln(X(u),gy+gh,X(u),gy+gh+4,FG,1)+`<text x="${X(u)}" y="${gy+gh+16}" class="f-n" text-anchor="middle">${u}</text>`;
    const st=vmax>12?4:vmax>6?2:1; for(let v=st;v<=vmax;v+=st) s+=ln(gx-4,Y(v),gx,Y(v),FG,1)+`<text x="${gx-7}" y="${Y(v)+4}" class="f-n" text-anchor="end">${v}</text>`;
    if (p.recta) s+=ln(X(0),Y(p.v0),X(Tm),Y(p.v0+p.a*Tm),V,2.6);
    s+=dash(X(p.t),Y(0),X(p.t),Y(vf),MU)+pt(X(p.t),Y(vf),'',V,4.5)+pt(X(0),Y(p.v0),'',V,4.5)+(p.a>0?TC(gx+10,Y(p.v0)-8,'v₀',V,'start'):'')+TC(X(p.t)+8,Y(vf)-8,p.a>0?'v = v₀ + a·t':'v',V,'start');
    if (r&&p.v0>0){ s+=TC((X(0)+X(p.t))/2,(Y(0)+Y(p.v0))/2+5,p.a>0?'v₀ · t':'v · t',PO)+cotaH(X(0),X(p.t),gy+gh+34,'base = t',PO)+cota(X(0)-26,Y(0),Y(p.v0),p.a>0?'v₀':'v',PO,-1); }
    if (tr){ s+=dash(X(0),Y(p.v0),X(p.t),Y(p.v0),A)+TC(X(p.t)*0.66+X(0)*0.34,Y(p.v0+p.a*p.t*0.3)+5,'½ · t · (a·t)',A)+cota(X(p.t)+((X(p.t)>gx+gw-70)?-14:14),Y(p.v0),Y(vf),'a·t',A,(X(p.t)>gx+gw-70)?-1:1); }
    if (p.media){ const vm=(p.v0+vf)/2; s+=`<rect x="${X(0)}" y="${Y(vm)}" width="${X(p.t)-X(0)}" height="${Y(0)-Y(vm)}" fill="none" stroke="${FZ}" stroke-width="2" stroke-dasharray="6 4"/>`+TC(X(p.t)/2+gx/2,Y(vm)-7,'v media = (v₀ + v)/2',FZ); }
    const Ar=p.v0*p.t, At=.5*p.a*p.t*p.t;
    return {svg:s,lect:[['Rectángulo v₀·t',fmt(Ar,2)+' m',PO],['Triángulo ½·a·t²',fmt(At,2)+' m',A],['Total Δx',fmt(Ar+At,2)+' m'],['Velocidad final',fmt(vf,2)+' m/s',V]]}; }
});

/* ---- triángulo rectángulo: seno, coseno y componentes ---- */
reg('trig',{
  def:{ang:30,h:10,nombres:1,vector:0},
  ctrl:{ang:['Ángulo θ',5,85,1,'°'],h:['Hipotenusa',2,12,0.5,'']},
  draw(p){ const a=rad(p.ang), k=24, ox=70, oy=300, bx=ox+p.h*k*Math.cos(a), by=oy-p.h*k*Math.sin(a); let s='';
    s+=`<path d="M${ox} ${oy} L${bx.toFixed(1)} ${oy} L${bx.toFixed(1)} ${by.toFixed(1)}Z" fill="var(--soft)" stroke="none"/>`;
    s+=ln(ox,oy,bx,oy,PO,3)+ln(bx,oy,bx,by,A,3)+(p.vector?vec(ox,oy,bx-ox,by-oy,FZ,'',{w:3}):ln(ox,oy,bx,by,FZ,3));
    s+=`<path d="M${bx-12} ${oy} v-12 h12" fill="none" stroke="var(--muted)" stroke-width="1.2"/>`+arco(ox,oy,38,0,a,MU,'θ');
    const hx=(ox+bx)/2-14*Math.sin(a), hy=(oy+by)/2-14*Math.cos(a);
    s+=TC(hx,hy,p.vector?'F':'hipotenusa',FZ,'end')+TC((ox+bx)/2,oy+22,p.vector?'Fₓ = F·cos θ':(p.nombres?'cateto adyacente a θ':'adyacente'),PO)+TC(bx+10,(oy+by)/2+5,p.vector?'F_y = F·sen θ':(p.nombres?'cateto opuesto a θ':'opuesto'),A,'start');
    return {svg:s,lect:[['sen θ = opuesto / hipotenusa',fmt(Math.sin(a),3),A],['cos θ = adyacente / hipotenusa',fmt(Math.cos(a),3),PO],['Opuesto = h·sen θ',fmt(p.h*Math.sin(a),2),A],['Adyacente = h·cos θ',fmt(p.h*Math.cos(a),2),PO]]}; }
});
/* ---- fuerza neta sobre un bloque sin roce: ΣF = m·a ---- */
reg('neta',{
  def:{m:5,F1:20,F2:0,mov:1},
  ctrl:{F1:['Fuerza hacia la derecha F₁',0,60,1,'N'],F2:['Fuerza hacia la izquierda F₂',0,60,1,'N'],m:['Masa m',1,20,0.5,'kg']},
  dur:p=>p.mov&&Math.abs(p.F1-p.F2)>1e-6?3:0, loop:true,
  draw(p,t){ const R=p.F1-p.F2, a=R/p.m, w=50+p.m*4, y=230; const dx=p.mov?Math.sign(a)*Math.min(130,.5*Math.abs(a)*t*t*12):0, bx=210+dx; let s='';
    s+=`<rect x="20" y="${y}" width="380" height="10" fill="var(--agua1)"/>`+ln(20,y,400,y,FG,2)+N(400,y+26,'superficie sin roce (hielo)','end');
    s+=caja(bx,y,w,56,fmt(p.m,1)+' kg'); const k=2, e=q=>Math.min(120,q*k);
    if (p.F1>0) s+=vec(bx+w/2,y-34,e(p.F1),0,FZ,'F₁',{lat:-.9});
    if (p.F2>0) s+=vec(bx-w/2,y-22,-e(p.F2),0,TE,'F₂',{lat:.9});
    if (Math.abs(R)>1e-6){ s+=vec(bx,y+44,Math.sign(R)*e(Math.abs(R)),0,FG,'ΣF',{lat:1.2})+vec(bx,y-86,Math.sign(a)*Math.min(110,Math.abs(a)*14+8),0,A,'a',{lat:-.9}); } else s+=TC(bx,y-86,'ΣF = 0  →  a = 0',A);
    return {vb:'0 90 420 230',svg:s,lect:[['Fuerza neta ΣF = F₁ − F₂',fmt(R,1)+' N'],['Masa',fmt(p.m,1)+' kg'],['Aceleración a = ΣF/m',fmt(a,2)+' m/s²',A]]}; }
});

/* ---- inercia: un bloque lanzado sobre superficies cada vez más lisas ---- */
reg('inercia',{
  def:{v0:8,mu:0.3},
  ctrl:{mu:['Coeficiente de roce de la superficie μ',0,0.6,0.02,'',2],v0:['Velocidad con que lo lanzás',2,12,0.5,'m/s']},
  dur:p=>p.mu>0.005?Math.min(12,p.v0/(p.mu*G))+0.6:40/p.v0, tquieto:p=>p.mu>0.005?p.v0/(p.mu*G):0,
  draw(p,t){ const a=p.mu*G, ts=a>0?p.v0/a:Infinity, tt=Math.min(t,ts), x=p.v0*tt-.5*a*tt*tt, v=Math.max(0,p.v0-a*tt), d=a>0?p.v0*p.v0/(2*a):Infinity; const X=q=>40+q*9, y=220; let s=suelo(20,410,y);
    for(let q=0;q<=40;q+=10) s+=`<text x="${X(q)}" y="${y+26}" class="f-n" text-anchor="middle">${q} m</text>`+ln(X(q),y,X(q),y+6,FG,1);
    if (d<=40) s+=dash(X(d),y-70,X(d),y,MU)+TC(X(d),y-76,'se detiene a '+fmt(d,1)+' m',MU,d>30?'end':'middle'); else s+=TC(400,y-76,d===Infinity?'sin roce: no se detiene nunca':'sigue de largo ('+fmt(d,0)+' m)',MU,'end');
    const bx=Math.min(X(x),440); s+=caja(bx,y,44,34,'');
    if (v>0.05){ s+=vec(bx,y-46,Math.min(90,v*8),0,V,'v',{lat:-.9}); if (a>0) s+=vec(bx-22,y-5,-Math.min(70,a*12+8),0,RZ,'f',{lat:.9}); } else s+=TC(bx,y-46,'v = 0',V);
    return {vb:'0 110 420 150',svg:s,lect:[['Roce (frena con)',fmt(a,2)+' m/s²',RZ],['Velocidad',fmt(v,1)+' m/s',V],['Recorrido hasta frenar',d===Infinity?'infinito':fmt(d,1)+' m']]}; }
});
})();
