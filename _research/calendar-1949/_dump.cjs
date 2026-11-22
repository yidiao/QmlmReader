const fs=require('fs');
const src=fs.readFileSync('data/history-events.js','utf8');
const mod={exports:{}};
new Function('module', src+'\nmodule.exports=historyData;')(mod);
const data=mod.exports;
const out=[];
for(let m=1;m<=12;m++){ (data[m]||[]).forEach((e,i)=>{ out.push({month:m,idx:i,...e}); }); }
fs.writeFileSync('_research/calendar-1949/_all.json',JSON.stringify(out,null,1));
let tot=out.length; console.log('all entries',tot);
const c={}; out.forEach(e=>c[e.year]=(c[e.year]||0)+1);
console.log('1946-1949:', JSON.stringify({y46:c[1946],y47:c[1947],y48:c[1948],y49:c[1949]}));
