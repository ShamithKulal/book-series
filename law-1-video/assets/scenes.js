/* All pictures are drawn as a pure function of time, so any frame can be rendered on its own. */
(function(){
const W=1920,H=1080,TAU=Math.PI*2;
const L={}; TIMING.lines.forEach(l=>L[l.id]=l); const s=k=>L[k].start,e=k=>L[k].end;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,u)=>a+(b-a)*u;
const ss=(a,b,x)=>{const u=cl((x-a)/(b-a));return u*u*(3-2*u)}, out=(a,b,x)=>1-Math.pow(1-cl((x-a)/(b-a)),4);
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const nz=(t,k=0)=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return lerp(rnd(i+k*57.3),rnd(i+1+k*57.3),u)*2-1};
const cv=document.getElementById('cv'),c=cv.getContext('2d');
const GOLD='255,190,96',RED='214,22,34',BONE='233,223,207',BLUE='96,128,190';
// cues shared with score.py
const Q={burst:e('h3')+.8,fw:s('p3')+(e('p3')-s('p3'))*.66,bars:s('a3')+1.55,sting:e('e3')+.12};
const HITS=[[Q.burst,14],[s('a1'),16],[Q.bars,20],[s('l2'),22],[e('l2')-.45,12],[s('w4'),26],[e('s4')-.35,14],[Q.sting,44]];
function glow(x,y,r,col,a){if(a<=0||r<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.35,`rgba(${col},${a*.38})`);g.addColorStop(1,`rgba(${col},0)`);c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function bg(a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-60,-60,W+120,H+120)}
function el(x,y,a,b){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()}
function flame(x,y,h,t,p,col=GOLD){ if(p<=.01)return; h*=p*(1+.07*nz(t*7,1)); const sw=h*.10*nz(t*3,2),w=h*.23;
 glow(x,y-h*.4,h*3.6,col,.34*p*(1+.1*nz(t*9,3)));
 const f=(k,fill)=>{const hh=h*k,ww=w*k;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-ww*1.5,y-hh*.18,x-ww*.75,y-hh*.55,x+sw*k,y-hh);c.bezierCurveTo(x+ww*.75,y-hh*.55,x+ww*1.5,y-hh*.18,x,y);c.fillStyle=fill;c.fill()};
 const red=col===RED; f(1,red?'rgba(190,20,26,.9)':'rgba(255,140,40,.88)');f(.74,red?'#ff5a4a':'#ffcf70');f(.42,'#fff6dc')}
function candle(x,y,h,t,p,fh,col){const g=c.createLinearGradient(x-26,0,x+26,0);g.addColorStop(0,'#1c130d');g.addColorStop(.5,p>.02?'#8a6a48':'#2a211b');g.addColorStop(1,'#140d09');c.fillStyle=g;c.beginPath();c.roundRect(x-26,y,52,h,[10,10,0,0]);c.fill();c.strokeStyle='#120b07';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-14);c.stroke();flame(x,y-8,fh,t,p,col)}
function dust(t,n,col,a,up=18){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const y=H-((rnd(i)*H+t*up*(.4+rnd(i+9)))%(H+20)),x=rnd(i+40)*W+34*Math.sin(t*.4+i);c.fillStyle=`rgba(${col},${a*(.3+.7*rnd(i+70))*(.6+.4*Math.sin(t*2+i))})`;el(x,y,1+2*rnd(i+5),1+2*rnd(i+5))}c.restore()}
function eyes(a,col,look=0,sq=1){if(a<=0)return;for(const q of[-1,1]){glow(q*25,4,60,col,.55*a);c.save();c.translate(q*25,4);c.rotate(q*.2);c.scale(1,cl(a,0,1)*sq);c.fillStyle=`rgba(255,${col===RED?96:214},${col===RED?76:150},${a})`;c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(0,-11,15,0);c.quadraticCurveTo(0,8,-15,0);c.fill();c.fillStyle=`rgba(10,0,0,${a})`;el(look*5,-1,3.6,6.5);c.restore()}}
function crown(fill,rim,a=0){c.fillStyle=fill;c.beginPath();c.moveTo(-80,-92);c.lineTo(-100,-210);c.lineTo(-52,-158);c.lineTo(0,-240);c.lineTo(52,-158);c.lineTo(100,-210);c.lineTo(80,-92);c.quadraticCurveTo(0,-74,-80,-92);c.fill();if(a>0){c.strokeStyle=`rgba(${rim},${a})`;c.lineWidth=3;c.stroke()}
 for(const[x,y]of[[-100,-218],[0,-250],[100,-218]]){c.fillStyle=fill;el(x,y,11,11);if(a>0)c.stroke()}}
function king(x,y,k,o={}){const{rim=0,col=GOLD,eye=0,ecol=RED,throne=1,look=0}=o;c.save();c.translate(x,y);c.scale(k,k);
 const st=(w=3,m=1)=>{if(rim>0){const g=c.createLinearGradient(0,-440,0,560);g.addColorStop(0,`rgba(${col},${.3*rim*m})`);g.addColorStop(1,`rgba(${col},${rim*m})`);c.strokeStyle=g;c.lineWidth=w;c.stroke()}};
 if(throne){c.fillStyle='#0b0706';c.beginPath();c.moveTo(-235,900);c.lineTo(-235,-180);c.quadraticCurveTo(-230,-330,-120,-355);c.quadraticCurveTo(-55,-372,0,-440);c.quadraticCurveTo(55,-372,120,-355);c.quadraticCurveTo(230,-330,235,-180);c.lineTo(235,900);c.closePath();c.fill();st(4);
  c.beginPath();c.moveTo(-195,900);c.lineTo(-195,-170);c.quadraticCurveTo(-190,-290,-105,-315);c.quadraticCurveTo(-45,-330,0,-385);c.quadraticCurveTo(45,-330,105,-315);c.quadraticCurveTo(190,-290,195,-170);c.lineTo(195,900);st(2,.5);
  for(const[a,b,r]of[[-235,-205,26],[235,-205,26],[0,-458,22]]){c.fillStyle='#0b0706';el(a,b,r,r);st(3)}}
 c.fillStyle='#040203';c.beginPath();c.moveTo(-70,110);c.bezierCurveTo(-190,130,-320,180,-365,330);c.lineTo(-430,900);c.lineTo(430,900);c.lineTo(365,330);c.bezierCurveTo(320,180,190,130,70,110);c.closePath();c.fill();st(4,.9);
 // wig: one merged outline, rim drawn behind the fill
 const curls=[[0,-52,92,72]];for(let i=0;i<7;i++)for(const q of[-1,1])curls.push([q*(74+20*Math.sin(i*.55)),-30+i*36,40,32]);
 if(rim>0){c.fillStyle=`rgba(${col},${.55*rim})`;curls.forEach(([a,b,p,q])=>el(a,b,p+3,q+3))} c.fillStyle='#060303';curls.forEach(([a,b,p,q])=>el(a,b,p,q));
 c.fillStyle='#0d0806';el(0,14,58,80); if(rim>0){const g=c.createLinearGradient(0,95,0,0);g.addColorStop(0,`rgba(${col},${.28*rim})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;el(0,14,58,80)}
 crown('#0a0605',col,rim*.8);eyes(eye,ecol,look);c.restore()}
function man(x,y,k,fill,rim=0,col=GOLD,toast=0){c.save();c.translate(x,y);c.scale(k,k);c.lineJoin=c.lineCap='round';
 const body=()=>{c.beginPath();c.moveTo(-24,-322);c.quadraticCurveTo(-62,-314,-64,-270);c.lineTo(-50,-205);c.lineTo(-76,-96);c.lineTo(-34,-90);c.lineTo(-32,-6);c.lineTo(-46,0);c.lineTo(-10,0);c.lineTo(-6,-90);c.lineTo(6,-90);c.lineTo(10,0);c.lineTo(46,0);c.lineTo(32,-6);c.lineTo(34,-90);c.lineTo(76,-96);c.lineTo(50,-205);c.lineTo(64,-270);c.quadraticCurveTo(62,-314,24,-322);c.closePath()};
 const arms=()=>{c.beginPath();c.moveTo(-54,-290);c.lineTo(-82,-225);c.lineTo(-66,-165);c.moveTo(54,-290);if(toast){c.lineTo(lerp(82,104,toast),lerp(-225,-300,toast));c.lineTo(lerp(66,112,toast),lerp(-165,-378,toast))}else{c.lineTo(82,-225);c.lineTo(66,-165)}};
 const head=()=>{c.fillRect(-15,-345,30,34);el(0,-362,26,32);for(const q of[-1,1])for(let i=0;i<3;i++)el(q*25,-366+i*20,14,15)};
 if(rim>0){c.save();c.shadowColor=`rgba(${col},${rim})`;c.shadowBlur=26;c.strokeStyle=c.fillStyle=`rgba(${col},${rim})`;body();c.lineWidth=7;c.stroke();arms();c.lineWidth=29;c.stroke();c.translate(0,-2);head();c.restore()}
 c.fillStyle=c.strokeStyle=fill;body();c.fill();arms();c.lineWidth=23;c.stroke();head();if(toast>.5){c.fillStyle=`rgba(${GOLD},.95)`;c.beginPath();c.moveTo(98,-424);c.lineTo(128,-424);c.lineTo(116,-392);c.lineTo(116,-374);c.lineTo(110,-374);c.lineTo(110,-392);c.fill()}
 c.restore()}
function bars(u,y1=H){const n=9;for(let i=0;i<n;i++){const x=W*(i+.5)/n,l=y1*cl(u*1.25-.03*Math.abs(i-4));const g=c.createLinearGradient(x-17,0,x+17,0);g.addColorStop(0,'#050404');g.addColorStop(.4,'#4b4340');g.addColorStop(.6,'#2b2523');g.addColorStop(1,'#040303');c.fillStyle=g;c.fillRect(x-17,-40,34,l+40)}
 for(const y of[150,880]){if(u>.8){c.fillStyle='#1a1514';c.fillRect(-40,y,W+80,30);c.fillStyle='#4b4340';c.fillRect(-40,y,W+80,3)}}}
// ---------- chateau, drawn once
const cha=document.createElement('canvas');cha.width=1500;cha.height=520;const wins=[];
(()=>{const g=cha.getContext('2d');g.fillStyle='#07060b';const B=500,box=(x,w,h)=>g.fillRect(x,B-h,w,h),roof=(x,w,h,r,i)=>{g.beginPath();g.moveTo(x-8,B-h+1);g.lineTo(x+i,B-h-r);g.lineTo(x+w-i,B-h-r);g.lineTo(x+w+8,B-h+1);g.fill()};
 [[60,190,210,130,46],[1250,190,210,130,46],[250,300,175,70,30],[950,300,175,70,30],[520,130,225,110,34],[850,130,225,110,34]].forEach(([x,w,h,r,i])=>{box(x,w,h);roof(x,w,h,r,i)});
 box(630,240,250);g.beginPath();g.moveTo(640,B-249);g.bezierCurveTo(640,B-400,720,B-425,750,B-428);g.bezierCurveTo(780,B-425,860,B-400,860,B-249);g.fill();box(728,44,470);g.beginPath();g.moveTo(724,B-468);g.quadraticCurveTo(750,B-510,776,B-468);g.fill();
 [150,215,1300,1365,330,470,1030,1170].forEach(x=>g.fillRect(x,B-(x<250||x>1250?370:275),16,60));g.fillRect(0,B-20,1500,40);
 const row=(x0,n,dx,y,w=18,h=40)=>{for(let i=0;i<n;i++)wins.push([x0+i*dx,B-y,w,h])};
 for(const y of[165,85]){row(90,4,38,y);row(1282,4,38,y);row(282,7,37,y-15,15,36);row(982,7,37,y-15,15,36);row(546,3,32,y+10,15,42);row(876,3,32,y+10,15,42)} row(664,5,40,200,22,64);row(664,5,40,100,22,70)})();
function chateau(t,x,y,k,lit,tint){c.save();c.translate(x-750*k,y-500*k);c.scale(k,k);c.drawImage(cha,0,0);wins.forEach(([a,b,w,h],i)=>{const u=ss(rnd(i)*.75,rnd(i)*.75+.25,lit)*(.82+.18*nz(t*4,i));if(u>.01){c.fillStyle=`rgba(${tint},${u*.92})`;c.beginPath();c.roundRect(a,b,w,h,[w/2,w/2,0,0]);c.fill()}});c.restore();glow(x,y-90*k,760*k,tint,.2*lit)}
function firework(t,t0,x,y,seed,col){const u=t-t0;if(u<-.7||u>2.4)return;c.save();c.globalCompositeOperation='lighter';if(u<0){const p=1+u/.7;c.strokeStyle=`rgba(${GOLD},.75)`;c.lineWidth=3;const yy=lerp(700,y,1-(1-p)*(1-p));c.beginPath();c.moveTo(x,yy);c.lineTo(x,yy+34);c.stroke()}else{glow(x,y,520,col,.5*Math.exp(-u*3.2));const n=64;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(i+seed),v=(170+130*rnd(i*3+seed)),pos=q=>{const r=v*(1-Math.exp(-q*2.3));return[x+Math.cos(a)*r,y+Math.sin(a)*r+46*q*q]},p=pos(u),b=pos(Math.max(0,u-.13));c.strokeStyle=`rgba(${col},${cl(1.25-u*.6)*(.6+.4*Math.sin(u*34+i*2))})`;c.lineWidth=3.2-u;c.beginPath();c.moveTo(...b);c.lineTo(...p);c.stroke()}}c.restore()}
const FW=[[0,610,230,GOLD],[.55,1290,270,'255,120,96'],[1,950,170,'255,232,190'],[1.7,1420,190,GOLD],[2.3,700,300,'190,170,255'],[3,1130,220,'255,150,90'],[3.8,520,190,GOLD],[4.6,1230,240,'255,232,190']];
// ---------- scenes
const hook=t=>{const p=.3+.12*ss(s('h2'),e('h2'),t)+.75*ss(s('h3'),Q.burst,t),r=ss(s('h3')-.2,Q.burst,t);bg('#050304','#0c0605');
 c.save();const z=1+.035*t/12;c.translate(960,540);c.scale(z,z);c.translate(-960,-540);
 glow(960,560,900,'150,60,24',.05+.42*r);king(960,570,.98,{rim:.05+.8*r,eye:t>Q.burst?out(Q.burst,Q.burst+.12,t):0});c.restore();
 candle(960,890,300,t,cl(p*ss(.2,1.4,t)),140);dust(t,50,GOLD,.35*p)};
const party=t=>{const dark=ss(s('p5')-.2,s('p5')+.7,t),lit=ss(s('p1')+.3,s('p2')+2.4,t);bg('#060817',dark>0?'#1a0c12':'#1c1626');c.save();const z=1+.09*ss(s('p1'),s('a1'),t);c.translate(960,700);c.scale(z,z);c.translate(-960,-700);
 for(let i=0;i<130;i++){c.fillStyle=`rgba(${BONE},${.5*rnd(i+3)*(.6+.4*Math.sin(t*2+i*3))})`;el(rnd(i)*W,rnd(i+200)*560,.8+1.3*rnd(i+7),.8+1.3*rnd(i+7))}
 FW.forEach(([d,x,y,col],i)=>firework(t,Q.fw+d,x,y,i*31,col));
 const tint=dark>.5?'255,120,70':GOLD;chateau(t,960,720,.98,lit,tint);
 c.fillStyle='#050409';c.fillRect(-80,718,W+160,420);c.save();c.beginPath();c.moveTo(800,722);c.lineTo(1120,722);c.lineTo(1500,1100);c.lineTo(420,1100);c.clip();c.fillStyle='#0a0a16';c.fillRect(0,700,W,400);for(let i=0;i<46;i++){const y=730+i*8.2,w=(40+i*9)*(.5+rnd(i));c.fillStyle=`rgba(${tint},${.22*lit*(1-i/60)*(.6+.4*Math.sin(t*3+i*1.7))})`;c.fillRect(960-w+22*Math.sin(t*1.6+i),y,w*2,3)}c.restore();c.restore();
 // Fouquet, host of the night
 const m=out(s('p2')-.1,s('p2')+1.1,t),shine=ss(s('p6')+.6,e('p6'),t);const mx=lerp(-160,430,m);
 if(m>0){glow(mx,650,300+520*shine,GOLD,.22+.6*shine);man(mx,900,1.28,'#0a0608',.6+.4*shine,GOLD,ss(s('p2')+1.4,s('p2')+2.2,t))}
 const kx=out(s('p4')+1.5,s('p4')+2.8,t);if(kx>0){{const q=c.createLinearGradient(760,0,1500,0);q.addColorStop(0,'rgba(3,1,4,0)');q.addColorStop(1,`rgba(3,1,4,${.7*dark})`);c.fillStyle=q;c.fillRect(760,-60,1240,1200)}king(lerp(2350,1490,kx),500,1.06+.06*dark,{throne:0,rim:.55,col:dark>.5?RED:GOLD,eye:out(s('p5')+.1,s('p5')+.6,t),look:-1})}
 dust(t,40,GOLD,.3)};
const arrest=t=>{const a4=ss(s('a4')-.35,s('a4')+.3,t);bg('#060405','#0d0708');glow(960,520,900,'120,16,22',.24*(1-a4));
 if(t>Q.bars-.05){const lt=1-.75*ss(e('a4')-.4,e('a4')+1.1,t);c.save();c.globalAlpha=ss(Q.bars,Q.bars+.5,t);const g=c.createLinearGradient(1500,0,800,950);g.addColorStop(0,`rgba(150,170,210,${.42*lt})`);g.addColorStop(1,'rgba(150,170,210,0)');c.fillStyle=g;c.beginPath();c.moveTo(1430,0);c.lineTo(1600,0);c.lineTo(1190,960);c.lineTo(640,960);c.fill();c.fillStyle='#050304';c.fillRect(-60,930,W+120,240);
  man(930,945,1.05,'#070506',.55*lt,'150,170,210');c.restore();bars(out(Q.bars-.05,Q.bars+.16,t))} dust(t,30,BONE,.2,8)};
const law=t=>{const h=s('l2'),b=out(h,h+.5,t);bg('#030203','#070304');if(t<h){glow(960,500,500+60*nz(t,1),RED,.12*ss(s('l1')-.4,s('l1')+1,t));return dust(t,30,RED,.3)}
 const R=330,cx=960,cy=450;c.save();c.globalCompositeOperation='lighter';for(let i=0;i<150;i++){const a=i/150*TAU+t*.03,l=R*(1.12+.75*rnd(i)*(.75+.25*nz(t*1.3,i)))*b;const g=c.createLinearGradient(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9,cx+Math.cos(a)*l,cy+Math.sin(a)*l);g.addColorStop(0,`rgba(${i%5?GOLD:'255,90,50'},.4)`);g.addColorStop(1,`rgba(${GOLD},0)`);c.strokeStyle=g;c.lineWidth=5+9*rnd(i+4);c.beginPath();c.moveTo(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9);c.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);c.stroke()}c.restore();glow(cx,cy,980,'255,130,50',.5*b);
 c.fillStyle='#030102';el(cx,cy,R*(1+.15*(1-b)),R*(1+.15*(1-b)));c.strokeStyle=`rgba(255,226,170,${.9*b})`;c.lineWidth=4;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();dust(t,60,GOLD,.5,40)};
const threat=t=>{const w4=s('w4');bg('#070405','#0f0707');if(t<w4){const g=ss(s('w3')+.2,s('w3')+2.4,t),m=ss(s('w2')-.4,s('w2')+.8,t);c.save();c.globalAlpha=m;glow(1330,400,560*(1-.35*g),GOLD,.55*(1-.65*g));king(1330,440,.78,{rim:.75*(1-.6*g),eye:ss(s('w3')+1.7,w4,t)*.8});c.restore();
  const p=ss(s('w1'),s('w1')+1,t);candle(560,820,340,t,p*(.5+.02*m+.5*g),lerp(150,430,g));glow(560,560,1000*g,GOLD,.42*g)}
 else{const u=out(w4,w4+.18,t),k=1.9+.12*(t-w4);c.fillStyle='#120204';c.fillRect(-60,-60,W+120,H+120);glow(960,420,1150,RED,.62+.08*nz(t*12,1));king(960,430,k*(.8+.2*u),{throne:0,rim:.6,col:RED,eye:1})}
 dust(t,40,t<w4?GOLD:RED,.4)};
const SEAT=[330,645,960,1275,1590];
const table=t=>{const go=ss(s('s3')+.9,s('s3')+1.7,t),off=t>e('s4')-.35,fl=off?0:t>s('s4')?.72+.28*Math.sign(nz(t*16,4)):1;bg('#040304','#090506');glow(960,120,1000,'210,170,120',.4*fl);
 if(!off){c.strokeStyle='#15100d';c.lineWidth=6;c.beginPath();c.moveTo(960,-60);c.lineTo(960,60);c.stroke();c.fillStyle='#1d1511';c.beginPath();c.moveTo(900,60);c.lineTo(1020,60);c.lineTo(1090,122);c.lineTo(830,122);c.fill();c.fillStyle=`rgba(255,226,170,${fl})`;c.fillRect(836,120,248,7)}
 const gone=ss(s('s4')+.4,s('s4')+1.1,t);
 SEAT.forEach((x,i)=>{const you=i===3;if(off&&!you)return;const lean=you?0:go*(x<1275?14:-14);
  c.fillStyle=you?'#17100d':'#0c0909';c.globalAlpha=you&&!off?1-gone:1;c.beginPath();c.roundRect(x-88,470,176,330,[60,60,0,0]);c.fill();c.strokeStyle=you?`rgba(${off?RED:GOLD},${off?.75*ss(e('s4')-.2,e('s4')+.3,t):.55})`:'rgba(210,170,120,.14)';c.lineWidth=3;c.stroke();c.globalAlpha=1;
  const a=you?1-go:1;if(a>0&&!off){c.save();c.globalAlpha=a;if(you)glow(x,560,300,GOLD,.45*(1-.55*ss(s('s2'),e('s2'),t)));c.fillStyle=you?'#5b3f1f':'#020102';c.strokeStyle=you?`rgba(${GOLD},.95)`:`rgba(210,170,120,${.38*fl})`;c.lineWidth=3;c.beginPath();c.moveTo(x-125,800);c.quadraticCurveTo(x-118,655,x-34+lean,636);c.lineTo(x+34+lean,636);c.quadraticCurveTo(x+118,655,x+125,800);c.fill();c.stroke();c.beginPath();c.ellipse(x+lean,562,48,60,0,0,TAU);c.fill();c.stroke();
   if(!you&&t>s('s3')){c.save();c.translate(x+lean,558);c.scale(.62,.62);eyes(.55*ss(s('s3')+1.1,s('s3')+1.9,t),GOLD,x<1275?1:-1);c.restore()}c.restore()}});
 if(!off){const g=c.createLinearGradient(0,770,0,930);g.addColorStop(0,`rgba(74,48,32,${fl})`);g.addColorStop(1,'#0a0605');c.fillStyle='#0a0605';c.fillRect(100,770,1720,170);c.fillStyle=g;c.beginPath();c.moveTo(190,770);c.lineTo(1730,770);c.lineTo(1850,900);c.lineTo(70,900);c.fill()}
 // praise: gold sparks above you that die out
 const pr=1-ss(s('s2')+.3,s('s2')+1.2,t);if(pr>0)for(let i=0;i<9;i++){const a=t*.8+i/9*TAU,x=1275+Math.cos(a)*112,y=430+Math.sin(a)*26+(1-pr)*130*rnd(i);glow(x,y,34,GOLD,.9*pr)}
 if(off)glow(1275,560,460,RED,.25*ss(e('s4')-.2,e('s4')+.5,t));dust(t,30,GOLD,.18*fl,8)};
const jup=document.createElement('canvas');jup.width=1400;jup.height=700;
(()=>{const g=jup.getContext('2d'),P=[[214,170,120],[150,92,58],[236,206,160],[176,112,70],[226,186,136],[128,74,48],[232,200,156],[190,130,84]];for(let y=0;y<700;y+=2)for(let x=0;x<1400;x+=7){const v=y/700*9+.32*Math.sin(x/1400*TAU*3+y*.03)+.18*Math.sin(x/1400*TAU*7+y*.07)+.1*Math.sin(x/1400*TAU*15-y*.05),i=Math.floor(v),f=v-i,a=P[((i%8)+8)%8],b=P[(((i+1)%8)+8)%8],u=f*f*(3-2*f);g.fillStyle=`rgb(${a.map((q,k)=>lerp(q,b[k],u)|0)})`;g.fillRect(x,y,7,2)}g.fillStyle='rgba(168,62,36,.85)';g.beginPath();g.ellipse(560,455,82,40,0,0,TAU);g.fill();g.strokeStyle='rgba(240,205,165,.7)';g.lineWidth=7;g.stroke()})();
const galileo=t=>{bg('#04050c','#0b0a14');for(let i=0;i<190;i++){c.fillStyle=`rgba(${BONE},${.7*rnd(i+3)*(.6+.4*Math.sin(t*1.7+i*3))})`;el((rnd(i)*W+t*3)%W,rnd(i+200)*H,.8+1.5*rnd(i+7),.8+1.5*rnd(i+7))}
 const a=ss(s('g2')-.2,s('g2')+1.4,t);if(a<=0){glow(960,470,700,RED,.13);return}const named=ss(s('g3')+3,s('g3')+4,t),J=[1290,450],R=205;
 c.save();c.globalAlpha=a;glow(J[0],J[1],640+260*ss(s('g4'),s('g4')+1.2,t),GOLD,.3+.25*ss(s('g4'),s('g4')+1.2,t));
 const moon=(i,front)=>{const r=[285,360,450,545][i],w=[.85,.62,.44,.3][i],th=t*w+[.4,2.3,4.2,5.6][i],z=Math.sin(th);if((z>0)!==front)return;const p=ss(s('g2')+2+i*.32,s('g2')+2.4+i*.32,t),x=J[0]+Math.cos(th)*r,y=J[1]+z*r*.2;glow(x,y,46+34*named,named>.5?GOLD:BONE,p*(.6+.4*named));c.fillStyle=`rgba(255,240,214,${p})`;el(x,y,10,10)};
 for(let i=0;i<4;i++){c.strokeStyle=`rgba(${named>.5?GOLD:BONE},${.16+.22*named})`;c.lineWidth=2;const r=[285,360,450,545][i];c.beginPath();c.ellipse(J[0],J[1],r,r*.2,0,0,TAU);c.stroke();moon(i,false)}
 c.save();c.beginPath();c.arc(J[0],J[1],R,0,TAU);c.clip();const o=(t*22)%700;c.drawImage(jup,o,0,700,700,J[0]-R,J[1]-R,2*R,2*R);const g=c.createRadialGradient(J[0]-80,J[1]-80,20,J[0]-20,J[1]-20,R*1.18);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,6,.94)');c.fillStyle=g;c.fillRect(J[0]-R,J[1]-R,2*R,2*R);c.restore();for(let i=0;i<4;i++){c.save();if(true){c.strokeStyle=`rgba(${named>.5?GOLD:BONE},${.16+.22*named})`;const r=[285,360,450,545][i];c.beginPath();c.ellipse(J[0],J[1],r,r*.2,0,0,Math.PI);c.stroke()}c.restore();moon(i,true)}c.restore()};
const rules=t=>{bg('#060404','#0f0907');['r1','r2','r3'].forEach((k,i)=>{const x=[380,960,1540][i];candle(x,400,90,t+i*5,out(s(k)-.05,s(k)+.5,t),150);c.fillStyle='#1a110c';c.fillRect(x-70,488,140,12)});dust(t,40,GOLD,.3)};
const exc=t=>{const f=ss(s('x1')+1.8,e('x1')-.4,t),b=out(s('x2')+.1,s('x2')+.45,t);bg('#050405','#0a0708');glow(960,430,640,b>0?RED:GOLD,.5*(1-.93*f)+.5*b);
 c.save();c.translate(960,765);c.scale(1.95,1.95);const g=c.createLinearGradient(0,-250,0,-80);g.addColorStop(0,`rgb(${lerp(255,46,f)|0},${lerp(205,42,f)|0},${lerp(120,42,f)|0})`);g.addColorStop(1,`rgb(${lerp(130,20,f)|0},${lerp(80,18,f)|0},${lerp(30,18,f)|0})`);crown(g,b>0?RED:BONE,.35+.5*b);c.restore();
 for(let i=0;i<90;i++){const t0=s('x1')+1.9+rnd(i)*3,u=t-t0;if(u>0&&u<2.6){c.fillStyle=`rgba(${GOLD},${.8*(1-u/2.6)})`;const x=960+(rnd(i+50)-.5)*400+50*u*nz(t,i),y=330+rnd(i+90)*220+60*u*u;el(x,y,3*rnd(i+4)+1,3*rnd(i+4)+1)}}
 if(b>0){c.save();c.translate(960,675);c.scale(1.9,1.9);eyes(b,RED);c.restore()}};
function boss(t,k,smile,evil){c.save();c.translate(960,430);c.scale(k,k);const col=evil?RED:'214,176,132';glow(0,-20,520,evil?RED:'150,104,70',evil?.6:.34);
 c.fillStyle='#050304';c.beginPath();c.moveTo(-62,150);c.bezierCurveTo(-190,190,-330,220,-380,380);c.lineTo(-420,900);c.lineTo(420,900);c.lineTo(380,380);c.bezierCurveTo(330,220,190,190,62,150);c.fill();c.strokeStyle=`rgba(${col},.4)`;c.lineWidth=2;c.stroke();
 c.fillStyle='#d8cdbd';c.globalAlpha=evil?.35:.4;c.beginPath();c.moveTo(-44,196);c.lineTo(0,330);c.lineTo(44,196);c.fill();c.globalAlpha=1;c.fillStyle=evil?'#7a0c14':'#3a1216';c.beginPath();c.moveTo(-13,214);c.lineTo(13,214);c.lineTo(20,316);c.lineTo(0,340);c.lineTo(-20,316);c.fill();
 c.fillStyle='#080505';c.fillRect(-46,120,92,86);const g=c.createRadialGradient(0,70,20,0,30,165);g.addColorStop(0,evil?'#3a0a0c':'#33241b');g.addColorStop(1,'#070404');c.fillStyle=g;c.beginPath();c.moveTo(-104,-30);c.bezierCurveTo(-104,-150,104,-150,104,-30);c.bezierCurveTo(104,80,60,164,0,166);c.bezierCurveTo(-60,164,-104,80,-104,-30);c.fill();c.strokeStyle=`rgba(${col},.5)`;c.stroke();
 c.fillStyle='#040202';c.beginPath();c.moveTo(-108,-20);c.bezierCurveTo(-120,-175,120,-175,108,-20);c.bezierCurveTo(90,-92,-50,-104,-108,-20);c.fill();
 if(evil){c.save();c.translate(0,-4);c.scale(1.6,1.75);eyes(1,RED);c.restore()}else for(const q of[-1,1]){c.fillStyle='rgba(230,214,190,.85)';c.beginPath();c.ellipse(q*40,2,17,8*(1-.35*smile)*(Math.abs(t-(s('e1')+1.6))<.07?.1:1),0,0,TAU);c.fill();c.fillStyle='#0a0505';el(q*40,2,6.5,6.5)}
 if(evil){c.fillStyle='#120103';c.beginPath();c.moveTo(-92,52);c.quadraticCurveTo(0,118,92,52);c.quadraticCurveTo(0,205,-92,52);c.fill();c.save();c.clip();c.fillStyle='#e9dcc4';for(let i=-9;i<9;i++){const x=i*10.4;c.beginPath();c.moveTo(x,50);c.lineTo(x+10.4,50);c.lineTo(x+5.2,103+10*(1-Math.abs(i+.5)/9));c.fill();c.beginPath();c.moveTo(x,170);c.lineTo(x+10.4,170);c.lineTo(x+5.2,112);c.fill()}c.restore()}
 else{c.strokeStyle='rgba(226,190,160,.85)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-lerp(26,46,smile),lerp(92,82,smile));c.quadraticCurveTo(0,lerp(92,118,smile),lerp(26,46,smile),lerp(92,82,smile));c.stroke()}c.restore()}
const end=t=>{bg('#040303','#080505');if(t>=Q.sting){const u=t-Q.sting;if(u>1.45){dust(t,40,RED,.4);glow(960,520,700,RED,.16);return}c.fillStyle='#160204';c.fillRect(-60,-60,W+120,H+120);boss(t,1.55+.55*out(Q.sting,Q.sting+.2,t)+.12*u,1,true);return}
 if(t>e('e2')+.55)return;c.save();c.globalAlpha=ss(s('e1')-.3,s('e1')+.9,t);boss(t,1.02+.05*(t-s('e1')),ss(s('e2')+.9,e('e2'),t),false);c.restore()};
const SC=[[0,hook],[s('p1')-.35,party],[s('a1'),arrest],[s('l1')-.45,law],[s('w1')-.35,threat],[s('s1')-.3,table],[s('g1')-.4,galileo],[s('r1')-.4,rules],[s('x1')-.4,exc],[s('e1')-.5,end]];
// dips to black between calm scenes; hits cut hard
const DIP=SC.slice(1).map(x=>x[0]).filter(x=>x!==s('a1'));
const grain=document.createElement('canvas');grain.width=grain.height=512;(()=>{const g=grain.getContext('2d'),d=g.createImageData(512,512);for(let i=0;i<512*512;i++){const v=rnd(i*.731)*255;d.data[4*i]=d.data[4*i+1]=d.data[4*i+2]=v;d.data[4*i+3]=11}g.putImageData(d,0,0)})();
const stage=document.getElementById('stage');
function draw(t){let f=SC[0][1];for(const[a,q]of SC)if(t>=a)f=q;let dx=0,dy=0,fl=0;for(const[h,a]of HITS){const u=t-h;if(u>=0&&u<.8){const k=a*Math.exp(-u*6);dx+=k*nz(t*24,1);dy+=k*nz(t*24,2);fl=Math.max(fl,.42*Math.exp(-u*16)*a/26)}}
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.save();c.translate(dx,dy);f(t);c.restore();
 const v=c.createRadialGradient(960,500,420,960,540,1180);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.82)');c.fillStyle=v;c.fillRect(0,0,W,H);
 if(t<e('w3')+.4){const q=c.createLinearGradient(0,905,0,1000);q.addColorStop(0,'rgba(5,3,3,0)');q.addColorStop(1,'rgba(5,3,3,.8)');c.fillStyle=q;c.fillRect(0,905,W,175)}
 const n=Math.floor(t*15),ox=rnd(n)*512|0,oy=rnd(n+.5)*512|0;for(let x=-ox;x<W;x+=512)for(let y=-oy;y<H;y+=512)c.drawImage(grain,x,y);
 let k=1-ss(0,1.1,t);for(const d of DIP)k=Math.max(k,1-Math.abs(t-d)/.32);if(k>0){c.fillStyle=`rgba(0,0,0,${cl(k)})`;c.fillRect(0,0,W,H)} if(fl>.01){c.fillStyle=`rgba(255,226,200,${fl})`;c.fillRect(0,0,W,H)}
 stage.style.transform=`translate(${(dx*.6).toFixed(2)}px,${(dy*.6).toFixed(2)}px)`}
window.FILM={draw,L,s,e,Q};
})();
