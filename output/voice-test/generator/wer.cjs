const fs=require('fs');const d=process.argv[2];const SC=JSON.parse(fs.readFileSync(d+'/script.json'));
const n=s=>s.toLowerCase().replace(/[^a-z' ]/g,' ').replace(/'/g,'').split(/\s+/).filter(Boolean);
const ed=(a,b)=>{let p=b.map((_,i)=>i+1);p.unshift(0);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
const R={};for(const l of fs.readFileSync(d+'/heard.txt','utf8').split(/\r?\n/)){const m=l.match(/^(goro|renzai)__(.+)__(\d+): (.*)$/);if(!m)continue;const t=SC[m[1]].filter(x=>x[0]===m[1])[+m[3]][1];const a=n(t),b=n(m[4]);const k=m[1]+' '+m[2];(R[k]??=[0,0,[]]);R[k][0]+=ed(a,b);R[k][1]+=a.length;}
const o={};for(const[k,v]of Object.entries(R)){o[k.replace(' ','__')]=Math.round(100*(1-v[0]/v[1]))}
console.log(Object.entries(o).sort((a,b)=>a[0][0].localeCompare(b[0][0])||b[1]-a[1]).map(x=>x.join(' ')).join('\n'));fs.writeFileSync(d+'/wer.json',JSON.stringify(o));
