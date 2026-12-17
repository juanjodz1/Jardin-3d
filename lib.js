function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hex=h=>{h=String(h).replace('#','');if(h.length<6)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const rgba=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const WH=[255,255,255],BK=[0,0,0];
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const eo=x=>1-(1-x)**3;
const eb=x=>{const c1=1.6,c3=c1+1;return 1+c3*(x-1)**3+c1*(x-1)**2};
function rotP(p,rx,ry,rz){let x=p[0],y=p[1],z=p[2],c=Math.cos(rz),s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];c=Math.cos(rx);s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ry);s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];return[x,y,z]}
const qpt=(a,b,c,t)=>{const u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]};

/* ───────── Colores de pétalo ───────── */
function mkCols(hs,j=1){const[b,m,t]=hs.slice(0,3).map(h=>hex(h).map(v=>clamp(v*j,0,255)));const c={b,m,t,back:mix(m,WH,.28),sh:mix(b,BK,.65).map(v=>v|0).join(',')};if(hs[3]){const l=hex(hs[3]);c.l={b:mix(l,BK,.35),m:l,t:mix(l,WH,.35),back:mix(l,WH,.3),sh:c.sh}}return c}
const lighten=(c,f)=>({b:mix(c.b,WH,f*.6),m:mix(c.m,WH,f),t:mix(c.t,WH,f),back:mix(c.back,WH,f),sh:c.sh});
function gradP(c,u){return u<.28?mix(c.b,c.m,u/.28):mix(c.m,c.t,((u-.28)/.72)**1.4)}

/* ───────── Malla 3D de un pétalo ───────── */
const PROF={
  round:u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.72)),.62),
  wide:u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),.5),
  pointed:u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.85)),.95),
  lance:u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.62)),1.15)
};
function buildPetal(P){
  const NU=P.nu||16,NV=P.nv||10,cph=Math.cos(P.phi),sph=Math.sin(P.phi),M=NU*3,cl=[];
  let x=cph*(P.r0||0),y=sph*(P.r0||0),z=P.z0||0;const ds=P.L/M;
  for(let k=0;k<=M;k++){const u=k/M,th=P.e+P.curl*u*u,ct=Math.cos(th),st=Math.sin(th);cl.push([x,y,z,ct,st]);x+=cph*ct*ds;y+=sph*ct*ds;z+=st*ds}
  const smp=u=>{const f=clamp(u,0,1)*M,i=Math.min(M-1,f|0),t=f-i,a=cl[i],b=cl[i+1];return a.map((v,q)=>v+(b[q]-v)*t)};
  const prof=PROF[P.prof||'round'],pts=[];
  for(let i=0;i<=NU;i++){const row=[];for(let j=0;j<=NV;j++){
    const v=-1+2*j/NV,uu=(i/NU)*(P.tip?P.tip(v):1),c=smp(uu),ct=c[3],st=c[4];
    const w=P.W*prof(i/NU)*(1+(P.asym||0)*v);
    const lift=(P.cup||0)*v*v*w+(P.ruf||0)*w*Math.sin(v*4.2+uu*9+(P.seed||0))*uu*uu;
    let p=[c[0]-sph*v*w-cph*st*lift,c[1]+cph*v*w-sph*st*lift,c[2]+ct*lift];
    if(P.fr){p=rotP(p,P.fr.rx,P.fr.ry,P.fr.rz);p[0]+=P.fr.ox;p[1]+=P.fr.oy;p[2]+=P.fr.oz}
    row.push(p)}pts.push(row)}
  return pts;
}
const LIG=norm([-.5,.62,.6]),HV=norm([LIG[0],LIG[1],LIG[2]+1]);
function drawPetal(x,pp,P,S){
  const NU=pp.length-1,NV=pp[0].length-1,c=P.cols,ol=[];
  for(let i=0;i<=NU;i++)ol.push(pp[i][0]);for(let i=NU;i>=0;i--)ol.push(pp[i][NV]);
  const path=(dx=0)=>{x.beginPath();ol.forEach((p,k)=>k?x.lineTo(p[0]+dx,p[1]):x.moveTo(p[0]+dx,p[1]));x.closePath()};
  const OFF=x.canvas.width*2+400,sk=P.shs??1;
  x.save();x.shadowColor=`rgba(${c.sh},${.32*Math.min(1,sk+.2)})`;x.shadowBlur=S*.07*sk;x.shadowOffsetX=OFF+S*.025*sk;x.shadowOffsetY=S*.045*sk;path(-OFF);x.fillStyle='#000';x.fill();x.restore();
  const qn=[],qs=[];
  for(let i=0;i<NU;i++){const row=[];for(let j=0;j<NV;j++){
    const a=pp[i][j],b=pp[i+1][j],d=pp[i][j+1],e=pp[i+1][j+1];
    const e1=[e[3]-a[3],e[4]-a[4],e[2]-a[2]],e2=[d[3]-b[3],d[4]-b[4],d[2]-b[2]];
    row.push(norm([e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]]))}qn.push(row)}
  const vc=[];
  for(let i=0;i<=NU;i++){const row=[];for(let j=0;j<=NV;j++){let n=[0,0,0];
    for(const[a,b]of[[i-1,j-1],[i-1,j],[i,j-1],[i,j]])if(a>=0&&b>=0&&a<NU&&b<NV){const q=qn[a][b];n[0]+=q[0];n[1]+=q[1];n[2]+=q[2]}
    n=norm(n);const front=n[2]>=0;if(!front)n=[-n[0],-n[1],-n[2]];const u=i/NU,v=-1+2*j/NV;
    let col=gradP(c,u);if(!front)col=mix(col,c.back,.35);
    const dif=Math.max(0,dot(n,LIG)),sp=Math.pow(Math.max(0,dot(n,HV)),16)*(front?.18:.08);
    const sh=(.8+.42*dif)*(.8+.2*sstep(0,.35,u))*(1-.1*v**4)*(P.dark||1);
    row.push([col[0]*sh+255*sp,col[1]*sh+255*sp,col[2]*sh+255*sp])}vc.push(row)}
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=pp[i][j],b=pp[i+1][j],d=pp[i][j+1],e=pp[i+1][j+1];qs.push([a,b,e,d,(a[2]+b[2]+d[2]+e[2])/4,i,j])}
  qs.sort((p,q)=>p[4]-q[4]);
  x.lineWidth=.9;x.lineJoin='round';
  for(const q of qs){const i=q[5],j=q[6],A=vc[i][j],B=vc[i+1][j],C=vc[i+1][j+1],D=vc[i][j+1];
    const s=`rgb(${clamp((A[0]+B[0]+C[0]+D[0])/4,0,255)|0},${clamp((A[1]+B[1]+C[1]+D[1])/4,0,255)|0},${clamp((A[2]+B[2]+C[2]+D[2])/4,0,255)|0})`;
    x.fillStyle=x.strokeStyle=s;x.beginPath();x.moveTo(q[0][0],q[0][1]);x.lineTo(q[1][0],q[1][1]);x.lineTo(q[2][0],q[2][1]);x.lineTo(q[3][0],q[3][1]);x.closePath();x.fill();x.stroke()}
  if((P.veins??1)>0){x.lineWidth=Math.max(.5,S*.005);x.strokeStyle=rgba(mix(c.b,BK,.25),.15*(P.veins??1));
    for(const vv of[-.62,-.32,0,.32,.62]){const j=Math.round((vv+1)/2*NV);x.beginPath();for(let i=1;i<=Math.round(NU*.86);i++){const p=pp[i][j];i==1?x.moveTo(p[0],p[1]):x.lineTo(p[0],p[1])}x.stroke()}}
  if(P.spots){const r=rng((P.seed*1e4)|0),sc=P.spotCol||mix(c.b,BK,.35);
    for(let k=0;k<P.spots;k++){const i=Math.round((.08+r()*.42)*NU),j=Math.round((.3+r()*.4)*NV),p=pp[i][j];x.fillStyle=rgba(sc,.8);x.beginPath();x.ellipse(p[0],p[1],S*.014*(.6+r()*.8),S*.01,r()*3,0,TAU);x.fill()}}
  x.lineWidth=Math.max(.6,S*.007);x.strokeStyle=rgba(mix(c.b,BK,.35),.2);path();x.stroke();
}

/* ───────── Centros ───────── */
function drawCenter(x,C,view,S,cx,cy,R){
  const P=p=>{const q=rotP(p,view.rx,view.ry,view.rz);return[cx+q[0]*S,cy-q[1]*S,q[2]]};
  const disc=(rad,z,col)=>{x.beginPath();for(let k=0;k<=36;k++){const a=k/36*TAU,p=P([rad*Math.cos(a),rad*Math.sin(a),z]);k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.fillStyle=col;x.fill()};
  const dome=(rad,h,z0,n,ds,c0,c1,c2)=>{
    x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=S*.05;x.shadowOffsetY=S*.02;disc(rad*1.04,z0,rgba(c0));x.restore();
    for(let k=0;k<n;k++){const rr=Math.sqrt((k+.5)/n),rho=rad*rr,a=k*2.39996,hh=z0+h*(1-rr*rr);
      const p=P([rho*Math.cos(a),rho*Math.sin(a),hh]);
      const nn=norm(rotP([Math.cos(a)*rr*2*h/rad,Math.sin(a)*rr*2*h/rad,1],view.rx,view.ry,view.rz));
      const sh=.5+.7*Math.max(0,dot(nn,LIG)),col=mix(c1,c2,rr);
      x.fillStyle=rgba(col.map(v=>clamp(v*sh,0,255)));x.beginPath();x.arc(p[0],p[1],Math.max(.6,S*ds*(.7+.6*rr)),0,TAU);x.fill()}
    const hp=P([-rad*.3,rad*.35,z0+h*.8]);const g=x.createRadialGradient(hp[0],hp[1],0,hp[0],hp[1],S*rad*.7);g.addColorStop(0,'rgba(255,255,240,.28)');g.addColorStop(1,'rgba(255,255,240,0)');x.fillStyle=g;x.beginPath();x.arc(hp[0],hp[1],S*rad*.7,0,TAU);x.fill()};
  if(C.kind==='dome')dome(C.rad,C.h,C.z0,C.n,C.dot,C.c0,C.c1,C.c2);
  if(C.kind==='stamens'){
    const o=P([0,0,C.z0]);
    for(let k=0;k<C.n;k++){const a=k/C.n*TAU+R()*.4,L=C.len*(.85+R()*.3),t=P([Math.cos(a)*L,Math.sin(a)*L,C.rise]),m=P([Math.cos(a)*L*.45,Math.sin(a)*L*.45,C.rise*.95]);
      x.strokeStyle=rgba(C.fc);x.lineWidth=Math.max(1,S*.014);x.beginPath();x.moveTo(o[0],o[1]);x.quadraticCurveTo(m[0],m[1],t[0],t[1]);x.stroke();
      const g=x.createRadialGradient(t[0]-S*.015,t[1]-S*.015,0,t[0],t[1],S*.06);g.addColorStop(0,rgba(mix(C.ac,WH,.3)));g.addColorStop(1,rgba(mix(C.ac,BK,.3)));
      x.fillStyle=g;x.beginPath();x.ellipse(t[0],t[1],S*.055,S*.022,Math.atan2(t[1]-m[1],t[0]-m[0])+Math.PI/2,0,TAU);x.fill()}
    const t=P([0,C.len*.15,C.rise*1.25]),m=P([0,0,C.rise*.7]);x.strokeStyle=rgba(mix(C.fc,WH,.2));x.lineWidth=Math.max(1.2,S*.02);x.beginPath();x.moveTo(o[0],o[1]);x.quadraticCurveTo(m[0],m[1],t[0],t[1]);x.stroke();
    x.fillStyle=rgba(mix(C.fc,[120,160,80],.5));x.beginPath();x.arc(t[0],t[1],S*.03,0,TAU);x.fill()}
  if(C.kind==='ring'){ // estambres en anillo (amapola, anémona)
    for(let k=0;k<C.n;k++){const a=R()*TAU,rr=C.r0+R()*(C.r1-C.r0),b=P([Math.cos(a)*C.r0*.6,Math.sin(a)*C.r0*.6,C.z0]),t=P([Math.cos(a)*rr,Math.sin(a)*rr,C.z0+.08+R()*.06]);
      x.strokeStyle=rgba(C.fc,.85);x.lineWidth=Math.max(.6,S*.006);x.beginPath();x.moveTo(b[0],b[1]);x.lineTo(t[0],t[1]);x.stroke();
      x.fillStyle=rgba(mix(C.ac,WH,R()*.25));x.beginPath();x.arc(t[0],t[1],Math.max(.8,S*.016),0,TAU);x.fill()}
    dome(C.dr,C.dh,C.z0+.04,C.dn,C.dd,C.d0,C.d1,C.d2);
    if(C.rays){const o=P([0,0,C.z0+.04+C.dh]);x.strokeStyle=rgba(C.rays,.9);x.lineWidth=Math.max(1,S*.012);for(let k=0;k<9;k++){const a=k/9*TAU,t=P([Math.cos(a)*C.dr*.85,Math.sin(a)*C.dr*.85,C.z0+.04+C.dh*.5]);x.beginPath();x.moveTo(o[0],o[1]);x.lineTo(t[0],t[1]);x.stroke()}}}
  if(C.kind==='tubo'){const o=P([0,0,.05]),e=P(C.end),m=P([C.end[0]*.5,C.end[1]*.5,C.end[2]*.55]);
    x.lineCap='round';x.strokeStyle=rgba(mix(C.c,BK,.25));x.lineWidth=Math.max(1.5,S*.045);x.beginPath();x.moveTo(o[0],o[1]);x.quadraticCurveTo(m[0],m[1],e[0],e[1]);x.stroke();
    x.strokeStyle=rgba(mix(C.c,WH,.25));x.lineWidth=Math.max(.8,S*.018);x.beginPath();x.moveTo(o[0],o[1]);x.quadraticCurveTo(m[0],m[1],e[0],e[1]);x.stroke();
    for(let k=0;k<26;k++){const t=.5+R()*.42,q=P([C.end[0]*t+(R()-.5)*.08,C.end[1]*t+(R()-.5)*.08,C.end[2]*t+(R()-.5)*.06]);x.fillStyle=rgba(mix(C.p,WH,R()*.3));x.beginPath();x.arc(q[0],q[1],Math.max(.8,S*.018),0,TAU);x.fill()}
    for(let k=0;k<5;k++){const a=k/5*TAU,q=P([C.end[0]+Math.cos(a)*.06,C.end[1]+Math.sin(a)*.06,C.end[2]+.03]);x.fillStyle=rgba(C.s);x.beginPath();x.arc(q[0],q[1],Math.max(1,S*.025),0,TAU);x.fill()}}
  if(C.kind==='column'){const p=P([0,.04,.1]),q=P([0,-.07,.12]);x.fillStyle='rgba(255,250,240,.95)';x.beginPath();x.ellipse(p[0],p[1],S*.05,S*.07,0,0,TAU);x.fill();x.fillStyle='rgba(240,190,40,.95)';x.beginPath();x.ellipse(q[0],q[1],S*.045,S*.03,0,0,TAU);x.fill()}
}

/* ───────── Recetas de cada flor (radio = 1) ───────── */
const notch=v=>1-.09*Math.abs(Math.sin(v*Math.PI*1.5));
const TIPOS={
  rosa:{t:.27,f(R,c){const p=[],K=9;for(let k=0;k<K;k++){const s=k/(K-1),n=k<2?3:k<5?4:5,o=R()*TAU;for(let m=0;m<n;m++){const L=.3+.66*s;
    p.push({phi:o+m/n*TAU+R()*.3,r0:.02+.07*s,z0:-.06*s,L,W:L*(.58+.1*R()),e:1.45-1.02*s+R()*.06,curl:.75-1.55*s,cup:.6-.22*s,prof:'wide',ruf:.05,seed:R()*9,cols:c,dark:.74+.26*s,veins:.6})}}return{p}}},
  peonia:{t:.33,f(R,c){const p=[],K=8;for(let k=0;k<K;k++){const s=k/(K-1),n=5+k,o=R()*TAU;for(let m=0;m<n;m++){const L=.28+.72*s;
    p.push({phi:o+m/n*TAU+R()*.4,r0:.03+.1*s,z0:-.05*s,L:L*(.9+.2*R()),W:L*.6,e:1.3-.95*s+R()*.1,curl:.45-.8*s,cup:.55,prof:'wide',ruf:.16,seed:R()*9,cols:k<3?lighten(c,.22):c,dark:.84+.16*s,veins:.4,nu:14,nv:10})}}return{p}}},
  ranunculo:{t:.22,f(R,c){const p=[],K=12;for(let k=0;k<K;k++){const s=k/(K-1),n=5+(k>5?2:0),o=k*.7;for(let m=0;m<n;m++){const L=.16+.8*s;
    p.push({phi:o+m/n*TAU+R()*.15,r0:.02+.06*s,z0:-.04*s,L,W:L*.7,e:1.5-.95*s,curl:.4-.55*s,cup:.5,prof:'wide',ruf:.02,seed:R()*9,cols:c,dark:.78+.22*s,veins:.3,nu:9,nv:6})}}
    return{p,c:[{kind:'dome',rad:.06,h:.03,z0:.1,n:20,dot:.018,c0:[50,80,35],c1:[120,160,70],c2:[80,120,50],zs:9}]}}},
  dalia:{t:.31,f(R,c){const p=[],K=9;for(let k=0;k<K;k++){const s=k/(K-1),n=Math.round(11+k*1.7),o=R()*TAU;for(let m=0;m<n;m++){const L=.2+.8*s;
    p.push({phi:o+m/n*TAU+R()*.08,r0:.02+.08*s,z0:-.05*s,L,W:L*.17,e:1.42-1.3*s,curl:-.1-.3*s,cup:1.25,prof:'pointed',seed:R()*9,cols:c,dark:.74+.26*s,veins:0,nu:9,nv:6,shs:.6})}}return{p}}},
  amapola:{t:.28,f(R,c){const p=[],o=R()*TAU;[[o+Math.PI/2,1,.5],[o+Math.PI*1.5,1,.5],[o,.88,.8],[o+Math.PI,.88,.8]].forEach(([phi,L,e])=>p.push({phi:phi+(R()-.5)*.2,r0:.05,L,W:L*.78,e,curl:-.15,cup:.45,prof:'wide',ruf:.32,seed:R()*9,cols:c,veins:.9}));
    return{p,c:[{kind:'ring',zs:9,n:90,r0:.13,r1:.3,z0:.05,fc:[40,20,30],ac:[35,25,45],dr:.13,dh:.08,dn:40,dd:.022,d0:[60,80,60],d1:[150,170,130],d2:[100,125,95],rays:[70,30,70]}]}}},
  cosmos:{t:.22,f(R,c){const p=[],o=R()*TAU;for(let m=0;m<8;m++)p.push({phi:o+m/8*TAU+(R()-.5)*.12,r0:.08,L:.92,W:.3,e:.14+R()*.1,curl:.1,cup:.12,prof:'round',tip:notch,seed:R()*9,cols:c,veins:1.3});
    return{p,c:[{kind:'dome',zs:9,rad:.17,h:.07,z0:.05,n:120,dot:.02,c0:[120,70,10],c1:[255,215,60],c2:[210,130,20]}]}}},
  anemona:{t:.22,f(R,c){const p=[],o=R()*TAU;for(let m=0;m<7;m++)p.push({phi:o+m/7*TAU+(R()-.5)*.15,r0:.06,L:.9,W:.38,e:.3,curl:-.05,cup:.28,prof:'wide',ruf:.06,seed:R()*9,cols:c,veins:.7});
    return{p,c:[{kind:'ring',zs:9,n:70,r0:.15,r1:.28,z0:.06,fc:[30,25,45],ac:[25,25,50],dr:.14,dh:.08,dn:50,dd:.02,d0:[15,15,30],d1:[45,45,75],d2:[20,20,40]}]}}},
  tulipan:{t:.33,side:1,oy:.45,pad:1.25,f(R,c){const p=[],o=R()*TAU;
    for(let m=0;m<3;m++)p.push({phi:o+m/3*TAU,r0:.03,L:1,W:.42,e:1.12,curl:.36,cup:.62,prof:'round',seed:R()*9,cols:c,veins:.5});
    for(let m=0;m<3;m++)p.push({phi:o+Math.PI/3+m/3*TAU,r0:.02,L:.96,W:.42,e:1.22,curl:.3,cup:.6,prof:'round',seed:R()*9,cols:c,veins:.5});return{p}}},
  lirio:{t:.34,pad:1.35,f(R,c){const p=[],o=R()*TAU;for(let m=0;m<6;m++)p.push({phi:o+m/6*TAU,r0:.05,L:1.02,W:m%2?.22:.19,e:.9,curl:-1.55,cup:.35,prof:'lance',seed:R()*9,cols:c,veins:.9,spots:m%2?16:10,zb:m%2?.02:0});
    return{p,c:[{kind:'stamens',zs:9,n:6,len:.62,rise:.55,z0:.05,fc:[200,220,170],ac:[160,70,35]}]}}},
  orquidea:{t:.25,pad:1.3,f(R,c){const p=[],cl=c.l||{b:mix(c.b,BK,.3),m:mix(c.m,BK,.25),t:c.m,back:c.back,sh:c.sh};
    [[Math.PI/2,.88],[-Math.PI/2+.62,.85],[-Math.PI/2-.62,.85]].forEach(([phi,L])=>p.push({phi:phi+(R()-.5)*.1,r0:.03,L,W:.16,e:.06,curl:-.15,cup:.2,prof:'round',seed:R()*9,cols:c,veins:.5}));
    [.32,Math.PI-.32].forEach(phi=>p.push({phi,r0:.03,L:.82,W:.36,e:.12,curl:-.12,cup:.15,prof:'wide',ruf:.04,seed:R()*9,cols:c,veins:1,zb:.02}));
    p.push({phi:-Math.PI/2,r0:.05,L:.5,W:.22,e:.55,curl:-.6,cup:.9,prof:'round',seed:R()*9,cols:cl,veins:1.4,spots:12,zb:.2,spotCol:mix(cl.b,BK,.4)});
    return{p,c:[{kind:'column',zs:9}]}}},
  girasol:{t:.34,f(R,c){const p=[];for(let k=0;k<3;k++){const o=R()*TAU+k*.16;for(let m=0;m<20;m++)p.push({phi:o+m/20*TAU+(R()-.5)*.06,r0:.34,L:.6+k*.06+R()*.05,W:.085,e:.35-k*.13,curl:-.12,cup:.55,prof:'pointed',seed:R()*9,cols:c,veins:.6,dark:.82+k*.09,nu:10,nv:6,shs:.5})}
    return{p,c:[{kind:'dome',zs:9,rad:.36,h:.07,z0:.04,n:600,dot:.011,c0:[45,25,10],c1:[110,70,25],c2:[60,34,14]}]}}},
  margarita:{t:.22,f(R,c){const p=[];for(let k=0;k<2;k++){const o=R()*TAU+k*.17;for(let m=0;m<18;m++)p.push({phi:o+m/18*TAU+(R()-.5)*.08,r0:.15,L:.78+R()*.08,W:.085,e:.12-k*.08,curl:-.1,cup:.35,prof:'round',seed:R()*9,cols:c,veins:.6,dark:.9+k*.08,nu:10,nv:6,shs:.5})}
    return{p,c:[{kind:'dome',zs:9,rad:.17,h:.1,z0:.04,n:170,dot:.016,c0:[150,95,10],c1:[255,210,50],c2:[220,150,20]}]}}},
  loto:{t:.3,f(R,c){const p=[],o=R()*TAU;[[6,.68,1.28,.2,.25],[8,.88,.95,0,.08],[8,1,.55,-.12,0]].forEach(([n,L,e,cu,off],k)=>{for(let m=0;m<n;m++)p.push({phi:o+off+m/n*TAU+(R()-.5)*.1,r0:.08,L:L*(.93+R()*.1),W:.24,e:e+(R()-.5)*.08,curl:cu,cup:.55,prof:'pointed',seed:R()*9,cols:c,veins:.9,dark:.9+k*.05})});
    return{p,c:[{kind:'dome',zs:-1,rad:.17,h:.03,z0:.18,n:40,dot:.02,c0:[150,160,60],c1:[230,220,110],c2:[190,190,80]}]}}},
  camelia:{t:.27,f(R,c){const p=[],K=7;for(let k=0;k<K;k++){const s=k/(K-1),n=6+(k>2?2:0),o=k*.45;for(let m=0;m<n;m++){const L=.24+.74*s;
    p.push({phi:o+m/n*TAU+R()*.08,r0:.02+.05*s,z0:-.04*s,L,W:L*.6,e:1.25-1.1*s,curl:.2-.35*s,cup:.38,prof:'wide',ruf:.03,seed:R()*9,cols:c,dark:.8+.2*s,veins:.35,nu:12,nv:8})}}return{p}}},
  magnolia:{t:.33,f(R,c){const p=[],o=R()*TAU;[[3,.82,1.05,.4,0],[3,.95,.78,.25,Math.PI/3],[3,1,.5,.1,Math.PI/6]].forEach(([n,L,e,cu,off],k)=>{for(let m=0;m<n;m++)p.push({phi:o+off+m/n*TAU+(R()-.5)*.2,r0:.06,L:L*(.92+R()*.12),W:.36,e:e+(R()-.5)*.1,curl:cu,cup:.65,prof:'round',seed:R()*9,cols:c,veins:.5,dark:.92+k*.04})});
    return{p,c:[{kind:'dome',zs:-2,rad:.12,h:.22,z0:.05,n:70,dot:.022,c0:[120,110,50],c1:[230,210,120],c2:[170,150,70]}]}}},
  clavel:{t:.24,f(R,c){const p=[],K=6,fr=v=>1-.13*Math.abs(Math.sin(v*Math.PI*4.5));for(let k=0;k<K;k++){const s=k/(K-1),n=9+3*k,o=R()*TAU;for(let m=0;m<n;m++){const L=.3+.62*s;
    p.push({phi:o+m/n*TAU+R()*.25,r0:.03+.05*s,z0:-.04*s,L:L*(.9+R()*.15),W:L*.42,e:1.3-.95*s+R()*.1,curl:-.15,cup:.25,prof:'wide',ruf:.55,tip:fr,seed:R()*9,cols:k<2?lighten(c,.12):c,dark:.82+.18*s,veins:.5,nu:12,nv:10})}}return{p}}},
  hibisco:{t:.3,pad:1.3,f(R,c){const p=[],o=R()*TAU;for(let m=0;m<5;m++)p.push({phi:o+m/5*TAU+(R()-.5)*.1,r0:.04,L:1,W:.5,e:.32,curl:-.3,cup:.22,prof:'wide',ruf:.2,seed:R()*9,cols:c,veins:1.7,asym:.15});
    return{p,c:[{kind:'tubo',zs:9,end:[.12,.18,.85],c:mix(c.b,c.m,.4),p:[250,215,60],s:[200,30,40]}]}}},
  hortensia:{t:.36,pad:1.15,f(R,c){const p=[],N=44;for(let k=0;k<N;k++){const th=Math.acos(1-(k+.5)/N*1.2),ph=k*2.39996,n=[Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),Math.cos(th)];
      const fr={rx:-Math.asin(n[1]),ry:Math.atan2(n[0],n[2]),rz:R()*TAU,ox:n[0]*.72,oy:n[1]*.72,oz:n[2]*.5-.1};
      const fc={b:mix(c.b,WH,.2),m:mix(c.m,c.t,R()*.65),t:mix(c.t,WH,R()*.3),back:c.back,sh:c.sh};
      for(let m=0;m<4;m++)p.push({phi:m/4*TAU+(R()-.5)*.2,r0:.015,L:.27*(.9+.2*R()),W:.16,e:.18,curl:-.15,cup:.3,prof:'wide',seed:R()*9,cols:fc,veins:0,nu:5,nv:4,shs:.35,fr})}
    return{p}}}
};
const SIG_FOL={eucalipto:['Eucalipto','protección'],nube:['Nube','amor puro'],helecho:['Helecho','sinceridad'],trigo:['Trigo','abundancia'],hojas:['Hojas de tulipán','vida nueva'],ruscus:['Ruscus','compañía'],cerezo:['Rama de cerezo','belleza que se renueva'],muscari:['Muscari','confianza'],monstera:['Monstera','vida y crecimiento'],lavanda:['Lavanda','calma']};

let DPR=1;
function renderFlower(tipo,cols,rPx,view,seed){
  const T=TIPOS[tipo],R=rng(seed),def=T.f(R,cols),pad=T.pad||1.3,S=rPx*DPR,size=Math.ceil(S*2*pad)+4;
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');
  const cx=size/2,cy=size/2+(T.oy||0)*S,items=[];
  for(const P of def.p){let zs=0,n=0;const pp=buildPetal(P).map(row=>row.map(p=>{const q=rotP(p,view.rx,view.ry,view.rz);zs+=q[2];n++;return[cx+q[0]*S,cy-q[1]*S,q[2],q[0],q[1]]}));items.push({pp,P,z:zs/n+(P.zb||0)})}
  for(const C of def.c||[])items.push({C,z:C.zs});
  items.sort((a,b)=>a.z-b.z);
  for(const it of items)it.C?drawCenter(x,it.C,view,S,cx,cy,R):drawPetal(x,it.pp,it.P,S);
  return{cv:c,w:size/DPR,h:size/DPR,ax:size/2/DPR,ay:size/2/DPR};
}

/* ───────── Follaje ───────── */
function hojaRed(x,cx,cy,r,ang,col){const lt=mix(col,WH,.38),dk=mix(col,[20,40,35],.42);x.save();x.translate(cx,cy);x.rotate(ang);
  const lx=Math.cos(-ang)*-.35*r-Math.sin(-ang)*-.4*r,ly=Math.sin(-ang)*-.35*r+Math.cos(-ang)*-.4*r;
  const g=x.createRadialGradient(lx,ly,r*.1,0,0,r*1.05);g.addColorStop(0,rgba(lt));g.addColorStop(.6,rgba(col));g.addColorStop(1,rgba(dk));
  x.shadowColor='rgba(0,0,0,.2)';x.shadowBlur=r*.35;x.shadowOffsetY=r*.12;x.beginPath();x.ellipse(0,0,r,r*.9,0,0,TAU);x.fillStyle=g;x.fill();x.shadowColor='transparent';
  x.fillStyle='rgba(255,255,255,.07)';x.fill();x.strokeStyle=rgba(dk,.45);x.lineWidth=.8;x.stroke();
  x.beginPath();x.moveTo(-r*.9,0);x.quadraticCurveTo(0,-r*.06,r*.75,0);x.strokeStyle=rgba(lt,.45);x.lineWidth=.8;x.stroke();x.restore()}
function hojaPunta(x,bx,by,len,w,ang,col,R){const lt=mix(col,WH,.35),dk=mix(col,[15,35,20],.4);x.save();x.translate(bx,by);x.rotate(ang);
  const g=x.createLinearGradient(0,-w,0,w);g.addColorStop(0,rgba(lt));g.addColorStop(.5,rgba(col));g.addColorStop(1,rgba(dk));
  x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=w*.6;x.shadowOffsetY=w*.25;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(len*.45,-w*1.25,len,0);x.quadraticCurveTo(len*.5,w*1.2,0,0);x.fillStyle=g;x.fill();x.shadowColor='transparent';
  x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(len*.5,-w*.08,len*.95,0);x.strokeStyle=rgba(lt,.5);x.lineWidth=.7;x.stroke();x.restore()}
const FOL={
  eucalipto:{len:.95,f(x,L,col,R){const b=(R()-.5)*.35*L,p0=[0,0],p1=[b*.1,-L*.5],p2=[b,-L*.92];
    x.strokeStyle=rgba(mix(col,[90,70,60],.5));x.lineWidth=L*.012;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);x.stroke();
    for(let i=0;i<11;i++){const t=.14+i*.078,p=qpt(p0,p1,p2,t),q=qpt(p0,p1,p2,t+.01),a=Math.atan2(q[1]-p[1],q[0]-p[0]);
      for(const s of[-1,1]){const r=L*.072*(1.15-.55*t)*(.85+R()*.3),na=a+s*Math.PI/2;hojaRed(x,p[0]+Math.cos(na)*r*.95,p[1]+Math.sin(na)*r*.95+(s>0?r*.2:0),r,na,mix(col,WH,(R()-.5)*.12))}}}},
  helecho:{len:1,f(x,L,col,R){const b=(R()-.5)*.3*L,p0=[0,0],p1=[b*.2,-L*.5],p2=[b,-L];
    x.strokeStyle=rgba(mix(col,BK,.3));x.lineWidth=L*.01;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);x.stroke();
    for(let i=0;i<26;i++){const t=.1+i*.034,p=qpt(p0,p1,p2,t),q=qpt(p0,p1,p2,t+.01),a=Math.atan2(q[1]-p[1],q[0]-p[0]),len=L*(.22*(1-t)**.75+.025);
      for(const s of[-1,1])hojaPunta(x,p[0],p[1],len,len*.16,a+s*1.05,mix(col,WH,t*.18),R)}}},
  trigo:{len:1.05,f(x,L,col,R){const b=(R()-.5)*.25*L,p0=[0,0],p1=[b*.2,-L*.5],p2=[b,-L*.98];
    hojaPunta(x,0,-L*.25,L*.42,L*.025,-Math.PI/2+(R()>.5?.5:-.5),mix(col,[120,130,60],.3),R);
    x.strokeStyle=rgba(mix(col,[120,90,40],.3));x.lineWidth=L*.011;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);x.stroke();
    for(let i=0;i<18;i++){const t=.62+i*.021,p=qpt(p0,p1,p2,t),q=qpt(p0,p1,p2,t+.01),a=Math.atan2(q[1]-p[1],q[0]-p[0]),s=i%2?1:-1,ga=a+s*.42,lt=mix(col,WH,.35),dk=mix(col,[90,55,15],.45);
      x.strokeStyle=rgba(mix(col,WH,.2),.7);x.lineWidth=.6;x.beginPath();x.moveTo(p[0]+Math.cos(ga)*L*.03,p[1]+Math.sin(ga)*L*.03);x.lineTo(p[0]+Math.cos(a+s*.2)*L*.17,p[1]+Math.sin(a+s*.2)*L*.17);x.stroke();
      x.save();x.translate(p[0]+Math.cos(ga)*L*.018,p[1]+Math.sin(ga)*L*.018);x.rotate(ga);const g=x.createLinearGradient(0,-L*.02,0,L*.02);g.addColorStop(0,rgba(lt));g.addColorStop(1,rgba(dk));
      x.fillStyle=g;x.beginPath();x.ellipse(0,0,L*.032,L*.017,0,0,TAU);x.fill();x.restore()}}},
  hojas:{len:.95,f(x,L,col,R){for(let k=0;k<2;k++){const s=k?1:-1,ang=s*(.18+R()*.2),len=L*(k?.95:.8),W=L*.085,pts=[];
      for(let i=0;i<=24;i++){const t=i/24,bend=s*len*.3*t*t;pts.push([Math.sin(ang)*len*t+bend,-Math.cos(ang)*len*t,W*Math.pow(Math.sin(Math.PI*Math.pow(t,.65)),.9)])}
      const side=(sg)=>pts.map((p,i)=>{const q=pts[Math.min(24,i+1)],o=pts[Math.max(0,i-1)],a=Math.atan2(q[1]-o[1],q[0]-o[0])+Math.PI/2;return[p[0]+Math.cos(a)*p[2]*sg,p[1]+Math.sin(a)*p[2]*sg]});
      const A=side(1),B=side(-1),lt=mix(col,WH,.3),dk=mix(col,[10,40,30],.4);
      x.save();x.shadowColor='rgba(0,0,0,.2)';x.shadowBlur=W;x.shadowOffsetY=W*.3;x.beginPath();A.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));B.reverse().forEach(p=>x.lineTo(...p));x.closePath();x.fillStyle=rgba(col);x.fill();x.restore();
      x.beginPath();A.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));pts.slice().reverse().forEach(p=>x.lineTo(p[0],p[1]));x.closePath();x.fillStyle=rgba(lt,.55);x.fill();
      B.reverse();x.beginPath();B.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));pts.slice().reverse().forEach(p=>x.lineTo(p[0],p[1]));x.closePath();x.fillStyle=rgba(dk,.35);x.fill();
      x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.strokeStyle=rgba(lt,.6);x.lineWidth=.8;x.stroke()}}},
  ruscus:{len:.9,f(x,L,col,R){const b=(R()-.5)*.3*L,p0=[0,0],p1=[b*.15,-L*.5],p2=[b,-L*.95];
    x.strokeStyle=rgba(mix(col,BK,.3));x.lineWidth=L*.01;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);x.stroke();
    for(let i=0;i<14;i++){const t=.12+i*.062,p=qpt(p0,p1,p2,t),q=qpt(p0,p1,p2,t+.01),a=Math.atan2(q[1]-p[1],q[0]-p[0]),s=i%2?1:-1,len=L*.13*(1.1-.4*t);hojaPunta(x,p[0],p[1],len,len*.3,a+s*.7,mix(col,WH,(R()-.3)*.15),R)}
    hojaPunta(x,p2[0],p2[1],L*.1,L*.03,-Math.PI/2,col,R)}},
  cerezo:{len:1.05,f(x,L,col,R){const tips=[],bark=[92,62,52];x.lineCap='round';
    const br=(px,py,a,len,d,w)=>{const ex=px+Math.cos(a)*len,ey=py+Math.sin(a)*len,mx=px+Math.cos(a+.25)*len*.5,my=py+Math.sin(a+.25)*len*.5;
      x.strokeStyle=rgba(bark);x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(mx,my,ex,ey);x.stroke();
      x.strokeStyle=rgba(mix(bark,WH,.25),.6);x.lineWidth=w*.35;x.beginPath();x.moveTo(px-w*.2,py);x.quadraticCurveTo(mx-w*.2,my,ex-w*.2,ey);x.stroke();
      for(let t=.35;t<=1;t+=.32)tips.push([px+(ex-px)*t,py+(ey-py)*t,d]);
      if(d>0){br(ex,ey,a-.5+(R()-.5)*.3,len*.68,d-1,w*.66);br(ex,ey,a+.45+(R()-.5)*.3,len*.62,d-1,w*.66);if(R()>.5)br(px+(ex-px)*.5,py+(ey-py)*.5,a+(R()>.5?.9:-.9),len*.5,d-1,w*.6)}};
    br(0,0,-Math.PI/2+(R()-.5)*.3,L*.36,3,L*.022);
    for(const[tx,ty,d]of tips){const n=d<2?2:1;for(let k=0;k<n;k++){const fx=tx+(R()-.5)*L*.06,fy=ty+(R()-.5)*L*.06,r=L*(.034+R()*.014),rot=R()*TAU;
      if(R()<.22){x.fillStyle=rgba(mix(col,[200,60,100],.35));x.beginPath();x.ellipse(fx,fy,r*.4,r*.55,rot,0,TAU);x.fill();continue}
      x.save();x.translate(fx,fy);x.rotate(rot);x.shadowColor='rgba(80,20,40,.2)';x.shadowBlur=r*.4;x.shadowOffsetY=r*.15;
      for(let m=0;m<5;m++){x.save();x.rotate(m/5*TAU);const g=x.createLinearGradient(0,0,0,-r);g.addColorStop(0,rgba(mix(col,[200,50,100],.35)));g.addColorStop(.5,rgba(col));g.addColorStop(1,rgba(mix(col,WH,.6)));x.fillStyle=g;
        x.beginPath();x.moveTo(0,0);x.bezierCurveTo(r*.55,-r*.3,r*.55,-r*.95,r*.12,-r);x.lineTo(0,-r*.88);x.lineTo(-r*.12,-r);x.bezierCurveTo(-r*.55,-r*.95,-r*.55,-r*.3,0,0);x.fill();x.restore()}
      x.shadowColor='transparent';x.strokeStyle='rgba(170,40,80,.7)';x.lineWidth=.6;for(let m=0;m<9;m++){const a=m/9*TAU;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*r*.38,Math.sin(a)*r*.38);x.stroke();x.fillStyle='rgba(250,220,120,.95)';x.beginPath();x.arc(Math.cos(a)*r*.38,Math.sin(a)*r*.38,Math.max(.6,r*.05),0,TAU);x.fill()}
      x.restore()}}}},
  muscari:{len:1,f(x,L,col,R){for(let s=0;s<2;s++){const sx=(s-.5)*L*.12,top=-L*(.75+R()*.2)*(s?1:.85),ang=(s-.5)*.25;
    x.strokeStyle='#5f8a4f';x.lineWidth=L*.014;x.lineCap='round';x.beginPath();x.moveTo(sx,0);x.quadraticCurveTo(sx,top*.5,sx+Math.sin(ang)*-top,top);x.stroke();
    const N=26;for(let i=0;i<N;i++){const t=i/N,yy=top*(.55+.45*t),xx=sx+Math.sin(ang)*-yy,w=L*.065*(1-t*.65),side=(i%3-1)*w*.55,r=L*.032*(1-t*.4);
      const g=x.createRadialGradient(xx+side-r*.3,yy-r*.3,0,xx+side,yy,r*1.1);g.addColorStop(0,rgba(mix(col,WH,.45)));g.addColorStop(.6,rgba(col));g.addColorStop(1,rgba(mix(col,BK,.4)));
      x.fillStyle=g;x.beginPath();x.ellipse(xx+side,yy,r*.85,r,0,0,TAU);x.fill();x.fillStyle=rgba(mix(col,WH,.75),.8);x.beginPath();x.arc(xx+side,yy+r*.75,r*.2,0,TAU);x.fill()}}}},
  monstera:{len:.85,f(x,L,col,R){const lt=mix(col,WH,.25),dk=mix(col,[5,30,20],.45),cy=-L*.6,rw=L*.34,rh=L*.32,a0=(R()-.5)*.3;
    x.strokeStyle=rgba(mix(col,BK,.2));x.lineWidth=L*.016;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(L*.03,-L*.2,0,cy+rh*.85);x.stroke();
    x.save();x.translate(0,cy);x.rotate(a0);x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=L*.03;x.shadowOffsetY=L*.012;
    const g=x.createLinearGradient(-rw,-rh,rw,rh);g.addColorStop(0,rgba(lt));g.addColorStop(.5,rgba(col));g.addColorStop(1,rgba(dk));
    x.beginPath();x.moveTo(0,rh*.85);x.bezierCurveTo(-rw*1.2,rh*.9,-rw*1.15,-rh*1.1,0,-rh);x.bezierCurveTo(rw*1.15,-rh*1.1,rw*1.2,rh*.9,0,rh*.85);x.fillStyle=g;x.fill();x.shadowColor='transparent';
    x.globalCompositeOperation='destination-out';for(let k=0;k<5;k++)for(const s of[-1,1]){const a=-Math.PI/2+(k+.6)/5.6*Math.PI,px=s*Math.cos(a)*rw*1.1,py=Math.sin(a)*rh*1.05;
      x.beginPath();x.moveTo(px*.38,py*.38+rh*.05);x.lineTo(px*1.1,py*1.1-rh*.04);x.lineTo(px*1.1,py*1.1+rh*.07);x.closePath();x.lineWidth=L*.02;x.lineJoin='round';x.stroke();x.fill();
      if(k%2){x.beginPath();x.ellipse(px*.55,py*.55,L*.018,L*.03,a,0,TAU);x.fill()}}
    x.globalCompositeOperation='source-over';x.strokeStyle=rgba(lt,.6);x.lineWidth=L*.008;x.beginPath();x.moveTo(0,rh*.8);x.lineTo(0,-rh*.9);x.stroke();x.restore()}},
  lavanda:{len:.8,f(x,L,col,R){const n=5;for(let s=0;s<n;s++){const a=(s-(n-1)/2)*.13+(R()-.5)*.08,len=L*(.75+R()*.25),ex=Math.sin(a)*len,ey=-Math.cos(a)*len;
    x.strokeStyle='#6f8f5a';x.lineWidth=L*.01;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(ex*.3,ey*.5,ex,ey);x.stroke();
    for(let i=0;i<9;i++){const t=.58+i*.05,px=ex*t*t+ex*.3*2*t*(1-t)*0,py=ey*t,w=L*.03*(1-i/12);for(let k=0;k<4;k++){const bx=px+(k-1.5)*w*.55,by=py+(R()-.5)*L*.012,r=L*.016*(1-i/14);
      const g=x.createRadialGradient(bx-r*.3,by-r*.3,0,bx,by,r);g.addColorStop(0,rgba(mix(col,WH,.4)));g.addColorStop(1,rgba(mix(col,BK,.3)));x.fillStyle=g;x.beginPath();x.ellipse(bx,by,r*.75,r,0,0,TAU);x.fill()}}}}},
  nube:{len:.8,f(x,L,col,R){const tips=[],sc=mix([120,150,110],col,.1);x.strokeStyle=rgba(sc,.85);x.lineCap='round';
    const br=(px,py,a,len,d)=>{const ex=px+Math.cos(a)*len,ey=py+Math.sin(a)*len;x.lineWidth=Math.max(.6,L*.006*(d+1)*.6);x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a+.2)*len*.5,py+Math.sin(a+.2)*len*.5,ex,ey);x.stroke();
      if(!d){tips.push([ex,ey]);return}const n=2+(R()>.5);for(let k=0;k<n;k++)br(ex,ey,a+(k-(n-1)/2)*.75+(R()-.5)*.3,len*(.58+R()*.15),d-1)};
    br(0,0,-Math.PI/2+(R()-.5)*.3,L*.36,3);
    for(const[tx,ty]of tips)for(let k=0;k<7;k++){const a=R()*TAU,d=R()*L*.045,fx=tx+Math.cos(a)*d,fy=ty+Math.sin(a)*d,r=L*(.013+R()*.007);
      const g=x.createRadialGradient(fx-r*.3,fy-r*.3,0,fx,fy,r);g.addColorStop(0,'#fff');g.addColorStop(1,rgba(mix(col,[200,195,185],.35)));
      x.fillStyle=g;x.beginPath();x.arc(fx,fy,r,0,TAU);x.fill();x.fillStyle='rgba(210,210,160,.8)';x.beginPath();x.arc(fx,fy,r*.28,0,TAU);x.fill()}}}
};
function spriteFol(tipo,col,L,seed){const R=rng(seed),w=L*.95,h=L*1.1,c=document.createElement('canvas');c.width=Math.ceil(w*DPR);c.height=Math.ceil(h*DPR);const x=c.getContext('2d');
  x.setTransform(DPR,0,0,DPR,w/2*DPR,(h-L*.05)*DPR);FOL[tipo].f(x,L,hex(col),R);return{cv:c,w,h,ax:w/2,ay:h-L*.05}}

