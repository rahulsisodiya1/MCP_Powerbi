import fs from 'node:fs';
import path from 'node:path';

const estimateTokens=(text:string)=>Math.ceil(text.length/4);
const scenarios=[
  {name:'List pages and first-page barChart visuals',legacy:['list_pages','list_visuals'],orchestrated:['execute_orchestration_plan']},
  {name:'Describe project',legacy:['describe_project'],orchestrated:['execute_orchestration_plan']},
  {name:'Validate project',legacy:['validate_project'],orchestrated:['execute_orchestration_plan']}
];
function compare(name:string,calls:string[]) {
  let context='Tool catalog, user prompt: '+name;
  const rows:any[]=[]; let outputTotal=0;
  for(const [i,action] of calls.entries()) { const input=estimateTokens(context); const output=estimateTokens(JSON.stringify({action,result:'representative bounded result'})); outputTotal+=output; rows.push({cycle:i+1,action,inputTokens:input,outputTokens:output,contextAfterTokens:input+output});context+='\n'+action+' result'; }
  const finalInput=estimateTokens(context), finalOutput=estimateTokens('Summary answer');
  rows.push({cycle:rows.length+1,action:'final answer',inputTokens:finalInput,outputTokens:finalOutput,contextAfterTokens:finalInput+finalOutput});
  const inputTokens=rows.reduce((n,r)=>n+r.inputTokens,0), outputTokens=rows.reduce((n,r)=>n+r.outputTokens,0);
  return {name,rows,totals:{modelRoundTrips:rows.length,toolCalls:calls.length,inputTokens,outputTokens,totalTokens:inputTokens+outputTokens,peakContextTokens:Math.max(...rows.map(r=>r.contextAfterTokens)),toolResultTokens:outputTotal}};
}
const report={estimationMethod:'ESTIMATED: ceil(characters / 4); not billing figures.',scenarios:scenarios.map(s=>({name:s.name,legacy:compare(s.name,s.legacy),orchestrated:compare(s.name,s.orchestrated)}))};
const md=['# Token report','',report.estimationMethod,'','| Scenario | Mode | Model round trips | Tool calls | Input tokens | Output tokens | Total tokens | Peak context |','|---|---|---:|---:|---:|---:|---:|---:|',...report.scenarios.flatMap(s=>['legacy','orchestrated'].map(m=>{const t=(s as any)[m].totals;return `| ${s.name} | ${m} | ${t.modelRoundTrips} | ${t.toolCalls} | ${t.inputTokens} | ${t.outputTokens} | ${t.totalTokens} | ${t.peakContextTokens} |`;})),'','Savings are estimates from representative text sizes, not runtime measurements or billing figures. Orchestration reduces model round trips and repeated prompt context; backend operations still run.'].join('\n');
const arg=(key:string)=>{const i=process.argv.indexOf(key);return i>=0?process.argv[i+1]:undefined};
const out=arg('--out'), markdown=arg('--markdown-out');
console.log(md);
if(out)fs.writeFileSync(path.resolve(out),JSON.stringify(report,null,2));
if(markdown)fs.writeFileSync(path.resolve(markdown),md);
