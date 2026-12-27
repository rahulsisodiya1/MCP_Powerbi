import fs from 'node:fs';
import path from 'node:path';

const outDir = path.dirname(new URL(import.meta.url).pathname).replace(/^\//, '').replaceAll('%20', ' ');
const regions = ['North', 'South', 'East', 'West', 'Central'];
const products = [
  { name: 'Analytics Suite', base: 1150, margin: 0.31 },
  { name: 'Cloud Platform', base: 820, margin: 0.27 },
  { name: 'Support Services', base: 460, margin: 0.42 },
];
const segments = ['Enterprise', 'Mid-Market', 'Small Business'];
const rows = [];
for (let month = 0; month < 12; month++) {
  for (let ri = 0; ri < regions.length; ri++) {
    for (let pi = 0; pi < products.length; pi++) {
      const product = products[pi];
      const units = 5 + ((month * 7 + ri * 5 + pi * 3) % 19);
      const season = month === 10 || month === 11 ? 1.16 : month === 0 ? 0.88 : 1;
      const revenue = Math.round(units * product.base * season * (1 + ri * 0.025));
      const discountPct = [0.03, 0.05, 0.08][(month + ri + pi) % 3];
      const profit = Math.round(revenue * product.margin * (1 - discountPct));
      rows.push({
        OrderDate: `2025-${String(month + 1).padStart(2, '0')}-15`,
        Region: regions[ri],
        Segment: segments[(ri + month + pi) % segments.length],
        Product: product.name,
        Units: units,
        Revenue: revenue,
        Profit: profit,
        DiscountPct: discountPct,
      });
    }
  }
}
const columns = Object.keys(rows[0]);
const csvEscape = (value) => typeof value === 'string' && /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : String(value);
fs.writeFileSync(path.join(outDir, 'sales_data.csv'), [columns.join(','), ...rows.map(r => columns.map(k => csvEscape(r[k])).join(','))].join('\n') + '\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Northstar Sales | Power BI Dashboard Preview</title>
<style>
:root{font-family:Inter,"Segoe UI",Arial,sans-serif;color:#182230;background:#f3f6fa;font-synthesis:none}*{box-sizing:border-box}body{margin:0}.shell{max-width:1440px;margin:0 auto;padding:28px 34px 42px}.top{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:24px}.brand{display:flex;align-items:center;gap:13px}.mark{width:39px;height:39px;border-radius:12px;background:#175cd3;color:white;display:grid;place-items:center;font-size:20px;font-weight:750}.eyebrow{font-size:11px;font-weight:700;letter-spacing:.13em;color:#667085;text-transform:uppercase}.title{font-size:26px;line-height:1.2;margin:3px 0 0;font-weight:700;letter-spacing:-.5px}.badge{color:#175cd3;background:#eaf2ff;border:1px solid #c7dcff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:650}.sub{color:#667085;font-size:13px;margin-top:7px}.toolbar{display:flex;align-items:end;gap:12px;background:white;border:1px solid #e5eaf1;border-radius:13px;padding:13px 15px;margin-bottom:17px;box-shadow:0 1px 2px #1018280a}.filter{display:flex;flex-direction:column;gap:5px;min-width:150px}.filter label{font-size:11px;color:#667085;font-weight:650}.filter select{height:36px;border:1px solid #d0d5dd;border-radius:7px;background:#fff;color:#182230;padding:0 30px 0 10px;font-size:13px}.updated{margin-left:auto;color:#667085;font-size:12px;padding-bottom:9px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.kpi,.panel{background:#fff;border:1px solid #e5eaf1;border-radius:13px;box-shadow:0 1px 2px #1018280a}.kpi{padding:17px 18px 15px;min-height:110px}.kpi-label{font-size:12px;color:#667085;font-weight:600}.kpi-value{font-size:27px;letter-spacing:-.5px;font-weight:720;margin:9px 0 6px;font-variant-numeric:tabular-nums}.kpi-note{font-size:11px;color:#667085}.up{color:#087443;font-weight:650}.charts{display:grid;grid-template-columns:1.65fr 1fr;gap:14px;margin-top:14px}.panel{padding:17px 18px;min-width:0}.panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:7px}.panel-title{font-size:14px;font-weight:700;margin:0}.panel-sub{font-size:11px;color:#667085;margin-top:4px}.legend{display:flex;align-items:center;gap:6px;color:#667085;font-size:11px}.dot{width:8px;height:8px;border-radius:50%;background:#175cd3}.chart{width:100%;height:250px;display:block;overflow:visible}.axis{stroke:#e8edf3;stroke-width:1}.axis-label{fill:#667085;font:11px Inter,"Segoe UI",Arial,sans-serif}.line{fill:none;stroke:#175cd3;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.area{fill:url(#area)}.point{fill:white;stroke:#175cd3;stroke-width:2}.bar-chart{display:flex;flex-direction:column;gap:16px;padding:21px 4px 11px}.bar-row{display:grid;grid-template-columns:116px minmax(35px,1fr) 68px;align-items:center;gap:10px}.bar-name{font-size:11px;color:#475467;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bar-track{height:10px;background:#edf2f7;border-radius:8px;overflow:hidden}.bar-fill{height:100%;background:#2295a3;border-radius:8px}.bar-value{text-align:right;font-size:11px;font-weight:650;font-variant-numeric:tabular-nums}.bottom{display:grid;grid-template-columns:1fr 1.3fr;gap:14px;margin-top:14px}.mix-list{display:flex;flex-direction:column;gap:15px;padding:18px 4px 6px}.mix-row{display:grid;grid-template-columns:minmax(90px,1fr) 1.7fr 48px;gap:10px;align-items:center}.mix-name{font-size:11px;color:#475467;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mix-track{height:9px;border-radius:8px;background:#edf2f7;overflow:hidden}.mix-fill{height:100%;border-radius:8px}.mix-value{text-align:right;font-size:11px;color:#344054;font-weight:650}.table-wrap{overflow:auto;max-height:278px;margin-top:9px}table{width:100%;border-collapse:collapse;font-size:11px}th{text-align:left;color:#667085;font-weight:650;background:#f8fafc;position:sticky;top:0}th,td{padding:10px 9px;border-bottom:1px solid #edf0f4;white-space:nowrap}td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}.region-chip{display:inline-flex;align-items:center;padding:3px 7px;border-radius:99px;background:#f2f4f7;color:#344054;font-size:10px}.footer{font-size:11px;color:#667085;margin-top:16px}.empty{font-size:12px;color:#667085;padding:24px 2px}.tooltip{font-size:11px;color:#667085}.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}@media(max-width:900px){.shell{padding:22px 20px}.charts,.bottom{grid-template-columns:1fr}.kpi{min-height:100px}}@media(max-width:620px){.shell{padding:17px 13px}.top{align-items:flex-start}.title{font-size:21px}.badge{font-size:10px}.toolbar{align-items:stretch;flex-wrap:wrap}.filter{flex:1;min-width:130px}.updated{width:100%;margin:0;padding:2px 0 0}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.kpi{padding:13px;min-height:100px}.kpi-value{font-size:22px}.charts,.bottom{gap:10px;margin-top:10px}.panel{padding:14px 12px}.bar-row{grid-template-columns:90px minmax(30px,1fr) 60px;gap:7px}.chart{height:220px}}
</style>
</head>
<body>
<main class="shell">
  <header class="top"><div class="brand"><div class="mark" aria-hidden="true">N</div><div><div class="eyebrow">Northstar · Sales intelligence</div><h1 class="title">Sales performance</h1><div class="sub">Revenue, margin and product mix across the business</div></div></div><div class="badge">Fictional sample data</div></header>
  <section class="toolbar" aria-label="Dashboard filters"><div class="filter"><label for="year">Year</label><select id="year"><option value="all">All years</option></select></div><div class="filter"><label for="region">Region</label><select id="region"><option value="all">All regions</option></select></div><div class="updated">Demo dataset · 180 orders · 2025</div></section>
  <section class="grid" aria-label="Sales summary"><article class="kpi"><div class="kpi-label">Revenue</div><div class="kpi-value" id="revenue">—</div><div class="kpi-note"><span class="up">●</span> Gross sales in selected period</div></article><article class="kpi"><div class="kpi-label">Profit</div><div class="kpi-value" id="profit">—</div><div class="kpi-note">After discounts · sample estimate</div></article><article class="kpi"><div class="kpi-label">Profit margin</div><div class="kpi-value" id="margin">—</div><div class="kpi-note">Profit divided by revenue</div></article><article class="kpi"><div class="kpi-label">Units sold</div><div class="kpi-value" id="units">—</div><div class="kpi-note" id="orders-note">Distinct order lines</div></article></section>
  <section class="charts"><article class="panel"><div class="panel-head"><div><h2 class="panel-title">Revenue by month</h2><div class="panel-sub">Monthly sales total · selected region and year</div></div><div class="legend"><span class="dot"></span>Revenue</div></div><div id="trend"></div></article><article class="panel"><div class="panel-head"><div><h2 class="panel-title">Revenue by region</h2><div class="panel-sub">Ranked contribution to selected period</div></div></div><div id="regions" class="bar-chart"></div></article></section>
  <section class="bottom"><article class="panel"><div class="panel-head"><div><h2 class="panel-title">Product mix</h2><div class="panel-sub">Share of revenue by product</div></div></div><div id="products" class="mix-list"></div></article><article class="panel"><div class="panel-head"><div><h2 class="panel-title">Order detail</h2><div class="panel-sub" id="row-count"></div></div></div><div class="table-wrap"><table><thead><tr><th>Month</th><th>Region</th><th>Product</th><th>Segment</th><th class="num">Units</th><th class="num">Revenue</th><th class="num">Profit</th></tr></thead><tbody id="details"></tbody></table></div></article></section>
  <div class="footer">All figures are generated for demonstration. Revenue and profit are fictional and do not represent a real business.</div>
</main>
<script>
const data = ${JSON.stringify(rows)};
const money = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const colors = ['#175cd3','#2295a3','#f79009'];
const yearSelect=document.getElementById('year'), regionSelect=document.getElementById('region');
[...new Set(data.map(d=>d.OrderDate.slice(0,4)))].sort().forEach(y=>yearSelect.add(new Option(y,y)));
[...new Set(data.map(d=>d.Region))].sort().forEach(r=>regionSelect.add(new Option(r,r)));
function render(){
  const filtered=data.filter(d=>(yearSelect.value==='all'||d.OrderDate.startsWith(yearSelect.value))&&(regionSelect.value==='all'||d.Region===regionSelect.value));
  const revenue=filtered.reduce((a,d)=>a+d.Revenue,0), profit=filtered.reduce((a,d)=>a+d.Profit,0), units=filtered.reduce((a,d)=>a+d.Units,0);
  document.getElementById('revenue').textContent=money(revenue);document.getElementById('profit').textContent=money(profit);document.getElementById('margin').textContent=(revenue?profit/revenue*100:0).toFixed(1)+'%';document.getElementById('units').textContent=units.toLocaleString();document.getElementById('orders-note').textContent=filtered.length.toLocaleString()+' fictional order lines';
  const monthly=Array.from({length:12},(_,i)=>filtered.filter(d=>Number(d.OrderDate.slice(5,7))===i+1).reduce((a,d)=>a+d.Revenue,0));
  drawTrend(monthly); drawBars('regions',group(filtered,'Region'),revenue); drawMix(group(filtered,'Product'),revenue);
  const shown=[...filtered].sort((a,b)=>b.Revenue-a.Revenue).slice(0,14);document.getElementById('row-count').textContent=filtered.length+' rows · top 14 by revenue shown';document.getElementById('details').innerHTML=shown.map(d=>'<tr><td>'+months[Number(d.OrderDate.slice(5,7))-1]+' '+d.OrderDate.slice(0,4)+'</td><td><span class="region-chip">'+d.Region+'</span></td><td>'+d.Product+'</td><td>'+d.Segment+'</td><td class="num">'+d.Units+'</td><td class="num">'+money(d.Revenue)+'</td><td class="num">'+money(d.Profit)+'</td></tr>').join('');
}
function group(rows,key){const out={};for(const r of rows)out[r[key]]=(out[r[key]]||0)+r.Revenue;return Object.entries(out).sort((a,b)=>b[1]-a[1]);}
function drawTrend(values){const w=650,h=245,p={l:50,r:13,t:15,b:31},max=Math.max(...values,1)*1.15,iw=w-p.l-p.r,ih=h-p.t-p.b;const pts=values.map((v,i)=>[p.l+i*iw/11,p.t+ih-(v/max)*ih]);const points=pts.map(x=>x.join(',')).join(' ');const area=p.l+','+(p.t+ih)+' '+points+' '+(p.l+iw)+','+(p.t+ih);const ticks=[0,.5,1].map(f=>{const y=p.t+ih-f*ih;return '<line class="axis" x1="'+p.l+'" x2="'+(w-p.r)+'" y1="'+y+'" y2="'+y+'"/><text class="axis-label" x="'+(p.l-7)+'" y="'+(y+4)+'" text-anchor="end">'+Math.round(max*f/1000)+'k</text>'}).join('');const labels=months.map((m,i)=>'<text class="axis-label" x="'+pts[i][0]+'" y="'+(h-7)+'" text-anchor="middle">'+m+'</text>').join('');const dots=pts.map((p,i)=>'<circle class="point" cx="'+p[0]+'" cy="'+p[1]+'" r="3.5"><title>'+months[i]+': '+money(values[i])+'</title></circle>').join('');document.getElementById('trend').innerHTML='<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Revenue by month line chart"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#175cd3" stop-opacity=".18"/><stop offset="1" stop-color="#175cd3" stop-opacity="0"/></linearGradient></defs>'+ticks+'<polygon class="area" points="'+area+'"/><polyline class="line" points="'+points+'"/>'+dots+labels+'</svg>';}
function drawBars(id,items,total){const max=items[0]?.[1]||1;document.getElementById(id).innerHTML=items.length?items.map(([name,value])=>'<div class="bar-row"><div class="bar-name">'+name+'</div><div class="bar-track" role="img" aria-label="'+name+': '+money(value)+'"><div class="bar-fill" style="width:'+Math.max(2,value/max*100)+'%"></div></div><div class="bar-value">'+money(value)+'</div></div>').join(''):'<div class="empty">No records for this selection.</div>';}
function drawMix(items,total){document.getElementById('products').innerHTML=items.length?items.map(([name,value],i)=>'<div class="mix-row"><div class="mix-name">'+name+'</div><div class="mix-track" role="img" aria-label="'+name+': '+(value/total*100).toFixed(1)+' percent"><div class="mix-fill" style="width:'+(value/(items[0]?.[1]||1)*100)+'%;background:'+colors[i%colors.length]+'"></div></div><div class="mix-value">'+(value/total*100).toFixed(1)+'%</div></div>').join(''):'<div class="empty">No records for this selection.</div>';}
yearSelect.addEventListener('change',render);regionSelect.addEventListener('change',render);render();
</script>
</body>
</html>`;
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`Created ${rows.length} dummy order lines and the dashboard preview in ${outDir}`);
