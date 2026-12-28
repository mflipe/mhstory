
(function(){
"use strict";
function $(id){return document.getElementById(id);}
window.__mhs2={store:store,esc:esc,$:$};

/* ---------- Modo spoiler global persistente ---------- */
var spoilerBtn=$("spoilerBtn"),spoilerStatus=$("spoilerStatus");
var spoilerSafe=store("mhs-spoiler-mode-v1");
spoilerSafe=spoilerSafe===null?true:!!spoilerSafe;
function applySpoiler(safe,announce){
  spoilerSafe=!!safe;
  document.body.classList.toggle("spoiler-safe",spoilerSafe);
  document.body.classList.toggle("spoiler-show",!spoilerSafe);
  document.querySelectorAll("details.spoiler").forEach(function(d){d.open=!spoilerSafe;});
  document.querySelectorAll("[data-spoiler-toggle]").forEach(function(b){
    b.setAttribute("aria-pressed",String(spoilerSafe));
    b.textContent=b.dataset.short?(spoilerSafe?"Sem spoilers: ligado":"Com spoilers: ligado"):(spoilerSafe?"Modo sem spoilers: ligado":"Modo com spoilers: ligado");
  });
  spoilerStatus.textContent=spoilerSafe?
    "Spoilers ocultos. A escolha fica salva neste navegador.":
    "Spoilers visíveis. A escolha fica salva neste navegador.";
  store("mhs-spoiler-mode-v1",spoilerSafe);
  var gr=$("globalResults"); if(gr)gr.innerHTML="";
  if(window.__questFilter)window.__questFilter();
  if(window.__equipmentFilter)window.__equipmentFilter();
  /* multipágina: alternar spoiler não muda de página */
}
spoilerBtn.addEventListener("click",function(){applySpoiler(!spoilerSafe,true);});
document.querySelectorAll("details.spoiler").forEach(function(d){
  d.addEventListener("toggle",function(){
    if(spoilerSafe&&d.open){
      d.open=false;
      spoilerStatus.textContent="Spoilers ocultos. Desligue no botão do topo para abrir.";
    }
  });
});
applySpoiler(spoilerSafe,false);
window.__applySpoiler=applySpoiler;
window.__spoilerSafe=function(){return spoilerSafe;};

/* ---------- Índice de leitura, progresso, atalhos, voltar ao topo ---------- */
var sections=[].slice.call(document.querySelectorAll("main section[id]"));
var drawer=$("readingDrawer"),scrim=$("drawerScrim"),drawerOpen=$("drawerOpen"),drawerClose=$("drawerClose"),drawerIndex=$("drawerIndex");
var lastFocus=null;
sections.forEach(function(sec,i){
  var h=sec.querySelector("h2"),k=sec.querySelector(".kicker");
  var no=k?k.textContent.split("·")[0].trim():String(i+1);
  var li=document.createElement("li"),a=document.createElement("a");
  var pgEl=sec.closest(".page");a.href="#/"+(pgEl?pgEl.id.replace(/^page-/,""):"inicio")+"/"+sec.id;a.dataset.section=sec.id;
  a.innerHTML="<span></span><em></em>";
  a.querySelector("span").textContent=no;
  a.querySelector("em").textContent=h?h.textContent.trim():sec.id;
  a.querySelector("em").style.fontStyle="normal";
  a.addEventListener("click",function(){closeDrawer(false);});
  li.appendChild(a);drawerIndex.appendChild(li);
});
function openDrawer(invoker){
  lastFocus=(invoker&&invoker.focus)?invoker:document.activeElement;
  drawer.hidden=false;scrim.hidden=false;
  drawerOpen.setAttribute("aria-expanded","true");
  updateReading();
  drawerClose.focus();
}
function closeDrawer(restore){
  drawer.hidden=true;scrim.hidden=true;
  drawerOpen.setAttribute("aria-expanded","false");
  if(restore!==false&&lastFocus&&lastFocus.focus)lastFocus.focus();
}
drawerOpen.addEventListener("click",function(){openDrawer(drawerOpen);});
window.__openDrawer=openDrawer;window.__closeDrawer=closeDrawer;
drawerClose.addEventListener("click",function(){closeDrawer(true);});
scrim.addEventListener("click",function(){closeDrawer(true);});
drawer.addEventListener("keydown",function(e){
  if(e.key==="Escape"){e.preventDefault();closeDrawer(true);return;}
  if(e.key!=="Tab")return;
  var focusables=[].slice.call(drawer.querySelectorAll("a[href],button:not([disabled])"));
  if(!focusables.length)return;
  var first=focusables[0],last=focusables[focusables.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
});
var progressFill=$("readingProgressFill"),progressText=$("readingProgressText"),backTop=$("backTop");
function currentSectionIndex(){
  var y=window.scrollY+180,idx=0;
  sections.forEach(function(sec,i){if(sec.offsetParent!==null&&sec.offsetTop<=y)idx=i;});
  return idx;
}
function updateReading(){
  var max=document.documentElement.scrollHeight-window.innerHeight;
  var pct=max>0?Math.min(100,Math.max(0,Math.round(window.scrollY/max*100))):100;
  progressFill.style.width=pct+"%";
  progressText.textContent="Progresso de leitura: "+pct+"%";
  backTop.hidden=window.scrollY<700;
  var idx=currentSectionIndex();
  var visBlock=document.querySelector(".page:not([hidden]) [data-block]:not([hidden])");
  var curId=visBlock?visBlock.dataset.block:(sections[idx]?sections[idx].id:null);
  drawerIndex.querySelectorAll("a[data-section]").forEach(function(a){
    if(a.dataset.section===curId)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");
  });
}
var ticking=false;
window.addEventListener("scroll",function(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(function(){updateReading();ticking=false;});
},{passive:true});
window.addEventListener("resize",updateReading);
updateReading();
backTop.addEventListener("click",function(){window.scrollTo({top:0,behavior:window.scrollY>window.innerHeight*2.5?"auto":"smooth"});});
function isTyping(el){
  return el&&(el.tagName==="INPUT"||el.tagName==="TEXTAREA"||el.tagName==="SELECT"||el.isContentEditable);
}
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&!drawer.hidden){closeDrawer(true);return;}
  if(isTyping(document.activeElement))return;
  if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();if(window.__openSearch)window.__openSearch(null);else{$("globalSearch").focus();$("globalSearch").select();}return;
  }
  var dir=0;
  if(e.key==="]"||(e.altKey&&e.key==="ArrowDown"))dir=1;
  if(e.key==="["||(e.altKey&&e.key==="ArrowUp"))dir=-1;
  if(dir){
    e.preventDefault();
    if(window.__mhsStepSection)window.__mhsStepSection(dir);
  }
});

/* ---------- Impressão: abrir Q&A não-spoiler, respeitar modo spoiler ---------- */
var printOpened=[];
window.addEventListener("beforeprint",function(){
  printOpened=[];
  document.querySelectorAll("details.qa").forEach(function(d){
    if(!d.open){d.open=true;printOpened.push(d);}
  });
});
window.addEventListener("afterprint",function(){
  printOpened.forEach(function(d){d.open=false;});printOpened=[];
});
})();
(function(){
"use strict";
var $=window.__mhs2.$;
function norm(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
var rows=[];
function add(type,name,region,unlock,objective,reward,spoiler){
  rows.push({type:type,name:name,region:region,unlock:unlock,objective:objective,reward:reward,spoiler:!!spoiler});
}
/* Main Quests: ordem/fase verificadas; recompensa fixa não confirmada nas fontes abertas. */
var MAIN=[
["1 Year Later","Hakum / Pondry","Retomar a vida em Hakum depois do prólogo e preparar o Rite of Kinship.","Progresso da história"],
["A Rider's Trial","Hakum / Pondry","Passar pelo trial em Mt. Pondry Caves.","Kinship Stone e título de Rider"],
["All In One Basket","Hakum / Pondry","Aprender a pegar um Egg em Monster Den e chocar um Monstie.","Primeiro Monstie e uso do Stable"],
["My First Combo","Hakum / Pondry","Tutorial de Combine com ingredientes de campo.","Combine liberado"],
["Chasing the Blue Bear","Hakum / Pondry","Seguir o Arzuros até Whistill Forest e enfrentar o blighted.","Progresso da história"],
["Cheval and Lilia","Hakum / Pondry","Reencontrar Cheval e Lilia e ver os rumos de cada um.","Progresso da história"],
["Yian Kut-Who?","Hakum / Pondry","Enfrentar o Yian Kut-Ku e consolidar o Head-to-Head.","Progresso da história"],
["A Catavan Quandary","Hakum / Pondry","Resolver o problema do Catavan.","Catavan / viagem rápida"],
["The Forbidden Land","Darj","Deixar Pondry Hills rumo à região de neve.","Nova região: Darj Snowfields"],
["The Mountain Hermit","Darj","Procurar o eremita nas montanhas de Darj.","Progresso da história"],
["The Mysterious Rider","Darj","Encontrar a Rider misteriosa de Darj.","Progresso da história"],
["A Barioth Leads the Way","Darj","Seguir o Barioth pela neve.","Progresso da história"],
["Avinia's Test","Darj","Passar pelo teste de Avinia.","Progresso da história"],
["The Darj Rock Baths","Darj","Chegar a Darj Rock Baths e recolher informações.","Novo settlement de apoio"],
["A Monstrous Riddle","Darj","Resolver o enigma ligado aos Genes.","Rite of Channeling"],
["Through Wintertide Tunnel","Darj","Atravessar Wintertide Tunnel.","Saída de Darj para Perennial Pass"],
["Arrival in Gildegaran!","Gildegaran / Monsonne","Chegar à cidade dos Hunters e conhecer Guild e Royal Scriveners.","Gildegaran, Smithy e Subquest Boards urbanos"],
["Majek's Request","Gildegaran / Monsonne","Cumprir o pedido de Majek em Gildegaran.","Progresso da história"],
["Totally Rad 'Shroom Hunt","Gildegaran / Monsonne","Coletar mushrooms para o pedido em Gildegaran/Monsonne.","Progresso da história"],
["Scriveners Request","Gildegaran / Monsonne","Trabalhar com os Royal Scriveners e investigar o Black Blight.","Progresso da história"],
["To Oasum!","Trese / Oasum","Viajar ao acampamento de Oasum, no Trese Desert.","Nova região: Trese Desert"],
["Quicksand Search","Trese / Oasum","Procurar na areia movediça de Trese.","Progresso da história"],
["The Blighted Cephadrome","Trese / Oasum","Enfrentar o Cephadrome blighted.","Progresso da história"],
["The Black Fiend","Trese / Oasum","Confrontar a ameaça do arco do deserto.","Progresso da história"],
["Bring the Water Back!","Trese / Oasum","Restaurar a água de Oasum.","Progresso da história"],
["Rebuilding","Trese / Oasum","Ajudar na reconstrução depois da crise.","Progresso da história"],
["A New Rider","Albarax","Acompanhar Debli e o sonho dele de ser Rider.","Progresso da história"],
["Into the Volcano!","Dovan / Geo-Fulkright","Entrar em Dovan Volcano e chegar a Geo-Fulkright.","Nova região: Dovan Volcano"],
["Odd Rock, Odder Felyne","Dovan / Geo-Fulkright","Investigar a pedra estranha e o Felyne no vulcão.","Progresso da história"],
["Big Barrel Bombs","Dovan / Geo-Fulkright","Usar Big Barrel Bombs para abrir caminho nas minas.","Progresso da história"],
["Escape from Lava Cave!","Dovan / Geo-Fulkright","Escapar da Lava Cave.","Progresso da história"],
["Debli and the Fake Stone","Dovan / Geo-Fulkright","Confrontar o esquema das Kinship Stones falsas.","Progresso da história"],
["The Numbers","Dovan / Geo-Fulkright","Investigar o laboratório de Manelger.","Progresso da história"],
["Doctor Showdown!","Dovan / Geo-Fulkright","Confrontar o Dr. Manelger.","Progresso da história"],
["Chase the Assistant!","Dovan / Geo-Fulkright","Perseguir a assistente de Manelger.","Progresso da história"],
["Onward to Felyne Island!","Koapni","Viajar para Koapni Village.","Nova região: Koapni Village"],
["A Rolling Plan","Koapni","Executar o plano dos Felynes em Koapni.","Progresso da história"],
["The Creeping Blight","Koapni","Investigar o avanço do Black Blight perto de Koapni/Naubaka.","Progresso da história"],
["Save Pansy!","Naubaka","Resgatar Pansy.","Progresso da história"],
["A World in Danger","Reta final","Responder à crise global do Black Blight.","Progresso da história"],
["The White Dragon","Reta final","Procurar a lenda e o Egg do White Dragon.","Progresso da história"],
["Protect the Kinship Ore!","Reta final","Proteger o Kinship Ore atacado.","Progresso da história"],
["Hakum Village Kinship Ore","Reta final","Voltar a Hakum e lidar com o Kinship Ore da vila.","Progresso da história"],
["Two Kinship Ores","Reta final","Lidar com dois Kinship Ores contaminados.","Progresso da história"],
["A Letter from Lilia","Reta final","Ler a carta de Lilia e seguir a pista.","Progresso da história"],
["The Source of the Problem","Reta final","Ir à fonte do Black Blight.","Progresso da história"],
["Chase after Cheval!","Reta final","Perseguir Cheval.","Progresso da história"],
["The Black Dread","Reta final","Enfrentar a ameaça final do Black Blight.","Progresso da história"],
["Return the Kinship Stone!","Reta final","Encerrar a crise e concluir a história principal.","Postgame liberado"]
];
MAIN.forEach(function(q,i){
  add("Main Quest",(i+1)+". "+q[0],q[1],"Sequência principal · fase: "+q[1],q[2],q[3]+" · EXP/Zenny/item fixos não confirmados nas fontes abertas.",i>=39);
});
/* Villager Subquests: localização/dificuldade/recompensa do Game8; objetivo só quando verificado. */
var UNKNOWN_OBJ="Objetivo exato não confirmado nas fontes abertas — confira no balão azul ou no Subquest Board.";
var KNOWN_OBJ={
"A Spoonful of Sugar":"Entregar 2 Bitterbugs de Pondry Hills.",
"Mellow Mushroom":"Entregar 1 Unique Mushroom de Pondry Hills.",
"Big Big Sushifish":"Entregar 3 Sushifish de Pondry Hills.",
"Meat and Greet":"Entregar 5 Raw Meat.",
"Enigma of the Egg":"Mostrar um Herbivore Egg ao cliente.",
"Over? Easy!":"Mostrar um Fanged Beast Egg ao cliente.",
"Living on the Edge":"Abater 5 Bullfango em Whistill Forest.",
"Rider Reports 1":"Abater The Cunning Raptor em Pondry Hills, perto da antiga mina.",
"Rider Reports 2":"Abater The Wily Bird (Blue Yian Kut-Ku) em Pondry Hills.",
"Riddling Rebus":"Responder ao quiz final do Catechizing Felyne em Hakum Village.",
"Vicious Vultures":"Abater 6 Zamite em Darj Snowfields.",
"Back in the Water":"Abater The Shapeshifter perto de Wintertide Tunnel.",
"A Cooling Crystal":"Entregar 5 Ice Crystals de Darj Snowfields.",
"Welcoming Lights":"Entregar 2 Flashbugs de Darj Snowfields."
};
var VILLAGER=[
["Hakum Village","Hakum / Pondry","A Spoonful of Sugar|1|30 EXP · 750 Zenny · Demondrug ×1;Big Big Sushifish|1|30 EXP · 750 Zenny · Carpenterbug ×1;Blue Sky King|5|3000 EXP · 5500 Zenny · Healer's Comp V.4 ×1;Eggscellent|5|3000 EXP · 5000 Zenny · Strength Nutriment ×1, Defense Nutriment ×1;Enigma of the Egg|1|200 EXP · 900 Zenny · S&S: Guard ×1;Fresh Trials 1|6|4500 EXP · 8000 Zenny · Grt Sword: Ground ×1;Fresh Trials 2 (+)|7|8000 EXP · 10000 Zenny · Finding Charm ×3;Fresh Trials 3 (+)|7|10000 EXP · 15000 Zenny · Hunter's Life: Wint ×1;Fresh Trials 4 (+)|7|5000 EXP · 12500 Zenny · Fly Wyv Stim ×2;Living on the Edge|1|50 EXP · 1000 Zenny · Potion ×3;Meat and Greet|1|50 EXP · 10 Zenny · Silver Cricket ×3;Mellow Mushroom|1|50 EXP · 200 Zenny · Vital Essence ×1;Natural Blessings|1|50 EXP · 800 Zenny · Lifesoot ×2;Nearing Menace (+)|7|20000 EXP · 30000 Zenny · Universal Stim ×3, Deviljho Outfit ×1;Over? Easy!|1|200 EXP · 900 Zenny · Delicious Recipes ×1;Quid Pro Quo|1|30 EXP · 800 Zenny · Grt Sword: Sweep ×1;Riddling Rebus|5|2000 EXP · 5000 Zenny · Bottle Cap ×3;Rider Reports 1|1|80 EXP · 1200 Zenny · Raw Meat Sushi ×10;Rider Reports 2|1|200 EXP · 1500 Zenny · S&S: Bash ×1;Rider Reports 3|4|800 EXP · 7000 Zenny · Great Sword: Ice ×1;Running Free|3|1000 EXP · 4000 Zenny · GS: Last Stand ×1;The Next Generation|5|3000 EXP · 5000 Zenny · Mounting Charm ×3;Walking on Eggshells|4|1500 EXP · 3200 Zenny · Finding Charm ×2"],
["Koapni Village","Koapni","A Bone to Pick|5|1000 EXP · 4000 Zenny · Pawprint Stamp ×3;A Rider's Pride|7|20000 EXP · 1000 Zenny · Defense Nutriment ×5;Ash in the Wind|5|3000 EXP · 5000 Zenny · Vitality Nutriment ×1;Avinia's Memento 1|5|3000 EXP · 10000 Zenny · Recognition Letter ×1;Avinia's Memento 2|5|3000 EXP · 10000 Zenny · Fly Wyv Stim ×1;Confounding Queries|5|1200 EXP · 4000 Zenny · Lucky Charm ×3;Debli's Ambition|5|5000 EXP · 10000 Zenny · Obituary Armor ×1;Friends Fur Life|5|1500 EXP · 4500 Zenny · Bottle Cap ×3;Garuga Gangster|6|4500 EXP · 8000 Zenny · S&S: Rise ×1;Monkeying Around|5|2000 EXP · 8000 Zenny · HH: Fortepiano ×1;No Water Sports!|6|3000 EXP · 8000 Zenny · Recognition Letter ×1;Raging Charge|5|1500 EXP · 4500 Zenny · Hunter's Life: Smr ×1;Sparkling Crickets|5|1000 EXP · 3000 Zenny · Recognition Letter ×1;Surf and Turf (+)|7|10000 EXP · 15000 Zenny · Ancient Panacea ×1;Violet Venom|5|2500 EXP · 5000 Zenny · Group Healing Int ×1;Was it a Dream? (+)|7|15000 EXP · 20000 Zenny · Eld Drgn Stim ×1, B Chrleader Outfit ×1"],
["Gildegaran","Gildegaran / Monsonne","A Royal Pain|3|800 EXP · 1800 Zenny · Piquant Recipes ×1;Between Jobs|5|1000 EXP · 3000 Zenny · Royal Recipes ×1;Chartreuse Shade|5|3000 EXP · 6000 Zenny · GS: Thunder ×1;Flummoxing Felyne|3|800 EXP · 1800 Zenny · S&S: Saver ×1;Glacial Drift|6|5000 EXP · 9000 Zenny · Hammer: Finisher ×1;Ludroth Habitat|3|500 EXP · 1800 Zenny · Bottle Cap ×1;Reverto's Teacher|4|5000 EXP · 10000 Zenny · Grt Sword: Water ×1;Secret to a Long Life|5|1000 EXP · 2000 Zenny · Bottle Cap ×2;Secret to Well-being|3|500 EXP · 1800 Zenny · Warm and Healthy ×1;Slick and Sticky|5|1000 EXP · 3000 Zenny · Buying Charm ×2;Smash or Smoosh?|3|500 EXP · 3000 Zenny · Hammer: Cry ×1;Trouble on Celion|6|4000 EXP · 8000 Zenny · Vitality Nutriment ×2;Vibrant Lovelight|4|2000 EXP · 4000 Zenny · Tracking Charm ×1"],
["Albarax","Albarax","A Crumpled Horn|3|1200 EXP · 4000 Zenny · Hunter's Life: Spr ×1;A Rider's Oath|7|20000 EXP · 10000 Zenny · Strength Nutriment ×5, Azure King's Outfit ×1;Climactic Showdown|5|2000 EXP · 5000 Zenny · Hammer: Surge ×1;Desert Predator|3|800 EXP · 2000 Zenny · Toughness Meat ×5;History Repeating (+)|7|10000 EXP · 15000 Zenny · Strength Nutriment ×3;How Hardheaded?|3|500 EXP · 3000 Zenny · S&S: Paralysis ×1;Mighty Machalite|3|400 EXP · 1000 Zenny · Healer's Comp V.2 ×1;Oasis Revival|3|1000 EXP · 8000 Zenny · Bottle Cap ×5;Purrplexing Puzzles|3|1200 EXP · 3200 Zenny · Cool and Healthy ×1;Sands of Time (+)|7|5000 EXP · 12500 Zenny · Recovery Charm ×3, Selling Charm ×3;The Troubled Sons|3|1500 EXP · 1500 Zenny · Gathering Charm ×1"],
["Darj Rock Baths","Darj","A Cooling Crystal|2|300 EXP · 1200 Zenny · Essence Vitale ×1;Back in the Water|2|400 EXP · 2500 Zenny · Grt Sword: Focus ×1;Vicious Vultures|2|300 EXP · 1200 Zenny · Scrummy Recipes ×1;Welcoming Lights|2|300 EXP · 1000 Zenny · Bottle Cap ×1"],
["Darj Mountain Cabins","Darj","Riddle Me This 1|3|300 EXP · 1200 Zenny · Hunting Horn: Trio ×1;Riddle Me This 2|3|500 EXP · 1800 Zenny · HH: Da Capo ×1;Riddle Me This 3|3|1000 EXP · 1800 Zenny · Defense Nutriment ×2;Riddle Me This 4|4|2000 EXP · 3200 Zenny · S&S: Burn ×1;Riddle Me This 5|4|3000 EXP · 3200 Zenny · Hammer: Spin ×1;Riddle Me This 6|4|4000 EXP · 5000 Zenny · HH: Dissonanza ×1;Riddle Me This 7|4|5000 EXP · 5000 Zenny · Grt Sword: Mighty ×1;Riddle Me This 8|4|4500 EXP · 6000 Zenny · Hnting Hrn: Finale ×1;Riddle Me This 9|4|8000 EXP · 10000 Zenny · Reverse Nutriment ×1"],
["Hall of Scriveners","Gildegaran / Monsonne","Down Deep|7|10000 EXP · 12500 Zenny · Commendation ×1, Ancient Panacea ×1;Eye of the Storm (+)|7|15000 EXP · 20000 Zenny · Adamant Charm ×3, Lucky Charm ×3;Infernal Emperor (+)|7|10000 EXP · 15000 Zenny · Group Healing Adv ×1;Simone's Past|4|5000 EXP · 10000 Zenny · Trap Tool ×20;Spooky Stories (+)|7|8000 EXP · 10000 Zenny · Vitality Nutriment ×3"],
["Hunter's Guild","Gildegaran / Monsonne","A Friend...In Need?|5|2500 EXP · 4000 Zenny · Gathering Charm ×3;A Haughty Queen|5|1500 EXP · 5000 Zenny · Bumblepumpkin ×1;Clamorous C. Peco|5|2500 EXP · 5000 Zenny · S&S: Slash ×1;Dance to my Tuna|3|500 EXP · 1800 Zenny · Healer's Comp V.1 ×1;Following Dreams 1|3|400 EXP · 1500 Zenny · Yellow Rider Outfit ×1;Following Dreams 2|3|400 EXP · 1800 Zenny · Poindexter's Outfit ×1;Following Dreams 3|3|400 EXP · 3200 Zenny · Cheerleader Outfit ×1;Following Dreams 4|3|400 EXP · 4000 Zenny · Flu Mask Outfit ×1;Following Dreams 5|3|400 EXP · 5000 Zenny · Bandaged Outfit ×1;Following Dreams 6|3|400 EXP · 6000 Zenny · Red Rider's Outfit ×1;Lord of the Sands|3|800 EXP · 2200 Zenny · S&S: Shield ×1;Purple Poisoner|5|3000 EXP · 5000 Zenny · HH: Ritardando ×1;Rubicund Rapscallion|3|800 EXP · 1800 Zenny · Group Healing 101 ×1;Sakura Challenge|3|1500 EXP · 3000 Zenny · Magia Charm ×1;Storm A-Comin'!|6|5000 EXP · 8500 Zenny · Guild Knight Armor ×1;The Emerald Ape|5|2500 EXP · 5500 Zenny · Hunter's Life: Fall ×1;The Spice of Life|4|2000 EXP · 3000 Zenny · S&S: Dance ×1;Underworld Tyrant|6|5000 EXP · 9000 Zenny · Strength Nutriment ×2, G Chrleader Outfit ×1;Up High (+)|7|10000 EXP · 12500 Zenny · Recognition Letter ×3"],
["Oasum","Trese / Oasum","Blazing Inferno|5|3000 EXP · 6000 Zenny · Recognition Letter ×1;Bug Exterminator|4|800 EXP · 6000 Zenny · Vitality Nutriment ×3;Fruits of the Desert|3|500 EXP · 1000 Zenny · Mega Potions ×1;Let's Get Hot!|3|500 EXP · 3000 Zenny · Strength Nutriment ×2;Let's Get Hot!!|4|800 EXP · 5000 Zenny · Great Sword: Fire ×1;Neopteron Swatting|3|500 EXP · 1500 Zenny · S&S: Poison ×1;Toxic Toadstool|3|500 EXP · 1200 Zenny · Boom Boom Book ×1"],
["Geo-Fulkright","Dovan / Geo-Fulkright","A Fiery Light|4|1000 EXP · 3200 Zenny · HH: Crescendo ×1;A Rider's Resolve|7|20000 EXP · 10000 Zenny · Vitality Nutriment ×5;Broth From The Past|5|1500 EXP · 4000 Zenny · Bottle Cap ×2;Dragon Felling|4|600 EXP · 2800 Zenny · Healer's Comp V.3 ×1;From Dark Depths|4|3000 EXP · 5000 Zenny · HH: Morendo ×1;Out of Your Shell|4|1000 EXP · 6000 Zenny · Lavish Recipes ×1;Rise Again (+)|7|15000 EXP · 20000 Zenny · Might Charm ×3, Tracking Charm ×3;Roaring Pike Wyvern|5|2500 EXP · 5000 Zenny · Grt Sword: Dragon ×1;Solid as a Rock|5|2000 EXP · 4000 Zenny · Recognition Letter ×1;Source of Might|4|800 EXP · 3000 Zenny · Hammer: Peak ×1;The Crimson Pike (+)|7|10000 EXP · 15000 Zenny · Defense Nutriment ×3;Uroktor Hunting|4|1500 EXP · 3000 Zenny · Assassin's Qtly ×1"]
];
VILLAGER.forEach(function(group){
  group[2].split(";").forEach(function(line){
    var f=line.split("|");
    add("Villager Subquest",f[0],group[1],"Cliente em "+group[0]+" · dificuldade "+"★".repeat(+f[1])+" · aparece com progresso/star level; gatilho exato não confirmado.",KNOWN_OBJ[f[0]]||UNKNOWN_OBJ,f[2]);
  });
});
/* Normal Subquests: objetivos do TheGamer/Monster Hunter Wiki; EXP só onde o Game8 confirma. */
var NORMAL=[
["Hakum / Pondry","Rolling Panic","Abater 5 Konchu (Yellow) em Mt. Pondry Caves.","50 EXP · 400 Zenny · Binoculars ×3"],
["Hakum / Pondry","Blue Enemy of Love","Abater um Velocidrome em Pondry Hills.","30 EXP · 500 Zenny · Sonic Bomb ×1"],
["Hakum / Pondry","The Honey Guard","Abater um Arzuros em Pondry Hills.","600 Zenny · Honey ×3 · EXP não confirmado na fonte"],
["Hakum / Pondry","Call of the Kut-Ku","Abater um Yian Kut-Ku em Pondry Hills.","700 Zenny · Potion ×2 · EXP não confirmado na fonte"],
["Hakum / Pondry","Hermitaur Repelling","Abater 5 Hermitaur em Pondry Hills.","50 EXP · 400 Zenny · Whetstone ×3"],
["Hakum / Pondry","Blue Menace","Abater 7 Velociprey em Pondry Hills.","50 EXP · 500 Zenny · Smoke Bomb ×2"],
["Hakum / Pondry","Burn Medicine Run","Entregar 3 Aloe Leaves.","120 Zenny · Herb ×2 · EXP não confirmado na fonte"],
["Hakum / Pondry","I Want to Paint!","Entregar 3 Paintberries.","100 Zenny · Herb ×2 · EXP não confirmado na fonte"],
["Hakum / Pondry","To Pondry Hills!","Entregar commodities de Pondry Hills (5 pts).","400 Zenny · Paw Pass Ticket ×1 · EXP não confirmado na fonte"],
["Darj","Bulldrome? RUN!","Abater um Bulldrome em Darj Snowfields.","600 Zenny · Moxie Gem ×1 · EXP não confirmado na fonte"],
["Darj","Enchanting Ice Show","Abater um Lagombi em Darj Snowfields.","700 Zenny · Hot Mist ×2 · EXP não confirmado na fonte"],
["Darj","Shape-Shifter Shark?","Abater um Zamtrios em Darj Snowfields.","900 Zenny · Demondrug ×1 · EXP não confirmado na fonte"],
["Darj","A Fascinating Khezu","Abater um Khezu em Wintertide Tunnel.","1000 Zenny · Armorskin ×1 · EXP não confirmado na fonte"],
["Darj","Tingling Tongues","Entregar 2 Popo Tongues.","500 Zenny · Mega Potion ×1 · EXP não confirmado na fonte"],
["Darj","Onward to Darj!","Entregar commodities de Darj Snowfields (5 pts).","600 Zenny · Paw Pass Ticket ×1 · EXP não confirmado na fonte"],
["Gildegaran / Monsonne","Altaroth Alert!","Abater 5 Altaroth em Monsonne Plains.","800 Zenny · Poison Knife ×1 · EXP não confirmado na fonte"],
["Gildegaran / Monsonne","Bye-Bye Genprey!","Abater 6 Genprey em Monsonne Plains.","800 Zenny · Anti-para Potion ×2 · EXP não confirmado na fonte"],
["Gildegaran / Monsonne","Clamorous Qurupeco","Abater um Qurupeco em Monsonne Plains.","1000 Zenny · Paintball ×3 · EXP não confirmado na fonte"],
["Gildegaran / Monsonne","A Superior Sponge","Abater um Royal Ludroth na costa de Monsonne Plains.","1000 Zenny · Potion ×3 · EXP não confirmado na fonte"],
["Gildegaran / Monsonne","The Queen's Day Out","Abater uma Rathian em Monsonne Plains.","1200 Zenny · Pitfall Trap ×1 · EXP não confirmado na fonte"],
["Gildegaran / Monsonne","To Monsonne!","Entregar commodities de Monsonne Plains/Trese Desert (5 pts).","800 Zenny · Paw Pass Ticket ×1 · EXP não confirmado na fonte"],
["Babda","Trapped in the Web","Abater uma Nerscylla em Babda Rainforest.","1100 Zenny · Spider Web ×5 · EXP não confirmado na fonte"],
["Babda","Handy Hides","Abater um Gypceros em Babda Rainforest.","1000 Zenny · Vital Essence ×1 · EXP não confirmado na fonte"],
["Babda","Slagothic Chic?","Entregar 5 Slagtoth Hides de Babda Rainforest.","500 Zenny · Paralysis Knife ×1 · EXP não confirmado na fonte"],
["Babda","Onwards to Babda!","Entregar commodities de Babda Rainforest (5 pts).","1000 Zenny · Paw Pass Ticket ×1 · EXP não confirmado na fonte"],
["Trese / Oasum","A Dune-Surfer's Life","Abater 5 Cephalos em Trese Desert.","700 Zenny · Eye Drops ×2 · EXP não confirmado na fonte"],
["Trese / Oasum","The Paralyzer","Abater um Gendrome em Trese Desert.","900 Zenny · Shock Trap ×1 · EXP não confirmado na fonte"],
["Trese / Oasum","Yum! Fatty Tomatoes","Entregar 3 Fatty Tomatoes de Trese Desert.","600 Zenny · Sugarpaw Donut ×5 · EXP não confirmado na fonte"],
["Trese / Oasum","The Sturdy Shield","Abater um Daimyo Hermitaur em Trese Desert.","1100 Zenny · Well-done Steak ×3 · EXP não confirmado na fonte"],
["Trese / Oasum","Bog Diving","Abater um Barroth em Trese Desert/Trese Salt Caves.","1300 Zenny · Zest Pill ×2 · EXP não confirmado na fonte"],
["Trese / Oasum","Boss of the Cephalos","Abater um Cephadrome em Trese Desert.","1300 Zenny · Fleetfoot Potion ×2 · EXP não confirmado na fonte"],
["Trese / Oasum","Despot of the Desert","Abater um Diablos em Trese Desert.","1500 Zenny · Honey Butter ×2 · EXP não confirmado na fonte"],
["Darj","Reverberating Roar","Abater um Tigrex em Darj Snowfields.","1500 Zenny · Vital Essence ×1 · EXP não confirmado na fonte"],
["Anywhere","Perfect Preparation","Entregar Bone materials especificados (10 pts): Monster Bone S/M/L e Brute Bone entram na conta.","500 Zenny · Potion ×1 · EXP não confirmado na fonte"]
];
NORMAL.forEach(function(q){
  add("Normal Subquest",q[1],q[0],"Subquest Board · repetível · libera ao alcançar a região/star level correspondente.",q[2],q[3]);
});
/* Special Subquests: objetivo TheGamer + dificuldade/EXP/recompensa Game8. */
var SPECIAL=[
["Darj","A Snowbound Roar",3,"Abater um Tigrex em Darj Snowfields.","1000 EXP · 1500 Zenny · Odyssey Medal ×1"],
["Gildegaran / Monsonne","Secret Spy Skills",3,"Abater The Unseen Menace em Monsonne Plains.","600 EXP · 1200 Zenny · Smoke Bomb ×5"],
["Hakum / Pondry","Terror in Flight",4,"Abater The Winged Terror em Pondry Hills.","1500 EXP · 1800 Zenny · Vital Essence ×3"],
["Hakum / Pondry","FC Azure Wyvern",5,"Abater um Azure Rathalos em Pondry Hills.","2700 EXP · 3300 Zenny · Fan Club Newsletter ×1 — material da Fan Club Attire (Montar → Armor)"],
["Koapni","Generation Gap",5,"Divergência registrada: TheGamer lista “abater um Rathalos”; este arquivo associa a quest ao desbloqueio do Glavenus após Koapni. Confira o alvo no board.","2700 EXP · 3200 Zenny · Meowstress Outfit ×1 · Egg de Glavenus associado no catálogo"],
["Gildegaran / Monsonne","Hail to the Queen (+)",7,"Abater uma Rathian em Monsonne Plains.","9000 EXP · 7000 Zenny · recompensa divergente: Game8 lista All-Res Jewel ×1; TheGamer lista Duramboros Seal ×1"],
["Gildegaran / Monsonne","Riddle Me This",7,"Abater uma Pink Rathian em Perennial Pass.","9500 EXP · 7500 Zenny · Recovery Charm ×3"],
["Trese / Oasum","Surging Winds",7,"Abater um Sand Barioth em Trese Desert.","10000 EXP · 8000 Zenny · Plushie Voucher ×1"],
["Trese / Oasum","One-horned Menace",7,"Abater um White Monoblos.","10000 EXP · 8000 Zenny · Ancient Panacea ×1"],
["Mt. Celion","Championship Bout",7,"Abater um Rajang em Mt. Celion.","12000 EXP · 9000 Zenny · Strength Nutriment ×3"],
["Mt. Celion","Storm's Advent",7,"Abater um Kushala Daora.","15000 EXP · 10000 Zenny · Defense Nutriment ×3"],
["Dovan / Geo-Fulkright","Flame King's Arrival",7,"Abater um Teostra em Dovan Volcano.","15000 EXP · 10000 Zenny · Vitality Nutriment ×3"],
["Postgame / High Rank","The End is Nigh",7,"Abater The Dark Demise.","20000 EXP · 15000 Zenny · Commendation ×2"],
["Dovan / Geo-Fulkright","Earth-rending Roar",7,"Abater um Molten Tigrex.","12000 EXP · 9000 Zenny · Ancient Panacea ×1"],
["Hakum / Pondry","Ten Thousand Blades",7,"Abater um Seregios em Pondry Hills.","10000 EXP · 8000 Zenny · Tracking Charm ×3"],
["Postgame / High Rank","Fire in the Sky",7,"Abater The Lingering Glow.","12000 EXP · 9000 Zenny · Training Charm+ ×1, Silver King's Outfit ×1"],
["Gildegaran / Monsonne","Beneath the Moon",7,"Abater The Lunar Shadow em Monsonne Plains.","12000 EXP · 9000 Zenny · Fortuitous Charm ×1"],
["Darj","Snowfield Phantom",7,"Abater um Oroshi Kirin em Darj Snowfields.","15000 EXP · 10000 Zenny · Ancient Panacea ×1"]
];
SPECIAL.forEach(function(q){
  var unlock="Special Subquest Board · dificuldade "+"★".repeat(q[2])+" · libera com progresso/star level; gatilho exato não confirmado.";
  if(q[1]==="Generation Gap")unlock="Special Subquest Board · dificuldade ★★★★★ · após Koapni Village, segundo o catálogo deste arquivo.";
  if(q[2]>=7)unlock="Special Subquest Board · dificuldade ★★★★★★★ · fim de jogo/pós-jogo conforme progresso; gatilho exato não confirmado.";
  add("Special Subquest",q[1],q[0],unlock,q[3],q[4]);
});
/* Forge Quests: nomes do GameRant; custo/gatilho individuais não confirmados. */
var FORGE="A. Kecha Armor;A. Rathalos Armor;Agnaktor Armor;Agnaktor Hnting Hrn;Arzuros Armor;Arzuros Hunting Horn;B. Kut-Ku Armor;Barioth Armor;Barioth Weapon Set;Barroth Armor;Barroth Sword;Basarios Armor;Basarios Hammer;Black Belt Armor;Black Diablos Armor;Black Gravios Armor;Brachydios Armor;Brachydios Wpn Set;Brute Tigrex Armor;Bug Hunting Horn;Bulldrome Hammer;C. Qurupeco Armor;Cephalos Armor;Conga Hunting Horn;Congalala Armor;Daimyo Armor;Daimyo Great Sword;Daora Weapon Set 1;Daora Weapon Set 2;Deviljho Armor;Deviljho Weapon Set;Diablos Armor;Diablos Great Sword;E. Congalala Armor;Fatalis Armor;Fatalis Weapon Set 1;Fatalis Weapon Set 2;G. Agnaktor Armor;G. Nargacuga Armor;Gendrome Sword;Gold Rathian Armor;Gravios Armor;Gravios Sword;Great Baggi Armor;Great Jaggi Armor;Great Jaggi Wpn Set;Gypceros Armor;Gypceros Hammer;I. Lagiacrus Armor;Iodrome Sword;Jade Barroth Armor;Kecha Wacha Armor;Kecha Weapon Set;Khezu Armor;Khezu Weapon Set;Kirin Armor;Kirin Sword;Kushala Daora Armor;Kut-Ku Great Sword;Lagiacrus Armor;Lagiacrus Wpn Set;Lagombi Armor;Ludroth Armor;Ludroth Weapon Set;Molten Tigrex Armor;Monoblos Armor;Monoblos Sword;Nargacuga Armor;Nargacuga Wpn Set;Nerscylla Armor;Nerscylla Grt Sword;Oroshi Kirin Armor;P. Gypceros Armor;Pink Rathian Armor;Plesioth Sword;Plesioth Weapon Set;Plum Daimyo Armor;Purple Ludroth Armor;Qurupeco Armor;Qurupeco Hammer;R. Basa Hunting Horn;Rajang Armor;Rajang Weapon Set 1;Rajang Weapon Set 2;Rathalos Armor;Rathalos Sword;Rathalos Weapon Set;Rathian Armor;Rathian Weapon Set;Red Khezu Armor;Ruby Basarios Armor;S. Nerscylla Armor;S. Zinogre Armor;Sand Barioth Armor;Seregios Armor;Seregios Great Sword;Silver Rathalos Armor;Teostra Armor;Teostra Wpn Set 1;Teostra Wpn Set 2;Tigrex Armor;Tigrex Weapon Set;Uragaan Armor;Uragaan Weapon Set;Veloci Armor;Veloci Great Sword;W. Monoblos Armor;Yian Garuga Armor;Yian Garuga Wpn Set;Yian Kut-Ku Armor;Zamtrios Armor;Zamtrios Weapon Set;Zinogre Armor;Zinogre Weapon Set";
FORGE.split(";").forEach(function(name){
  add("Forge Quest",name,"Smithy / Forge","Smithy · aparece quando a espécie/materials correspondentes estão disponíveis; custo e gatilho exatos não confirmados.",
    "Entregar os monster materials/pontos pedidos e pagar Zenny na Smithy para forjar o equipment nomeado.",
    "Equipment desbloqueado/forjado: "+name.replace(/ Armor$| Weapon Set.*$| Sword$| Hammer$| Hunting Horn$| Great Sword$| Grt Sword$| Hnting Hrn$/,"")+" — confira a peça exata na Smithy.");
});
var tbody=$("questRows"),regionSel=$("questRegion");
var regionOrder=["Hakum / Pondry","Darj","Gildegaran / Monsonne","Babda","Trese / Oasum","Albarax","Dovan / Geo-Fulkright","Koapni","Naubaka","Mt. Celion","Postgame / High Rank","Reta final","Smithy / Forge","Anywhere"];
regionOrder.forEach(function(r){
  if(rows.some(function(x){return x.region===r;})){
    var o=document.createElement("option");o.value=r;o.textContent=r;regionSel.appendChild(o);
  }
});
window.__QUESTS=rows;
var QUEST_ICO={"Main Quest":"book","Villager Subquest":"people","Normal Subquest":"pin",
  "Special Subquest":"star","Forge Quest":"hammer"};
function locLine(ico,k,v){
  return '<li>'+window.__mhsIco(ico,"ll-ico")+'<span class="ll-k">'+k+'</span><span class="ll-v">'+esc(v)+"</span></li>";
}
var questsBuilt=false;
function buildQuests(){
  if(questsBuilt)return;questsBuilt=true;
  rows.forEach(function(q){
  var tr=document.createElement("tr");
  tr.dataset.type=q.type;tr.dataset.region=q.region;tr.dataset.spoiler=q.spoiler?"1":"0";
  tr.dataset.search=norm(q.type+" "+q.name+" "+q.region+" "+q.unlock+" "+q.objective+" "+q.reward);
  tr.innerHTML='<td data-l="Quest"><span class="quest-name">'+window.__mhsIco(QUEST_ICO[q.type]||"pin")+esc(q.name)+"</span>"+
    '<span class="bank-meta"><span class="ico-chip">'+window.__mhsIco(QUEST_ICO[q.type]||"pin")+esc(q.type)+"</span> "+
    '<span class="ico-chip">'+window.__mhsIco("pin")+esc(q.region)+"</span></span></td>"+
    '<td data-l="Desbloqueia">'+esc(q.unlock)+"</td>"+
    '<td data-l="Objetivo">'+esc(q.objective)+"</td>"+
    '<td data-l="Recompensa">'+esc(q.reward)+"</td>";
  tbody.appendChild(tr);
});
function questFilter(){
  var q=norm($("questSearch").value.trim()),type=$("questType").value,region=regionSel.value,shown=0;
  var safe=document.body.classList.contains("spoiler-safe");
  tbody.querySelectorAll("tr").forEach(function(tr){
    var ok=(type==="all"||tr.dataset.type===type)&&(region==="all"||tr.dataset.region===region)&&(!q||tr.dataset.search.indexOf(q)>-1)&&!(safe&&tr.dataset.spoiler==="1");
    tr.hidden=!ok;if(ok)shown++;
  });
  $("questCount").textContent=shown+" de "+rows.length+" quests exibidas"+(safe?" · quests finais ocultas no modo sem spoilers":"")+".";
}
["questSearch","questType","questRegion"].forEach(function(id){
  $(id).addEventListener("input",questFilter);$(id).addEventListener("change",questFilter);
});
questFilter();
}
window.__questFilter=function(){if(questsBuilt)questFilter();};
window.__lazy(document.getElementById("banco-quests"),buildQuests);
})();
(function(){
"use strict";
var $=window.__mhs2.$;
function norm(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
var items=[];
function add(name,cat,source,obtain,use){items.push({name:name,cat:cat,source:source,obtain:obtain,use:use});}
function combine(name,cat,recipe,use,book){
  add(name,cat,"Combine","Combine: "+recipe+(book?" · Recipe book: "+book:" · recipe book específico não confirmado aqui"),use);
}
combine("Potion","Healing","Herb + Blue Mushroom","Recupera HP de um aliado.","Beginner's Set (história)");
combine("Mega Potion","Healing","Potion + Honey","Recupera mais HP de um aliado que a Potion.","Mega Potions (Fruits of the Desert, Oasum)");
combine("Max Potion","Healing","Godbug + Honey + Dragon Toadstool","Cura forte/completa de um aliado; valor exato no Stories 1 não confirmado aqui.","Hunter's Life: Fall (The Emerald Ape) — pareado por pesquisa");
combine("Vital Essence","Healing","Raw Meat ×5 + Toadstool ×3 + Girthy Garlic ×3","Restaura um Heart perdido.","Essence Vitale (A Cooling Crystal, Darj Rock Baths)");
combine("Lifesoot","Healing","Herb ×3 + Stone","Cura o grupo em pequena quantidade.","Group Healing 101 (Rubicund Rapscallion, Hunter's Guild)");
combine("Lifepowder","Healing","Godbug + Wyvern Barbs","Cura o grupo; passo intermediário do Dust of Life.","Group Healing Int (Violet Venom, Koapni) — pareado por pesquisa");
combine("Dust of Life","Healing","Lifepowder + Gloamgrass Bud","Cura forte do grupo; valor exato no Stories 1 não confirmado aqui.","Group Healing Adv (Infernal Emperor (+)) — associação por comunidade");
combine("Immunizer","Healing","Bitterbug + Honey + Dragon Toadstool","Suporte de regeneração ao longo do tempo; duração/valor exatos não confirmados aqui.","Hunter's Life: Smr (Raging Charge, Koapni Village) — pareado por pesquisa");
combine("Ancient Potion","Healing","Immunizer + Kelbi Horn","Cura forte e restaura Heart; não importar valores do Stories 2/3 sem confirmação.","Hunter's Life: Wint (Fresh Trials 3 (+), Hakum Village) — pareado por pesquisa");
combine("Cool Mist ×2","Status cure","Bitterbug + Ice Crystal + Ivy","Previne overheat em Dovan Mines/áreas de lava.","Cool and Healthy (Purrplexing Puzzles, Albarax) — pareado por pesquisa");
combine("Hot Mist ×2","Status cure","Bitterbug + Hot Pepper + Ivy","Previne frostbite em Darj Snowfields.","Warm and Healthy (Secret to Well-being, Gildegaran)");
combine("Antidote","Status cure","Antidote Herb + Blue Mushroom","Cura Poison.","Healer's Comp V.1 (Dance to my Tuna)");
combine("Burn Ointment","Status cure","Aloe Leaf + Honey","Cura Burn.","Healer's Comp V.3 (Dragon Feeling, Geo-Fulkright) — pareado por pesquisa");
combine("Anti-para Potion","Status cure","Anesfreesia + Sap Plant","Cura Paralysis.","Healer's Comp V.1 (Dance to my Tuna)");
combine("Energy Drink ×2","Status cure","Hot Pepper + Honey","Cura Sleep e dá suporte contra sonolência.","Healer's Comp V.2 (Mighty Machalite, Albarax)");
combine("Zest Pill","Status cure","Girthy Garlic + Nitroshroom","Cura Skillseal/seals.","Healer's Comp V.1 (Dance to my Tuna)");
combine("Eye Drops","Status cure","Manyberry + Blue Mushroom","Cura Blind/problemas de precisão.","Healer's Comp V.2 (Mighty Machalite, Albarax)");
combine("Blast-Be-Gone","Status cure","Soapgrass + Spider Web","Cura Blastblight.","Healer's Comp V.3 (Dragon Feeling, Geo-Fulkright) — pareado por pesquisa");
combine("Nulberry Elixir","Status cure","Nulberry + Cactus Flower","Cura abnormal statuses/blights.","Healer's Comp V.4 (Blue Sky King, Hakum Village) — pareado por pesquisa");
combine("Demondrug","Buff / support","Might Seed + Bitterbug + Honey","Aumenta Attack por 3 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile; tamanho do buff não publicado).","Hunter's Life: Spr (A Crumpled Horn, Albarax)");
combine("Armorskin","Buff / support","Adamant Seed + Bitterbug + Honey","Aumenta Defense por 3 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile; tamanho do buff não publicado).","Hunter's Life: Spr (A Crumpled Horn, Albarax)");
combine("Fleetfoot Potion","Buff / support","Quickfoot Seed + Bitterbug + Honey","Aumenta Speed por 3 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile; tamanho do buff não publicado).","Hunter's Life: Spr (A Crumpled Horn, Albarax)");
combine("Super Whetstone","Buff / support","Whetstone + Whetfish","Crítico garantido no próximo turno (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile).","Hunter's Life: Smr (Raging Charge, Koapni Village) — pareado por pesquisa");
combine("Paintball","Field / battle tools","Sap Plant + Paintberry","Aumenta a chance de o monstro fugir para o den por 3 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile), permitindo segui-lo e farmar Egg.","Rider's Memo (história)");
combine("Smoke Bomb","Field / battle tools","Ivy + Sap Plant + Stone","Ajuda a escapar ou evitar atenção de monstros.","Rider's Memo (história)");
combine("Flash Bomb","Field / battle tools","Flashbug + Sap Plant + Stone","Pode cegar/perturbar monstros sensíveis a flash.");
combine("Sonic Bomb","Field / battle tools","Screamer Sac + Fire Herb + Nitroshroom","Pode atordoar monstros sensíveis a som.");
combine("Poison Knife","Field / battle tools","Throwing Knife + Toadstool","15 de dano e Poison por 3 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile).","Assassin's Qtly (Uroktor Hunting) — pareado por pesquisa");
combine("Paralysis Knife","Field / battle tools","Throwing Knife + Anesfreesia","15 de dano e Paralysis por 3 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile).","Assassin's Qtly (Uroktor Hunting) — pareado por pesquisa");
combine("Sleep Knife","Field / battle tools","Throwing Knife + Sleepyfish","15 de dano e Sleep por 3 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile).","Assassin's Qtly (Uroktor Hunting) — pareado por pesquisa");
combine("Pitfall Trap","Field / battle tools","Trap Tool + Spider Web + Ivy","Armadilha de controle/imobilização por 2 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile).","Trapper's Teachings (Simone's Past) — pareado por pesquisa");
combine("Shock Trap","Field / battle tools","Trap Tool + Thunderbug","Armadilha elétrica de controle/paralisia por 2 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile).","Trapper's Teachings (Simone's Past) — pareado por pesquisa");
combine("Tranq Trap","Field / battle tools","Trap Tool + Sleepyfish","Armadilha de sono/controle por 2 turnos (pesquisa 21/12/2026, fonte única Kiranico, 3DS/mobile).","Trapper's Teachings (Simone's Past) — pareado por pesquisa");
combine("Big Barrel Bomb","Field / battle tools","Large Barrel + Fire Herb + Nitroshroom","Dano explosivo alto e Burn por 3 turnos; também é ferramenta de história nas minas. Observado na Melynx Inc. em Gildegaran por 1.000z em 27/12/2026, em estoque rotativo.","Boom Boom Book (Toxic Toadstool, Oasum)");
var FOODS=[
["Raw Meat Sushi","Raw Meat + Ricebug","Beginner's Set (história)",2,50,"small"],
["Dragon Noodles","Woemill Wheat + Wyvern Carcass","Delicious Recipes (Over? Easy! — mostrar Egg de Fanged Beast ao Worrywart Rider, Hakum Village)",2,50,"small"],
["Extra-fresh Sushi","Sushifish + Whetfish","Delicious Recipes (Over? Easy! — mostrar Egg de Fanged Beast ao Worrywart Rider, Hakum Village)",2,50,"small"],
["Shroom and Larva","Blue Mushroom + Snakebee Larva","Scrummy Recipes (Vicious Vultures — Achy Hunter, Darj Rock Baths)",3,150,"moderate"],
["Tonguemato Salad","Popo Tongue + Fatty Tomato","Scrummy Recipes (Vicious Vultures — Achy Hunter, Darj Rock Baths)",3,200,"moderate"],
["Rock Salt Tuna","Sharktuna + Comet Salt","Piquant Recipes (A Royal Pain — Perceptive Boy, Gildegaran)",3,500,"moderate"],
["Spicy Meatballs","Spicy Worm + Woemill Wheat ×2 + Raw Meat","Piquant Recipes (provável, inferido; A Royal Pain — Perceptive Boy, Gildegaran)",3,600,"moderate"],
["Stone-roasted Fish","Stone + Sushifish ×2 + Honey Butter","Lavish Recipes (Out of Your Shell — Bashful Hunter, Geo-Fulkright)",4,1200,"great"],
["Frozen Mushroom","Beauty Shroom + Ice Crystal","Lavish Recipes (Out of Your Shell — Bashful Hunter, Geo-Fulkright)",4,1500,"great"],
["Queenly Paella","Queen Shrimp + Fatty Tomato + Ricebug ×2","Royal Recipes (Between Jobs)",5,2500,"huge"],
["Kingly Steak","King Truffle + Popo Tongue + Wyvern Carcass ×2","Royal Recipes (Between Jobs)",5,3000,"massive"]
];
FOODS.forEach(function(f){combine(f[0],"Bait / EXP",f[1],"Bait de EXP: entrega "+f[4]+" EXP fixo a um Monstie (medido na tela em 27/12/2026). Rarity ★"+f[3]+"; a descrição diz “"+f[5]+"”. Tabela completa em Baits (06.8.1).",f[2]);});
var RITUAL=[
["Fire Bead","Fire H. Crystal ×1 + Firestone"],["Fire Jewel","Fire H. Crystal ×2 + Inferno Sac"],
["Water Bead","Water H. Crystal ×1 + Water Stone"],["Water Jewel","Water H. Crystal ×2 + Torrent Sac"],
["Ice Bead","Ice H. Crystal ×1 + Ice Stone"],["Ice Jewel","Ice H. Crystal ×2 + Freezer Sac"],
["Thunder Bead","Thunder H. Crystal ×1 + Lightning Stone"],["Thunder Jewel","Thunder H. Crystal ×2 + Thunder Sac"],
["Dragon Bead","Dragon H. Crystal ×1 + Wyvern Gem"],["Dragon Jewel","Dragon H. Crystal ×2 + Elder Dragon Blood"],
["All-Res Bead","Water H. Crystal ×1 + Fire H. Crystal ×1 + Ice H. Crystal ×1 + Thunder H. Crystal ×1 + Dragon H. Crystal ×1"],
["All-Res Jewel","Water H. Crystal ×2 + Fire H. Crystal ×2 + Ice H. Crystal ×2 + Thunder H. Crystal ×2 + Dragon H. Crystal ×2 + Commendation"],
["Flaming Bead","Fire H. Crystal ×1 + Firestone"],["Flaming Jewel","Fire H. Crystal ×2 + Inferno Sac"],
["Torrential Bead","Water H. Crystal ×1 + Water Stone"],["Torrential Jewel","Water H. Crystal ×2 + Torrent Sac"],
["Frigid Bead","Ice H. Crystal ×1 + Ice Stone"],["Frigid Jewel","Ice H. Crystal ×2 + Freezer Sac"],
["Flashing Bead","Thunder H. Crystal ×1 + Lightning Stone"],["Flashing Jewel","Thunder H. Crystal ×2 + Thunder Sac"],
["Draconic Bead","Dragon H. Crystal ×1 + Wyvern Gem"],["Draconic Jewel","Dragon H. Crystal ×2 + Elder Dragon Blood"],
["All-Elem Bead","Fire H. Crystal ×1 + Water H. Crystal ×1 + Ice H. Crystal ×1 + Thunder H. Crystal ×1 + Dragon H. Crystal ×1"],
["All-Elem Jewel","Fire H. Crystal ×2 + Water H. Crystal ×2 + Ice H. Crystal ×2 + Thunder H. Crystal ×2 + Dragon H. Crystal ×2 + Commendation"],
["Power Bead","Power H. Crystal ×1 + Brute Bone"],["Power Jewel","Power H. Crystal ×2 + Wyvern Gem"],
["Speed Bead","Speed H. Crystal ×1 + Bird Wyvern Gem"],["Speed Jewel","Speed H. Crystal ×2 + Wyvern Gem"],
["Tech Bead","Tech H. Crystal ×1 + Fanged Beast Gem"],["Tech Jewel","Tech H. Crystal ×2 + Wyvern Gem"],
["Power Res Bead","Power H. Crystal ×1 + Brute Bone"],["Power Res Jewel","Power H. Crystal ×2 + Wyvern Gem"],
["Speed Res Bead","Speed H. Crystal ×1 + Bird Wyvern Gem"],["Speed Res Jewel","Speed H. Crystal ×2 + Wyvern Gem"],
["Tech Res Bead","Tech H. Crystal ×1 + Fanged Beast Gem"],["Tech Res Jewel","Tech H. Crystal ×2 + Wyvern Gem"],
["Evasion Bead","Speed H. Crystal ×1 + Bird Wyvern Gem"],["Evasion Jewel","Speed H. Crystal ×2 + Wyvern Gem"],
["Critical Bead","Power H. Crystal ×1 + Brute Bone"],["Critical Jewel","Power H. Crystal ×2 + Wyvern Gem"],
["Attack Bead","Power H. Crystal ×1 + Brute Bone"],["Attack Jewel","Power H. Crystal ×2 + Wyvern Gem"],
["Defense Bead","Tech H. Crystal ×1 + Fanged Beast Gem"],["Defense Jewel","Tech H. Crystal ×2 + Wyvern Gem"],
["Health Bead","Water H. Crystal ×1 + Water Stone"],["Health Jewel","Water H. Crystal ×2 + Torrent Sac"]
];
RITUAL.forEach(function(r){
  var kind=r[0].replace(/ (Bead|Jewel)$/,"");
  combine(r[0],"Permanent / rare",r[1],"Ritual Item: insere Gene de "+kind+" em slot vazio no Rite of Channeling; "+(/Jewel$/.test(r[0])?"Jewel é a versão mais forte":"Bead é a versão básica")+". Valor exato do Gene não confirmado aqui.");
});
[
["Herb","Crafting / materials","Coleta","Coleta em campo, especialmente Pondry Hills e áreas verdes.","Ingrediente de Potion e Lifesoot."],
["Blue Mushroom","Crafting / materials","Coleta","Coleta em campo.","Ingrediente de Potion, Antidote e Eye Drops."],
["Honey","Crafting / materials","Coleta","Coleta em pontos de Honey e recompensas.","Ingrediente central de Mega Potion, buffs e curas."],
["Godbug","Crafting / materials","Coleta","Coleta rara em campo.","Ingrediente de Max Potion e Lifepowder."],
["Wyvern Barbs","Crafting / materials","Coleta","Drop/material de wyverns e recompensas.","Ingrediente de Lifepowder."],
["Bitterbug","Crafting / materials","Coleta","Coleta em campo; também objetivo de A Spoonful of Sugar.","Ingrediente de Immunizer, mists e buffs."],
["Trap Tool","Crafting / materials","Recompensa","Compra/recompensa; Simone's Past entrega Trap Tool ×20.","Base de Pitfall/Shock/Tranq Trap."],
["Throwing Knife","Crafting / materials","Recompensa","Compra/recompensa e drops.","Base das knives de status."],
["Kinship Ore","Permanent / rare","Recompensa","Pontos de Kinship Ore no mundo e progresso da história.","Recurso ligado a Kinship Stone, purificação e equipamentos."],
["Egg Fragments","Permanent / rare","Recompensa","Dens, recompensas e exploração.","Nove fragments formam um Egg; padrão do gênero e cor importam."],
["Paw Pass Ticket","Field / battle tools","Recompensa","Recompensa de Normal Subquests de commodities e exploração.","Item de conveniência/viagem; uso exato deve ser conferido na descrição em jogo."],
["Binoculars","Field / battle tools","Recompensa","Recompensa de Rolling Panic e outras fontes.","Ajuda a observar monstros/ambiente; não é item de cura."],
["Bottle Cap","Permanent / rare","Recompensa","Recompensa de Subquests, baús e bônus do Prayer Pot (10/30/50 orações); pós-jogo: Barrel Lid Trade (+) troca 5 Barrel Lids por 5 Bottle Caps.","Coleção do Guildmaster = Following Dreams 1–6: entregas próprias de 3/5/8/10/12/20 caps pagam Yellow Rider, Poindexter's, Cheerleader, Flu Mask, Bandaged e Red Rider's Outfit (1.500–6.000z, 400 EXP cada); total 58 só como inferência se consumidos. Eternal Romanticism pede mais 10 caps, recompensa não conhecida. Não é moeda da Melynx Inc. (Stories 2). Correção 21/12/2026, fontes 3DS/mobile."],
["Ancient Panacea","Bait / EXP","Recompensa","Recompensa rara; farm repetível em One-horned Menace (White Monoblos). Sem receita de Combine.","Bait de EXP: entrega 50000 EXP fixo a um Monstie (medido na tela em 27/12/2026). Rarity ★7; a descrição diz “incredible”. É catch-up de Monstie novo; EXP de batalha rende mais. Tabela completa em Baits (06.8.1)."],
["Moxie Gem","Permanent / rare","Recompensa","Recompensa de Bulldrome? RUN! e contextos de Poogie/Tower.","Item raro de sobrevivência/suporte; regra exata não confirmada aqui."],
["Surrogate Gem","Permanent / rare","Recompensa","Recompensa rara, associada a Labyrinth/pós-jogo em discussões da comunidade.","Proteção contra golpe maior; gatilho/duração exatos no Stories 1 não confirmados aqui."],
["Strength Nutriment","Permanent / rare","Recompensa","Recompensa de Subquests; observado na Melynx Inc. em Gildegaran por 10.000z em 27/12/2026, em estoque rotativo.","Sobe o Attack do Rider ou de um Monstie em +1, de forma permanente. Conta para o limite de 10 Nutriments no total por personagem."],
["Defense Nutriment","Permanent / rare","Recompensa","Recompensa de Subquests; observado na Melynx Inc. em Gildegaran por 10.000z em 27/12/2026, em estoque rotativo.","Sobe a Defense do Rider ou de um Monstie em +2, de forma permanente. Conta para o limite de 10 Nutriments no total por personagem."],
["Vitality Nutriment","Permanent / rare","Recompensa","Recompensa de Subquests; observado na Melynx Inc. em Gildegaran por 10.000z em 27/12/2026, em estoque rotativo.","Sobe o HP máximo do Rider ou de um Monstie em +3, de forma permanente (10 de Vitality = +30 de HP). Conta para o limite de 10 Nutriments no total por personagem. Fonte: MHS 攻略広場, lista de itens (http://capch.net/mhs/item_all.html) — 体力の成長薬, “味方単体の最大HPを永久に3上げるエキス”."],
["Reverse Nutriment","Permanent / rare","Recompensa","Recompensa de Riddle Me This 9.","Apaga todos os bônus de Nutriment de um personagem e zera o contador de 10, para redistribuir do começo; os itens gastos não voltam."],
["Universal Stim","Permanent / rare","Recompensa","Recompensa raríssima, ex.: Nearing Menace (+).","Abre/adiciona Gene slot via Stable/Rite of Channeling segundo a comunidade; não desperdice em Monstie com poucos slots abertos."],
["Bird Wyvern Stim","Permanent / rare","Recompensa","Recompensa de Subquests.","Stim de Gene slot para Bird Wyverns; regra exata a conferir no Stable."],
["Herbivore Stim","Permanent / rare","Recompensa","Recompensa de Subquests.","Stim de Gene slot para Herbivores; regra exata a conferir no Stable."],
["Piscine Wyvern Stim","Permanent / rare","Recompensa","Recompensa de Subquests.","Stim de Gene slot para Piscine Wyverns; regra exata a conferir no Stable."],
["Fly Wyv Stim","Permanent / rare","Recompensa","Recompensa de Fresh Trials 4 (+) e Avinia's Memento 2.","Stim de Gene slot para Flying Wyverns; regra exata a conferir no Stable."],
["Eld Drgn Stim","Permanent / rare","Recompensa","Recompensa de Was it a Dream? (+).","Stim de Gene slot para Elder Dragons; regra exata a conferir no Stable."],
["Training Charm","Buff / support","Recompensa","Bônus de orações (20/40), Melynx Inc., drops e recompensas.","Prayer Pot: EXP de batalha +50% por 30 min."],
["Training Charm+","Buff / support","Recompensa","Recompensa rara, ex.: Fire in the Sky; fontes de pós-jogo/evento conforme a versão.","Prayer Pot: EXP de batalha +200% por 30 min."],
["Finding Charm","Buff / support","Recompensa","Recompensa de Subquests, ex.: Fresh Trials 2 (+) e Walking on Eggshells. Observado na Melynx Inc. em Gildegaran por 3.000z em 27/12/2026, em estoque rotativo.","Prayer Pot: aparição de Rare Dens +50% por 30 min; não melhora diretamente Egg/Gene."],
["Tracking Charm","Buff / support","Recompensa","Recompensa de Subquests e venda na Melynx Inc. Observado na Melynx Inc. em Gildegaran por 3.000z em 27/12/2026, em estoque rotativo.","Prayer Pot: aparição de monstros raros +80% por 30 min."],
["Gathering Charm","Buff / support","Recompensa","Recompensa de Subquests e venda na Melynx Inc. Observado na Melynx Inc. em Gildegaran por 3.000z em 27/12/2026, em estoque rotativo.","Prayer Pot: aparição de pontos raros de coleta +50% por 30 min."],
["Lucky Charm","Buff / support","Recompensa","Recompensa de Subquests, venda na Melynx Inc. e drops.","Prayer Pot: chance de recompensas raras de batalha +50% por 30 min."],
["Fortuitous Charm","Buff / support","Recompensa","Recompensa de Beneath the Moon e marco de 70 Poogies.","Prayer Pot: chance de recompensas raras de batalha +100% por 30 min; garantia absoluta não confirmada."],
["Might Charm","Buff / support","Recompensa","Recompensa de Rise Again (+).","Prayer Pot: dano causado pela party +15% por 30 min, incluindo Skills."],
["Adamant Charm","Buff / support","Recompensa","Recompensa de Eye of the Storm (+).","Prayer Pot: dano recebido pela party −15% por 30 min."],
["Mounting Charm","Buff / support","Recompensa","Recompensa de The Next Generation.","Prayer Pot: Kinship Gauge +50% por 30 min, multiplica e arredonda para baixo (fonte única: wiki japonesa, 3DS/mobile; pesquisa 21/12/2026)."],
["Recovery Charm","Buff / support","Recompensa","Recompensa de Sands of Time (+) e Riddle Me This.","Prayer Pot: HP da party regenera a cada turno por 30 min; magnitude não confirmada."],
["Buying Charm","Buff / support","Recompensa","Recompensa de Slick and Sticky e marco de 40 Poogies.","Prayer Pot: preço de compra de items −20% por 30 min."],
["Selling Charm","Buff / support","Recompensa","Recompensa de Sands of Time (+) e marco de 30 Poogies.","Prayer Pot: preço de venda de items +20% por 30 min."],
["Hunter Donut","Healing","Recompensa","Recompensa do Lost Poogie Deli (050), no porto de Gildegaran — ×5. Outros donuts regionais existem; loja e preço [A definir].","Combustível do Quick Heal (L1 no campo): cura o grupo consumindo donuts, só com HP faltando. Cura exata por donut [A definir]. Ver Jogando → Controles (C.1)."],
["Chocopaw Donut","Healing","Recompensa","Recompensa do Lost Poogie Barbie Q (033), no Melynx Den — ×5.","Combustível do Quick Heal (L1 no campo), como o Hunter Donut. Ver Jogando → Controles (C.1)."],
["Sugarpaw Donut","Healing","Recompensa","Recompensa da Subquest Yum! Fatty Tomatoes (Trese / Oasum) — ×5.","Combustível do Quick Heal (L1 no campo), como o Hunter Donut. Ver Jogando → Controles (C.1)."]
].forEach(function(r){add(r[0],r[1],r[2],r[3],r[4]);});
var tbody=$("itemRows"),catSel=$("itemCategory");
["Healing","Status cure","Buff / support","Bait / EXP","Field / battle tools","Crafting / materials","Permanent / rare"].forEach(function(c){
  var o=document.createElement("option");o.value=c;o.textContent=c;catSel.appendChild(o);
});
window.__ITEMS=items;
var ITEM_ICO={"Healing":"heal","Status cure":"shield","Buff / support":"arrow-up","Bait / EXP":"gift",
  "Field / battle tools":"compass","Crafting / materials":"leaf","Permanent / rare":"ore"};
var SOURCE_ICO={"Combine":"combine","Coleta":"leaf","Recompensa":"gift"};
function locLine2(ico,k,v){
  return '<li>'+window.__mhsIco(ico,"ll-ico")+'<span class="ll-k">'+k+'</span><span class="ll-v">'+v+"</span></li>";
}
function obtainParts(it){
  if(it.source==="Combine"&&it.obtain.indexOf("Combine: ")===0){
    var rest=it.obtain.slice(9),book="—";
    var bi=rest.indexOf(" · Recipe book: ");
    if(bi>-1){book=rest.slice(bi+16);rest=rest.slice(0,bi);}
    else{
      var ni=rest.indexOf(" · recipe book específico");
      if(ni>-1){book="não confirmado";rest=rest.slice(0,ni);}
    }
    var chips=rest.split(" + ").map(function(ing){
      return '<span class="ico-chip">'+window.__mhsIco("leaf")+esc(ing)+"</span>";
    }).join("");
    return {main:'<span class="ing-row">'+chips+"</span>",book:esc(book)};
  }
  return {main:esc(it.obtain),book:"—"};
}
var itemsBuilt=false;
function buildItems(){
  if(itemsBuilt)return;itemsBuilt=true;
  items.forEach(function(it){
  var tr=document.createElement("tr");
  tr.dataset.cat=it.cat;tr.dataset.source=it.source;
  tr.dataset.search=norm(it.name+" "+it.cat+" "+it.source+" "+it.obtain+" "+it.use);
  tr.innerHTML='<td data-l="Item"><span class="item-name">'+window.__mhsIco(ITEM_ICO[it.cat]||"leaf")+esc(it.name)+"</span>"+
    '<span class="bank-meta"><span class="ico-chip">'+window.__mhsIco(SOURCE_ICO[it.source]||"pin")+esc(it.source)+"</span></span></td>"+
    '<td data-l="Categoria"><span class="ico-chip">'+window.__mhsIco(ITEM_ICO[it.cat]||"leaf")+esc(it.cat)+"</span></td>"+
    '<td data-l="Receita / obtenção">'+obtainParts(it).main+"</td>"+
    '<td data-l="Recipe book">'+obtainParts(it).book+"</td>"+
    '<td data-l="Uso">'+esc(it.use)+'<ul class="loc-lines">'+( /Charm\+?$/.test(it.name) ? locLine2("prayer-pot","Prayer Pot",'<a href="#/jogando/prayer-pot">Efeito, duração e estratégia</a>') : "" )+( /Nutriment$/.test(it.name) ? locLine2("book","Limite",'<a href="#/ler/sistemas">Regra dos 10 Nutriments — Sistemas (06.3)</a>') : "" )+"</ul></td>";
  tbody.appendChild(tr);
});
function itemFilter(){
  var q=norm($("itemSearch").value.trim()),cat=catSel.value,src=$("itemSource").value,shown=0;
  tbody.querySelectorAll("tr").forEach(function(tr){
    var ok=(cat==="all"||tr.dataset.cat===cat)&&(src==="all"||tr.dataset.source===src)&&(!q||tr.dataset.search.indexOf(q)>-1);
    tr.hidden=!ok;if(ok)shown++;
  });
  $("itemCount").textContent=shown+" de "+items.length+" itens exibidos.";
}
["itemSearch","itemCategory","itemSource"].forEach(function(id){
  $(id).addEventListener("input",itemFilter);$(id).addEventListener("change",itemFilter);
});
itemFilter();
}
window.__lazy(document.getElementById("banco-itens"),buildItems);
})();
(function(){
"use strict";
var $=window.__mhs2.$;
var COLORS={
"Aptonoth":["#e8dcc0","#8a6a48"],"Apceros":["#d8c9a3","#7a5c3e"],"Popo":["#e5e0d5","#9aa3a8"],
"Arzuros":["#7fb3d5","#2e5f7a"],"Lagombi":["#f2f2f2","#7fb3d5"],"Bulldrome":["#c9a37e","#6e4a2f"],
"Congalala":["#e8a0b4","#7a3b4d"],"Emerald Congalala":["#8fbf6f","#3f6b2e"],"Kecha Wacha":["#f2c14e","#3f7a4d"],"Ash Kecha Wacha":["#8a8a7a","#3e3e34"],
"Rajang":["#f5e6b8","#3a3a3a"],"Kirin":["#eef2f5","#7fb3d5"],
"Velocidrome":["#5b8fd6","#1f3f6e"],"Gendrome":["#e8d44d","#8a7a1f"],"Iodrome":["#d64545","#6e1f1f"],
"Great Jaggi":["#b8a6d9","#5b4a8a"],"Great Baggi":["#a8d8ea","#2e6e8a"],"Yian Kut-Ku":["#f2a65a","#8a4a1f"],
"Blue Yian Kut-Ku":["#5b8fd6","#1f3f6e"],"Gypceros":["#b8d97a","#4d6e1f"],"Purple Gypceros":["#9b7ed9","#4a2e7a"],
"Qurupeco":["#e86a8a","#7a2e4d"],"Crimson Qurupeco":["#d64545","#6e1f1f"],"Yian Garuga":["#8a7a9e","#3a2e4d"],
"Seregios":["#d9b45b","#7a5c1f"],
"Rathalos":["#e8843a","#5c2e1f"],"Azure Rathalos":["#3a7bd5","#16355c"],"Silver Rathalos":["#dfe5ea","#5c6e7a"],
"Rathian":["#7ab648","#2e4d1f"],"Pink Rathian":["#e8a0c0","#7a3b5c"],"Gold Rathian":["#f2c14e","#8a6a1f"],
"Tigrex":["#f2c14e","#2e2e2e"],"Brute Tigrex":["#3a3a3a","#f2c14e"],"Molten Tigrex":["#d64545","#3a1f1f"],
"Nargacuga":["#2e2e3a","#d64545"],"Green Nargacuga":["#3f7a4d","#1f3a26"],"Barioth":["#f5f0e6","#8a6a1f"],
"Sand Barioth":["#e0c48a","#8a6a3a"],"Zinogre":["#5b8fd6","#f2c14e"],"Stygian Zinogre":["#3a2e4d","#d64545"],
"Diablos":["#d8c9a3","#6e5c3e"],"Black Diablos":["#2e2e2e","#8a8a8a"],"Monoblos":["#c96a5b","#6e2e26"],
"White Monoblos":["#f2eee6","#b8a68a"],"Gravios":["#8a8a8a","#3a3a3a"],"Black Gravios":["#2e2e2e","#d64545"],
"Basarios":["#9e9e8a","#4d4d3e"],"Ruby Basarios":["#d98a8a","#7a2e2e"],"Khezu":["#f2eee6","#d64545"],
"Red Khezu":["#d64545","#6e1f1f"],"Glavenus":["#3a6e8a","#e86a17"],
"Barroth":["#c9a37e","#6e4a2f"],"Jade Barroth":["#6fbf9e","#2e6e4d"],"Uragaan":["#d9b45b","#6e5c1f"],
"Deviljho":["#4d7a3a","#1f3a16"],"Brachydios":["#3a5c8a","#7ad97a"],"Duramboros":["#8a7a5c","#3e3426"],
"Cephadrome":["#d8c48a","#8a6a3a"],
"Zamtrios":["#a8d8ea","#2e6e8a"],
"Nerscylla":["#d9d3e8","#5b4a8a"],"Shrouded Nerscylla":["#3a3a4d","#9b7ed9"],
"Lagiacrus":["#3a7bd5","#16355c"],"Ivory Lagiacrus":["#f2eee6","#8a8a8a"],"Royal Ludroth":["#f2c14e","#3f7a4d"],
"Purple Ludroth":["#9b7ed9","#4a2e7a"],
"Daimyo Hermitaur":["#d64545","#6e1f1f"],"Plum Daimyo Hermitaur":["#e8a0c0","#7a3b5c"],
"Kushala Daora":["#c9d4d9","#5c6e7a"],"Teostra":["#d64545","#f2c14e"],"Oroshi Kirin":["#3a3a4d","#a8d8ea"],
"Fatalis":["#2e2e2e","#d64545"],
"Great Poogie":["#f5c6d6","#c94d7a"]
};
function patternKind(text){
  text=text.toLowerCase();
  if(text.indexOf("único")>-1)return "special";
  if(text.indexOf("estrela")>-1)return "stars";
  if(text.indexOf("teia")>-1)return "web";
  if(text.indexOf("zigue")>-1)return "zigzag";
  if(text.indexOf("ondulad")>-1)return "waves";
  if(text.indexOf("vertica")>-1)return "vertical";
  if(text.indexOf("areia")>-1)return "sand";
  if(text.indexOf("garra")>-1||text.indexOf("pontud")>-1)return "claws";
  if(text.indexOf("irregular")>-1&&text.indexOf("grandes")>-1)return "bigspots";
  if(text.indexOf("irregular")>-1)return "splotches";
  return "stripes";
}
function patternSVG(kind,fg,uid){
  var p="";
  if(kind==="stripes"||kind==="sand"){
    for(var i=0;i<6;i++)p+='<path d="M8 '+(22+i*15)+' Q50 '+(14+i*15)+' 92 '+(22+i*15)+'" fill="none" stroke="'+fg+'" stroke-width="'+(kind==="sand"?4:7)+'" stroke-linecap="square"/>';
  }else if(kind==="zigzag"){
    for(var z=0;z<5;z++){var y=26+z*18;p+='<polyline points="8,'+y+' 28,'+(y-10)+' 50,'+y+' 72,'+(y-10)+' 92,'+y+'" fill="none" stroke="'+fg+'" stroke-width="6"/>';}
  }else if(kind==="waves"){
    for(var w=0;w<6;w++)p+='<path d="M6 '+(24+w*15)+' q11 -10 22 0 t22 0 t22 0 t22 0" fill="none" stroke="'+fg+'" stroke-width="5"/>';
  }else if(kind==="vertical"){
    for(var v=0;v<6;v++)p+='<path d="M'+(20+v*12)+' 8 Q'+(14+v*12)+' 55 '+(20+v*12)+' 112" fill="none" stroke="'+fg+'" stroke-width="5"/>';
  }else if(kind==="bigspots"){
    p='<ellipse cx="34" cy="38" rx="17" ry="13" fill="'+fg+'"/><ellipse cx="68" cy="62" rx="20" ry="15" fill="'+fg+'"/><ellipse cx="38" cy="92" rx="15" ry="11" fill="'+fg+'"/>';
  }else if(kind==="splotches"){
    p='<path d="M20 30 q14-12 24 2 q-4 16-18 14 q-14-3-6-16z" fill="'+fg+'"/><path d="M58 58 q16-10 24 4 q-2 16-18 14 q-14-4-6-18z" fill="'+fg+'"/><path d="M28 88 q14-10 22 2 q-3 14-16 12 q-12-3-6-14z" fill="'+fg+'"/>';
  }else if(kind==="claws"){
    for(var c=0;c<5;c++){var x=24+(c%3)*26,y2=28+Math.floor(c/3)*42;p+='<path d="M'+x+' '+y2+' l8 18 l-16 0 z" fill="'+fg+'"/>';}
  }else if(kind==="web"){
    p='<path d="M50 10 V112 M14 34 L86 92 M86 34 L14 92 M22 62 H78" stroke="'+fg+'" stroke-width="3"/><circle cx="50" cy="62" r="14" fill="none" stroke="'+fg+'" stroke-width="3"/><circle cx="50" cy="62" r="28" fill="none" stroke="'+fg+'" stroke-width="3"/>';
  }else if(kind==="stars"){
    function star(cx,cy,r){var pts="";for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,rad=k%2?r*0.45:r;pts+=(cx+rad*Math.cos(a)).toFixed(1)+","+(cy+rad*Math.sin(a)).toFixed(1)+" ";}return '<polygon points="'+pts+'" fill="'+fg+'"/>';}
    p=star(36,36,15)+star(66,64,18)+star(38,94,13);
  }else{
    p='<path d="M50 24 l7 16 17 2 -12 12 3 17 -15-8 -15 8 3-17 -12-12 17-2z" fill="'+fg+'"/><circle cx="30" cy="92" r="7" fill="'+fg+'"/><circle cx="70" cy="92" r="7" fill="'+fg+'"/>';
  }
  return '<clipPath id="eggclip-'+uid+'"><path d="M50 6 C72 6 88 38 88 70 C88 98 72 114 50 114 C28 114 12 98 12 70 C12 38 28 6 50 6 Z"/></clipPath>'+p;
}
var monsties=[];
function stripTags(html){
  var d=document.createElement("div");d.innerHTML=html;return d.textContent.replace(/\s+/g," ").trim();
}
document.querySelectorAll(".monstie").forEach(function(card,idx){
  var nameEl=card.querySelector(":scope > b");
  var name=nameEl?nameEl.textContent.trim():card.dataset.name;
  var famEl=card.querySelector(":scope > span:not(.tendency)");
  var fam=famEl?famEl.textContent.trim():(card.dataset.cat||"");
  var smalls=card.querySelectorAll(":scope > small");
  var lines=smalls[0]?smalls[0].innerHTML.split(/<br\s*\/?>/i).map(stripTags):[];
  function line(prefix){
    var found=lines.filter(function(l){return l.indexOf(prefix)===0;})[0]||"";
    return found.replace(prefix,"").trim();
  }
  var eggLoc=line("Egg:"),riding=line("Riding:"),kinship=line("Kinship:");
  var detail=smalls[1]?smalls[1].textContent.replace(/\s+/g," ").trim():"";
  var retreat=smalls[2]?smalls[2].textContent.replace(/\s+/g," ").trim():"";
  var eggText=detail.replace(/^Egg:\s*/,"").split("Farm:")[0].trim();
  var farmText=(detail.split("Farm:")[1]||"").split("Contra ele")[0].trim();
  var cols=COLORS[name]||["#e9dcbc","#0e3a3a"];
  var kind=patternKind(eggText);
  var art=document.createElement("div");
  art.className="egg-art";
  art.setAttribute("role","img");
  art.setAttribute("aria-label","Egg esquemático de "+name+": "+eggText);
  art.innerHTML='<svg viewBox="0 0 100 120" aria-hidden="true" focusable="false"><defs>'+patternSVG(kind,cols[1],idx)+'</defs>'+
    '<path d="M50 6 C72 6 88 38 88 70 C88 98 72 114 50 114 C28 114 12 98 12 70 C12 38 28 6 50 6 Z" fill="'+cols[0]+'"/>'+
    '<g clip-path="url(#eggclip-'+idx+')">'+patternSVG(kind,cols[1],idx).replace(/<clipPath[\s\S]*?<\/clipPath>/,"")+'</g>'+
    '<path d="M50 6 C72 6 88 38 88 70 C88 98 72 114 50 114 C28 114 12 98 12 70 C12 38 28 6 50 6 Z" fill="none" stroke="currentColor" stroke-width="3"/></svg>'+
    '<span class="egg-caption">Egg esquemático</span>';
  card.insertBefore(art,card.firstChild);
  var element=(kinship.split("·")[1]||"—").trim();
  var tendency=card.dataset.tendency||"";
  tendency=tendency?tendency.charAt(0).toUpperCase()+tendency.slice(1):"";
  var farm=name==="Great Poogie"?"Não aparece em dens: Egg único ao reunir os 100 Poogies.":farmText;
  monsties.push({
    name:name,fam:fam,tendency:tendency,
    element:element,riding:riding,kinship:kinship,
    eggLoc:eggLoc,egg:eggText,farm:farm,retreat:retreat
  });
});
monsties.sort(function(a,b){return a.name.localeCompare(b.name);});
/* Egg esquemático reutilizável (fichas e comparador 1 contra 1) */
window.__eggArt=function(name,eggText){
  var cols=COLORS[name]||["#e9dcbc","#0e3a3a"],kind=patternKind(eggText||""),uid="duel-"+name.replace(/[^a-z0-9]+/gi,"-");
  return '<svg viewBox="0 0 100 120" aria-hidden="true" focusable="false"><defs>'+patternSVG(kind,cols[1],uid)+'</defs>'+
    '<path d="M50 6 C72 6 88 38 88 70 C88 98 72 114 50 114 C28 114 12 98 12 70 C12 38 28 6 50 6 Z" fill="'+cols[0]+'"/>'+
    '<g clip-path="url(#eggclip-'+uid+')">'+patternSVG(kind,cols[1],uid).replace(/<clipPath[\s\S]*?<\/clipPath>/,"")+'</g>'+
    '<path d="M50 6 C72 6 88 38 88 70 C88 98 72 114 50 114 C28 114 12 98 12 70 C12 38 28 6 50 6 Z" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
};
})();
(function(){
"use strict";
var $=window.__mhs2.$;
/* ---------- Mapa: marcos clicáveis por região ---------- */
/* posicoes geograficas dos 33 marcadores: [Poogie, Den, marco] por regiao — reposicionados na correcao geografica de 16/12/2026 */
var LANDMARK_POS={
 pondry:[[265,575],[350,665],[168,532]],
 darj:[[180,405],[335,290],[408,452]],
 gildegaran:[[705,545],[765,655],[628,468]],
 babda:[[858,590],[990,695],[968,572]],
 trese:[[868,502],[1012,505],[824,395]],
 albarax:[[935,448],[1002,458],[972,398]],
 dovan:[[828,272],[982,272],[978,148]],
 koapni:[[492,124],[578,196],[498,192]],
 naubaka:[[702,118],[642,198],[685,182]],
 celion:[[178,118],[332,108],[366,196]],
 postgame:[[118,778],[200,774],[282,778]]
};
var LANDMARKS=[
["pondry","poogie","Poogies de Pondry","Marshmallow 001 fica em Mt. Pondry Caves (Herb ×5); Pumpkin 002 fica no arco de pedra depois de Hakum e pede Jump (Rare Steak ×5).","pondry-hills"],
["pondry","den","Dens de Pondry","Depois de purificar a região, Rathalos, Azure Rathalos, Nargacuga e Ruby Basarios aparecem nos dens da área."],
["pondry","boss","Mt. Pondry Caves","Local do Rite of Kinship e do primeiro trial; também é a caverna dos Konchu (Yellow) de Rolling Panic."],
["darj","poogie","Poogies de Darj","Porky 005 fica numa pedra em Darj Rock Baths (Well-Done Steak ×3); Pearl 058 fica na parte baixa de Wintertide Tunnel, antes do Khezu.","darj-snowfields"],
["darj","den","High Rank Den de Darj","Oroshi Kirin é o Egg raro de High Rank associado a Darj Snowfields."],
["darj","boss","Wintertide Tunnel","Passagem de saída de Darj, com Khezu no caminho e A Fascinating Khezu como Normal Subquest."],
["gildegaran","poogie","Poogies de Monsonne","Honeycomb 100 fica em Monsonne Plains; Mint 025, Ooom 026 e Lime 030 ficam na área de praia de Gildegaran/Monsonne — Lime pede Swim.","monsonne-plains"],
["gildegaran","den","High Rank Dens de Monsonne","Rajang e Kirin são os Eggs raros de High Rank associados a Monsonne Plains."],
["gildegaran","boss","Gildegaran","Cidade dos Hunters: Guild, Smithy, Hall of Scriveners e os boards urbanos de Subquests."],
["babda","poogie","Poogie da Babda","Snake 066 fica num Peculiar Den acessado de Babda Rainforest, na plataforma noroeste (Fleetfoot Potion ×3).","babda-rainforest"],
["babda","den","Dens da Babda","Nerscylla e Gypceros são os alvos clássicos dos dens e Normal Subquests da floresta."],
["babda","boss","Great Tree / mural","O mural de Redan e o arco do Reverto fazem da Babda a região de lore do meio do jogo."],
["trese","poogie","Poogies do deserto","Procure nos arredores de Oasum e nas rotas de Trese; vários pedem Riding Actions de travessia.","trese-desert"],
["trese","den","Dens de Trese","Diablos e Black Diablos são os Eggs de peso do deserto; Monoblos/White Monoblos entram no pós-jogo."],
["trese","boss","Oasum","Acampamento do deserto e base das quests de água, Cephadrome e commodities."],
["albarax","poogie","Poogies de Albarax","A cidade concentra serviços e quests de moradores; confira telhados e becos com Riding Actions.","albarax"],
["albarax","den","Arena de Albarax","Tournaments e batalhas Rider × Rider moram aqui — o coração do PvP do Stories 1."],
["albarax","boss","Hunter's Guild","Ponto de Subquests da Guild e de encontros com Hunters profissionais."],
["dovan","poogie","Poogies de Dovan","Áreas de lava pedem Cool Mist; explore minas e plataformas com cuidado térmico.","dovan-mines"],
["dovan","den","High Rank Dens de Dovan","Molten Tigrex e Teostra são os Eggs raros de High Rank do vulcão."],
["dovan","boss","Manelger's Laboratory","Laboratório do arco de Geo-Fulkright, Kinship Stones falsas e Numbers."],
["koapni","poogie","Poogies de Koapni","Vila Felyne cheia de cantos altos e becos; Riding Actions de salto/trepar ajudam.","koapni-village"],
["koapni","den","Generation Gap","A Special Subquest associada ao Egg de Glavenus fica ligada a Koapni Village."],
["koapni","boss","Porto de Koapni","Koapni, em Naubaka Island, é a porta para Aowa Valley e Paupau Beach e para o passado do Navirou — sem detalhes no modo sem spoilers."],
["naubaka","poogie","Poogies de Naubaka","Paupau Beachfront pede Swim para vários pontos e Eggs costeiros.","paupau-beach"],
["naubaka","den","Dens de Naubaka","Lagiacrus e Ivory Lagiacrus aparecem depois da purificação de Pondry; Kecha Wacha e Yian Garuga também moram aqui."],
["naubaka","boss","Paupau Beach","Praia de travessia com Swim e acesso aos dens costeiros."],
["celion","poogie","Poogies de Mt. Celion","Montanha de fim de jogo: leve itens de status e confira plataformas altas.","mt-celion"],
["celion","den","Dens de Mt. Celion","Brachydios, Deviljho e Stygian Zinogre são Eggs de peso; Kushala Daora é o raro de High Rank."],
["celion","boss","Ruins of Zalam","Marco da reta final. No modo sem spoilers, fique só com isto: é o destino da história principal."],
["postgame","poogie","Poogies e 100%","Fechar os 100 Poogies libera o Egg único do Great Poogie.","all"],
["postgame","den","Tower of Illusion","Andares 19F e 29F concentram Eggs raros de pós-jogo, incluindo Elder Dragons."],
["postgame","boss","Labyrinth of Ordeals","Desafio final de pós-jogo; a comunidade recomenda Labyrinth antes da Tower. Detalhes ficam nos envelopes de spoiler."]
];
var svg=document.querySelector(".map-wrap svg"),panel=$("landmarkPanel");
var TYPE_LABEL={poogie:"Poogie",den:"Rare / High Rank Den",boss:"Chefe / marco"};
var counters={};
function shape(type,x,y){
  if(type==="poogie")return '<polygon class="marker" points="'+x+","+(y-12)+" "+(x+12)+","+y+" "+x+","+(y+12)+" "+(x-12)+","+y+'"/>';
  if(type==="den")return '<rect class="marker" x="'+(x-10)+'" y="'+(y-10)+'" width="20" height="20"/>';
  return '<polygon class="marker" points="'+x+","+(y-13)+" "+(x+13)+","+(y+10)+" "+(x-13)+","+(y+10)+'"/>';
}
LANDMARKS.forEach(function(lm,i){
  var region=lm[0],type=lm[1],title=lm[2],text=lm[3];
  var spots=LANDMARK_POS[region];if(!spots||!svg)return;
  var idx=counters[region]||0;counters[region]=idx+1;
  var spot=spots[idx]||spots[0],x=spot[0],y=spot[1];
  var g=document.createElementNS("http://www.w3.org/2000/svg","g");
  g.setAttribute("class","landmark "+type);
  g.setAttribute("tabindex","0");
  g.setAttribute("role","button");
  g.setAttribute("aria-label",TYPE_LABEL[type]+": "+title);
  g.innerHTML=shape(type,x,y);
  function show(){
    svg.querySelectorAll(".landmark.active").forEach(function(n){n.classList.remove("active");});
    g.classList.add("active");
    var guide=lm[4]?'<p><a class="btn btn-rath" href="#/jogando/poogies" data-poogie-region="'+esc(lm[4])+'">Abrir no guia de Poogies</a></p>':"";
    panel.innerHTML='<p class="kicker">'+esc(TYPE_LABEL[type])+'</p><h3>'+esc(title)+'</h3><p>'+esc(text)+'</p>'+guide+'<p class="note">Marcador no ponto geográfico da região — ainda esquemático, não é coordenada exata do jogo.</p>';
  }
  g.addEventListener("click",function(e){e.stopPropagation();show();});
  g.addEventListener("keydown",function(e){
    if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();show();}
  });
  g.dataset.region=region;g.dataset.type=type;
  svg.appendChild(g);
});
window.__showLandmark=function(region,type){
  var g=svg.querySelector('.landmark[data-region="'+region+'"][data-type="'+(type||"poogie")+'"]');
  if(g){g.dispatchEvent(new Event("click",{bubbles:true}));}
};

/* ---------- Exportar / importar dados locais ---------- */
var status=$("dataStatus");
$("exportData").addEventListener("click",function(){
  var payload={
    app:"monster-hunter-stories-arquivo-completo",
    version:1,
    exportedAt:new Date().toISOString(),
    checklist:store("mhs-checklist-v1")||{},
    diary:store("mhs-diary-v1")||{},
    team:store("mhs-team-v1")||[],
    armor:store("mhs-armor-v1")||{},
    storyPhase:store("mhs-story-phase-v1")||"",
    prefs:store("mhs-prefs-v1")||{},
    achievements:store("mhs-achievements-v1")||{},
    diarySessions:store("mhs-diary-sessions-v1")||[],
    build:store("mhs-build-v1")||null,
    bookmarks:store("mhs-bookmarks-v1")||[],
    poogies:store("mhs-poogies-v1")||{},
    steamAchievements:store("mhs-steam-achievements-v1")||{},
    recentViewed:store("mhs-recent-viewed-v1")||[],
    fieldMissions:store("mhs-field-missions-v1")||{done:{},notes:{}},
    navirouOutfits:store("mhs-navirou-outfits-v1")||{},
    onlineDownloads:store("mhs-online-download-v1")||{},
    spoilerSafe:window.__spoilerSafe?window.__spoilerSafe():true
  };
  var blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  var url=URL.createObjectURL(blob);
  var a=document.createElement("a");
  a.href=url;a.download="monster-hunter-stories-dados.json";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},1000);
  status.textContent="Backup baixado: checklist, Poogies, achievements e perfil Steam, missões de campo e anotações, roupas do Navirou, online & downloads, Diário, sessões, time, armor set, build, fase, marcos, preferências e modo de spoiler.";
});
/* Importação transacional (21/12/2026): valida antes de gravar, tira snapshot
   das chaves atuais e, em qualquer falha depois da primeira gravação, restaura
   o snapshot antes de afirmar que nada foi alterado. Se a restauração também
   falhar, a mensagem diz isso — sem promessa falsa. */
var IMPORT_KEYS=["mhs-checklist-v1","mhs-diary-v1","mhs-team-v1","mhs-armor-v1",
  "mhs-story-phase-v1","mhs-prefs-v1","mhs-achievements-v1","mhs-diary-sessions-v1",
  "mhs-build-v1","mhs-bookmarks-v1","mhs-recent-viewed-v1","mhs-poogies-v1",
  "mhs-steam-achievements-v1","mhs-field-missions-v1","mhs-navirou-outfits-v1",
  "mhs-online-download-v1","mhs-spoiler-mode-v1"];
function snapshotKeys(){
  var snap={};
  IMPORT_KEYS.forEach(function(k){snap[k]=localStorage.getItem(k);});
  return snap;
}
function restoreKeys(snap){
  var ok=true;
  IMPORT_KEYS.forEach(function(k){
    try{
      if(snap[k]==null)localStorage.removeItem(k);
      else localStorage.setItem(k,snap[k]);
    }catch(e){ok=false;}
  });
  return ok;
}
/* Validação interna do backup (21/12/2026, segunda revisão externa):
   o formato de fora não basta — item inválido dentro de uma lista
   (ex.: uma sessão nula em diarySessions) era aceito, gravado e
   passava a dar erro a cada abertura. Cada campo presente é conferido
   item a item ANTES de qualquer gravação; campo ausente continua
   opcional (backup antigo), campo presente com tipo errado rejeita
   o arquivo inteiro, sem tocar nos dados atuais. */
function validateImported(data){
  function isObj(v){return !!v&&typeof v==="object"&&!Array.isArray(v);}
  function isStr(v){return typeof v==="string";}
  function bad(field){throw new Error("itens:"+field);}
  function mapOf(field,v,ok){
    if(v===undefined)return;
    if(!isObj(v))bad(field);
    Object.keys(v).forEach(function(k){if(!ok(v[k]))bad(field);});
  }
  function listOf(field,v,ok,max){
    if(v===undefined)return;
    if(!Array.isArray(v)||(max&&v.length>max))bad(field);
    v.forEach(function(it){if(!ok(it))bad(field);});
  }
  function flag(v){return typeof v==="boolean"||v===1||v===0;}
  mapOf("checklist",data.checklist,function(v){return typeof v==="boolean";});
  mapOf("diary",data.diary,isStr);
  listOf("team",data.team,isStr,6);
  if(data.armor!==undefined){
    if(!isObj(data.armor))bad("armor");
    if(data.armor.set!==undefined&&!isStr(data.armor.set))bad("armor");
    if(data.armor.monstie!==undefined&&!isStr(data.armor.monstie))bad("armor");
    listOf("armor",data.armor.talisman,isStr,2);
  }
  if(data.storyPhase!==undefined&&!isStr(data.storyPhase))bad("storyPhase");
  if(data.prefs!==undefined){
    if(!isObj(data.prefs))bad("prefs");
    Object.keys(data.prefs).forEach(function(k){
      var v=data.prefs[k];
      if(k==="theme"){if(v!=="light"&&v!=="dark"&&v!=="auto")bad("prefs");}
      else if(typeof v!=="boolean"&&!isStr(v)&&typeof v!=="number"&&v!==null)bad("prefs");
    });
  }
  mapOf("achievements",data.achievements,isStr);
  listOf("diarySessions",data.diarySessions,function(it){
    if(!isObj(it)||!isStr(it.date))return false;
    return ["dateKey","time","phase","phaseLabel","capture"].every(function(k){
      return it[k]===undefined||isStr(it[k]);
    });
  });
  if(data.build!==undefined&&data.build!==null){
    if(!isObj(data.build))bad("build");
    if(data.build.target!==undefined&&!isStr(data.build.target))bad("build");
    listOf("build",data.build.genes,isStr);
    if(data.build.savedAt!==undefined&&!isStr(data.build.savedAt))bad("build");
  }
  function shelfItem(it){
    return isObj(it)&&isStr(it.kind)&&it.kind!==""&&isStr(it.name)&&it.name!=="";
  }
  listOf("bookmarks",data.bookmarks,shelfItem);
  listOf("recentViewed",data.recentViewed,shelfItem);
  mapOf("poogies",data.poogies,flag);
  if(data.steamAchievements!==undefined){
    var st=data.steamAchievements;
    if(!isObj(st))bad("steamAchievements");
    if(st.profile!==undefined&&!isStr(st.profile))bad("steamAchievements");
    if(st.lastSync!==undefined&&!isStr(st.lastSync))bad("steamAchievements");
    mapOf("steamAchievements",st.done,function(v){
      return isObj(v)&&(v.at===undefined||v.at===null||typeof v.at==="number")&&
        (v.via===undefined||isStr(v.via));
    });
  }
  if(data.fieldMissions!==undefined){
    var fm=data.fieldMissions;
    if(!isObj(fm))bad("fieldMissions");
    mapOf("fieldMissions",fm.done,function(v){return typeof v==="boolean";});
    mapOf("fieldMissions",fm.notes,isStr);
    mapOf("fieldMissions",fm.reopened,function(v){return typeof v==="boolean";});
    if(fm.updatedAt!==undefined&&!isStr(fm.updatedAt))bad("fieldMissions");
  }
  mapOf("navirouOutfits",data.navirouOutfits,flag);
  mapOf("onlineDownloads",data.onlineDownloads,flag);
  if(data.spoilerSafe!==undefined&&typeof data.spoilerSafe!=="boolean")bad("spoilerSafe");
  if(data.version!==undefined&&typeof data.version!=="number")bad("version");
  if(data.exportedAt!==undefined&&!isStr(data.exportedAt))bad("exportedAt");
}
function applyImported(data){
  if(window.__applyNavirouOutfits)window.__applyNavirouOutfits();
  if(window.__applyOnlineDownloads)window.__applyOnlineDownloads();
  if(window.__applyFieldMissions)window.__applyFieldMissions();
  if(window.__applyPoogies)window.__applyPoogies();
  if(window.__applySteamAchievements)window.__applySteamAchievements();
  document.querySelectorAll("#checklist input[type=checkbox]").forEach(function(cb){
    cb.checked=!!(data.checklist&&data.checklist[cb.id]);
    cb.dispatchEvent(new Event("change",{bubbles:true}));
  });
  ["dStory","dRegion","dParty0","dParty1","dParty2","dParty3","dParty4","dParty5","dFav","dGoal","dNotes"].forEach(function(id){
    var inp=document.getElementById(id);if(!inp)return;
    inp.value=(data.diary&&data.diary[id])||"";
    inp.dispatchEvent(new Event("input",{bubbles:true}));
  });
  if(window.__applyTeam)window.__applyTeam();
  if(window.__applyArmor)window.__applyArmor();
  if(typeof data.spoilerSafe==="boolean"&&window.__applySpoiler)window.__applySpoiler(data.spoilerSafe,false);
}
function applySnapshot(snap){
  function parse(k,fallback){
    try{var v=JSON.parse(snap[k]||"null");return v==null?fallback:v;}catch(e){return fallback;}
  }
  applyImported({
    checklist:parse("mhs-checklist-v1",{}),
    diary:parse("mhs-diary-v1",{}),
    spoilerSafe:parse("mhs-spoiler-mode-v1",true)
  });
}
$("importData").addEventListener("change",function(e){
  var file=e.target.files&&e.target.files[0];
  if(!file)return;
  var reader=new FileReader();
  reader.onload=function(){
    var snap=null;
    try{
      var data;
      try{data=JSON.parse(String(reader.result||""));}
      catch(parseErr){throw new Error("json");}
      if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("formato");
      if(data.app!=="monster-hunter-stories-arquivo-completo")throw new Error("outro-arquivo");
      if(!data.checklist||typeof data.checklist!=="object"||Array.isArray(data.checklist)||
         !data.diary||typeof data.diary!=="object"||Array.isArray(data.diary))throw new Error("incompleto");
      validateImported(data);
      /* A partir daqui pode gravar: snapshot antes da primeira escrita.
         Escrita direta (sem store) para a falha aparecer em vez de sumir. */
      snap=snapshotKeys();
      function write(k,v){localStorage.setItem(k,JSON.stringify(v));}
      write("mhs-checklist-v1",data.checklist||{});
      write("mhs-diary-v1",data.diary||{});
      if(Array.isArray(data.team))write("mhs-team-v1",data.team);
      if(data.armor&&typeof data.armor==="object")write("mhs-armor-v1",data.armor);
      if(typeof data.storyPhase==="string")write("mhs-story-phase-v1",data.storyPhase);
      if(data.prefs&&typeof data.prefs==="object"&&!Array.isArray(data.prefs))write("mhs-prefs-v1",data.prefs);
      if(data.achievements&&typeof data.achievements==="object"&&!Array.isArray(data.achievements))write("mhs-achievements-v1",data.achievements);
      if(Array.isArray(data.diarySessions))write("mhs-diary-sessions-v1",data.diarySessions);
      if(data.build&&typeof data.build==="object"&&!Array.isArray(data.build))write("mhs-build-v1",data.build);
      if(Array.isArray(data.bookmarks))write("mhs-bookmarks-v1",data.bookmarks);
      if(Array.isArray(data.recentViewed))write("mhs-recent-viewed-v1",data.recentViewed);
      if(data.poogies&&typeof data.poogies==="object"&&!Array.isArray(data.poogies))write("mhs-poogies-v1",data.poogies);
      if(data.steamAchievements&&typeof data.steamAchievements==="object"&&!Array.isArray(data.steamAchievements))write("mhs-steam-achievements-v1",data.steamAchievements);
      if(data.fieldMissions&&typeof data.fieldMissions==="object"&&!Array.isArray(data.fieldMissions))write("mhs-field-missions-v1",data.fieldMissions);
      if(data.navirouOutfits&&typeof data.navirouOutfits==="object"&&!Array.isArray(data.navirouOutfits))write("mhs-navirou-outfits-v1",data.navirouOutfits);
      if(data.onlineDownloads&&typeof data.onlineDownloads==="object"&&!Array.isArray(data.onlineDownloads))write("mhs-online-download-v1",data.onlineDownloads);
      applyImported(data);
      status.textContent="Backup restaurado: checklist, Poogies, achievements e perfil Steam, missões de campo e anotações, roupas do Navirou, online & downloads, Diário, sessões, time, armor set, build, fase, marcos, preferências e modo de spoiler.";
      document.dispatchEvent(new CustomEvent("mhs-data-imported"));
    }catch(err){
      var why={
        "json":"o arquivo não é um JSON legível (pode estar corrompido ou ser outro tipo de arquivo).",
        "itens":"o backup tem itens em formato inválido dentro de uma das listas (campo “"+String((err&&err.message)||"").slice(6)+"”) — provavelmente o arquivo foi editado ou corrompido.",
        "outro-arquivo":"este JSON não foi exportado por este arquivo (campo de identificação diferente).",
        "incompleto":"o JSON é deste arquivo, mas falta a checklist ou o Diário do Rider dentro dele.",
        "formato":"o conteúdo não tem o formato esperado de dados do arquivo."
      }[String((err&&err.message)||"").split(":")[0]];
      if(!snap){
        /* Falhou antes de qualquer gravação. */
        status.textContent="Não consegui restaurar: "+(why||"algo no arquivo não bateu com o formato esperado.")+" Nada foi alterado — sua checklist e seu diário atuais continuam intactos neste navegador.";
      }else if(restoreKeys(snap)){
        try{applySnapshot(snap);}catch(e2){}
        /* applySnapshot pode regravar via handlers; o snapshot manda por último. */
        restoreKeys(snap);
        status.textContent="Não consegui restaurar: "+(why||"a gravação falhou no meio do caminho (armazenamento cheio ou indisponível).")+" Desfiz a importação e restaurei seus dados anteriores — nada foi alterado.";
      }else{
        status.textContent="Não consegui restaurar e também não consegui desfazer por completo: parte dos dados pode ter sido substituída. Se você tem o JSON de backup anterior, importe-o de novo; sem ele, confira checklist e Diário antes de continuar.";
      }
    }
    e.target.value="";
  };
  reader.onerror=function(){status.textContent="Não consegui ler o arquivo selecionado. Nada foi alterado — seus dados atuais continuam intactos.";e.target.value="";};
  reader.readAsText(file);
});
})();
