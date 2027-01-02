const TAU=Math.PI*2;
const el=(c,x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()};
const rr=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const poly=(c,p,f)=>{c.fillStyle=f;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill()};
const ln=(c,p,w,s)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?(q.length>2?c.quadraticCurveTo(...q):c.lineTo(...q)):c.moveTo(...q));c.stroke()};
const txt=(c,s,x,y,z,f,font='Lilita',al='center')=>{c.font=`${z}px ${font}`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)};
const lg=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
function beignet(c,x,y,r){el(c,x,y+r*.12,r,r*.86,'#8a4513');el(c,x,y,r*.97,r*.82,'#c9772b');el(c,x-r*.2,y-r*.22,r*.6,r*.42,'#e59b47');for(let i=0;i<7;i++)el(c,x+Math.cos(i*2.4)*r*.5,y-r*.15+Math.sin(i*2.4)*r*.38,r*.06,r*.05,'#fff3d6')}
// ---------- personnage ----------
const P={
 Nadia:{skin:'#8a4f2d',sh:'#6e3b20',lip:'#b23a48',hair:'#1b1210'},
 Basile:{skin:'#6f4128',sh:'#55301c',lip:'#7d3c33',hair:'#d9d5cc'},
 Steeve:{skin:'#a5673f',sh:'#85502f',lip:'#96493c',hair:'#1a1512'}};
const FIT={
 stall:{top:'#f26b3a',d:'#cf4f22',bot:'#27567a',sleeve:0}, boss:{top:'#0f7b6c',d:'#0a5d52',bot:'#0c4a42',sleeve:1,blazer:'#fff4dc'},
 old:{top:'#7f9464',d:'#667a4e',bot:'#6a5844',sleeve:0}, guard:{top:'#2c3e66',d:'#1f2d4d',bot:'#1a2440',sleeve:1}, rich:{top:'#f3e6c8',d:'#d8c69f',bot:'#e6d6b0',sleeve:1,blazer:'#1c1c22'},
 hoodie:{top:'#e0488b',d:'#b9316d',bot:'#23252e',sleeve:1}, suit:{top:'#3553c9',d:'#263e9e',bot:'#21368a',sleeve:1,blazer:'#ffffff'}, worker:{top:'#f4f4f0',d:'#d6d6cf',bot:'#23252e',sleeve:0}};
function arm(c,sx,sy,hx,hy,bend,f,skin){const A=150,B=150;let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy);if(d>A+B-4){const k=(A+B-4)/d;dx*=k;dy*=k;d=A+B-4;hx=sx+dx;hy=sy+dy}
 if(hy<sy-10)bend=-bend;const a=Math.acos(Math.min(1,d/2/A)),th=Math.atan2(dy,dx)+a*bend,ex=sx+Math.cos(th)*A,ey=sy+Math.sin(th)*A;
 if(f.sleeve){ln(c,[[sx,sy],[ex,ey],[hx-(hx-ex)*.16,hy-(hy-ey)*.16]],60,f.d);ln(c,[[sx,sy],[ex,ey],[hx-(hx-ex)*.16,hy-(hy-ey)*.16]],50,f.top)}
 else{ln(c,[[ex,ey],[hx,hy]],40,skin);ln(c,[[sx,sy],[ex,ey]],42,skin);ln(c,[[sx,sy],[sx+(ex-sx)*.55,sy+(ey-sy)*.55]],62,f.d);ln(c,[[sx,sy],[sx+(ex-sx)*.52,sy+(ey-sy)*.52]],54,f.top)}
 el(c,hx,hy,30,30,skin);el(c,hx+(hx>sx?-12:12),hy-20,11,18,skin,hx>sx?-.5:.5);return[hx,hy]}
function person(c,who,o){
 const p=P[who],f=FIT[o.fit],t=o.t,m=o.mood||'neutral',br=Math.sin(t*2.3+(o.ph||0))*4,talk=o.mouth||0;
 c.save();c.translate(o.x,o.y);c.scale(o.s*(o.flip?-1:1),o.s);
 c.globalAlpha=.22;el(c,0,4,170,26,'#000');c.globalAlpha=1;
 if(!o.sit){ln(c,[[-48,-340],[-52,-30]],78,f.bot);ln(c,[[48,-340],[52,-30]],78,f.bot);rr(c,-112,-38,100,44,20,'#f7f4ee');rr(c,14,-38,100,44,20,'#f7f4ee');rr(c,-112,-12,100,18,8,'#c33');rr(c,14,-12,100,18,8,'#c33')}
 c.translate(0,br);
 const L=o.armL||[-165,-360],R=o.armR||[165,-360];
 if(o.backL)arm(c,-112,-598,...L,1,f,p.skin);
 // torse
 c.fillStyle=f.top;const T=()=>{c.beginPath();c.moveTo(-70,-655);c.quadraticCurveTo(-142,-650,-140,-580);c.lineTo(-112,-330);c.quadraticCurveTo(0,-295,112,-330);c.lineTo(140,-580);c.quadraticCurveTo(142,-650,70,-655);c.closePath()};T();c.fill();
 c.save();T();c.clip();c.globalAlpha=.55;poly(c,[[60,-670],[150,-670],[150,-290],[40,-290]],f.d);c.globalAlpha=1;
 if(o.fit==='stall'){for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=-120+i*60+(j%2)*30,y=-630+j*45;el(c,x,y,13,13,'#ffd166');el(c,x,y,6,6,'#1f6f8b')}rr(c,-88,-500,176,240,24,'#fff7e6');rr(c,-45,-420,90,70,14,'#f0dfbd');ln(c,[[-80,-490],[-62,-660]],14,'#fff7e6');ln(c,[[80,-490],[62,-660]],14,'#fff7e6')}
 if(o.fit==='worker'){rr(c,-92,-520,184,260,24,'#f26b3a');ln(c,[[-84,-510],[-62,-660]],14,'#f26b3a');ln(c,[[84,-510],[62,-660]],14,'#f26b3a');beignet(c,0,-440,34)}
 if(o.fit==='old'){ln(c,[[0,-650],[0,-310]],4,f.d);for(let i=0;i<4;i++)el(c,0,-600+i*75,7,7,'#e8e0c8');rr(c,-100,-400,54,50,6,'#a37c52');ln(c,[[-100,-395],[-50,-395]],3,'#e8e0c8')}
 if(o.fit==='guard'){ln(c,[[0,-650],[0,-310]],4,f.d);for(let i=0;i<4;i++)el(c,0,-600+i*75,8,8,'#ffd166');rr(c,40,-560,62,40,8,'#ffd166');c.save();c.translate(71,-539);if(o.flip)c.scale(-1,1);txt(c,'SÉCU',0,0,18,'#1f2d4d','Poppins');c.restore();rr(c,-120,-352,240,26,4,'#111')}
 if(f.blazer){poly(c,[[-46,-665],[46,-665],[0,-440]],f.blazer);if(who!=='Nadia'){poly(c,[[-16,-640],[16,-640],[10,-610],[20,-500],[0,-462],[-20,-500],[-10,-610]],who==='Basile'?'#ffd166':'#d7263d')}poly(c,[[-46,-665],[-92,-650],[-70,-540],[0,-430]],f.d);poly(c,[[46,-665],[92,-650],[70,-540],[0,-430]],f.d);el(c,0,-400,9,9,who==='Nadia'?'#ffd166':'#111')}
 if(o.fit==='hoodie'){rr(c,-70,-440,140,80,26,f.d);c.save();c.translate(0,-520);if(o.flip)c.scale(-1,1);txt(c,'VIP',0,0,58,'#fff');c.restore()}
 c.restore();
 // cou
 rr(c,-36,-712,72,88,26,p.sh);
 if(o.fit==='hoodie'){ln(c,[[-76,-650],[0,-590,76,-650]],34,f.d);ln(c,[[-50,-640],[0,-520,50,-640]],9,'#ffd166');el(c,0,-576,17,17,'#ffd166')}
 // tete
 c.save();c.translate(0,-700);c.rotate((o.tilt||0)+Math.sin(t*1.7+(o.ph||0))*.018+talk*.02);c.translate(0,-110-talk*3);
 if(who==='Nadia'){el(c,0,-75,142,112,'#d99a00')}
 el(c,-116,12,24,32,p.sh);el(c,116,12,24,32,p.sh);
 c.fillStyle=p.skin;c.beginPath();c.moveTo(-118,-30);c.bezierCurveTo(-118,-165,118,-165,118,-30);c.bezierCurveTo(122,70,70,128+talk*9,0,130+talk*9);c.bezierCurveTo(-70,128+talk*9,-122,70,-118,-30);c.fill();
 c.globalAlpha=.16;el(c,-70,52,28,18,'#ff5a4a');el(c,70,52,28,18,'#ff5a4a');c.globalAlpha=1;
 // yeux
 const bl=(t*1000+(o.ph||0)*700)%3400<120,lx=(o.look||0)*9,ly=(o.looky||0)*7,big=m==='shock'?1.28:1;
 if(!o.shades)for(const s of[-1,1]){const x=s*48;
  if(bl&&m!=='shock'||m==='joy'){ln(c,[[x-26,4],[x,m==='joy'?-22:14,x+26,4]],8,'#1b1210')}
  else{el(c,x,0,31*big,34*big,'#fff');const r=m==='shock'?13:20;el(c,x+lx,2+ly,r,r,'#2b160c');el(c,x+lx+6,-5+ly,r*.34,r*.34,'#fff');
   if(m==='smug'||m==='cool'){c.save();c.beginPath();c.ellipse(x,0,33,36,0,0,TAU);c.clip();c.fillStyle=p.sh;c.fillRect(x-40,-44,80,m==='smug'?34:28);c.restore()}
   if(m==='sad'){poly(c,[[x-s*-36,-40],[x+s*36,-4],[x+s*40,-44]],p.skin)}
   ln(c,[[x-30*big,-8*big],[x,(m==='smug'||m==='cool'?-14:-46)*big,x+30*big,-8*big]],who==='Nadia'?9:5,'#1b1210');
   if(who==='Nadia')ln(c,[[x+s*28,-10],[x+s*44,-24]],7,'#1b1210')}
  const by=(m==='shock'?-78:-56)-talk*5,i=m==='sad'?-16:m==='smug'?(s>0?-18:4):m==='cool'?7:0;
  ln(c,[[x-s*28,by+i],[x,by-10,x+s*30,by+(m==='sad'?8:0)]],who==='Basile'?15:11,p.hair)}
 ln(c,[[-12,40],[0,52,14,40]],7,p.sh);
 if(who==='Basile'){c.fillStyle=p.hair;c.beginPath();c.moveTo(-116,20);c.bezierCurveTo(-112,120,-60,178+talk*9,0,180+talk*9);c.bezierCurveTo(60,178+talk*9,112,120,116,20);c.bezierCurveTo(90,70,60,62,0,62);c.bezierCurveTo(-60,62,-90,70,-116,20);c.fill()}
 // bouche
 const my=86;if(talk>.1){const h=8+talk*30,w=34+(m==='joy'||m==='smug'?8:0)-talk*6;c.save();c.beginPath();c.ellipse(0,my,w+5,h+5,0,0,TAU);c.fillStyle=p.lip;c.fill();c.beginPath();c.ellipse(0,my,w,h,0,0,TAU);c.fillStyle='#3a0d12';c.fill();c.clip();c.fillStyle='#fff';c.fillRect(-w,my-h-2,w*2,h*.55);el(c,0,my+h*.9,w*.7,h*.6,'#e0606a');c.restore()}
 else if(m==='joy'){c.save();c.beginPath();c.moveTo(-44,my-12);c.quadraticCurveTo(0,my+52,44,my-12);c.closePath();c.fillStyle='#fff';c.fill();c.restore()}
 else if(m==='shock')el(c,0,my+4,17,23,'#3a0d12');
 else{const k=m==='sad'?-18:m==='neutral'?8:20;ln(c,[[-32,my-(k>0?k*.3:-k*.5)],[0,my+k,m==='smug'?42:32,my-(k>0?k*(m==='smug'?.9:.3):-k*.5)]],who==='Nadia'?11:8,who==='Nadia'?p.lip:'#3a1510')}
 if(who==='Basile'){ln(c,[[-58,68],[-30,48,0,58],[30,48,58,68]],22,'#eceae4')}
 // coiffe
 if(who==='Nadia'){c.save();c.beginPath();c.moveTo(-124,-42);c.bezierCurveTo(-150,-240,150,-240,124,-42);c.bezierCurveTo(60,-112,-60,-112,-124,-42);c.clip();c.fillStyle=lg(c,0,-210,0,-50,'#ffd24a','#f2a900');c.fillRect(-170,-260,340,260);for(let i=0;i<8;i++)for(let j=0;j<3;j++){const x=-140+i*40+(j%2)*20,y=-170+j*42;poly(c,[[x,y-13],[x+12,y],[x,y+13],[x-12,y]],j%2?'#d7263d':'#0f7b6c')}c.restore();
  el(c,-36,-196,48,30,'#f2a900',.5);el(c,40,-200,52,30,'#ffc52e',-.5);el(c,2,-184,24,22,'#d7263d');
  for(const s of[-1,1]){c.strokeStyle='#ffd166';c.lineWidth=8;c.beginPath();c.arc(s*120,66,24,0,TAU);c.stroke()}}
 if(who==='Steeve'){c.fillStyle=p.hair;c.beginPath();c.moveTo(-121,-24);c.lineTo(-124,-90);c.quadraticCurveTo(-122,-205,-60,-206);c.lineTo(80,-216);c.quadraticCurveTo(128,-200,124,-90);c.lineTo(121,-24);c.lineTo(104,-76);c.quadraticCurveTo(0,-104,-104,-76);c.closePath();c.fill();for(let i=0;i<9;i++)el(c,-88+i*22,-204-(i%2)*8,17,20,i%2?'#f0b93a':'#d99a1c');
  if(o.fit==='hoodie'&&!o.shades){ln(c,[[-112,-98],[112,-98]],8,'#111');rr(c,-92,-124,82,48,18,'#111');rr(c,10,-124,82,48,18,'#111');ln(c,[[-76,-110],[-56,-90]],7,'#6cf')}
  if(o.fit==='worker'){poly(c,[[-128,-96],[128,-96],[104,-196],[0,-172],[-104,-196]],'#fff');rr(c,-130,-118,260,34,8,'#f26b3a')}
  el(c,119,42,9,9,'#fff')}
 if(who==='Basile'){if(o.fit==='guard'){c.fillStyle='#2c3e66';c.beginPath();c.moveTo(-126,-62);c.bezierCurveTo(-170,-200,170,-200,126,-62);c.closePath();c.fill();rr(c,-128,-92,256,36,10,'#16203a');c.fillStyle='#0d1424';c.beginPath();c.ellipse(0,-56,134,26,0,0,Math.PI);c.fill();el(c,0,-118,20,20,'#ffd166')}
  else{const a=o.fit==='rich'?['#fff3d6','#1c1c22','#e6d6b0']:['#d9b36c','#8c3b2a','#c09850'];c.fillStyle=a[0];c.beginPath();c.moveTo(-104,-74);c.bezierCurveTo(-112,-212,-40,-196,0,-182);c.bezierCurveTo(40,-196,112,-212,104,-74);c.closePath();c.fill();rr(c,-108,-112,216,36,8,a[1]);el(c,0,-70,186,26,a[2]);el(c,0,-76,182,20,a[0])}}
 if(o.shades){ln(c,[[-114,-14],[114,-14]],8,'#111');rr(c,-96,-32,86,64,22,'#111');rr(c,10,-32,86,64,22,'#111');ln(c,[[-76,-14],[-54,8]],8,'#7cf');ln(c,[[30,-14],[52,8]],8,'#7cf')}
 if(o.sweat){const q=(t*.9)%1;for(const s of[-1,1]){c.globalAlpha=1-q;el(c,s*126,-60+q*70,10,15,'#7fd3ff')}c.globalAlpha=1}
 c.restore();
 if(!o.backL)arm(c,-112,-598,...L,1,f,p.skin);
 const h=arm(c,112,-598,...R,-1,f,p.skin);
 if(o.hold==='phone'){c.save();c.translate(h[0],h[1]-44);c.rotate(.08);rr(c,-34,-60,68,122,12,'#15161c');rr(c,-26,-50,20,44,8,'#333845');el(c,-16,-38,7,7,'#7cf');el(c,-16,-18,7,7,'#7cf');c.restore();el(c,h[0]+22,h[1]-8,12,20,p.skin)}
 if(o.hold==='beignet')beignet(c,h[0],h[1]-34,40);
 if(o.hold==='coin'){for(let i=0;i<3;i++){el(c,h[0]-18+i*18,h[1]-26-i%2*8,15,15,'#b8860b');el(c,h[0]-18+i*18,h[1]-28-i%2*8,13,13,'#ffd166')}}
 if(o.hold==='broom'){ln(c,[[h[0],h[1]-170],[h[0]+14,h[1]+330]],14,'#a06a3a');poly(c,[[h[0]-20,h[1]+320],[h[0]+46,h[1]+320],[h[0]+84,h[1]+420],[h[0]-52,h[1]+420]],'#e0b04a');el(c,h[0],h[1],30,30,p.skin)}
 c.restore()}
// ---------- décors ----------
function street(c,t,sunset){
 c.fillStyle=sunset?lg(c,0,0,0,1500,'#5b3a8c','#f0717a','#ffc27a'):lg(c,0,0,0,1500,'#38b6d8','#9fe0e0','#fff0c9');c.fillRect(-900,-700,3600,3200);
 el(c,1250,560,130,130,sunset?'#ffe08a':'#fff6d0');
 for(let i=0;i<5;i++){const x=-500+i*560+((t*14)%560);c.globalAlpha=.75;el(c,x,240+i%2*130,120,38,'#fff');el(c,x+50,212+i%2*130,70,46,'#fff');c.globalAlpha=1}
 const col=['#e98a6b','#f2c14e','#5fa8a0','#d96c75','#8aa867','#e7a977'];
 for(let i=0;i<10;i++){const x=-800+i*310,h=520+((i*137)%260),y=1500-h;rr(c,x,y,300,h+100,8,col[i%6]);c.globalAlpha=.18;c.fillStyle='#000';c.fillRect(x+230,y,70,h+100);c.globalAlpha=1;rr(c,x-12,y-18,324,30,6,'#8c4a3a');for(let a=0;a<2;a++)for(let b=0;b<3;b++){rr(c,x+40+a*120,y+70+b*150,74,92,8,'#fff3dc');rr(c,x+48+a*120,y+78+b*150,58,76,4,(i+a+b)%3?'#34607a':'#ffd98a');c.fillStyle='#fff3dc';c.fillRect(x+74+a*120,y+78+b*150,6,76)}}
 for(const x of[-330,1560]){const w=Math.sin(t*1.1+x)*14;ln(c,[[x,1560],[x+20,1100,x+w,760]],34,'#7a5233');for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6;ln(c,[[x+w,760],[x+w+Math.cos(a)*130,760+Math.sin(a)*130-50,x+w+Math.cos(a)*230,790+Math.sin(a)*60+w]],30,i%2?'#2e8b57':'#3aa76d')}}
 c.fillStyle=lg(c,0,1500,0,2200,'#d9a066','#b5763f');c.fillRect(-900,1500,3600,1100);c.fillStyle='#c48a52';c.fillRect(-900,1500,3600,22);
 for(let i=0;i<26;i++)el(c,-800+i*131%2700,1580+(i*97)%420,16+i%3*8,6,'#a86b38')}
function stallBack(c){rr(c,20,520,26,1180,4,'#7a4a26');rr(c,614,520,26,1180,4,'#7a4a26')}
function stallFront(c,t,owner){
 rr(c,-20,1290,700,44,10,'#a8683a');c.fillStyle=lg(c,0,1330,0,1710,'#1f8a8a','#145f63');c.fillRect(0,1334,660,376);
 for(let i=0;i<11;i++){poly(c,[[i*60,1334],[i*60+60,1334],[i*60+30,1386]],i%2?'#ffd166':'#f26b3a')}
 rr(c,90,1500,480,180,20,'#fff3dc');txt(c,'CHEZ NADIA',330,1556,66,'#d7263d');txt(c,'Beignets · 100 F',330,1630,44,'#145f63');
 el(c,520,1284,116,26,'#eee');for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)beignet(c,450+r*24+i*48,1262-r*40,32);
 el(c,130,1284,100,22,'#222');rr(c,36,1240,188,46,20,'#33363f');el(c,130,1242,94,20,'#e0a030');for(let i=0;i<3;i++)beignet(c,80+i*50,1236+Math.sin(t*6+i)*3,20);
 for(let i=0;i<4;i++){const q=(t*.35+i/4)%1;c.globalAlpha=.32*(1-q);el(c,130+Math.sin(q*6+i)*34,1210-q*330,24+q*40,24+q*40,'#fff')}c.globalAlpha=1;
 for(let i=0;i<9;i++){const x=-46+i*84;c.fillStyle=i%2?'#fff3dc':'#d7263d';c.beginPath();c.moveTo(x+20,470);c.lineTo(x+88,470);c.lineTo(x+84,610);c.arc(x+42,610,42,0,Math.PI);c.closePath();c.fill()}rr(c,-36,452,772,30,8,'#a3162a')}
function lobby(c,t){c.fillStyle=lg(c,0,0,0,1700,'#f7ead2','#e6cfa8');c.fillRect(-900,-700,3600,3300);
 for(let i=0;i<8;i++){c.fillStyle='#dcc196';c.fillRect(-800+i*400,-700,10,2260)}
 rr(c,150,250,620,190,24,'#0f7b6c');txt(c,'GROUPE N.B.',460,322,92,'#ffd166');txt(c,'Siège social',460,396,42,'#fff3dc');
 rr(c,-330,620,400,920,10,'#8d98a5');c.fillStyle=lg(c,-300,0,40,0,'#c9d2da','#eef3f6','#b8c2cc');c.fillRect(-308,644,356,896);c.fillStyle='#77828e';c.fillRect(-134,644,8,896);
 rr(c,1080,560,480,760,16,'#bfe8ef');c.fillStyle='#fff';c.fillRect(1314,560,12,760);for(let i=0;i<4;i++)rr(c,1100+i*112,900+i%2*100,92,420,4,'#8cc4cf');
 rr(c,930,1310,90,240,20,'#d7643a');for(let i=0;i<7;i++){const a=-2.6+i*.35;ln(c,[[975,1310],[975+Math.cos(a)*90,1150,975+Math.cos(a)*210,1230+Math.sin(a)*240+Math.sin(t+i)*6]],26,i%2?'#2e8b57':'#3aa76d')}
 c.fillStyle=lg(c,0,1540,0,2200,'#c98f5a','#8f5a34');c.fillRect(-900,1540,3600,1100);c.fillStyle='#8f5a34';c.fillRect(-900,1530,3600,16);c.globalAlpha=.15;poly(c,[[1080,1540],[1560,1540],[1200,2200],[500,2200]],'#fff');c.globalAlpha=1}
function office(c,t){c.fillStyle=lg(c,0,0,0,1700,'#164f5c','#0c3540');c.fillRect(-900,-700,3600,3300);
 rr(c,120,200,840,900,20,'#ffd166');c.save();c.beginPath();c.rect(140,220,800,860);c.clip();c.fillStyle=lg(c,0,220,0,1080,'#ff9a76','#ffd9a0');c.fillRect(140,220,800,860);el(c,700,480,90,90,'#fff2c4');
 for(let i=0;i<9;i++){const h=230+(i*173)%330;rr(c,130+i*94,1080-h,86,h,4,i%2?'#7a4a6a':'#945a72');for(let j=0;j<h/44-1;j++)for(let k=0;k<2;k++)rr(c,146+i*94+k*32,1100-h+j*44,18,22,2,(i+j+k)%3?'#ffd98a':'#5a3552')}c.restore();c.fillStyle='#ffd166';c.fillRect(532,200,16,900);
 rr(c,1020,420,330,330,14,'#ffd166');rr(c,1044,444,282,282,6,'#0c3540');beignet(c,1185,570,84);txt(c,'N°1',1185,690,46,'#ffd166');
 rr(c,-300,420,330,330,14,'#ffd166');rr(c,-276,444,282,282,6,'#fff3dc');for(let i=0;i<5;i++)rr(c,-250+i*48,690-i*40,36,20+i*40,4,'#0f7b6c');
 c.fillStyle='#6b3b2a';c.fillRect(-900,1540,3600,1100);c.fillStyle='#4d281c';c.fillRect(-900,1530,3600,14)}
function chair(c,x,k){const w=Math.max(.12,Math.abs(k));c.save();c.translate(x,0);c.scale(w,1);rr(c,-190,700,380,720,90,'#5a1a2b');rr(c,-165,725,330,660,70,'#7d2440');for(let j=0;j<4;j++)for(let i=0;i<3;i++)el(c,-90+i*90,830+j*130,11,11,'#5a1a2b');c.restore()}
function desk(c){rr(c,120,1270,840,50,12,'#d08a4e');c.fillStyle=lg(c,0,1320,0,1720,'#a8643a','#7a4325');c.fillRect(160,1320,760,400);rr(c,360,1540,360,110,14,'#ffd166');txt(c,'LA PATRONNE',540,1597,50,'#5a1a2b');el(c,830,1268,70,14,'#eee');beignet(c,805,1246,28);beignet(c,856,1246,28);beignet(c,830,1216,28);rr(c,190,1230,120,40,4,'#fff');rr(c,196,1222,120,40,4,'#f0ead8')}
module.exports={el,rr,poly,ln,txt,lg,beignet,person,street,stallBack,stallFront,lobby,office,chair,desk,TAU};
