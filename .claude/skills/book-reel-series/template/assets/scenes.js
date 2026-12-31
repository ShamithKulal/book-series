/* Every picture is a pure function of time t (seconds). No Math.random, no Date, no state between frames. */
(function(){
const W=1080,H=1920,TAU=Math.PI*2,L={};TIMING.lines.forEach(l=>L[l.id]=l);
const s=k=>L[k].start,e=k=>L[k].end;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u;
const ss=(a,b,x)=>{const u=cl((x-a)/(b-a));return u*u*(3-2*u)};           // smooth 0..1
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}; // seeded "random"
const nz=(t,k=0)=>{const i=Math.floor(t),f=t-i;return lerp(rnd(i+k*57.3),rnd(i+1+k*57.3),f*f*(3-2*f))*2-1};
const c=document.getElementById('cv').getContext('2d');
function glow(x,y,r,rgb,a){if(a<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.35,`rgba(${rgb},${a*.38})`);g.addColorStop(1,`rgba(${rgb},0)`);c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function dust(t,n,rgb,a){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const y=H-((rnd(i)*H+t*18*(.4+rnd(i+9)))%(H+20));c.fillStyle=`rgba(${rgb},${a*rnd(i+70)})`;c.beginPath();c.arc(rnd(i+40)*W+30*Math.sin(t*.4+i),y,1+2*rnd(i+5),0,TAU);c.fill()}c.restore()}
// ---- scenes: replace with drawings that carry this episode's idea
const hook=t=>{glow(W/2,820,700*(1+.05*nz(t*3)),'255,170,80',.45*ss(0,1.2,t));dust(t,50,'255,190,96',.5)};
const end=t=>{glow(W/2,820,800,'214,22,34',.4);dust(t,50,'255,90,80',.5)};
const SCENES=[[0,hook],[s('end')-.4,end]];
const HITS=[];                                                               // [time, shake px]
const stage=document.getElementById('stage');
function draw(t){let f=SCENES[0][1];for(const[a,q]of SCENES)if(t>=a)f=q;let dx=0,dy=0;
 for(const[h,a]of HITS){const u=t-h;if(u>=0&&u<.8){dx+=a*Math.exp(-u*6)*nz(t*24,1);dy+=a*Math.exp(-u*6)*nz(t*24,2)}}
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#070505';c.fillRect(0,0,W,H);
 c.save();c.translate(dx,dy);f(t);c.restore();
 const v=c.createRadialGradient(W/2,860,480,W/2,H/2,1250);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.8)');c.fillStyle=v;c.fillRect(0,0,W,H);
 let k=0;for(const[a]of SCENES.slice(1))k=Math.max(k,1-Math.abs(t-a)/.3);if(k>0){c.fillStyle=`rgba(0,0,0,${cl(k)})`;c.fillRect(0,0,W,H)}
 stage.style.transform=`translate(${(dx*.6).toFixed(2)}px,${(dy*.6).toFixed(2)}px)`}
window.FILM={draw,s,e,L};
})();
