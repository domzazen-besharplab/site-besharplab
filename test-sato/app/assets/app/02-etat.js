// ----------------------------------------------------------------------------- ÉTAT
const LS="be3-";
let STOCK_ERR="";
const store={
 get(k,d){try{return JSON.parse(localStorage.getItem(LS+k))??d}catch{return d}},
 set(k,v){
  try{localStorage.setItem(LS+k,JSON.stringify(v));}
  catch(err){
   try{localStorage.removeItem(LS+"alDossiers");localStorage.setItem(LS+k,JSON.stringify(v));}
   catch(e2){STOCK_ERR=k;console.error("Stockage local plein : Be#reuse n'a pas pu enregistrer (« "+k+" »). Allégez les fiches ou documents puis exportez vos données.");}
  }
 }
};
const S={
 theme:"light",
 docs:store.get("docs",[]),
 devNom:store.get("devNom",""),
 iaCle:store.get("iaCle",""),
 autoSync:store.get("autoSync",false),
 route:"home",
 src:{siren:"",result:null},
 demo:store.get("demo",false),
 geo:store.get("geo",{echelle:"france",nom:"",code:"",cps:[]}),
 presse:{loading:false,articles:null,req:"",moteur:""},
 al:{loading:false,annonces:null,dossiers:null,total:0,dept:store.get("alDept","03"),volet:store.get("alVolet","tous"),jours:store.get("alJours",7),sect:store.get("alSecteurs",{}),sectLoading:0,sectTotal:0,err:""},
 fourn:(function(){const l=store.get("fournFiches",[]);
  if(!store.get("fournExclusInit",false)){
   const ex=l.filter(function(f){return !/acteys/i.test(String(f.nom||""));});
   if(ex.length){const xs=(store.get("fournExclus",[])||[]).concat(ex.map(function(f){return String(f.siret||"").replace(/\D/g,"");}).filter(Boolean));store.set("fournExclus",xs);}
   store.set("fournExclusInit",true);}
  const xs=store.get("fournExclus",[])||[];const xset={};xs.forEach(function(s){xset[s]=1;});
  const k=xs.length?l.filter(function(f){return !xset[String(f.siret||"").replace(/\D/g,"")];}):l;
  if(k.length!==l.length)store.set("fournFiches",k);
  return {edit:null,fiches:k};})(),
 crm:{edit:null,actif:null,fiches:store.get("crmFiches",[]),del:store.get("crmDel",[]),res:null,perimF:"tous"},
 march:{edit:null,fiches:store.get("missionFiches",[])},
 socle:{list:null,base:null,naf:null,collecte:"",loading:false,err:"",q:"",sect:"",eff:"",emp:true,page:1,total:0,sites:{},busy:false,epci:store.get("socleEpci",""),com:store.get("socleCom",""),geo:null,geoErr:"",sel:{}},
 alertes:{list:null,scans:[]},abos:[],veiF:{territoire:"",domaine:"",mission:store.get("veiMission","")},
 hub:{mode:"analyser",provider:"mistral",model:"mistral-large-latest",url:"",key:store.get("hubKey",""),input:"",consigne:"",sortie:"",err:"",loading:false},
 rules:{},
 agent:store.get("agentNom",""),
 perim:store.get("perimConf",null)||{min:3,max:250,fraicheur:6},
 journal:store.get("journal",[]),
 premPas:store.get("premPas",false)
};
if(store.get("alPrefVer")!=="v190"){store.set("alPrefVer","v190");store.set("alVolet","tous");store.set("alJours",7);S.al.volet="tous";S.al.jours=7;}
// P14 : esc vient du socle partagé (../socle-esc.js, chargé en premier).
const card=(t,d,body,extra)=>`<section class="rounded-2xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800 ${extra||""}">
 ${t?`<div class="border-b border-stone-100 px-5 py-4 dark:border-stone-700"><div class="font-semibold">${t}</div>${d?`<div class="text-xs text-stone-500 dark:text-stone-400">${d}</div>`:""}</div>`:""}
 <div class="p-5">${body}</div></section>`;
const badge=(txt,cls)=>`<span class="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cls||"bg-stone-100 text-stone-700 dark:bg-stone-700 dark:text-stone-200"}">${txt}</span>`;
const btn=(label,onclick,cls,dis)=>`<button ${dis?"disabled":""} onclick="${onclick}" class="rounded-xl px-4 py-2 text-sm font-medium ${dis?"bg-stone-300 text-stone-500 dark:bg-stone-700 dark:text-stone-400":"bg-stone-900 text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"} ${cls||""}">${label}</button>`;
const field=(id,label,val,ph,rows)=>rows
 ?`<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">${label}</span><textarea id="${id}" rows="${rows}" class="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm dark:border-stone-600 dark:bg-stone-800" placeholder="${ph||""}">${esc(val)}</textarea></label>`
 :`<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">${label}</span><input id="${id}" value="${esc(val)}" placeholder="${ph||""}" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800" /></label>`;
const read=id=>document.getElementById(id)?.value??"";

