export const initialAxes=[{id:'X',label:'Longueur',housingMin:29.7,housingMax:30.3,nominal:29.7,tolerance:.1,minClearance:.1,maxClearance:.9,grid:.1},{id:'Y',label:'Largeur',housingMin:19.7,housingMax:20.3,nominal:19.7,tolerance:.1,minClearance:.1,maxClearance:.9,grid:.1}];
export const fmt=(n,d=3)=>Number.isFinite(n)?n.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
export function evaluate(a){
 const values=['housingMin','housingMax','nominal','tolerance','minClearance','maxClearance','grid'];
 if(values.some(k=>!Number.isFinite(a[k])))return{valid:false,error:'Renseignez toutes les dimensions.'};
 if(a.housingMin<=0||a.housingMax<a.housingMin||a.nominal<=0||a.tolerance<0||a.nominal<=a.tolerance||a.grid<=0||a.minClearance<0||a.maxClearance<a.minClearance)return{valid:false,error:'Vérifiez les bornes, les tolérances et le pas positif.'};
 const min=a.housingMin-(a.nominal+a.tolerance),max=a.housingMax-(a.nominal-a.tolerance);
 const lower=a.housingMax+a.tolerance-a.maxClearance,upper=a.housingMin-a.tolerance-a.minClearance;
 const gridMin=Math.ceil((lower-1e-8)/a.grid),gridMax=Math.floor((upper+1e-8)/a.grid);
 const feasible=gridMin<=gridMax&&gridMax*a.grid>a.tolerance;
 const solution=feasible?Number((Math.max(gridMin,Math.min(gridMax,Math.round(a.nominal/a.grid)))*a.grid).toFixed(6)):null;
 return{valid:true,min,max,lower,upper,solution,feasible,safe:min>=a.minClearance-1e-8&&max<=a.maxClearance+1e-8,interference:min< -1e-8,uncertainty:a.housingMax-a.housingMin,correction:solution===null?null:solution-a.nominal};
}
export function diagnostic(axes,project,variant,thickness=3){return{product:'RECONSTRUCT AI',version:'prototype-1',project,createdAt:new Date().toISOString(),units:'mm',scope:'Dimensional compatibility only, 2 independent axes. Not mechanical validation.',synthetic:true,variant,geometry:{thickness,units:'mm',illustrative:true},axes:axes.map(a=>({...a,result:evaluate(a)})),unavailable:['automatic-photo-analysis','CAD-kernel','STEP-export','mechanical-simulation']};}
export function download(name,content,type='application/json'){const url=URL.createObjectURL(new Blob([content],{type}));const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
