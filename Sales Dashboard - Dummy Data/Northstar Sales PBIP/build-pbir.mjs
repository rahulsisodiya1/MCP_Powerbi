import fs from 'node:fs';
import path from 'node:path';

const root=path.dirname(new URL(import.meta.url).pathname).replace(/^\//,'').replaceAll('%20',' ');
const report=path.join(root,'Northstar Sales.Report','definition');
const page='4105dc6ea5d84289be42';
const visualRoot=path.join(report,'pages',page,'visuals');
const col=name=>({Column:{Expression:{SourceRef:{Entity:'Sales'}},Property:name}});
const measure=name=>({Measure:{Expression:{SourceRef:{Entity:'Sales'}},Property:name}});
const projection=(field,queryRef)=>({field,queryRef,nativeQueryRef:queryRef.split('.').at(-1)});
const literals=(show,text)=>({title:[{properties:{show:{expr:{Literal:{Value:String(show)}}},text:{expr:{Literal:{Value:"'"+text.replaceAll("'","''")+"'"}}},fontSize:{expr:{Literal:{Value:'12D'}}},bold:{expr:{Literal:{Value:'true'}}},alignment:{expr:{Literal:{Value:"'left'"}}}}}]});
const base=(name,type,x,y,width,height,tabOrder,queryState,title)=>({
  '$schema':'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.9.0/schema.json',
  name,position:{x,y,z:1000+tabOrder,height,width,tabOrder},
  visual:{visualType:type,query:{queryState},drillFilterOtherVisuals:true,visualContainerObjects:literals(true,title)},
});
const cards=[
  ['RevenueCard','Total Revenue','Total Revenue',20],
  ['ProfitCard','Total Profit','Total Profit',250],
  ['MarginCard','Profit Margin','Profit Margin',480],
  ['UnitsCard','Units Sold','Units Sold',710],
].map(([id,measureName,title,x],i)=>base(id,'card',x,18,218,122,i,{Values:{projections:[projection(measure(measureName),'Sales.'+measureName)]}},title));
const visuals=[
  ...cards,
  base('RevenueTrend','lineChart',20,158,600,520,10,{Category:{projections:[projection(col('OrderDate'),'Sales.OrderDate','column')]},Y:{projections:[projection(measure('Total Revenue'),'Sales.Total Revenue')]}},'Monthly Revenue'),
  base('RegionBars','clusteredBarChart',636,158,300,520,11,{Category:{projections:[projection(col('Region'),'Sales.Region','column')]},Y:{projections:[projection(measure('Total Revenue'),'Sales.Total Revenue')]}},'Revenue by Region'),
  base('ProductMix','donutChart',952,158,310,520,12,{Category:{projections:[projection(col('Product'),'Sales.Product','column')]},Y:{projections:[projection(measure('Total Revenue'),'Sales.Total Revenue')]}},'Product Mix'),
  base('RegionSlicer','slicer',950,18,312,122,13,{Values:{projections:[projection(col('Region'),'Sales.Region','column')]}},'Filter by Region'),
];
for(const visual of visuals){const dir=path.join(visualRoot,visual.name);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'visual.json'),JSON.stringify(visual,null,2)+'\n');}
console.log(`Wrote ${visuals.length} visual definitions to ${visualRoot}`);
