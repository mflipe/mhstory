
/* ===== Linguagem visual do comparador aplicada ao projeto =====
   Palco reutilizável (toolbar + placar + área interna + folha de detalhes
   + densidades), barras/radar a partir dos dados já presentes na página,
   autocomplete nos seletores grandes e estado compartilhável na URL.
   Nenhum dado novo: tudo é lido do DOM que o arquivo já renderiza. */
(function(){
"use strict";
function $(id){return document.getElementById(id);}
function qsa(sel,root){return [].slice.call((root||document).querySelectorAll(sel));}
function ico(name,cls){return window.__mhsIco?window.__mhsIco(name,cls):"";}
function num(s){var m=String(s==null?"":s).replace(/\./g,"").match(/-?\d+(?:,\d+)?/);return m?parseFloat(m[0].replace(",",".")):NaN;}
function pct(v,total){return total>0?Math.max(0,Math.min(100,v/total*100)):0;}
function barHtml(p,cls){return '<span class="viz-bar '+(cls||"")+'" aria-hidden="true"><i style="--p:'+Math.max(0,Math.min(100,p)).toFixed(1)+'%"></i></span>';}
function meterHtml(label,value,total,icon,cls){
  var p=pct(value,total);
  return '<div class="viz-meter"><span class="viz-meter-k">'+(icon?ico(icon):"")+esc(label)+'</span>'+
    barHtml(p,cls)+'<span class="viz-meter-val">'+esc(value)+' <small>de '+esc(total)+' · '+Math.round(p)+'%</small></span></div>';
}
function scoreHtml(label,value,sub,icon){
  return '<div class="viz-score"><span class="viz-score-k">'+(icon?ico(icon):"")+esc(label)+'</span>'+
    '<span class="viz-score-num">'+esc(value)+'</span>'+(sub?'<span class="viz-score-sub">'+esc(sub)+'</span>':"")+'</div>';
}
function debounce(fn,ms){var t=null;return function(){clearTimeout(t);var a=arguments,c=this;t=setTimeout(function(){fn.apply(c,a);},ms);};}

/* ---------- Palco reutilizável ---------- */
var stages=[];
var DEDICATED={storyPhasePanel:0,agora:0,mundo:0,genes:1,poogies:1,achievements:1,chefes:1,"checklist-bloco":1,"missoes-campo":0,
  monsties:1,selvagens:1,tower:0,"riding-actions":0,prateleira:0,"banco-genes":1,time:1,
  weapons:1,armor:1,"armor-builder":1,"banco-quests":1,"banco-itens":1,stats:1,
  diario:0,marcos:0,dados:0,glossario:1,"dados-abertos":0};

function parseMeter(text){
  var m=String(text||"").match(/(\d+)\s*(?:de|\/)\s*(\d+)/);
  if(m)return [parseInt(m[1],10),parseInt(m[2],10)];
  m=String(text||"").match(/(\d+)\s*%/);
  if(m)return [parseInt(m[1],10),100];
  return null;
}
function syncStage(st){
  var cfg=st.cfg;
  var status="";
  try{status=cfg.status?cfg.status():cfg.statusEl?cfg.statusEl.textContent:"";}catch(e){}
  status=String(status||cfg.defaultStatus||"").replace(/\s+/g," ").trim();
  if(status)st.statusEl.textContent=status;
  var meter=null;
  try{meter=cfg.meter?cfg.meter():null;}catch(e){}
  if(!meter&&cfg.progressEl){
    var now=parseFloat(cfg.progressEl.getAttribute("aria-valuenow")),
        max=parseFloat(cfg.progressEl.getAttribute("aria-valuemax"));
    if(isFinite(now)&&isFinite(max)&&max>0)meter=[now,max];
  }
  if(!meter)meter=parseMeter(status);
  if(meter&&meter[1]>0){
    st.meterEl.hidden=false;
    st.meterEl.innerHTML=barHtml(pct(meter[0],meter[1]),meter[0]>=meter[1]?"good":"");
    st.meterEl.setAttribute("role","progressbar");
    st.meterEl.setAttribute("aria-label",cfg.title+": "+meter[0]+" de "+meter[1]);
    st.meterEl.setAttribute("aria-valuemin","0");
    st.meterEl.setAttribute("aria-valuemax",String(meter[1]));
    st.meterEl.setAttribute("aria-valuenow",String(meter[0]));
  }else{
    st.meterEl.hidden=true;st.meterEl.innerHTML="";
  }
  var controls=st.body.querySelector(".bank-controls,.armor-controls,.equip-controls,.search,.filters");
  if(controls&&controls.offsetHeight)st.shell.style.setProperty("--stage-controls-h",controls.offsetHeight+"px");
}
function fitStage(st){
  var shell=st.shell;
  /* iPhone: palco em fluxo, página rola, densidade confortável sempre.
     Sem isto, o teclado e a barra do Safari mudavam innerHeight e o
     palco encolhia embaixo do dedo no meio da digitação. */
  if(window.matchMedia("(max-width:760px), (max-height:520px) and (max-width:1024px)").matches){
    shell.style.height="auto";shell.style.minHeight="0";
    shell.dataset.density="0";shell.dataset.overflow="page";
    syncStage(st);return;
  }
  if(!shell.isConnected||shell.offsetParent===null&&getComputedStyle(shell).position!=="fixed")return;
  var bars=0,top=document.querySelector(".topbar"),sub=document.querySelector(".subbar");
  if(top&&getComputedStyle(top).display!=="none")bars+=top.offsetHeight;
  if(sub&&getComputedStyle(sub).display!=="none")bars+=sub.offsetHeight;
  var block=shell.closest("[data-block]");
  var dedicated=block&&DEDICATED[block.dataset.block]&&document.body.dataset.stageBlock===block.dataset.block;
  var headH=0;
  if(dedicated){
    var head=block.querySelector(":scope > .sec-head,:scope > .subhead");
    if(head&&getComputedStyle(head).display!=="none")headH=head.offsetHeight+12;
  }
  var avail=Math.max(320,window.innerHeight-bars-headH-(dedicated?14:20));
  shell.style.setProperty("--stage-available",avail+"px");
  shell.style.height="min(1020px,"+avail+"px)";
  shell.style.minHeight="min(460px,"+avail+"px)";
  var h=shell.clientHeight,w=shell.clientWidth;
  if(st.cfg.kind==="fit"){
    var chosen=3;
    for(var d=0;d<=3;d++){
      shell.dataset.density=String(d);
      if(st.scroll.scrollHeight<=st.scroll.clientHeight+2){chosen=d;break;}
    }
    shell.dataset.density=String(chosen);
    shell.dataset.overflow=st.scroll.scrollHeight>st.scroll.clientHeight+2?"internal":"none";
  }else{
    var density=h>900&&w>760?0:h>740?1:h>600?2:3;
    if(w<430&&density<2)density=2;
    shell.dataset.density=String(density);
    shell.dataset.overflow="internal";
  }
  syncStage(st);
}
var fitAll=debounce(function(){stages.forEach(fitStage);},80);

function makeStage(cfg){
  var nodes=(cfg.nodes||[]).filter(Boolean);
  if(!nodes.length||nodes[0].closest(".stage-shell"))return null;
  var shell=document.createElement("div");
  shell.className="stage-shell"+(cfg.embedded?" stage-embedded":"");
  shell.dataset.stage=cfg.id;shell.dataset.kind=cfg.kind||"list";shell.dataset.density="1";
  shell.setAttribute("aria-label",cfg.title);
  var toolbar=document.createElement("div");toolbar.className="stage-toolbar";
  toolbar.innerHTML='<p class="stage-title"><span class="stage-dot" aria-hidden="true"></span>'+ico(cfg.icon||"target")+
    "<span>"+esc(cfg.title)+"</span></p>"+
    '<p class="stage-status" aria-live="polite"></p><div class="stage-meter" hidden></div>'+
    '<div class="stage-actions"></div>';
  var scroll=document.createElement("div");scroll.className="stage-scroll";
  var body=document.createElement("div");body.className="stage-body";
  scroll.appendChild(body);
  shell.appendChild(toolbar);shell.appendChild(scroll);
  nodes[0].parentNode.insertBefore(shell,nodes[0]);
  nodes.forEach(function(n){body.appendChild(n);});

  var secondary=(cfg.secondary||[]).filter(Boolean);
  var sheet=null,detailsBtn=null;
  if(secondary.length||cfg.sheetTitle){
    sheet=document.createElement("div");sheet.className="stage-sheet";sheet.hidden=true;
    sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","false");
    sheet.setAttribute("aria-label",cfg.sheetTitle||("Detalhes — "+cfg.title));
    sheet.innerHTML='<div class="stage-sheet-head"><h3>'+esc(cfg.sheetTitle||"Detalhes")+"</h3>"+
      "<p>"+esc(cfg.sheetNote||"Contexto, fontes e o que não precisa ficar na tela principal.")+"</p>"+
      '<button type="button" class="stage-sheet-close">Fechar</button></div>'+
      '<div class="stage-sheet-body"></div>';
    var sheetBody=sheet.querySelector(".stage-sheet-body");
    secondary.forEach(function(n){sheetBody.appendChild(n);});
    if(cfg.collectRest&&shell.parentNode){
      [].slice.call(shell.parentNode.children).forEach(function(n){
        if(n!==shell&&!n.classList.contains("sec-head")&&!n.classList.contains("active-filters"))
          sheetBody.appendChild(n);
      });
    }
    shell.appendChild(sheet);
    detailsBtn=document.createElement("button");detailsBtn.type="button";
    detailsBtn.innerHTML=ico(cfg.sheetIcon||"book")+"<span>"+esc(cfg.sheetButton||"Detalhes")+"</span>";
    detailsBtn.setAttribute("aria-expanded","false");
    toolbar.querySelector(".stage-actions").appendChild(detailsBtn);
    var lastFocus=null,returnY=null;
    var phoneSheet=window.matchMedia("(max-width:760px), (max-height:520px) and (max-width:1024px)");
    function stripSheetState(){
      try{
        if(history.state&&history.state.mhsSheet){
          var stt=Object.assign({},history.state);delete stt.mhsSheet;
          history.replaceState(stt,"",location.hash);
        }
      }catch(e){}
    }
    function openSheet(){
      if(!sheet.hidden)return;
      lastFocus=document.activeElement;returnY=window.scrollY;
      sheet.hidden=false;
      detailsBtn.setAttribute("aria-expanded","true");shell.dataset.sheet="on";
      document.body.classList.add("sheet-open");
      sheet.setAttribute("aria-modal",phoneSheet.matches?"true":"false");
      /* No iPhone a folha é tela cheia: o gesto de voltar fecha a folha
         em vez de sair da página. Só empilha sobre o estado do roteador. */
      if(phoneSheet.matches){
        try{
          if(history.state&&history.state.mhs&&!history.state.mhsSheet)
            history.pushState(Object.assign({},history.state,{mhsSheet:cfg.id}),"",location.hash);
        }catch(e){}
      }
      /* Foco no Fechar, nunca num campo: abrir a folha não pode
         disparar o teclado do iPhone por cima do conteúdo. */
      var first=sheet.querySelector(".stage-sheet-close");
      if(first)first.focus({preventScroll:true});
      sheet.scrollTop=0;sheetBody.scrollTop=0;
      /* Cabeçalho da tabela gruda logo abaixo dos controles fixos
         do glossário, não por cima das linhas. */
      requestAnimationFrame(function(){
        var c=sheetBody.querySelector(".bank-controls");
        if(c)sheet.style.setProperty("--sheet-controls-h",
          Math.max(0,c.offsetHeight-16)+"px");
      });
      fitStage(st);
    }
    function closeSheet(opts){
      opts=opts||{};
      if(sheet.hidden)return;
      /* Fechar pelo botão/Escape no iPhone consome a entrada empilhada,
         para o próximo voltar não reabrir nem pular de página. */
      if(!opts.direct&&phoneSheet.matches&&history.state&&history.state.mhsSheet===cfg.id){
        history.back();return;
      }
      if(opts.direct&&opts.strip!==false)stripSheetState();
      sheet.hidden=true;detailsBtn.setAttribute("aria-expanded","false");shell.dataset.sheet="off";
      document.body.classList.remove("sheet-open");
      /* Volta ao ponto exato de onde a folha abriu (card ou botão),
         salvo quando o fechamento é para ir ao banco filtrado. */
      if(opts.restoreScroll!==false&&returnY!==null&&Math.abs(window.scrollY-returnY)>2)
        window.scrollTo(0,returnY);
      if(opts.focus!==false&&lastFocus&&lastFocus.focus&&lastFocus.offsetParent!==null)
        lastFocus.focus({preventScroll:true});
    }
    detailsBtn.addEventListener("click",function(){sheet.hidden?openSheet():closeSheet();});
    sheet.querySelector(".stage-sheet-close").addEventListener("click",function(){closeSheet();});
    shell.addEventListener("keydown",function(e){
      if(sheet.hidden)return;
      if(e.key==="Escape"){e.stopPropagation();closeSheet();return;}
      /* Folha em tela cheia: Tab não escapa para a página atrás dela. */
      if(e.key==="Tab"&&phoneSheet.matches){
        var f=qsa("button,input,select,textarea,a[href],[tabindex]",sheet).filter(function(el){
          return el.offsetParent!==null&&el.tabIndex>=0&&!el.disabled;
        });
        if(!f.length)return;
        var first=f[0],last=f[f.length-1];
        if(e.shiftKey&&(document.activeElement===first||!sheet.contains(document.activeElement))){
          e.preventDefault();last.focus();
        }else if(!e.shiftKey&&document.activeElement===last){
          e.preventDefault();first.focus();
        }
      }
    });
    function hashTargetsSheet(){
      var h=(location.hash||"").replace(/^#/,"").split("?")[0];
      var parts=h.split("/").filter(Boolean);
      var id=parts.length>1?parts[1]:parts[0];
      var el=id&&document.getElementById(id);
      return !!(el&&sheet.contains(el));
    }
    window.addEventListener("popstate",function(e){
      if(!sheet.hidden&&!(e.state&&e.state.mhsSheet===cfg.id)&&!hashTargetsSheet())
        closeSheet({direct:true,strip:false});
    });
    window.addEventListener("hashchange",function(){
      if(!sheet.hidden&&!hashTargetsSheet())closeSheet({direct:true,restoreScroll:false,focus:false});
    });
    cfg._openSheet=openSheet;cfg._closeSheet=closeSheet;
  }
  if(cfg.statusEl&&cfg.statusEl.classList.contains("count"))cfg.statusEl.classList.add("stage-source-hidden");
  if(cfg.progressEl)cfg.progressEl.classList.add("stage-source-hidden");
  var st={cfg:cfg,shell:shell,body:body,scroll:scroll,
    statusEl:toolbar.querySelector(".stage-status"),
    meterEl:toolbar.querySelector(".stage-meter"),sheet:sheet,detailsBtn:detailsBtn};
  cfg._stage=st;
  stages.push(st);

  var flashTimer=null;
  function markUpdated(){
    st.statusEl.classList.add("flash");
    clearTimeout(flashTimer);
    flashTimer=setTimeout(function(){st.statusEl.classList.remove("flash");},700);
    requestAnimationFrame(function(){syncStage(st);fitStage(st);});
  }
  shell.addEventListener("input",markUpdated);
  shell.addEventListener("change",markUpdated);
  shell.addEventListener("click",function(e){
    if(e.target.closest("button,label,a"))setTimeout(markUpdated,60);
  });
  if(cfg.statusEl||cfg.progressEl){
    var mo=new MutationObserver(debounce(function(){syncStage(st);},60));
    [cfg.statusEl,cfg.progressEl].forEach(function(el){
      if(el)mo.observe(el,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:["aria-valuenow","style"]});
    });
  }
  if("ResizeObserver" in window){
    var ro=new ResizeObserver(debounce(function(){fitStage(st);},60));
    ro.observe(shell);
  }
  requestAnimationFrame(function(){fitStage(st);syncStage(st);});
  return st;
}
/* Salto card -> glossário: rola o contêiner que realmente rola
   (a folha no iPhone, o corpo da folha no desktop), descontando o
   cabeçalho fixo e os controles fixos do glossário, sem mover a
   página atrás da folha. */
window.__mhsJumpInSheet=function(el){
  if(!el)return;
  var sc=el.parentElement;
  while(sc&&sc!==document.body){
    var cs=getComputedStyle(sc);
    if((cs.overflowY==="auto"||cs.overflowY==="scroll")&&sc.scrollHeight>sc.clientHeight+2)break;
    sc=sc.parentElement;
  }
  if(!sc||sc===document.body){el.scrollIntoView({block:"start"});return;}
  var sheet=el.closest(".stage-sheet");
  var head=sheet?sheet.querySelector(".stage-sheet-head"):null;
  var offset=(head?head.getBoundingClientRect().height:0)+12;
  var gloss=el.closest(".skill-glossary");
  var controls=gloss?gloss.querySelector(".bank-controls"):null;
  if(controls&&getComputedStyle(controls).position==="sticky")
    offset+=controls.getBoundingClientRect().height+12;
  var top=sc.scrollTop+el.getBoundingClientRect().top-sc.getBoundingClientRect().top-offset;
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var far=Math.abs(top-sc.scrollTop)>sc.clientHeight*2.5;
  sc.scrollTo({top:Math.max(0,top),behavior:(reduced||far)?"auto":"smooth"});
};
/* "Ver armas/armors/Monsties": fecha a folha sem restaurar rolagem/foco,
   para o banco filtrado aparecer em vez de ficar atrás dela. */
window.__mhsOpenSheetFor=function(el){
  var sh=el&&el.closest?el.closest(".stage-sheet"):null;
  if(!sh)return false;
  var st=stages.filter(function(x){return x.sheet===sh;})[0];
  if(!st||!st.cfg._openSheet)return false;
  st.cfg._openSheet();
  requestAnimationFrame(function(){window.__mhsJumpInSheet(el);});
  return true;
};
window.__mhsCloseSheetFor=function(el){
  var sh=el&&el.closest?el.closest(".stage-sheet"):null;
  if(!sh)return false;
  var st=stages.filter(function(x){return x.sheet===sh;})[0];
  if(st&&st.cfg._closeSheet){
    st.cfg._closeSheet({direct:true,restoreScroll:false,focus:false});
    return true;
  }
  return false;
};
/* Limpar busca/filtro a partir do estado vazio do glossário */
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("[data-gloss-clear]"):null;
  if(!btn)return;
  var ids=btn.dataset.glossClear.split(",");
  ids.forEach(function(id){
    var el=$(id);if(!el)return;
    el.value=el.tagName==="SELECT"?"all":"";
    el.dispatchEvent(new Event(el.tagName==="SELECT"?"change":"input",{bubbles:true}));
  });
  var search=$(ids[0]);
  if(search)setTimeout(function(){search.focus({preventScroll:true});},200);
});
function direct(sec,sel){return sec?sec.querySelector(":scope > "+sel):null;}
function directAll(sec,sel){return sec?qsa(":scope > "+sel,sec):[];}
function blockEl(id){return document.querySelector('[data-block="'+id+'"]');}
function blockContent(id){
  var b=blockEl(id);if(!b)return [];
  return [].slice.call(b.children).filter(function(n){
    return !n.classList.contains("subhead")&&!n.classList.contains("sec-head");
  });
}
function splitSecondary(nodes){
  var main=[],secondary=[];
  nodes.forEach(function(n){
    if(n.classList.contains("deep")||n.classList.contains("guide")||
       (n.classList.contains("note")&&!n.id))secondary.push(n);
    else main.push(n);
  });
  return {main:main,secondary:secondary};
}
function stageSection(id,cfg){
  var sec=$(id);if(!sec)return null;
  var nodes=[].slice.call(sec.children).filter(function(n){return !n.classList.contains("sec-head");});
  var split=splitSecondary(nodes);
  cfg.nodes=cfg.nodes||split.main;
  cfg.secondary=(cfg.secondary||[]).concat(split.secondary);
  cfg.statusEl=cfg.statusEl||sec.querySelector(".count");
  return makeStage(cfg);
}
function stageBlock(id,cfg){
  var split=splitSecondary(blockContent(id));
  cfg.nodes=cfg.nodes||split.main;
  cfg.secondary=(cfg.secondary||[]).concat(split.secondary);
  var b=blockEl(id);
  cfg.statusEl=cfg.statusEl||(b?b.querySelector(".count"):null);
  return makeStage(cfg);
}

/* ---------- Criação dos palcos ---------- */
var trainerPanel=document.querySelector(".sim")?document.querySelector(".sim").closest(".panel"):null;
makeStage({id:"trainer",title:"Treinador Power · Speed · Technical",icon:"claw",kind:"fit",embedded:true,
  nodes:[trainerPanel],
  status:function(){
    var hearts=$("hearts"),log=$("simLog");
    return (hearts?hearts.textContent.trim():"")+" · "+(log?log.textContent.replace(/\s+/g," ").trim():"");
  }});
makeStage({id:"map",title:"Mapa do Rider",icon:"compass",kind:"fit",collectRest:true,
  sheetTitle:"Rota, regiões e contexto",sheetButton:"Rota e detalhes",sheetIcon:"pin",
  nodes:[document.querySelector(".map-wrap")],
  status:function(){
    var panel=document.querySelector(".map-wrap .panel h3,.map-wrap h3");
    return panel?panel.textContent.replace(/\s+/g," ").trim():"Toque numa região ou marcador";
  }});
stageSection("fase",{id:"story-phase",title:"Minha fase na história",icon:"pin",kind:"fit",
  statusEl:$("storyPhaseNote"),
  status:function(){var s=$("storyPhase");return s&&s.selectedOptions[0]?s.selectedOptions[0].textContent:"Marque sua fase";}});
stageSection("poogies",{id:"poogies",title:"Poogies — placar e guia",icon:"paw",kind:"list",
  statusEl:$("poogieTotal"),progressEl:$("poogieProgress"),
  sheetTitle:"Marcos, recompensas e como resgatar",sheetButton:"Marcos e detalhes",sheetIcon:"gift"});
stageSection("achievements",{id:"achievements",title:"Achievements — placar dos 50",icon:"trophy",kind:"list",
  statusEl:$("achTotal"),progressEl:$("achProgress"),
  secondary:[$("steamSync")],
  sheetTitle:"Sincronização Steam e contexto",sheetButton:"Steam e detalhes",sheetIcon:"trophy",
  sheetNote:"A sincronização assistida e as notas por plataforma moram aqui, sem empurrar a lista."});
stageSection("chefes",{id:"bosses",title:"Chefes — leitura da luta",icon:"claw",kind:"list",statusEl:$("bossCount")});
stageSection("checklist-bloco",{id:"checklist",title:"Checklist de 100%",icon:"check",kind:"list",
  statusEl:$("checkTotal"),progressEl:$("checkProgress")});
(function(){
  var sec=$("monsties");if(!sec)return;
  var guide=direct(sec,".guide"),gloss=$("kinship-skill-glossary");
  var notes=directAll(sec,".note");
  makeStage({id:"catalog",title:"Catálogo de Monsties",icon:"egg",kind:"list",
    nodes:[direct(sec,".search")].concat(directAll(sec,".filters"),
      [direct(sec,".count"),$("monstieCountFilters"),$("monstieGrid")]),
    secondary:[gloss,guide].concat(notes),statusEl:$("monstieCount"),collectRest:true,
    sheetTitle:"Glossário Kinship e skills por nível",sheetButton:"Glossário e skills",sheetIcon:"heart",
    sheetNote:"Kinship Skills (alvo, efeito, espécies), skills por nível das 64 espécies e MV base por faixas — fonte única Kiranico, 3DS/mobile. O guia da ficha vem depois da lista."});
})();
stageBlock("selvagens",{id:"wild",title:"Monstros selvagens",icon:"claw",kind:"list"});
stageBlock("tower",{id:"tower",title:"Tower of Illusion",icon:"target",kind:"list"});
stageBlock("riding-actions",{id:"riding",title:"Riding Actions",icon:"wing",kind:"list"});
stageSection("prateleira-bloco",{id:"shelf",title:"Prateleira do Rider",icon:"bookmark",kind:"list",
  status:function(){
    var b=qsa("#shelfBookmarks > li").length,r=qsa("#shelfRecent > li").length;
    return b+" guardado(s) · "+r+" recente(s)";
  }});
makeStage({id:"gene-planner",title:"Planejador de build de Genes",icon:"leaf",kind:"fit",collectRest:true,
  sheetTitle:"Contexto, Bingo e regras do Rite",sheetButton:"Contexto e Bingo",sheetIcon:"book",
  nodes:[document.querySelector(".planner")],statusEl:$("planBingo"),
  status:function(){var t=$("planTarget");return (t&&t.value?t.value+" · ":"")+($("planBingo")?$("planBingo").textContent.replace(/\s+/g," ").trim():"");}});
stageBlock("banco-genes",{id:"gene-bank",title:"Banco de Genes",icon:"leaf",kind:"list",statusEl:$("geneCount")});
stageSection("time",{id:"team",title:"Montador de time",icon:"people",kind:"fit",statusEl:$("teamStatus"),
  status:function(){
    var filled=qsa('#teamGrid select').filter(function(s){return s.value;}).length;
    return filled+" de 6 slots preenchidos"+($("teamStatus")&&$("teamStatus").textContent?" · "+$("teamStatus").textContent:"");
  },
  meter:function(){return [qsa('#teamGrid select').filter(function(s){return s.value;}).length,6];}});
(function(){
  var sec=$("weapons");if(!sec)return;
  var split=splitSecondary([].slice.call(sec.children).filter(function(n){return !n.classList.contains("sec-head");}));
  var gloss=$("weapon-skill-glossary");
  makeStage({id:"weapons",title:"Banco de Weapons",icon:"sword",kind:"list",
    nodes:split.main.filter(function(n){return n!==gloss;}),
    secondary:[gloss].concat(split.secondary),statusEl:$("weaponCount"),
    sheetTitle:"Glossário das 49 Weapon Skills",sheetButton:"Glossário de Skills",sheetIcon:"book",
    sheetNote:"Custo em Kinship, efeito, alvo e combo — e a tabela MV heavy/slightly e buffs/debuffs (fonte única Kiranico, 3DS/mobile)."});
})();
(function(){
  var sec=$("armor");if(!sec)return;
  var split=splitSecondary([].slice.call(sec.children).filter(function(n){return !n.classList.contains("sec-head");}));
  var gloss=$("armor-skill-glossary");
  makeStage({id:"armor",title:"Banco de Armor",icon:"shield",kind:"list",
    nodes:split.main.filter(function(n){return n!==gloss;}),
    secondary:[gloss].concat(split.secondary),statusEl:$("armorCount"),
    sheetTitle:"Glossário das Armor Skills",sheetButton:"Glossário de Skills",sheetIcon:"book",
    sheetNote:"108 formas em 70 bases: nível, efeito, condição — e a tabela de valores (S)/(M)/(L) (fonte única Kiranico, unidade % como inferência)."});
})();
stageSection("armor-builder",{id:"armor-builder",title:"Montador de armor set",icon:"shield",kind:"fit",
  status:function(){
    var s=$("armorSet"),m=$("armorMonstie");
    return (s&&s.value?s.value:"Armor set")+(m&&m.value?" · Monstie ativo: "+m.value:"");
  }});
stageSection("banco-quests",{id:"quests",title:"Banco de quests",icon:"target",kind:"list",statusEl:$("questCount")});
stageSection("banco-itens",{id:"items",title:"Banco de items",icon:"chest",kind:"list",statusEl:$("itemCount")});
stageBlock("stats",{id:"stats",title:"Stats no Level 99",icon:"gauge",kind:"list",statusEl:$("statsCount")});
/* Rodada 7: sem folha "Detalhes" — a abertura vive na página. */
makeStage({id:"diary",title:"Diário do Rider",icon:"feather",kind:"list",statusEl:$("diarySaved"),
  nodes:[].slice.call($("diario").children).filter(function(n){return !n.classList.contains("sec-head");}),
  status:function(){return $("diarySaved")&&$("diarySaved").textContent?$("diarySaved").textContent:"Salvamento automático neste navegador";}});
stageSection("marcos-bloco",{id:"milestones",title:"Marcos do arquivo",icon:"trophy",kind:"list",
  status:function(){
    var all=qsa("#achievementGrid .achievement"),done=all.filter(function(a){return a.classList.contains("earned");}).length;
    return done+" de "+all.length+" marcos conquistados";
  },
  meter:function(){
    var all=qsa("#achievementGrid .achievement");
    return [all.filter(function(a){return a.classList.contains("earned");}).length,all.length||1];
  }});
makeStage({id:"data",title:"Seus dados",icon:"archive",kind:"fit",statusEl:$("dataStatus"),
  nodes:[].slice.call($("dados").children).filter(function(n){return !n.classList.contains("sec-head");})});
stageSection("glossario",{id:"glossary",title:"Glossário EN–PT",icon:"book",kind:"list",statusEl:$("glossCount")});
/* Rodada 8: sem folha "Detalhes" — a explicação vive na página. */
makeStage({id:"open-data",title:"Dados abertos em CSV",icon:"download",kind:"fit",statusEl:$("csvStatus"),
  nodes:[].slice.call($("dados-abertos").children).filter(function(n){return !n.classList.contains("sec-head");}),
  defaultStatus:"14 arquivos CSV · gerados na hora, neste navegador"});

/* iPhone: subnavegação recolhida em "Seções" — ela ocupava até 247px
   fixos no topo; recolhida, a primeira tela é placar e ação principal.
   No desktop/tablet fica sempre aberta, sem o botão. */
(function(){
  var nav=$("subnav");if(!nav||nav.parentNode.classList.contains("subnav-details"))return;
  var phone=window.matchMedia("(max-width:760px), (max-height:520px) and (max-width:1024px)");
  var det=document.createElement("details");det.className="subnav-details";
  var sum=document.createElement("summary");sum.textContent="Seções desta página";
  nav.parentNode.insertBefore(det,nav);
  det.appendChild(sum);det.appendChild(nav);
  function syncLabel(){
    var cur=nav.querySelector('a[aria-current="true"]');
    sum.textContent="Seções"+(cur?" · "+cur.textContent.replace(/\s+/g," ").trim():" desta página");
  }
  function syncOpen(){det.open=!phone.matches;syncLabel();}
  syncOpen();
  if(phone.addEventListener)phone.addEventListener("change",syncOpen);
  new MutationObserver(debounce(syncLabel,60)).observe(nav,
    {childList:true,subtree:true,attributes:true,attributeFilter:["aria-current"]});
  window.addEventListener("hashchange",function(){
    setTimeout(function(){syncLabel();if(phone.matches)det.open=false;},80);
  });
})();

/* iPhone: filtros secundários recolhidos — busca e os dois primeiros
   filtros ficam na primeira tela; o resto abre em "Mais filtros".
   No desktop/tablet o bloco fica sempre aberto, como antes. */
(function(){
  var phone=window.matchMedia("(max-width:760px), (max-height:520px) and (max-width:1024px)");
  var boxes=[];
  qsa(".bank-controls").forEach(function(ctrl){
    var kids=[].slice.call(ctrl.children);
    if(kids.length<=4)return;
    var det=document.createElement("details");
    det.className="more-filters";
    var sum=document.createElement("summary");
    sum.textContent="Mais filtros";
    var grid=document.createElement("div");
    grid.className="more-filters-grid";
    det.appendChild(sum);det.appendChild(grid);
    kids.slice(3).forEach(function(k){grid.appendChild(k);});
    ctrl.appendChild(det);
    function syncLabel(){
      var active=qsa("select",grid).filter(function(s){return s.value&&s.value!=="all";}).length;
      sum.textContent=active?"Mais filtros · "+active+" ativo(s)":"Mais filtros";
    }
    det.addEventListener("change",syncLabel);
    boxes.push(det);
  });
  function syncOpen(){boxes.forEach(function(d){d.open=!phone.matches;});}
  syncOpen();
  if(phone.addEventListener)phone.addEventListener("change",syncOpen);
})();

/* iPhone: chips de filtro recolhidos — busca é a ação principal da
   primeira tela; família/tendency/categoria abrem em "Filtros". */
(function(){
  var phone=window.matchMedia("(max-width:760px), (max-height:520px) and (max-width:1024px)");
  var boxes=[];
  qsa(".filters").forEach(function(f){
    if(f.parentNode.classList.contains("filters-details"))return;
    var det=document.createElement("details");det.className="filters-details";
    var sum=document.createElement("summary");
    var label=f.getAttribute("aria-label")||"Filtros";
    f.parentNode.insertBefore(det,f);
    det.appendChild(sum);det.appendChild(f);
    function syncLabel(){
      var active=qsa('button[aria-pressed="true"]',f).filter(function(b){
        return !/^(todos|todas|tendency: todas)$/i.test(b.textContent.replace(/\s+/g," ").trim());
      }).length;
      sum.textContent=label+(active?" · "+active+" ativo(s)":"");
    }
    f.addEventListener("click",function(){setTimeout(syncLabel,30);});
    syncLabel();boxes.push(det);
  });
  function syncOpen(){boxes.forEach(function(d){d.open=!phone.matches;});}
  syncOpen();
  if(phone.addEventListener)phone.addEventListener("change",syncOpen);
})();

/* Abrir a folha certa quando um card pede o glossário */
document.addEventListener("click",function(e){
  var map=[["[data-kin-gloss]","catalog"],["[data-skill-gloss]","weapons"],["[data-armor-gloss]","armor"]];
  for(var i=0;i<map.length;i++){
    if(e.target.closest(map[i][0])){
      var st=stages.filter(function(s){return s.cfg.id===map[i][1];})[0];
      if(st&&st.cfg._openSheet)st.cfg._openSheet();
      break;
    }
  }
},true);

/* Bloco ativo: entorno enxuto só nas telas-ferramenta dedicadas */
function syncActiveStage(){
  var visible=qsa("[data-block]").filter(function(b){
    return !b.hidden&&b.offsetParent!==null;
  })[0];
  if(visible&&DEDICATED[visible.dataset.block]&&visible.querySelector(".stage-shell")){
    document.body.dataset.stageBlock=visible.dataset.block;
  }else{
    delete document.body.dataset.stageBlock;
  }
  fitAll();
}
window.addEventListener("hashchange",function(){setTimeout(syncActiveStage,30);});
window.addEventListener("resize",fitAll);
new MutationObserver(debounce(syncActiveStage,80)).observe(document.querySelector("main")||document.body,
  {attributes:true,subtree:true,attributeFilter:["hidden"]});
setTimeout(syncActiveStage,60);
setTimeout(function(){
  var h=(location.hash||"").replace(/^#/,"").split("?")[0];
  var parts=h.split("/").filter(Boolean);
  var id=parts.length>1?parts[1]:parts[0];
  var el=id&&document.getElementById(id);
  if(el&&el.closest(".stage-sheet"))window.__mhsOpenSheetFor(el);
},80);

/* ---------- Autocomplete: seletores grandes e buscas de banco ---------- */
var autoSeq=0;
function enhanceSelect(sel){
  if(!sel||sel.dataset.autoSearch)return;
  if(sel.options.length<40){
    if(!sel.dataset.autoWatch){
      sel.dataset.autoWatch="1";
      new MutationObserver(function(){enhanceSelect(sel);}).observe(sel,{childList:true,subtree:true});
    }
    return;
  }
  sel.dataset.autoSearch="1";
  var wrap=document.createElement("div");wrap.className="auto-search";
  var input=document.createElement("input");input.type="search";
  var lab=sel.id?document.querySelector('label[for="'+sel.id+'"]'):null;
  var labText=lab?lab.textContent.replace(/\s+/g," ").trim():(sel.getAttribute("aria-label")||"opções");
  input.setAttribute("aria-label","Buscar em "+labText);
  input.placeholder="Buscar…";input.autocomplete="off";
  var list=document.createElement("datalist");list.id="auto-list-"+(++autoSeq);
  input.setAttribute("list",list.id);
  wrap.innerHTML=ico("search");wrap.appendChild(input);wrap.appendChild(list);
  sel.parentNode.insertBefore(wrap,sel);
  function populate(){
    var seen={},html="";
    qsa("option",sel).forEach(function(o){
      var t=o.textContent.trim();if(!t||seen[t])return;seen[t]=1;
      html+='<option value="'+esc(t)+'"></option>';
    });
    list.innerHTML=html;
  }
  populate();
  new MutationObserver(debounce(populate,80)).observe(sel,{childList:true,subtree:true});
  input.addEventListener("input",function(){
    var v=input.value.trim().toLowerCase();if(!v)return;
    var found=qsa("option",sel).filter(function(o){
      return o.textContent.trim().toLowerCase()===v||o.value.toLowerCase()===v;
    })[0];
    if(found&&sel.value!==found.value){
      sel.value=found.value;
      sel.dispatchEvent(new Event("change",{bubbles:true}));
      sel.dispatchEvent(new Event("input",{bubbles:true}));
    }
  });
  sel.addEventListener("change",function(){
    var o=sel.selectedOptions&&sel.selectedOptions[0];
    if(o&&document.activeElement!==input)input.value=o.textContent.trim();
  });
}
function enhanceSearchSuggestions(){
  var map={weaponSearch:"#weaponRows .equip-name",armorSearch:"#armorRows .equip-name",
    questSearch:"#questRows .quest-name",itemSearch:"#itemRows .quest-name",
    geneSearch:"#geneRows .quest-name",bossSearch:"#bossRows .quest-name",
    glossSearch:"#glossRows td:first-child",statsSearch:"#statsRows .quest-name",
    monstieSearch:".monstie > b",poogieSearch:"#poogieList .pname",achSearch:"#achList h3"};
  Object.keys(map).forEach(function(id){
    var input=$(id);if(!input||input.dataset.suggest)return;
    var names=qsa(map[id]).map(function(n){return n.textContent.replace(/\s+/g," ").trim();})
      .filter(Boolean);
    if(names.length<5)return;
    input.dataset.suggest="1";
    var list=document.createElement("datalist");list.id="suggest-"+id;
    var seen={};
    list.innerHTML=names.filter(function(n){if(seen[n])return false;seen[n]=1;return true;})
      .map(function(n){return '<option value="'+esc(n)+'"></option>';}).join("");
    input.setAttribute("list",list.id);
    input.parentNode.appendChild(list);
  });
}
var enhanceControls=debounce(function(){
  qsa("select").forEach(enhanceSelect);
  enhanceSearchSuggestions();
},120);
enhanceControls();
new MutationObserver(enhanceControls).observe(document.body,{childList:true,subtree:true});

/* ---------- Estado compartilhável na URL (filtros e montadores) ---------- */
var URL_EXCLUDE={steamProfile:1,steamPaste:1,importData:1,dStory:1,dRegion:1,dFav:1,dGoal:1,dNotes:1,
  sessionTime:1,sessionCapture:1};
var applyingUrl=false,urlTimer=null;
function urlControls(){
  return qsa(".stage-shell input[id],.stage-shell select[id]").filter(function(el){
    var shell=el.closest(".stage-shell"),block=el.closest("[data-block]");
    var visible=shell&&shell.offsetParent!==null&&(!block||!block.hidden);
    return visible&&!URL_EXCLUDE[el.id]&&el.type!=="file"&&el.type!=="checkbox"&&
      !el.closest(".stage-sheet")&&el.id.indexOf("dParty")!==0;
  });
}
function writeUrlState(){
  if(applyingUrl)return;
  clearTimeout(urlTimer);
  urlTimer=setTimeout(function(){
    var hash=location.hash||"#/inicio";
    var path=hash.split("?")[0];
    if(path.indexOf("comparador")>-1)return;
    var params=new URLSearchParams();
    urlControls().forEach(function(el){
      var v=el.value==null?"":String(el.value).trim();
      if(v&&v!=="all")params.set(el.id,v);
    });
    var next=path+(params.toString()?"?"+params.toString():"");
    if(next!==hash){try{history.replaceState(history.state,"",next);}catch(e){}}
  },250);
}
function applyUrlState(){
  var q=(location.hash.split("?")[1]||"");
  if(!q)return;
  var params=new URLSearchParams(q),changed=false;
  applyingUrl=true;
  params.forEach(function(v,id){
    var el=$(id);
    if(!el||URL_EXCLUDE[id]||el.type==="file")return;
    if(el.tagName==="SELECT"&&!qsa("option",el).some(function(o){return o.value===v;}))return;
    if(el.value!==v){
      el.value=v;changed=true;
      el.dispatchEvent(new Event("input",{bubbles:true}));
      el.dispatchEvent(new Event("change",{bubbles:true}));
    }
  });
  applyingUrl=false;
  if(changed)fitAll();
}
document.addEventListener("input",function(e){
  if(e.target.closest&&e.target.closest(".stage-shell"))writeUrlState();
});
document.addEventListener("change",function(e){
  if(e.target.closest&&e.target.closest(".stage-shell"))writeUrlState();
});
window.addEventListener("hashchange",function(){setTimeout(applyUrlState,180);});
setTimeout(applyUrlState,500);
setTimeout(applyUrlState,1600);

/* ---------- Hubs, intenção, hoje e missão: placar visual ---------- */
var KIND={storyPhasePanel:"ferramenta",mundo:"ferramenta",dens:"banco","prayer-pot":"ferramenta",fishing:"ferramenta",genes:"ferramenta",
  time:"ferramenta","armor-builder":"ferramenta",comparador:"ferramenta",diario:"ferramenta",dados:"ferramenta",
  monsties:"banco",crescimento:"banco",selvagens:"banco",tower:"banco","riding-actions":"banco","banco-genes":"banco",
  weapons:"banco",armor:"banco","banco-quests":"banco","banco-itens":"banco",baits:"banco","melynx-inc":"banco","battle-pouch":"banco","missao-114":"progresso",glossario:"banco",stats:"banco",chefes:"banco",
  poogies:"progresso",achievements:"progresso","checklist-bloco":"progresso","missoes-campo":"progresso",prateleira:"progresso",
  marcos:"progresso",todayBox:"progresso",dailyMission:"progresso"};
var KIND_LABEL={ferramenta:["Ferramenta","target"],banco:["Banco","archive"],progresso:["Progresso","gauge"],leitura:["Leitura","book"]};
function progressFor(anchor){
  if(anchor==="poogies"){
    var p=$("poogieProgress");return p?[parseFloat(p.getAttribute("aria-valuenow"))||0,100]:null;
  }
  if(anchor==="achievements"){
    var a=$("achProgress");return a?[parseFloat(a.getAttribute("aria-valuenow"))||0,50]:null;
  }
  if(anchor==="checklist-bloco"){
    var c=$("checkProgress");return c?[parseFloat(c.getAttribute("aria-valuenow"))||0,100]:null;
  }
  if(anchor==="missoes-campo"){
    var f=$("fmProgress");return f?[parseFloat(f.getAttribute("aria-valuenow"))||0,parseFloat(f.getAttribute("aria-valuemax"))||29]:null;
  }
  if(anchor==="prateleira")return [qsa("#shelfBookmarks > li").length,68];
  if(anchor==="marcos"){
    var all=qsa("#achievementGrid .achievement");
    return [all.filter(function(x){return x.classList.contains("earned");}).length,all.length||1];
  }
  return null;
}
function enhanceHubs(){
  qsa(".page-index").forEach(function(hub){
    if(hub.dataset.viz)return;hub.dataset.viz="1";
    var legend=document.createElement("p");legend.className="viz-legend page-legend";
    legend.innerHTML='<span><i style="--entity-accent:var(--page-accent)"></i>Cor desta página</span>'+
      Object.keys(KIND_LABEL).map(function(k){
        return "<span>"+ico(KIND_LABEL[k][1])+KIND_LABEL[k][0]+"</span>";
      }).join("");
    var h=hub.querySelector("h3");
    if(h)h.insertAdjacentElement("afterend",legend);
    qsa("a",hub).forEach(function(a){
      var anchor=(a.getAttribute("href")||"").split("/").pop().split("?")[0];
      var kind=KIND[anchor]||"leitura";a.dataset.kind=kind;
      var meta=document.createElement("span");meta.className="pi-meta";
      meta.innerHTML='<span class="pi-kind">'+ico(KIND_LABEL[kind][1])+KIND_LABEL[kind][0]+"</span>";
      var open=a.querySelector(".pi-open");
      if(open)a.insertBefore(meta,open);else a.appendChild(meta);
      var prog=progressFor(anchor);
      if(prog){
        var meter=document.createElement("span");meter.className="pi-meter";
        meter.dataset.anchor=anchor;
        meter.innerHTML=meterHtml("Seu progresso",prog[0],prog[1],"gauge");
        if(open)a.insertBefore(meter,open);else a.appendChild(meter);
      }
    });
  });
}
function refreshHubMeters(){
  qsa(".pi-meter").forEach(function(m){
    var prog=progressFor(m.dataset.anchor);if(!prog)return;
    var sig=prog[0]+"/"+prog[1];
    if(m.dataset.sig!==sig){m.dataset.sig=sig;m.innerHTML=meterHtml("Seu progresso",prog[0],prog[1],"gauge");}
  });
}
enhanceHubs();
new MutationObserver(debounce(refreshHubMeters,150)).observe(document.body,
  {childList:true,subtree:true,characterData:true});

function addScoreboard(el,html,cls){
  if(!el||el.querySelector(":scope > .viz-scoreboard"))return;
  var board=document.createElement("div");board.className="viz-scoreboard "+(cls||"");
  board.innerHTML=html;el.appendChild(board);return board;
}
qsa(".intent-tag").forEach(function(tag,i){
  var data=[
    scoreHtml("Poogies",100,"esconderijos no guia","paw")+scoreHtml("Achievements",50,"com sincronização Steam","trophy"),
    scoreHtml("Entrevistas",8,"traduzidas e resumidas","book")+scoreHtml("Comunidade","10 anos","guias, meta e patches","people"),
    scoreHtml("Monsties",68,"fichas com radar Lv99","egg")+scoreHtml("Weapons + Armor","183 + 205","formas nos bancos","hammer")
  ][i];
  var links=tag.querySelector(".intent-links");
  var board=document.createElement("div");board.className="viz-scoreboard";board.innerHTML=data;
  if(links)tag.insertBefore(board,links);else tag.appendChild(board);
});
function enhanceToday(){
  qsa(".today-item").forEach(function(item){
    var p=item.querySelector("p");if(!p)return;
    var m=parseMeter(p.textContent);
    var old=item.querySelector(".viz-meter");
    if(m){
      var html=meterHtml("Progresso",m[0],m[1],"gauge");
      if(old&&old.dataset.sig===m[0]+"/"+m[1])return;
      if(old){var wrap=document.createElement("div");wrap.innerHTML=html;var fresh=wrap.firstChild;fresh.dataset.sig=m[0]+"/"+m[1];old.replaceWith(fresh);}
      else{
        var link=item.querySelector("a");
        var div=document.createElement("div");div.innerHTML=html;div.firstChild.dataset.sig=m[0]+"/"+m[1];
        if(link)item.insertBefore(div.firstChild,link);else item.appendChild(div.firstChild);
      }
    }
  });
}
enhanceToday();
new MutationObserver(debounce(enhanceToday,150)).observe($("todayBox")||document.body,
  {childList:true,subtree:true,characterData:true});
(function(){
  var daily=$("dailyMission");if(!daily)return;
  var board=document.createElement("div");board.className="viz-scoreboard";
  var actions=daily.querySelector(".daily-actions");
  if(actions)daily.insertBefore(board,actions);else daily.appendChild(board);
  function syncDaily(){
    var done=$("dailyDone")&&$("dailyDone").checked;
    var sig=done?"1":"0";if(board.dataset.sig===sig)return;board.dataset.sig=sig;
    board.innerHTML=scoreHtml("Estado",done?"Feita":"Aberta",done?"Quest Complete de hoje":"Uma missão por dia, sem cobrança","target")+
      '<div class="viz-score"><span class="viz-score-k">'+ico("gauge")+'Placar do dia</span>'+
      meterHtml("Missão",done?1:0,1,"check")+"</div>";
  }
  syncDaily();
  daily.addEventListener("change",syncDaily);
  new MutationObserver(debounce(syncDaily,120)).observe(daily,{childList:true,subtree:true,characterData:true});
})();

/* ---------- Monsties: radar mini + barras Lv99 nas fichas ---------- */
function radarHtml(values,labels,maxima){
  var cx=60,cy=58,r=38;
  function point(i,scale){
    var ang=-Math.PI/2+i*(Math.PI*2/values.length);
    return (cx+Math.cos(ang)*r*scale).toFixed(1)+","+(cy+Math.sin(ang)*r*scale).toFixed(1);
  }
  var grid=[.25,.5,.75,1].map(function(s){
    return '<polygon class="grid-line" points="'+values.map(function(_,i){return point(i,s);}).join(" ")+'"/>';
  }).join("");
  var axes=values.map(function(_,i){
    var p=point(i,1).split(",");
    return '<line class="axis-line" x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'"/>';
  }).join("");
  var poly=values.map(function(v,i){
    return point(i,isFinite(v)&&maxima[i]?Math.max(.04,v/maxima[i]):0);
  }).join(" ");
  var texts=labels.map(function(label,i){
    var p=point(i,1.28).split(",");
    return '<text x="'+p[0]+'" y="'+p[1]+'" text-anchor="middle">'+esc(label)+"</text>";
  }).join("");
  return '<div class="viz-radar" aria-hidden="true"><svg viewBox="0 0 120 116" role="img">'+grid+axes+
    '<polygon class="poly" points="'+poly+'"/>'+texts+"</svg></div>";
}
function enhanceMonsties(){
  var rows=qsa("#statsRows > tr");if(!rows.length)return;
  var stats={},maxima=[0,0,0,0];
  rows.forEach(function(tr){
    var cells=qsa("td",tr);if(cells.length<5)return;
    var name=(cells[0].querySelector(".quest-name")||cells[0]).textContent.replace(/\s+/g," ").trim();
    var vals=[1,2,3,4].map(function(i){return num(cells[i].textContent);});
    stats[name.toLowerCase()]=vals;
    vals.forEach(function(v,i){if(isFinite(v)&&v>maxima[i])maxima[i]=v;});
  });
  var labels=["HP","Attack","Defense","Speed"],icons=["heart","claw","shield","wing"];
  qsa(".monstie").forEach(function(card){
    if(card.querySelector(".viz-monstie-stats"))return;
    var nameEl=card.querySelector(":scope > b");if(!nameEl)return;
    var name=nameEl.textContent.replace(/\s+/g," ").trim();
    var vals=stats[name.toLowerCase()]||stats[name.replace(/^The /,"").toLowerCase()];
    if(!vals)return;
    var box=document.createElement("div");box.className="viz-monstie-stats";
    box.innerHTML="<h4>"+ico("gauge")+"Stats no Level 99</h4>"+radarHtml(vals,labels,maxima)+
      vals.map(function(v,i){
        return isFinite(v)?meterHtml(labels[i],v,maxima[i],icons[i]):
          '<div class="viz-meter"><span class="viz-meter-k">'+ico(icons[i])+labels[i]+'</span>'+barHtml(0)+
          '<span class="viz-meter-val">não confirmado</span></div>';
      }).join("")+
      '<p class="viz-legend"><span><i></i>'+esc(name)+'</span><span>Barra = % do maior valor entre os 68</span></p>';
    var actions=card.querySelector(":scope > .bookmark-btn");
    if(actions)card.insertBefore(box,actions);else card.appendChild(box);
  });
  /* Tabela de stats: barra dentro de cada célula numérica */
  var expVals=rows.map(function(tr){var c=qsa("td",tr)[5];return c?num(c.textContent):NaN;})
    .filter(isFinite);
  var expMax=Math.max.apply(null,expVals.concat([1]));
  rows.forEach(function(tr){
    if(tr.dataset.viz)return;tr.dataset.viz="1";
    var cells=qsa("td",tr);
    [1,2,3,4].forEach(function(i){
      var v=num(cells[i]&&cells[i].textContent);
      if(isFinite(v)&&cells[i])cells[i].insertAdjacentHTML("beforeend",
        '<div class="viz-cellbar">'+barHtml(pct(v,maxima[i-1]))+"</div>");
    });
    var exp=num(cells[5]&&cells[5].textContent);
    if(isFinite(exp)&&cells[5])cells[5].insertAdjacentHTML("beforeend",
      '<div class="viz-cellbar">'+barHtml(pct(exp,expMax))+"</div>");
  });
}
enhanceMonsties();

/* ---------- Equipment: Attack/Defense por Level e resistências ---------- */
function enhanceEquipment(root){
  root=root||document;
  var lvTables=qsa("table.mini-table.lv:not([data-viz])",root);
  if(lvTables.length){
    var maxima={};
    qsa("table.mini-table.lv",document).forEach(function(t){
      var label=(t.getAttribute("aria-label")||"").split(" ")[0];
      qsa("tbody td",t).forEach(function(td){
        var v=num(td.textContent);if(isFinite(v))maxima[label]=Math.max(maxima[label]||0,v);
      });
    });
    lvTables.forEach(function(t){
      t.dataset.viz="1";
      var label=(t.getAttribute("aria-label")||"Stat").split(" ")[0];
      var seq=qsa("tbody td",t).map(function(td){return num(td.textContent);}).filter(isFinite);
      if(!seq.length)return;
      var gain=seq[seq.length-1]-seq[0];
      var html='<div class="viz-levels" aria-label="'+esc(label)+' por Level, em barras">'+
        seq.map(function(v,i){
          return '<div class="viz-level"><span class="viz-level-k">Lv'+(i+1)+"</span>"+
            barHtml(pct(v,maxima[label]||seq[seq.length-1]))+
            '<span class="viz-level-val">'+v+"</span></div>";
        }).join("")+
        '<p class="viz-legend"><span><i></i>'+esc(label)+' Lv1 → MAX: '+seq[0]+" → "+seq[seq.length-1]+
        " (+"+gain+")</span><span>Barra = % do teto do banco</span></p></div>";
      t.insertAdjacentHTML("afterend",html);
    });
  }
  var resTables=qsa("table.mini-table.res:not([data-viz])",root);
  if(resTables.length){
    var maxAbs=1;
    qsa("table.mini-table.res .res-line",document).forEach(function(td){
      var v=Math.abs(num(td.textContent));if(isFinite(v))maxAbs=Math.max(maxAbs,v);
    });
    resTables.forEach(function(t){
      t.dataset.viz="1";
      qsa(".res-line",t).forEach(function(td){
        var v=num(td.textContent);if(!isFinite(v))return;
        var w=Math.abs(v)/maxAbs*50;
        td.insertAdjacentHTML("beforeend",
          '<span class="viz-diverge" aria-hidden="true"><i class="'+(v<0?"neg":"pos")+
          '" style="width:'+w.toFixed(1)+'%"></i></span>');
      });
      t.insertAdjacentHTML("afterend",
        '<p class="viz-legend"><span><i style="--entity-accent:var(--viz-bad)"></i>Fraqueza</span>'+
        '<span><i style="--entity-accent:var(--viz-good)"></i>Resistência</span><span>Centro = 0</span></p>');
    });
  }
}
enhanceEquipment();
["weaponRows","armorRows","armorOut"].forEach(function(id){
  var el=$(id);if(!el)return;
  new MutationObserver(debounce(function(){enhanceEquipment(el);fitAll();},80))
    .observe(el,{childList:true,subtree:true});
});

/* ---------- Chefes: duelo de tendency e fraqueza em chips grandes ---------- */
function enhanceBosses(){
  qsa("#bossRows > tr").forEach(function(tr){
    if(tr.dataset.viz)return;tr.dataset.viz="1";
    var lines=qsa(".loc-lines li",tr);
    var tend="",contra="";
    lines.forEach(function(li){
      var k=li.querySelector(".ll-k"),v=li.querySelector(".ll-v");
      if(!k||!v)return;
      if(k.textContent.trim()==="Tendency")tend=v.textContent.trim();
      if(k.textContent.trim()==="Contra")contra=v.textContent.trim();
    });
    var cell=qsa("td",tr)[2];if(!cell||!tend)return;
    var tendTypes=["Power","Speed","Technical"].filter(function(t){return tend.indexOf(t)>-1;});
    var contraTypes=["Power","Speed","Technical"].filter(function(t){return contra.indexOf(t)>-1;});
    function chip(t){return '<span class="viz-seal">'+(window.__mhsTendIco?window.__mhsTendIco(t):"")+t+"</span>";}
    cell.insertAdjacentHTML("beforeend",'<div class="viz-boss-duel" aria-label="Leitura do Head-to-Head">'+
      (tendTypes.length?tendTypes.map(chip).join(""):'<span class="viz-seal miss">'+esc(tend)+"</span>")+
      '<span class="arrow">→ responda com</span>'+
      (contraTypes.length?contraTypes.map(chip).join(""):'<span class="viz-seal">'+esc(contra)+"</span>")+"</div>");
  });
}
enhanceBosses();
if($("bossRows"))new MutationObserver(debounce(enhanceBosses,80)).observe($("bossRows"),{childList:true});

/* ---------- Prayer Pot: magnitude, duração e custo em barras ---------- */
function enhancePrayer(){
  var sec=$("prayer-pot");if(!sec||sec.dataset.viz)return;sec.dataset.viz="1";
  var head=sec.querySelector(".sec-head");
  if(head){
    var board=document.createElement("div");board.className="viz-scoreboard";
    board.innerHTML=scoreHtml("Opções de Pray",4,"de 0z a 10.000z","prayer-pot")+
      scoreHtml("Charms",13,"um efeito por vez","charm")+
      scoreHtml("Timer do Charm","30 min","pausa em batalha e menu","clock")+
      scoreHtml("Pray máximo","+20% EXP","99 min · dano +15%","gauge");
    head.insertAdjacentElement("afterend",board);
  }
  qsa(".prayer-pray tbody tr",sec).forEach(function(tr){
    var cells=qsa("td",tr);if(cells.length<4)return;
    var dur=num(cells[2].textContent),effect=cells[3].textContent;
    var exp=effect.match(/EXP[^+]*\+(\d+)%/);
    if(isFinite(dur)&&dur>0)cells[2].insertAdjacentHTML("beforeend",
      '<div class="viz-cellbar">'+barHtml(pct(dur,99))+"</div>");
    if(exp)cells[3].insertAdjacentHTML("beforeend",
      meterHtml("EXP",parseInt(exp[1],10),20,"gauge"));
  });
  qsa(".prayer-charms tbody tr",sec).forEach(function(tr){
    var cells=qsa("td",tr);if(cells.length<4)return;
    var name=cells[0].textContent,eff=cells[1].textContent,mag=cells[2].textContent;
    var kind=/EXP/.test(eff)?"exp":/Preço|venda/.test(eff)?"comercio":
      /Dano|Kinship|HP/.test(eff)?"combate":"farm";
    tr.dataset.kind=kind;
    var m=mag.match(/([+−-])\s*(\d+)%/);
    if(m){
      var v=parseInt(m[2],10)*(m[1]==="+"?1:-1);
      cells[2].insertAdjacentHTML("beforeend",
        '<div class="viz-cellbar"><span class="viz-diverge" aria-hidden="true"><i class="'+
        (v<0?"neg":"pos")+'" style="width:'+(Math.abs(v)/200*50).toFixed(1)+'%"></i></span></div>');
    }
    var dur=num(cells[3].textContent);
    if(isFinite(dur))cells[3].insertAdjacentHTML("beforeend",
      '<div class="viz-cellbar">'+barHtml(pct(dur,30))+"</div>");
  });
}
enhancePrayer();

/* ---------- Progresso por categoria/grupo/região ---------- */
function groupMeters(containerSel,groupSel,itemSel,doneSel,label){
  qsa(containerSel+" "+groupSel).forEach(function(group){
    var items=qsa(itemSel,group);if(!items.length)return;
    var done=items.filter(function(i){return i.matches(doneSel)||i.querySelector(doneSel);}).length;
    var old=group.querySelector(":scope > .viz-group-meter");
    var html=meterHtml(label,done,items.length,"gauge",done===items.length?"good":"");
    var sig=done+"/"+items.length;
    if(old){if(old.dataset.sig!==sig){old.dataset.sig=sig;old.innerHTML=html;}}
    else{
      var div=document.createElement("div");div.className="viz-group-meter";div.dataset.sig=sig;div.innerHTML=html;
      var head=group.querySelector("h3,h4,.poogie-group-head");
      if(head)head.insertAdjacentElement("afterend",div);else group.insertBefore(div,group.firstChild);
    }
  });
}
function refreshGroupMeters(){
  groupMeters("#checklist",".check-cat","input[type=checkbox]","input:checked","Categoria");
  groupMeters("#poogieList",".poogie-group",".poogie-row",".poogie-row.done","Região");
}
refreshGroupMeters();
document.addEventListener("change",debounce(refreshGroupMeters,80));
["checklist","poogieList"].forEach(function(id){
  var el=$(id);if(el)new MutationObserver(debounce(refreshGroupMeters,100)).observe(el,{childList:true,subtree:true});
});

/* ---------- Time, Genes e mapa: placar de cobertura ---------- */
function enhanceCoverage(){
  var out=$("teamOut");
  if(out){
    var sig=qsa("#teamGrid select").map(function(s){return s.value;}).join("|")+"#"+
      qsa(".chip-row span.have",out).length+"/"+qsa(".chip-row span.miss",out).length;
    if(out.dataset.vizSig!==sig){
      out.dataset.vizSig=sig;
      qsa(".viz-scoreboard",out).forEach(function(n){n.remove();});
    }else if(out.querySelector(".viz-scoreboard")){
      /* placar já sincronizado */
    }
  }
  if(out&&!out.querySelector(".viz-scoreboard")){
    var filled=qsa("#teamGrid select").filter(function(s){return s.value;}).length;
    var have=qsa(".chip-row span.have",out).length,miss=qsa(".chip-row span.miss",out).length;
    var board=document.createElement("div");board.className="viz-scoreboard";
    board.innerHTML=scoreHtml("Slots",filled+" / 6","Monsties escolhidos","people")+
      '<div class="viz-score"><span class="viz-score-k">'+ico("gauge")+'Cobertura</span>'+
      (filled?meterHtml("Chips cobertos",have,have+miss||1,"check")
             :meterHtml("Slots preenchidos",0,6,"people"))+"</div>"+
      (filled?scoreHtml("Faltas",miss,miss?"veja os chips tracejados":"cobertura completa","target")
             :scoreHtml("Faltas","—","escolha o primeiro Monstie","target"));
    out.insertBefore(board,out.firstChild);
  }
  var plan=$("planBingo");
  if(plan&&plan.textContent){
    var psig=plan.textContent;
    if(plan.dataset.vizSig!==psig){
      plan.dataset.vizSig=psig;
      qsa(".viz-plan-meter",plan.parentNode).forEach(function(n){n.remove();});
    }
  }
  if(plan&&plan.textContent&&!plan.parentNode.querySelector(".viz-plan-meter")){
    var lines=(plan.textContent.match(/Bingo/g)||[]).length;
    var div=document.createElement("div");div.className="viz-plan-meter";
    div.innerHTML=meterHtml("Linhas de Bingo citadas",Math.min(lines,8),8,"leaf");
    plan.insertAdjacentElement("afterend",div);
  }
}
enhanceCoverage();
["teamOut","planBingo"].forEach(function(id){
  var el=$(id);if(el)new MutationObserver(debounce(function(){
    enhanceCoverage();fitAll();
  },100)).observe(el,{childList:true,subtree:true,characterData:true});
});
(function(){
  var btns=qsa(".map-btns button");
  var colors=["#69a83c","#7fb3e8","#e0aa4e","#2e7d32","#d9a441","#b23a48","#c1441c","#2563a8","#1d7fa8","#8a7ad6","#7b3f98"];
  btns.forEach(function(b,i){b.style.setProperty("--entity-accent",colors[i%colors.length]);});
  var wrap=document.querySelector(".map-wrap");
  if(wrap&&!wrap.querySelector(".viz-map-legend")){
    var legend=document.createElement("p");legend.className="viz-legend viz-map-legend";
    legend.innerHTML="<span>Cor da borda = região, na ordem da rota:</span>"+
      btns.map(function(b,i){
        return '<span><i style="--entity-accent:'+colors[i%colors.length]+'"></i>'+
          esc(b.textContent.replace(/\s+/g," ").trim())+"</span>";
      }).join("");
    wrap.insertAdjacentElement("afterend",legend);
  }
})();

/* Treinador: ícones grandes nos comandos */
qsa(".atk").forEach(function(btn){
  if(btn.querySelector(".ui-ico"))return;
  var type=btn.dataset.atk==="tech"?"Technical":btn.dataset.atk==="power"?"Power":"Speed";
  btn.insertAdjacentHTML("afterbegin",window.__mhsTendIco?window.__mhsTendIco(type):"");
});

/* Ajuste final depois que os bancos preguiçosos montarem */
setTimeout(function(){enhanceMonsties();enhanceEquipment();enhanceBosses();enhanceControls();syncActiveStage();},700);
setTimeout(function(){enhanceEquipment();enhanceControls();fitAll();},2200);
})();
