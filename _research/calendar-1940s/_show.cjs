const fs=require('fs');
const all=JSON.parse(fs.readFileSync('_research/calendar-1940s/_all1940s.json','utf8'));
const y=Number(process.argv[2]);
const rows=all.filter(e=>e.year===y).sort((a,b)=>a.month-b.month);
for(const e of rows) console.log(`${e.date}\t${e.title}\t[${e.category}/${e.nature}]\t${e.desc}`);
console.log('--- count',rows.length);
