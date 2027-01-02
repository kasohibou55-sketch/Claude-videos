const fs=require('fs');const L=JSON.parse(fs.readFileSync(__dirname+'/lines.json'));
const SR=44100;let t=0.35;const segs=[],cards=[];
for(const l of L){const b=fs.readFileSync(`${__dirname}/v/${l.id}.wav`);let p=12;while(b.toString('ascii',p,p+4)!=='data')p+=8+b.readUInt32LE(p+4);
 const n=b.readUInt32LE(p+4)/2|0,s=new Int16Array(n);for(let i=0;i<n&&p+8+i*2+1<b.length;i++)s[i]=b.readInt16LE(p+8+i*2);
 if(l.card){cards.push({a:t,b:t+1.35,text:l.card});t+=1.35}
 const a0=t;t+=l.pre||(l.card?0.35:0);const d=n/SR,env=[];
 for(let f=0;f<d*30;f++){let e=0,k=0;for(let i=f*1470|0;i<(f+1)*1470&&i<n;i++){e+=s[i]*s[i];k++}env.push(Math.min(1,Math.sqrt(e/Math.max(k,1))/6500))}
 const w=l.t.split(' ').reduce((r,x)=>{/^[?!:]$/.test(x)?r[r.length-1]+=' '+x:r.push(x);return r},[]);
 const wt=w.map(x=>x.length+1.5+(/[.,?!]$/.test(x)?4:0)),S=wt.reduce((a,b)=>a+b);let c=t;const words=w.map((x,i)=>{const r={w:x,a:c};c+=wt[i]/S*d;r.b=c;return r});
 // groupes de 3 mots max, coupés à la ponctuation
 const gr=[];let g=[];words.forEach((x,i)=>{g.push(x);if(g.length>=4||/[.,?!]$/.test(x.w)||g.map(y=>y.w).join(' ').length>16){gr.push(g);g=[]}});if(g.length)gr.push(g);
 segs.push({...l,a:a0,s:t,e:t+d,gr,env});t+=d+(l.gap??0.22)}
segs.forEach((s,i)=>s.b=i+1<segs.length?(segs[i+1].card?segs[i+1].a-1.35:segs[i+1].a):t+2.4);
module.exports={segs,cards,dur:t+2.4};
if(require.main===module)fs.writeFileSync(__dirname+'/timeline.json',JSON.stringify(module.exports));
