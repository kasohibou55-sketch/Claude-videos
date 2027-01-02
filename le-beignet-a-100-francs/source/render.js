const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');const A=require('./art');const {segs,cards,dur}=require('./timeline');const {spawn}=require('child_process');
GlobalFonts.registerFromPath(__dirname+'/LilitaOne-Regular.ttf','Lilita');GlobalFonts.registerFromPath(__dirname+'/Poppins-ExtraBold.ttf','Poppins');
const W=1080,H=1920,FPS=30,cv=createCanvas(W,H),c=cv.getContext('2d');const {el,rr,poly,ln,txt,lg}=A;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},back=x=>{x=cl(x);const k=1.9;return 1+(k+1)*Math.pow(x-1,3)+k*Math.pow(x-1,2)},mix=(a,b,k)=>a+(b-a)*k;
const SHOT={ // [cx,cy,zoom début, zoom fin]
 s1_duo:[560,1010,1,1.1],s1_steeve:[1180,960,1.35,1.5],s1_nadia:[330,960,1.35,1.48],s1_give:[590,1000,1.15,1.3],s1_face:[700,1040,.86,.94],s1_steevezoom:[1180,900,1.5,2.1],
 s2_wide:[500,1010,1,1.08],s2_basile:[270,960,1.4,1.52],s2_steeve:[740,960,1.4,1.52],s2_basilezoom:[270,900,1.6,2],
 s3_reveal:[540,1040,1,1.2],s3_shock:[540,900,1.5,2.0],s3_nadia:[540,960,1.3,1.5],s3_steeve:[540,980,1.3,1.42],s3_phone:[540,960,1.25,1.3],s3_trio:[540,1060,.92,1],s3_basile:[940,980,1.4,1.55],
 s4_steeve:[330,960,1.25,1.4],s4_duo:[590,1010,1.02,1.16]};
const NAME={Nadia:'#0f9d8a',Basile:'#8b5cf6',Steeve:'#e0488b'};
function frame(t){
 const S=segs.find(s=>t<s.b)||segs[segs.length-1],card=cards.find(k=>t>=k.a&&t<k.b);
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 if(card){const k=(t-card.a)/(card.b-card.a);c.fillStyle='#f26b3a';c.fillRect(0,0,W,H);for(let i=0;i<16;i++){c.save();c.translate(540,960);c.rotate(i*A.TAU/16+t*.25);poly(c,[[0,0],[1500,-150],[1500,150]],i%2?'#ffb347':'#f26b3a');c.restore()}
  c.save();c.translate(540,790);c.rotate(Math.sin(t*5)*.15);const z=back(k*4);c.scale(z,z);A.beignet(c,0,0,180);c.restore();
  c.save();c.translate(540,1110);const q=back(k*4-.3);c.scale(q,q);c.rotate(-.03);rr(c,-470,-95,940,190,30,'#5a1a2b');txt(c,card.text,0,4,card.text.length>15?84:116,'#fff3dc');c.restore();return}
 const k=ease((t-S.a)/(S.b-S.a)),q=SHOT[S.shot];let z=mix(q[2],q[3],k);
 const sp=(t>=S.s&&t<S.e)?S.env[Math.floor((t-S.s)*FPS)]||0:0,M=w=>w===S.who?sp:0,sh=S.shot,sc=sh.slice(0,2);
 const shake=(sh==='s1_steevezoom'||sh==='s3_shock')?Math.max(0,1-(t-S.a)*2.2)*16:0;
 c.save();c.translate(540+Math.sin(t*71)*shake,960+Math.cos(t*63)*shake);c.scale(z,z);c.translate(-q[0],-q[1]);
 const g=Math.sin(t*5)*16*(sp>.05?1:.3),id=S.id;
 if(sc==='s1'){A.street(c,t);A.stallBack(c);const give=sh==='s1_give',gk=give?ease((t-S.a)*1.8):0;
  A.person(c,'Nadia',{x:330,y:1710,s:1.12,t,ph:1,fit:'stall',mood:id==='a8'?'smug':give||id==='a3'?'joy':id==='a6'?'cool':id==='a1'?'neutral':'cool',mouth:M('Nadia'),look:id==='a3'||id==='a1'||give?.7:1,armR:give?[mix(165,290,gk),mix(-400,-520,gk)]:id==='a3'?[200,-520+g]:[150,-400],armL:id==='a8'?[-60,-420]:[-150,-400],hold:give?'beignet':null});
  A.stallFront(c,t);
  A.person(c,'Steeve',{x:1180,y:1740,s:1.15,t,ph:2,flip:true,fit:'hoodie',mood:sh==='s1_steevezoom'?'shock':'smug',mouth:M('Steeve'),look:.6,armR:id==='a2'?[190,-640+g]:[190,-470+g],armL:id==='a7'?[-170,-520-g]:[-150,-380],hold:'phone',shades:id==='a7'&&t<S.s+1.4});
  if(sh!=='s1_steeve'&&sh!=='s1_steevezoom')A.person(c,'Basile',{x:790,y:1770,s:1.06,t,ph:3,flip:true,fit:'old',mood:id==='a1'?(t-S.s>2.6?'sad':'neutral'):id==='a5'?'sad':'joy',tilt:id==='a1'&&t-S.s>2.6?.08:0,mouth:M('Basile'),look:.5,looky:id==='a1'?.6:0,armR:give?[190,-470]:[160,-500],hold:id==='a1'||id==='a3'?'coin':give&&gk>.9?'beignet':id>'a4'?'beignet':null});
 }
 if(sc==='s2'){A.lobby(c,t);
  A.person(c,'Basile',{x:270,y:1740,s:1.12,t,ph:3,fit:'guard',mood:sh==='s2_basilezoom'?'smug':id==='b2'?'joy':'neutral',mouth:M('Basile'),look:.7,armR:id==='b2'?[200,-500+g]:[165,-420],armL:[-180,-470],hold:null});
  A.person(c,'Steeve',{x:mix(900,740,sh==='s2_wide'?ease((t-S.a)*1.6):1),y:1740,s:1.15,t,ph:2,flip:true,fit:'suit',mood:id==='b1'?'shock':id==='b3'?'smug':'neutral',mouth:M('Steeve'),look:.7,sweat:id==='b1',armR:id==='b1'?[230,-560+g]:id==='b3'?[170,-560+g]:null})}
 if(sc==='s3'){A.office(c,t);
  if(sh==='s3_shock'||sh==='s3_steeve'){A.person(c,'Steeve',{x:540,y:1740,s:1.15,t,ph:2,fit:'suit',mood:sh==='s3_shock'?'shock':'sad',sweat:true,mouth:M('Steeve'),armL:sh==='s3_steeve'?[-120,-500+g]:[-190,-740],armR:sh==='s3_steeve'?[120,-500-g]:[190,-740]})}
  else{const r=sh==='s3_reveal'?ease((t-S.a-.75)/.75):1,ang=Math.cos(r*Math.PI);A.chair(c,540,r<1?ang:1);
   if(r>.5){c.save();c.translate(540,0);c.scale(Math.max(.1,-ang),1);c.translate(-540,0);A.person(c,'Nadia',{x:540,y:1750,s:1.14,t,ph:1,sit:true,fit:'boss',mood:sh==='s3_reveal'?'smug':sh==='s3_trio'?'joy':id==='c3'?'neutral':'cool',mouth:M('Nadia'),look:sh==='s3_trio'?.6:0,armL:[-120,-440],armR:id==='c3'?[180,-540+g]:sh==='s3_trio'?[250,-560]:[120,-440]});c.restore()}
   A.desk(c);
   if(sh==='s3_trio'||sh==='s3_basile'){A.person(c,'Basile',{x:940,y:1800,s:1.12,t,ph:3,flip:true,fit:'guard',mood:id==='c6'?'shock':'joy',mouth:M('Basile'),look:.3,armR:id==='c7'?[230,-760+g]:null,armL:id==='c7'?[-230,-760-g]:null,hold:id==='c7'?'coin':null});
    if(sh==='s3_trio')A.person(c,'Steeve',{x:120,y:1800,s:1.12,t,ph:2,fit:'suit',mood:'sad',sweat:true,look:.7})}}}
 if(sc==='s4'){A.street(c,t,true);A.stallBack(c);
  A.person(c,'Steeve',{x:330,y:1710,s:1.12,t,ph:2,fit:'worker',mood:id==='d1'?'neutral':id==='d2'?'shock':'joy',mouth:M('Steeve'),look:.6,armR:id==='d3'?[290,-520]:[185,-620+g],armL:id==='d1'?[-185,-620-g]:[-150,-400],hold:'beignet'});
  A.stallFront(c,t);
  if(id!=='d1'){A.person(c,'Nadia',{x:1130,y:1740,s:1.06,t,ph:1,flip:true,fit:'boss',mood:'joy',look:.6});
  A.person(c,'Basile',{x:810,y:1770,s:1.08,t,ph:3,flip:true,fit:'rich',shades:true,mood:'joy',mouth:M('Basile'),armR:id==='d2'?[190,-620+g]:[170,-480],hold:'phone'})}}
 c.restore();
 // ---- habillage ----
 if(id==='a2'||id==='d2'){const o=Math.sin(t*6)>0;rr(c,60,210,190,74,16,'#e11d48');el(c,98,247,12,12,o?'#fff':'#ff8fa5');txt(c,'LIVE',172,249,46,'#fff');const n=(id==='a2'?1240:88400)+Math.floor((t-S.a)*(id==='a2'?310:2100));rr(c,266,210,230,74,16,'rgba(0,0,0,.55)');el(c,304,238,11,11,'#fff');el(c,304,262,19,11,'#fff');txt(c,n.toLocaleString('fr-FR').replace(/\s/g,' '),404,249,40,'#fff');
  ln(c,[[40,330],[40,190],[180,190]],0.1,'#fff');for(let i=0;i<9;i++){const u=((t-S.a)*.55+i/9)%1;c.save();c.globalAlpha=(1-u)*.95;c.translate(930+Math.sin(u*9+i*2)*50,1300-u*850);c.scale(.8+i%3*.3,.8+i%3*.3);c.fillStyle=['#ff3b6b','#ffd166','#ff7ab0'][i%3];c.beginPath();c.moveTo(0,22);c.bezierCurveTo(-52,-16,-22,-46,0,-18);c.bezierCurveTo(22,-46,52,-16,0,22);c.fill();c.restore()}}
 if(id==='c5'){const a=back((t-S.s)/.45);c.fillStyle='rgba(5,25,30,.45)';c.fillRect(0,0,W,H);c.save();c.translate(540,mix(2400,790,cl(a,0,1.05)));c.rotate(-.04);rr(c,-270,-500,540,1000,60,'#101117');c.save();c.beginPath();c.roundRect(-248,-478,496,956,44);c.clip();c.translate(-80,-430);c.scale(.62,.62);c.translate(-430,-420);A.street(c,t);A.person(c,'Steeve',{x:560,y:1560,s:1.15,t,ph:2,fit:'hoodie',mood:'smug',mouth:Math.abs(Math.sin(t*9))*.7,armR:[170,-560]});c.restore();
   c.fillStyle=lg(c,0,0,0,480,'rgba(0,0,0,0)','rgba(0,0,0,.85)');c.fillRect(-248,40,496,390);const v=Math.floor(2e6*ease((t-S.s-.5)/1.7));txt(c,v.toLocaleString('fr-FR').replace(/\s/g,' '),0,170,92,'#ffd166');txt(c,'VUES',0,236,46,'#fff');
   ['Honte à lui !','Bravo madame Beignet !'].forEach((m,i)=>{const u=back((t-S.s-2.7-i*.55)/.3);if(u>0){c.save();c.translate(0,310+i*84);c.scale(u,u);rr(c,-225,-35,450,70,35,'#fff');el(c,-188,0,24,24,i?'#0f9d8a':'#8b5cf6');txt(c,m,20,1,36,'#222');c.restore()}});c.restore()}
 if(t<3.1){const a=back(t*5+.55)*(1-ease((t-2.8)*4));c.save();c.translate(540,330);c.scale(a,a);c.rotate(-.025);rr(c,-470,-130,940,260,34,'#d7263d');txt(c,'IL SE MOQUE D’UN VIEUX…',0,-54,70,'#fff');txt(c,'IL N’AURAIT PAS DÛ !',0,52,80,'#ffd166');c.restore()}
 if(id==='c6'&&t>S.s+1.2){for(let i=0;i<70;i++){const u=t-S.s-1.2,x=(i*157)%1080+Math.sin(u*3+i)*30,y=-100-(i*67)%900+u*900;c.save();c.translate(x,y);c.rotate(u*4+i);rr(c,-12,-7,24,14,3,['#ffd166','#e0488b','#0f9d8a','#fff'][i%4]);c.restore()}}
 // sous-titres
 const G=S.gr.find((g,i)=>t>=g[0].a-.02&&t<(S.gr[i+1]?S.gr[i+1][0].a-.02:S.e+.15));
 if(G){const Y=1390;let z=96;const F=()=>c.font=`${z}px Lilita`;F();const sw=()=>c.measureText(' ').width+6,tw=()=>G.reduce((a,x)=>a+c.measureText(x.w.toUpperCase()).width,0)+sw()*(G.length-1);while(tw()>860&&z>50){z-=4;F()}
  const a=.85+.15*back((t-G[0].a)*9),w=tw(),s=sw();c.save();c.translate(520,Y);c.scale(a,a);
  c.font='34px Poppins';const nw=c.measureText(S.who).width+44;rr(c,-nw/2,-122,nw,52,26,NAME[S.who]);txt(c,S.who,0,-95,32,'#fff','Poppins');F();
  let x=-w/2;c.textAlign='left';c.textBaseline='middle';for(const d of G){const m=d.w.toUpperCase(),l=c.measureText(m).width,on=t>=d.a&&t<d.b;if(on)rr(c,x-12,-z*.56,l+24,z*1.1,18,NAME[S.who]);c.lineJoin='round';c.lineWidth=16;c.strokeStyle='#1a0f1f';if(!on)c.strokeText(m,x,0);c.fillStyle='#fff';c.fillText(m,x,0);x+=l+s}c.restore()}
 const L=segs[segs.length-1];if(t>L.e+.2){const a=back((t-L.e-.2)*3);c.save();c.translate(520,1370);c.scale(a,a);rr(c,-440,-130,880,260,40,'#5a1a2b');txt(c,'Une 2e chance, oui ou non ?',0,-48,66,'#ffd166');txt(c,'Dis-le en commentaire !',0,48,62,'#fff');c.restore()}
 for(const s of segs)if(s.id==='b1'||s.id==='c1'||s.id==='d1'||s.id==='c2'){const u=t-s.a;if(u>=0&&u<.18){c.globalAlpha=1-u/.18;c.fillStyle='#fff';c.fillRect(0,0,W,H);c.globalAlpha=1}}
}
const a=process.argv;
if(a[2]==='still'){const fs=require('fs');const ts=a.slice(4).map(x=>{const s=segs.find(s=>s.id===x);return s?s.s+(s.e-s.s)*.6:+x});const o=createCanvas(270*Math.min(6,ts.length),480*Math.ceil(ts.length/6)),d=o.getContext('2d');ts.forEach((t,i)=>{frame(t);d.drawImage(cv,i%6*270,(i/6|0)*480,270,480)});fs.writeFileSync(a[3],o.toBuffer('image/png'))}
else{const [i,n]=[+a[2],+a[3]],N=Math.ceil(dur*FPS),f0=Math.floor(N*i/n),f1=Math.floor(N*(i+1)/n);
 const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-threads','1','-pix_fmt','yuv420p',`p${i}.mp4`],{stdio:['pipe','inherit','inherit']});
 (async()=>{for(let f=f0;f<f1;f++){frame(f/FPS);if(!ff.stdin.write(Buffer.from(cv.data())))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end()})()}
