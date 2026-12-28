
/* ===== Missões de campo =====
   As lacunas declaradas do arquivo como tarefas cumpríveis jogando:
   só entra o que um jogador sozinho consegue observar ou testar na tela,
   em tempo razoável. Taxa estatística, datamining e fonte externa ficam
   fora do checklist (lista "fora do alcance do jogo" na própria página).
   Estado e anotações persistem em mhs-field-missions-v1 e entram no
   JSON de backup (exportar/restaurar em Diário). */
(function(){
"use strict";
function $(id){return document.getElementById(id);}
var KEY="mhs-field-missions-v1";
var GROUPS=[
 ["rapida","Observação rápida","Abrir a tela certa e ler. A maioria se resolve numa visita à Smithy, ao Stable ou ao Quest Board — sem farm, sem amostra.","search"],
 ["medida","Teste simples no jogo","Comparar com e sem, na mesma condição, poucas repetições. Nada de estatística enorme: o objetivo é o número ou o comportamento que a própria tela mostra.","gauge"],
 ["visual","Conferência visual","Comparar o que o arquivo desenhou com o que o jogo mostra, região a região, no seu ritmo de exploração.","eye"],
 ["foto","Missões de foto","Print do seu próprio jogo, estilo Pokémon Snap: fotografar a tela certa, com o alvo legível, e enviar pelo chat. A foto entra no arquivo como evidência sua, creditada e datada.","camera"]
];
/* [id, tipo, título, o que falta e por que importa, passos[], o que anotar,
    dificuldade · tempo, pré-requisito, rota da lacuna, rótulo da rota] */
var M=[
["dai-blade","rapida","DAI Blade aparece na Smithy do remaster?",
 "O custo em Zenny da forja dela não foi confirmado e a linha está como lacuna no banco. Como é colaboração externa (legado), talvez ela nem exista no remaster — e isso também é a resposta.",
 ["Abra a Smithy e procure a DAI Blade na lista de Great Swords forjáveis.","Se aparecer, leia materials e custo em Zenny da forja e de cada upgrade.","Se não aparecer, confira também se algum NPC ou quest a menciona."],
 "Ex.: “DAI Blade não aparece na Smithy do remaster” — ou o custo exato, se aparecer.",
 "Fácil · 5 min","Smithy liberada (começo da campanha).","#/montar/weapons","Banco de Weapons"],
["ska-shielding","rapida","Ska Punk mira quem? Shielding Yodel dura quanto?",
 "As fontes divergem: Ska Punk em um inimigo ou em todos; Shielding Yodel sem duração confirmada em inglês (a fonte japonesa resume como imunidade a status por 3 turnos). Uma batalha com Hunting Horn resolve os dois.",
 ["São duas Hunting Horns diferentes (nenhuma tem as duas melodies): Ska Punk é da Fatalis Menace; Shielding Yodel, da Zurogong Primo/Secundo. Equipe uma de cada vez.","Com a Fatalis Menace, numa batalha com 2+ inimigos, feche o combo Technical → Technical → Technical e observe quantos inimigos perdem Defense.","Com a Zurogong, feche Technical → Technical → Technical para o Shielding Yodel e conte os turnos até o efeito sair da party."],
 "Ex.: “Ska Punk acertou os 2 inimigos; Shielding Yodel durou 3 turnos.”",
 "Média · 10 min por melody","Fatalis Menace (Ska Punk) e Zurogong Primo/Secundo (Shielding Yodel).","#/montar/weapons","Glossário de Weapon Skills"],
["hail-queen","rapida","Hail to the Queen paga o quê?",
 "Recompensa divergente no banco de quests: Game8 lista All-Res Jewel ×1; TheGamer, Duramboros Seal ×1. A tela de conclusão da quest decide.",
 ["Pegue Hail to the Queen no board de Gildegaran/Monsonne quando ela aparecer.","Complete (abater uma Rathian em Monsonne Plains) e leia a tela de recompensas inteira.","Confira também EXP e Zenny pagos, para fechar a linha toda."],
 "Ex.: “Hail to the Queen: 9000 EXP, 7000 Zenny, All-Res Jewel ×1.”",
 "Média · uma quest","Quest disponível no board (progresso até Monsonne).","#/montar/banco-quests","Banco de quests"],
["armor-skill-desc","rapida","Power Res (L) e Quickfire/Quickice/Quickthunder na tela",
 "Power Res (L) está nas roupas de personagem do banco, mas fora da Armor Skill List consultada; Quickfire/Quickice/Quickthunder divergem entre fontes. A descrição que o próprio jogo mostra é a fonte que falta.",
 ["Equipe uma armor com Power Res (L) (ex.: linha Gale's Clothes) e abra a tela de status/Skills do Rider.","Leia a descrição de Power Res (L) e das Quick* que você tiver, palavra por palavra.","Se a tela mostrar número ou duração, anote; se disser só “slightly/greatly”, anote isso também."],
 "Ex.: descrição literal de cada Skill + qualquer número que a tela mostre.",
 "Fácil · 5 min","Ter uma armor com uma dessas Skills.","#/montar/armor","Glossário de Armor Skills"],
["crossblaze","rapida","5 · Crossblaze do Glavenus: conferir o alvo na tela",
 "A pesquisa respondeu: Crossblaze atinge um inimigo, com MV 2,30 e sem status extra (Kiranico + capch.net; 3DS/mobile). Falta a confirmação definitiva do remaster: ver a Kinship Skill acertar um alvo só na sua tela.",
 ["Com um Glavenus no time, encha o Kinship Gauge e faça Ride On numa batalha com 2 ou mais inimigos.","Dispare Crossblaze e observe quantos inimigos são atingidos e se algum status aparece.","Anote o dano e o alvo; se acertar todos ou aplicar status, registre a divergência."],
 "Ex.: “Crossblaze no remaster: um inimigo, sem status — confirma a pesquisa.”",
 "Média · uma batalha","Glavenus no time e Ride On liberado.","#/monsties/monsties","Monsties — glossário de Kinship Skills"],
["prayer-settlements","rapida","Quais settlements têm Prayer Pot? E a Melynx Inc. vende o quê?",
 "A lista exata de settlements com pote e o estoque/preço completos dos Charms na Melynx Inc. não fecharam nas fontes. É inventário de tela, vila a vila.",
 ["Em cada settlement novo, procure o Prayer Pot junto aos serviços da vila e anote se existe e onde fica.","Na Melynx Inc., abra a loja e liste cada Charm à venda com preço.","Repita se o estoque mudar depois de avançar na história."],
 "Ex.: “Hakum: sim, perto da casa do Rider. Gildegaran: sim. Melynx: Tracking Charm — X Zenny…”",
 "Fácil · 2 min por vila","Nenhum — vai anotando conforme avança.","#/jogando/prayer-pot","Prayer Pot"],
["rite-custo","rapida","Rite of Channeling: quanto custa o doador no remaster?",
 "O custo exato do doador no remaster não foi confirmado. A tela de confirmação do Rite mostra antes de você pagar — é só ler antes de confirmar.",
 ["No Stable, abra o Rite of Channeling com um doador qualquer selecionado.","Leia a tela de confirmação: custo em Zenny (se houver) e o que acontece com o doador.","Cancele sem confirmar, se não quiser gastar o doador — a leitura já é o dado."],
 "Ex.: “Rite: doador consumido, custo X Zenny” — ou “sem custo em Zenny”.",
 "Fácil · 5 min","Rite of Channeling liberado (arco de Darj).","#/montar/genes","Eggs & Genes"],
["quest-recompensas","rapida","Recompensas de quest que o banco marca como lacuna",
 "EXP/Zenny/item fixos de Main Quests, objetivos de Subquests e gatilhos/custos de Special e Forge Quests ficaram declarados linha a linha. Cada tela de conclusão que você lê fecha uma linha.",
 ["Ao concluir uma quest, leia a tela de recompensas antes de fechar: EXP, Zenny e item.","Anote o nome exato da quest junto dos três valores — a comparação com o banco é feita depois, a partir da sua anotação.","Vale para Main, Subquest, Special e Forge Quest: uma linha por quest concluída."],
 "Ex.: “Quest X: 1200 EXP, 800 Zenny, item Y ×1 (banco dizia lacuna).”",
 "Fácil · 1 min por quest","Nenhum — vale para a quest que você já ia fazer.","#/montar/banco-quests","Banco de quests"],
["forja-gatilhos","rapida","Quando cada receita aparece na Smithy?",
 "O gatilho exato que libera muitas receitas de forja continua não confirmado. Não dá para testar de uma vez: é diário de desbloqueio, anotado no momento em que a receita surge.",
 ["Ao voltar à Smithy depois de um marco (nova região, chefe, material novo), veja se surgiram receitas novas.","Anote a receita nova e o que você tinha acabado de fazer no jogo.","Se a receita pede um material que você pegou pela primeira vez, anote isso — pode ser o gatilho."],
 "Ex.: “Receita X apareceu depois de chegar a Gildegaran / de pegar o material Y.”",
 "Fácil · 2 min por visita","Smithy liberada; missão contínua da campanha.","#/montar/armor","Banco de Armor"],
["bottle-cap-marcos","rapida","10 · Bottle Caps do Guildmaster: conferir Following Dreams na tela",
 "A pesquisa respondeu: a coleção do Guildmaster é a cadeia Following Dreams 1–6, com entregas próprias de 3/5/8/10/12/20 Bottle Caps e uma roupa do Navirou em cada uma — Yellow Rider, Poindexter's, Cheerleader, Flu Mask, Bandaged e Red Rider's Outfit. Falta ver a cadeia no Quest Board do remaster.",
 ["No Quest Board de Gildegaran/Monsonne, procure Following Dreams 1–6 e leia objetivo e recompensa de cada uma.","Confira se cada entrega pede só a quantidade daquela quest, sem acumular as anteriores.","Anote qualquer diferença de quantidade, roupa, EXP ou Zenny."],
 "Ex.: “Following Dreams 3 pede 8 caps e paga Cheerleader Outfit — confirma a pesquisa.”",
 "Fácil · 5 min no board","Acesso ao Quest Board de Gildegaran/Monsonne.","#/montar/banco-itens","Banco de items — Bottle Caps e Following Dreams"],
["navirou-menu","rapida","Menu de roupas do Navirou: o que já está lá — e existe skin do Floof?",
 "O gatilho exato das roupas de menu (Rider's, Hellblade, Silver Star e as skins dos Numbers) não aparece em guia consultado, a skin do Floof — o Number 6 — não teve nome confirmado e nenhuma fonte publica a lista oficial completa. O seu menu de roupas é a fonte primária que falta.",
 ["No baú de casa, abra as roupas do Navirou e liste tudo o que aparece: nome exato de cada roupa, na ordem da tela.","Marque quais já estão disponíveis e quais aparecem bloqueadas, e anote em que ponto da história você está.","Procure uma quinta skin de Number além de Blazing Beats, Cool Cryo, Flashy Fifi e Smarty-pants Spex — a do Floof. Se as skins dos irmãos ainda não aparecerem, repita a conferência depois do laboratório do Dr. Manelger e de Paupau Beach."],
 "Ex.: “Menu com X roupas neste ponto da história; skins dos Numbers presentes/ausentes; Floof: nome Y — ou não existe skin dele.”",
 "Fácil · 5 min por conferência","Baú de casa liberado; repetir após marcos da história.","#/ler/navirou","Navirou: roupas e Numbers"],

["rider-card-poses","rapida","Rider Card: nomes das poses e limite da saudação",
 "Nenhuma fonte aberta consultada lista as poses do cartão pelo nome, e o limite exato de caracteres da saudação no remaster também não foi confirmado. Os dois estão no mesmo editor: a lista de poses mostra os nomes e a contagem, e o campo da saudação mostra onde o texto trava.",
 ["Antes de mexer, anote a sua saudação atual, para restaurar depois do teste.","No Camp Menu, abra o Rider Card e entre na edição da pose. Liste cada pose pelo nome exato, na ordem da tela, e conte quantas são.","Se alguma pose aparecer bloqueada ou sem nome visível, anote como a tela a apresenta, sem chutar o nome.","Na edição da saudação, digite até o campo não aceitar mais caracteres e conte quantos couberam. Anote se a tela mostra contador e se espaço ou quebra de linha contam, se der para testar.","Apague o teste e restaure a sua saudação."],
 "Ex.: “Poses (N), na ordem da tela: 1. … 2. … Saudação: trava em N caracteres; contador na tela: sim/não.”",
 "Fácil · 10 min","Camp Menu liberado e Rider Card acessível.","#/ler/rider-card","Rider Card (04.5) — pose e saudação"],
["vs-stamps","rapida","Stamps do VS: a tela abre sem outro jogador?",
 "Os stamps são o chat do Network Battle — ícones com mensagens prontas — e a lista completa, com o texto de cada um, não está em fonte aberta consultada. Também não sabemos se o remaster deixa ver ou preparar os stamps fora de uma partida. Esta missão é só verificar isso: não entre em partida só para coletar.",
 ["Procure os stamps nos menus que você alcança sozinho: Camp Menu e a área de Network Battle/VS, sem confirmar partida nem procurar oponente.","Se a tela de stamps abrir, liste cada stamp na ordem da tela, com o texto exato que acompanha o ícone.","Se houver conjuntos ou stamps bloqueados, anote como a tela os apresenta.","Se a tela pedir partida, oponente ou conexão antes de mostrar os stamps, pare aí e anote a tela e a mensagem exatas onde travou."],
 "Ex.: “Sem partida: a tela de stamps abre em …; stamps, na ordem: …” — ou “Trava em …: a tela pede … antes de mostrar os stamps.”",
 "Fácil · 5–10 min","Menus do VS/Network Battle acessíveis. Nenhum oponente é necessário: se o jogo exigir partida, a resposta é onde trava.","#/ler/rider-card","Rider Card (04.5) — stamps do VS"],
["key-items-descricoes","rapida","Key Items: descrições literais dos itens que você já tem",
 "O censo dos 142 Key Items registra nome e grupo, mas as descrições literais não estão transcritas no arquivo, e preço e uso exato dos tickets e selos seguem sem fechamento. A tela de inventário mostra a descrição item a item. É missão contínua e parcial: só os itens que você já tem, poucos por vez — ninguém precisa fechar os 142 de uma vez.",
 ["Abra o inventário na aba Key Items e escolha um lote pequeno de itens que você já tem.","Para cada item do lote, transcreva a descrição literal como a tela mostra, em PT-BR, sem resumir.","Nos tickets e selos, anote também preço e uso quando a tela mostrar — valor de venda, onde troca, para que serve.","Anote quais itens já foram transcritos. Item que você ainda não tem fica para quando ele entrar no inventário."],
 "Ex.: “Bronze Ticket — ‘descrição literal da tela’; preço/uso na tela: … Transcritos até aqui: … Faltam os que ainda não tenho.”",
 "Fácil · 5 min por lote","Itens já no inventário. A missão cresce com o progresso, lote a lote.","#/ler/key-items","Key Items (04.8) — o censo dos 142"],
["prayer-recovery","medida","Recovery Charm: quanto HP volta por turno?",
 "A quantidade exata de HP regenerado por turno não foi confirmada. O número aparece na batalha — basta olhar com HP faltando.",
 ["Ative um Recovery Charm no Prayer Pot e entre numa batalha qualquer.","Deixe Rider e Monstie tomarem dano e anote quanto HP cada um recupera no fim de cada turno.","Observe 2–3 turnos: o valor é fixo ou proporcional ao HP máximo?"],
 "Ex.: “Recovery: Rider +X HP/turno, Monstie +Y HP/turno (HP máx. A/B).”",
 "Fácil · 10 min","Ter um Recovery Charm.","#/jogando/prayer-pot","Prayer Pot — Charms"],
["prayer-mounting","medida","Mounting Charm: o Kinship Gauge enche quanto mais rápido?",
 "A magnitude do Mounting Charm é “não confirmada” na tabela. Comparação simples, sem estatística: mesmo tipo de ação, com e sem o Charm.",
 ["Numa batalha sem o Charm, vença um Head-to-Head e anote quanto o Kinship Gauge subiu (a tela mostra o ganho).","Ative o Mounting Charm, repita a mesma ação contra monstro parecido e anote o ganho.","Compare os dois números — a diferença é a magnitude que falta."],
 "Ex.: “Head-to-Head vencido: +X sem Charm, +Y com Mounting.”",
 "Média · 20 min","Ter um Mounting Charm.","#/jogando/prayer-pot","Prayer Pot — Charms"],
["prayer-teto","medida","Prayer Pot: repetir estende até onde? E o EXP alcança quest?",
 "Teto de duração acumulada, regra de extensão/substituição e se o bônus de EXP afeta recompensa de quest ou Expedition Party não fecharam. Tudo isso a tela do pote e a de recompensa mostram.",
 ["Ative um Charm e, sem esperar expirar, ofereça o mesmo de novo: leia o tempo restante antes e depois.","Faça o mesmo com uma oração paga repetida e anote o teto que a tela mostrar.","Com bônus de EXP ativo, conclua uma quest e anote nome da quest, bônus ativo e EXP pago — a comparação com o banco é feita depois, a partir da anotação."],
 "Ex.: “Charm repetido: 30 min → teto de X min. Quest com +15% EXP pagou o mesmo Y.”",
 "Média · 15 min","Prayer Pot liberado e um Charm sobrando.","#/jogando/prayer-pot","Prayer Pot — lacunas"],
["bingo-pratica","medida","Bingo na prática: o dano muda quanto com a linha fechada?",
 "O percentual exato do Bingo não é publicado — e medir percentual exato pediria amostra que não é missão de jogador. O que dá para coletar jogando é a comparação direta: mesmo Monstie, mesmo alvo, com e sem a linha.",
 ["Escolha um Monstie e anote o dano de um ataque tipado contra um monstro comum, sem Bingo daquele tipo.","Com o mesmo Monstie já com a linha de Bingo fechada (ou outro indivíduo igual), repita o ataque no mesmo tipo de alvo.","Anote os dois danos e os níveis — a razão entre eles é a estimativa honesta."],
 "Ex.: “Power Attack Lv30: 120 sem Bingo, 145 com Power Bingo, mesmo alvo.”",
 "Média · 20 min","Rite of Channeling liberado para montar a linha.","#/montar/genes","Eggs & Genes — Bingo"],
["weapon-heavy","medida","Skills “heavy” e “slightly”: comparação direta de dano",
 "Multiplicador das Skills “heavy” e magnitude dos “slightly” não aparecem nas fontes. Percentual exato é trabalho de datamining; comparação na mesma condição é trabalho de jogador.",
 ["Contra o mesmo tipo de monstro, anote o dano do ataque normal da weapon.","Use a Skill “heavy” da mesma weapon no mesmo alvo e anote o dano.","Para um buff/debuff “slightly”, anote o dano antes e depois do efeito, no mesmo alvo."],
 "Ex.: “Ataque normal 200, Skill heavy 310, mesmo alvo e nível.”",
 "Média · 20 min","Uma weapon com Skill “heavy” ou buff “slightly”.","#/montar/weapons","Glossário de Weapon Skills"],
["armor-sml","medida","Armor Skills (S)/(M)/(L): o que muda na tela de status?",
 "Fora os poucos casos medidos pela comunidade, os percentuais de (S)/(M)/(L) são “slightly/greatly” do jogo. A tela de status mostra parte disso sem nenhuma amostra.",
 ["Equipe uma armor com Skill (S), (M) ou (L) e abra a tela de status do Rider.","Anote qualquer número que mude ao equipar/desequipar (Attack, Defense, resistências).","Se a tela não mostrar número, anote a descrição literal — é o teto do que o jogo revela."],
 "Ex.: “Might (M): Attack 150 → 157 na tela” — ou “sem número na tela, descrição diz …”.",
 "Fácil · 10 min","Armors com Skills de níveis diferentes, se tiver.","#/montar/armor","Glossário de Armor Skills"],
["kinship-niveis","medida","Kinship Level 1 × 3: o que muda além do dano?",
 "O multiplicador de dano por Kinship Level não é publicado. Comparar a mesma Kinship Skill nos Levels 1 e 3, no mesmo tipo de alvo, dá a ordem de grandeza que o arquivo pode citar como observação.",
 ["Monte (Ride On) e dispare a Kinship Skill já no Level 1 contra um monstro comum; anote o dano.","Noutra batalha parecida, segure até o Level 3 e dispare a mesma Skill; anote o dano.","Anote também se o efeito extra (status, cura) mudou de comportamento."],
 "Ex.: “Kinship Skill X: 400 no Lv1, 900 no Lv3, alvos parecidos.”",
 "Média · 20 min","Ride On liberado (começo da campanha).","#/monsties/monsties","Glossário de Kinship Skills"],
["selvagens-partes","medida","Monstros selvagens: virada de fase e enrage",
 "Padrão de ataque por fase/enrage dos selvagens comuns está ausente dos dados abertos. Fraqueza por parte do corpo não entra: monstro comum não tem parte atacável no Stories 1 (correção do Marcos, 20/12/2026) — partes-alvo são de boss. Isso se coleta observando a espécie que você já está caçando — uma de cada vez.",
 ["Escolha uma espécie que você enfrenta com frequência e observe os ataques dela no começo da batalha.","Quando ela ficar enraged ou mudar de fase, anote se a tendency ou os ataques mudam.","Anote também se ela passa a atacar duas vezes ou usa Skill nova depois da virada."],
 "Ex.: “Espécie X: abre Power; enraged vira Speed e ganha ataque duplo.”",
 "Média · durante o farm normal","Nenhum — vale para a espécie do momento.","#/monsties/selvagens","Monstros selvagens"],
["items-ritual","medida","Items e Ritual Items: efeito e duração na prática",
 "Efeitos numéricos e duração de vários items e Ritual Items não foram confirmados sem importar números do Stories 2/3. Usar um item e contar turnos resolve o dele.",
 ["Use o item numa batalha controlada e anote o efeito que a tela mostra (número, status, ícone).","Conte os turnos até o efeito acabar.","Para Ritual Item, anote o que a tela do Rite mostra ao aplicá-lo."],
 "Ex.: “Item X: +Y de Attack por 3 turnos (tela mostrou …).”",
 "Fácil · 10 min por item","Ter o item em questão.","#/montar/banco-itens","Banco de items"],
["glavenus-stats","medida","Glavenus: stats e EXP do seu indivíduo, nível a nível",
 "Speed e EXP total do Glavenus no Lv99 ficaram não confirmados porque a escala publicada diverge. Levar um Glavenus ao 99 só para isso não é missão razoável — mas cada nível que o seu subir, a tela mostra o dado real.",
 ["Abra a tela de status do seu Glavenus e anote nível, HP, Attack, Defense e Speed.","Anote também o EXP que falta para o próximo nível, se a tela mostrar.","Repita quando ele subir de nível no seu ritmo normal — a série vira a curva dele."],
 "Ex.: “Glavenus Lv42: HP …, Atk …, Def …, Spd …; faltam … EXP.”",
 "Fácil · 2 min por registro","Ter o Glavenus (após Koapni).","#/comunidade/stats","Stats Lv99"],

["mapa-marcadores","visual","Mapa redesenhado × mapa do jogo, região a região",
 "O mapa do arquivo foi redesenhado e corrigido, mas costa, tamanhos relativos e o ponto exato de cada marcador seguem aproximados. Só quem abre o mapa do jogo lado a lado fecha isso.",
 ["Abra o mapa-múndi do jogo na região em que você está.","Confira a posição relativa dela contra o desenho descrito em “já sabemos” deste card: vilas, áreas vizinhas e marcadores (Poogies, dens, marcos).","Anote o que estiver deslocado: “marcador X está a leste demais”, “vila Y fica mais ao norte”."],
 "Ex.: “Darj: Wintertide Tunnel fica mais a oeste do que no desenho.”",
 "Fácil · 5 min por região","Nenhum — uma região por vez, quando passar por ela.","#/jogando/mundo","Mapa das regiões"],
["poogies-ponto","visual","Poogies de dica vaga: o marco visual exato",
 "Onde a fonte só diz “no meio da área” (Cinnamon 078, Shamisen 065), o guia repete essa precisão. Quem encontra o Poogie pode deixar o ponto exato para a próxima leitura.",
 ["Ao resgatar um Poogie de dica vaga, pare e olhe em volta antes de sair.","Anote o marco visual mais próximo: ruína, árvore, arco, margem, plataforma.","Anote também a Riding Action que o acesso pediu, se pediu."],
 "Ex.: “Cinnamon 078: atrás da ruína central, lado norte, sem Riding Action.”",
 "Fácil · 1 min por Poogie","Estar na região do Poogie.","#/jogando/poogies","Guia dos 100 Poogies"],
["contrapartes","visual","27 · Butterfly, Maiden's e Borealis: conferir as contrapartes na tela",
 "A pesquisa respondeu: Butterfly, Maiden's e Borealis têm Defense, resistências e Skills iguais às contrapartes Obituary, Guild Knight e Auroros, inclusive nas versões +; Borealis tem Dragon −4. Materials seguem lacuna declarada. Falta comparar os números na Smithy/status do remaster.",
 ["Na Smithy ou no inventário, abra Butterfly, Maiden's e Borealis e as contrapartes Obituary, Guild Knight e Auroros.","Compare Defense, resistências e Skills, incluindo as versões + que você tiver.","Confira especialmente o Dragon −4 da Borealis e anote qualquer divergência."],
 "Ex.: “Borealis = Auroros em Defense/Skills, Dragon −4 — confirma a pesquisa.”",
 "Fácil · 10 min","Smithy ou inventário com as armors visíveis.","#/montar/armor","Banco de Armor"],
["remaster-legacy","visual","O que do legado existe no remaster? Conferência na Smithy e nos boards",
 "Não há lista oficial forma a forma do que DLCs e tournaments antigos estão ativos no remaster; a classificação do arquivo é inferência evidenciada. Presença ou ausência na tela é a conferência possível.",
 ["Na Smithy, procure as formas marcadas como legado no banco (colaborações externas).","Nos Quest Boards e na Arena, procure tournaments e quests de DLC antigos.","Anote o que aparece e o que não aparece — ausência confirmada também fecha a classificação."],
 "Ex.: “Forma X: não aparece na Smithy do remaster. Tournament Y: presente na Arena.”",
 "Média · 20 min","Smithy e boards das vilas principais acessíveis.","#/ler/versoes","Versões"],
["egg-cores","visual","Cores e padrões dos Eggs: desenho do arquivo × Egg da tela",
 "Os desenhos de Egg do catálogo são esquemáticos e próprios, feitos a partir dos padrões e cores descritos. No nest, o Egg real está na sua frente.",
 ["Ao pegar um Egg num den, observe cor base, padrão e cores do desenho antes de sair do nest.","Descreva o Egg como ele é na tela, sem depender da ficha: fundo, desenho e cores.","Anote espécie (se já souber), região do den e a descrição — a comparação com o desenho do arquivo é feita depois."],
 "Ex.: “Egg de X em Pondry: fundo azul-acinzentado, zigue-zague laranja — bate com a ficha.”",
 "Fácil · 1 min por Egg","Nenhum — durante a coleta normal de Eggs.","#/monsties/monsties","Catálogo de Monsties"],
["placas-lore","visual","Placas e Mural of Redan: transcrever o texto literal, vila a vila",
 "Nenhuma fonte aberta consultada transcreve placas de vila ou livros de lore do Stories 1, o texto literal do Mural of Redan também não está publicado, e o Frigid Jewel Lore é o único dos 22 Bead/Jewel Lore sem local confirmado. É missão contínua: uma vila por vez, conforme o seu progresso — sem voltar atrás só para isso. A coleta do pareamento livro–receita também mora aqui: ao obter um dos livros listados nos passos, o que aparecer no Combine é o dado que falta.",
 ["Em cada vila ou local que você visitar, interaja com placas, quadros e livros legíveis e transcreva o texto literal como a tela mostra, em PT-BR.","Anote junto o local exato de cada texto: vila e onde a placa fica.","Quando a história chegar ao Mural of Redan, transcreva o texto inteiro, sem resumir. Se ele só puder ser lido em parte, anote até onde a tela deixou ler.","Se você abrir um baú vermelho com Bead/Jewel Lore, anote o local exato — o pareamento dos recipe books já fechou por pesquisa em 21/12/2026"],
 "Ex.: “Hakum Village, placa junto a …: ‘texto literal’. Mural of Redan: ‘texto literal’. Frigid Jewel Lore: baú vermelho em … Royal Recipes obtido: no Combine apareceram … — ou nada novo.”",
 "Média · contínua, minutos por placa","Nenhum. Acompanha o progresso: vilas e Mural conforme a história libera.","#/ler/placas-livros","Placas e livros (04.7) — recipe books e lore"],
["falas-navirou-ptbr","visual","Falas do Navirou: gatilho, contexto e frase oficial em PT-BR",
 "O datamine de diálogos lista as falas do Navirou sem etiqueta de contexto: o gatilho exato de cada uma, a separação entre campo, batalha e menu na lista completa e as frases oficiais do remaster em PT-BR seguem lacuna. As traduções da página são do arquivo. É missão contínua, durante a jogada normal — sem farmar fala.",
 ["Quando o Navirou falar, anote o contexto: campo, batalha, casa/descanso ou vila/história.","Anote o gatilho: onde você estava e o que tinha acabado de acontecer quando a fala disparou.","Transcreva a frase literal como a tela mostra, em PT-BR, sem corrigir nem resumir.","Se for fala de história, anote também o ponto da história em que você está."],
 "Ex.: “Campo, ao entrar em …: ‘frase literal’. Batalha, ao encher o Kinship Gauge: ‘frase literal’. Casa, ao falar com ele junto ao baú: ‘frase literal’.”",
 "Fácil · contínua, 1 min por fala","Nenhum — durante a jogada normal, quando ele falar.","#/ler/falas-navirou","Falas do Navirou (04.6) — campo, batalha e casa"],
["anime-receitas","medida","32 · Receitas do anime: conferir no Combine da sua tela",
 "A pesquisa respondeu: Energy Drink ×2 = Hot Pepper + Honey; Potion = Herb + Blue Mushroom; Mega Potion = Potion + Honey; Hot Mist ×2 = Bitterbug + Hot Pepper + Ivy; Cool Mist ×2 = Bitterbug + Ice Crystal + Ivy. Hot Drink, Cool Drink, Rations e Dung Bomb são só do anime. Falta ver a lista do Combine no remaster.",
 ["Abra o Combine e procure Energy Drink, Potion, Mega Potion, Hot Mist e Cool Mist.","Leia ingredientes e quantidade produzida de cada receita.","Procure Hot Drink, Cool Drink, Rations e Dung Bomb; ausência confirmada também é o dado."],
 "Ex.: “Combine: Hot Mist ×2 com Bitterbug + Hot Pepper + Ivy; Hot Drink não existe — confirma a pesquisa.”",
 "Fácil · 5 min","Combine liberado.","#/montar/banco-itens","Banco de items — receitas do Combine"],
["anime-baggi-fogo","medida","33 · Great Baggi é fraco contra fogo no jogo?",
 "O anime diz que sim (ep. 63) e a tabela de selvagens do arquivo já registra fraqueza Fire para o Great Baggi, vinda dos dados abertos. Falta a confirmação da sua tela: dano de fogo saltando em comparação com outro element, na mesma condição.",
 ["Encontre um Great Baggi selvagem (Mt. Celion) e anote o dano de um ataque Fire do seu Monstie ou Rider.",
  "Na mesma luta ou em luta parecida, anote o dano de um ataque de outro element de força semelhante.",
  "Se a tela mostrar ícone ou texto de fraqueza, anote literal."],
 "Ex.: “Great Baggi: Fire 210 × Ice 90, mesmo Monstie — fraqueza confirmada.”",
 "Média · 15 min","Acesso a Mt. Celion e um ataque Fire na party.","#/monsties/selvagens","Monstros selvagens"],
["anime-sonic-cephadrome","medida","34 · Sonic Bomb funciona no Cephadrome enterrado?",
 "No anime, Sonic Bomb é a arma contra o Cephadrome que nada na areia (ep. 22). No jogo, o banco só diz que ela atordoa monstros sensíveis a som. Se ela tira o Cephadrome da areia ou o atordoa enterrado, só testando.",
 ["Leve Sonic Bombs para uma luta com Cephadrome em Trese Desert.",
  "Quando ele mergulhar na areia, use uma Sonic Bomb e observe: ele emerge, fica atordoado, ignora?",
  "Repita uma vez com ele fora da areia, para comparar o efeito."],
 "Ex.: “Enterrado: Sonic Bomb fez emergir atordoado. Fora da areia: só dano/nenhum efeito.”",
 "Média · 15 min","Trese Desert liberado e Sonic Bombs no inventário (Combine: Screamer Sac + Fire Herb + Nitroshroom).","#/monsties/selvagens","Monstros selvagens"],
["anime-sonic-kutku","medida","35 · Sonic Bomb machuca as orelhas do Yian Kut-Ku?",
 "O quadro do Manual (ep. 10) diz que barulho alto machuca as orelhas grandes do Yian Kut-Ku. No jogo, isso pode ser fraqueza especial a Sonic Bomb — ou só lore do anime. Um teste em Pondry Hills resolve.",
 ["Encontre um Yian Kut-Ku em Pondry Hills com Sonic Bombs no inventário.",
  "Use uma Sonic Bomb e observe reação: atordoamento, queda, texto na tela, nada?",
  "Compare com o efeito num monstro comum da mesma área, se der."],
 "Ex.: “Yian Kut-Ku caiu atordoado com Sonic Bomb; Velocidrome ao lado, nada.” — ou o contrário.",
 "Fácil · 10 min","Pondry Hills e Sonic Bombs no inventário.","#/monsties/selvagens","Monstros selvagens"],
["anime-kirin-bombas","medida","36 · Flash Bomb e Dung Bomb funcionam no Kirin?",
 "No anime, nenhuma das duas funcionou contra o Kirin (ep. 44). No jogo, Flash Bomb existe e Dung Bomb nem consta do banco de items. Vale conferir os dois: o efeito do flash e se Dung Bomb sequer existe para comprar ou combinar.",
 ["Procure Dung Bomb no Combine e nas lojas; se não existir, isso já é metade da resposta.",
  "Numa luta com Kirin, use Flash Bomb e observe: cega, atordoa, ignora?",
  "Se Dung Bomb existir, teste também e anote o efeito literal da tela."],
 "Ex.: “Sem Dung Bomb no jogo. Flash Bomb no Kirin: nenhum efeito.” — ou o que você vir.",
 "Média · uma luta com Kirin","Encontrar Kirin (High Rank) e levar Flash Bombs.","#/monsties/selvagens","Monstros selvagens"],
["anime-garuga-cauda","medida","37 · O Yian Garuga envenena no jogo?",
 "No anime, a cauda é o ponto fraco e envenena (ep. 33; quadro do Manual). No jogo, monstro comum não tem parte atacável — não há cauda para mirar ou quebrar (correção do Marcos, 20/12/2026). O que resta conferir é se algum ataque do Yian Garuga aplica Poison, ou se é só lore do anime.",
 ["Lute com um Yian Garuga e observe os ataques dele, principalmente os de cauda.",
  "Anote se algum ataque aplicou Poison em você ou no Monstie, e qual ataque foi.",
  "Anote também a tendency e qualquer Skill que ele usar na luta."],
 "Ex.: “Giro de cauda aplicou Poison.” — ou “luta inteira sem Poison”.",
 "Média · uma luta observada","Encontrar Yian Garuga (Paupau Beach/Aowa Valley).","#/monsties/selvagens","Monstros selvagens"],
["anime-gargwa-ovo","visual","38 · O ovo dourado de Gargwa existe no jogo? Vale quanto?",
 "No anime, Gargwa bota ovo quando leva susto e o ovo dourado é raro e vale 500 zenny (ep. 06). No jogo, o Gargwa está nos selvagens sem dados de combate e nenhum ovo dourado consta do banco. Assustar Gargwas em Aowa Valley e ver o que cai é o teste.",
 ["Em Aowa Valley, aproxime-se de Gargwas e assuste-os (correr para cima, atacar perto) observando se botam ovo.",
  "Se cair ovo, pegue e anote nome exato do item e preço de venda na loja.",
  "Repita algumas vezes: ovo comum e dourado são itens diferentes? Com que frequência cada um cai?"],
 "Ex.: “Gargwa botou ovo 3 de 5 vezes; dourado 1 vez, vende por X zenny.” — ou “nenhum ovo”.",
 "Média · 20 min de campo","Acesso a Aowa Valley.","#/monsties/selvagens","Monstros selvagens"],
["anime-lagombi-hotmist","medida","39 · Montar um Lagombi dispensa o Hot Mist?",
 "O quadro do Manual (ep. 16) diz que o couro do Lagombi aguenta o frio sem Hot Drink. No jogo, o item é Hot Mist e previne frostbite em Darj Snowfields. Se montar um Lagombi (ou levá-lo na party) dispensa o item, é mecânica; se não, é só lore.",
 ["Entre numa área de frio de Darj Snowfields montado num Lagombi, sem usar Hot Mist, e observe se frostbite aparece.",
  "Repita a pé ou montado em outro Monstie, na mesma área, para comparar.",
  "Anote quanto tempo até o efeito aparecer em cada caso, se aparecer."],
 "Ex.: “Montado no Lagombi: sem frostbite em 5 min. A pé: frostbite em ~1 min.” — ou o que você vir.",
 "Média · 15 min","Lagombi na party e acesso a Darj Snowfields.","#/montar/banco-itens","Banco de items"],
["anime-manual-medidas","visual","40 · As medidas do Manual conferem com alguma tela do jogo?",
 "O Manual do anime dá comprimento, altura e perna de 43 Monsties em cm (13.7). Não sabemos se alguma tela do jogo — Monsterpedia, status do Monstie, Rider Card — mostra tamanho ou peso comparável. Procurar a tela é a missão; comparar três espécies fecha.",
 ["Abra a Monsterpedia e a tela de status de um Monstie seu e procure qualquer campo de tamanho, altura ou peso.",
  "Se existir, anote os valores de três espécies do Manual (ex.: Rathalos, Aptonoth, Kirin) ao lado dos do anime: 313/122,6/57,7 · 414,0/162,4/41,2 · 295,9/190,5/31,1.",
  "Se nenhuma tela mostrar medida, anote quais telas você conferiu — a ausência também é a resposta."],
 "Ex.: “Monsterpedia não mostra tamanho; status só HP/Attack/Defense/Speed.” — ou os números da tela.",
 "Fácil · 10 min","Nenhum — menu e Stable.","#/ler/anime-jogo","Anime × jogo (13.7)"],
["foto-mapa","foto","41 · Foto: o mapa do jogo aberto, região a região",
 "O mapa do arquivo foi redesenhado e os marcadores seguem aproximados. Um print seu do mapa aberto fecha costa, tamanhos relativos e posição de marcadores sem você precisar transcrever nada — a foto é a conferência.",
 ["Abra o mapa do jogo na região em que você está, no zoom que mostre a região inteira e as vizinhas.",
  "Tire o print da tela cheia, sem cortar as bordas: marcadores, nomes e limites da região precisam estar legíveis.",
  "Repita por região conforme o seu progresso — uma foto por região, sem voltar atrás só para isso.",
  "Envie pelo chat dizendo a missão (41), a região e a data. A foto entra no arquivo como evidência sua, creditada e datada."],
 "Ex.: “Foto enviada: mapa de Darj Snowfields, 20/12/2026 — região inteira no quadro, marcadores visíveis.”",
 "Fácil · 1 min por região","Nenhum — uma região por vez, quando passar por ela.","#/jogando/mundo","Mapa das regiões"],
["foto-placas-mural","foto","42 · Foto: placas das vilas e o Mural of Redan, legíveis",
 "Nenhuma fonte aberta transcreve as placas das vilas nem o texto literal do Mural of Redan. Foto legível da caixa de texto vira transcrição conferível — melhor que anotar de memória na frente da tela.",
 ["Em cada vila, interaja com a placa e espere o texto inteiro aparecer.",
  "Enquadre a caixa de texto completa, sem corte: a foto precisa deixar ler cada linha, com o local reconhecível.",
  "Quando a história chegar ao Mural of Redan, fotografe tela a tela, na ordem, se o texto paginar.",
  "Envie pelo chat dizendo a missão (42), a vila e onde a placa fica, com a data."],
 "Ex.: “Foto enviada: placa de Hakum Village junto a …, 20/12/2026 — texto inteiro legível.”",
 "Fácil · contínua, 1 min por placa","Nenhum. Acompanha o progresso: vilas e Mural conforme a história libera.","#/ler/placas-livros","Placas e livros (04.7)"],
["foto-combine-livro","foto","43 · Foto: os 11 livros de receita pareados no Combine",
 "A pesquisa pareou os 11 livros: Healer's Comp V.3 → Burn Ointment/Blast-Be-Gone; V.4 → Nulberry Elixir; Hunter's Life: Smr → Super Whetstone/Immunizer; Wint → Ancient Potion; Piquant → Rock Salt Tuna/Spicy Meatballs; Lavish → Stone-roasted Fish/Frozen Mushroom; Royal → Queenly Paella/Kingly Steak; Cool and Healthy → Cool Mist; Fall → Max Potion; Trpper's Teachings → Pitfall/Shock/Tranq Trap; Assassin's Qtly → Poison/Paralysis/Sleep Knife. Falta a foto da sua tela mostrando um pareamento no remaster.",
 ["Abra o Combine com pelo menos um dos 11 livros já obtido.","Fotografe a tela com o livro/receita liberada legível, sem cortar o nome do item produzido.","Envie pelo chat dizendo qual livro é, onde você estava e a data; se a receita divergir, anote a divergência."],
 "Ex.: “Foto do Combine: Royal Recipes liberou Queenly Paella e Kingly Steak — confirma a pesquisa.”",
 "Fácil · 5 min + print","Ter ao menos um dos 11 livros e o Combine liberado.","#/ler/placas-livros","Placas e livros (04.7) — recipe books"],
["foto-gargwa-ovo","foto","44 · Foto: Gargwa e o ovo — dourado, se existir",
 "No anime, Gargwa assustado bota ovo e o dourado é raro e vale 500 zenny (ep. 06). No jogo, nenhum ovo dourado consta do banco. A foto do ovo no chão, com o Gargwa no quadro, fecha a existência; a do item fecha nome e valor.",
 ["Em Aowa Valley, aproxime-se de Gargwas e assuste-os (correr para cima, atacar perto) observando se botam ovo.",
  "Se cair ovo, fotografe antes de pegar: ovo e Gargwa no mesmo quadro, sem cortar nenhum dos dois.",
  "Pegue o ovo e fotografe a tela do item ou do inventário, com nome exato e preço de venda se a tela mostrar.",
  "Envie pelo chat dizendo a missão (44) e a data; se nada cair, anote no card quantas tentativas foram."],
 "Ex.: “Foto enviada: ovo de Gargwa em Aowa Valley, 20/12/2026; item na tela: nome e preço.” — ou “nenhum ovo em N tentativas”.",
 "Média · 20 min de campo","Acesso a Aowa Valley.","#/monsties/selvagens","Monstros selvagens"],
["foto-navirou-outfits","foto","45 · Foto: o menu de outfits do Navirou inteiro",
 "O gatilho exato das roupas de menu do Navirou e a skin do Floof seguem sem confirmação. A foto do menu inteiro é a lista oficial da sua tela: nomes, ordem e o que está bloqueado, de uma vez.",
 ["No baú de casa, abra as roupas do Navirou.",
  "Fotografe a lista inteira, rolando se precisar: nome de cada roupa legível e as bloqueadas como a tela as apresenta.",
  "Se as skins dos Numbers ainda não aparecerem, repita depois do laboratório do Dr. Manelger e de Paupau Beach.",
  "Envie pelo chat dizendo a missão (45), em que ponto da história você está e a data."],
 "Ex.: “Foto enviada: menu de outfits do Navirou, 20/12/2026 — X roupas, skins dos Numbers presentes/ausentes.”",
 "Fácil · 2 min por conferência","Baú de casa liberado; repetir após marcos da história.","#/ler/navirou","Navirou: roupas e Numbers"],
["foto-rider-card","foto","46 · Foto: poses do Rider Card e stamps do VS na tela",
 "Os nomes das poses do Rider Card e a lista de stamps do VS não estão em fonte aberta. Foto das duas telas registra nomes e ordem sem transcrever item a item — e sem entrar em partida só para coletar.",
 ["No Camp Menu, abra o Rider Card e entre na edição da pose; fotografe a lista de poses inteira, nomes legíveis, na ordem da tela.",
  "Procure os stamps nos menus que você alcança sozinho (Camp Menu, área de Network Battle/VS), sem confirmar partida nem procurar oponente.",
  "Se a tela de stamps abrir, fotografe a lista inteira; se ela pedir partida antes, fotografe a tela onde travou — isso também é a resposta.",
  "Envie pelo chat dizendo a missão (46) e a data; anote no card quantas poses e stamps a foto mostra."],
 "Ex.: “Fotos enviadas: poses do Rider Card (N na tela) e stamps do VS, 20/12/2026.” — ou “stamps travam em …, foto da tela”.",
 "Fácil · 5 min","Camp Menu liberado; nenhum oponente é necessário.","#/ler/rider-card","Rider Card (04.5) — pose e saudação"],
["foto-key-items","foto","47 · Foto: descrições de Key Items, lote a lote",
 "O censo dos 142 Key Items registra nome e grupo, mas as descrições literais não estão transcritas. Foto do item selecionado, com a descrição legível, fecha lote a lote — só os itens que você já tem.",
 ["Abra o inventário na aba Key Items e escolha um lote pequeno de itens que você já tem.",
  "Selecione um item por vez e fotografe a tela com nome e descrição inteiros, sem corte; nos tickets e selos, inclua preço e uso se a tela mostrar.",
  "Item que você ainda não tem fica para quando ele entrar no inventário — ninguém precisa fechar os 142 de uma vez.",
  "Envie pelo chat dizendo a missão (47), quais itens vão no lote e a data; anote no card os já fotografados."],
 "Ex.: “Fotos enviadas: Bronze Ticket e …, 20/12/2026 — descrição legível em cada uma.”",
 "Fácil · 5 min por lote","Itens já no inventário. A missão cresce com o progresso, lote a lote.","#/ler/key-items","Key Items (04.8) — o censo dos 142"],
["foto-navirou-contextos","foto","48 · Foto: o Navirou em cada contexto, com a fala na tela",
 "As falas do Navirou no datamine não têm etiqueta de contexto, e as frases oficiais em PT-BR seguem lacuna. Foto do balão de fala, com o lugar reconhecível, registra frase, gatilho e contexto de uma vez — durante a jogada normal, sem farmar fala.",
 ["Quando o Navirou falar — campo, batalha, casa/descanso ou vila — fotografe a tela com o balão inteiro, sem cortar a frase.",
  "A foto precisa mostrar onde você está: o lugar reconhecível é o que etiqueta o contexto depois.",
  "Anote no card o gatilho: onde você estava e o que tinha acabado de acontecer quando a fala disparou.",
  "Envie pelo chat dizendo a missão (48), o contexto e a data."],
 "Ex.: “Foto enviada: Navirou em batalha ao encher o Kinship Gauge, 20/12/2026 — frase inteira no balão.”",
 "Fácil · contínua, 1 min por fala","Nenhum — durante a jogada normal, quando ele falar.","#/ler/falas-navirou","Falas do Navirou (04.6) — campo, batalha e casa"],
["recomp-rank-limiares","medida","49 · Nota da batalha: pontos, letra e itens em lutas reais",
 "Os limiares de cada nota no Stories 1 não estão publicados: os valores 50/150/250/350/500 e 1–5 itens bônus são do Stories 2 e o arquivo não os importa. A tela de resultado mostra pontos e letra — anotar os dois em lutas variadas desenha a escala do 1.",
 ["Em cada batalha, antes de fechar a tela de resultado, anote espécie, pontos de bônus, letra da nota e quantos itens vieram.",
  "Varie de propósito: luta rápida sem repertório, luta com Head-to-Heads e Double Attacks, luta com downed e Kinship Skill, luta arrastada.",
  "Junte umas vinte lutas; o que importa é o par pontos→letra e itens por letra, não a espécie."],
 "Ex.: “Basarios+: 412 pts, nota A, 4 itens. Luta rápida: 180 pts, nota B, 3 itens.”",
 "Média · contínua, 1 min por luta","Nenhum — durante o farm normal.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-h2h-invicto","medida","50 · Terminar invicto em Head-to-Head dá bônus próprio?",
 "Bônus por não perder nenhum Head-to-Head é documentado no Stories 2 e inferido no 1 (~80%). Comparar duas lutas parecidas, uma invicta e outra com uma derrota de propósito, mostra se os pontos saltam além do que a ação sozinha explica.",
 ["Escolha uma espécie que você vence fácil e lute vencendo todos os Head-to-Heads; anote pontos, letra e turnos.",
  "Repita contra a mesma espécie perdendo um Head-to-Head de propósito, mantendo o resto parecido: Skills, downed, turnos.",
  "Compare os pontos finais das duas lutas."],
 "Ex.: “Invicto: 380 pts em 5 turnos. Perdendo um: 310 pts em 5 turnos.”",
 "Média · 2 lutas controladas","Espécie de tendency conhecida, que você já lê sem pensar.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-kinship-final","medida","51 · Finalizar com Kinship Skill: conferir o bônus na tela de resultado",
 "A pesquisa respondeu pelo manual oficial mobile: finalizar com Kinship Skill dá bônus próprio, na ordem Kinship Skill > ataque montado > Double Attack > Skill. Os pontos exatos seguem lacuna declarada. Falta ver o bônus numa tela de resultado do remaster.",
 ["Termine uma batalha com Kinship Skill e leia a tela de resultado inteira: pontos, letra e itens.","Compare com uma luta parecida terminada sem Kinship Skill, se puder.","Anote os números das duas telas; divergência de ordem ou ausência de bônus reabre a missão."],
 "Ex.: “Final com Kinship Skill: X pontos, letra S — bônus presente, confirma a pesquisa.”",
 "Média · duas batalhas","Ride On e Kinship Skill liberados.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-parte-material","medida","52 · Downed: reset da contagem, item por ataque e crítico no caído",
 "Correção do Marcos em jogo (20/12/2026): monstro comum não tem parte para quebrar — o item extra vem de derrubar com três Head-to-Head seguidos (downed) e atacar o caído. O manual do 3DS confirma os três consecutivos e o turno sem agir; faltam três detalhes finos que só a tela fecha.",
 ["Reset da contagem: vença dois Head-to-Head seguidos, empate ou perca um de propósito e vença o seguinte — o monstro caiu (contagem acumulou) ou não (zerou)?",
  "Item do caído: com o monstro downed, ataque com Rider e Monstie no mesmo turno e conte quantos itens caíram — um por downed ou um por ataque?",
  "Crítico no caído: anote dano e se foi crítico nos ataques ao monstro caído, comparando com o mesmo ataque nele de pé."],
 "Ex.: “2 vitórias, empate, vitória: não caiu — a contagem zera. Caído: 1 item no turno, mesmo com dois ataques. Crítico nos dois golpes.”",
 "Média · algumas lutas controladas","Espécie de tendency conhecida que aguente vários Head-to-Head — Basarios+ serve e ainda farma Tearglands.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-rare-den-drop","medida","53 · O guardião do Rare Den dropa melhor que o mesmo monstro no campo?",
 "O den dourado melhora o ovo (confirmado); se ele também melhora o drop de batalha do guardião é inferido que não (~80%). Comparar itens e EXP do mesmo monstro dentro e fora do Rare Den fecha a dúvida.",
 ["Ao lutar com o guardião de um Rare Den, anote espécie, nota, itens recebidos e EXP.",
  "Lute com a mesma espécie no campo, nota parecida, e anote o mesmo.",
  "Repita em alguns dens; compare quantidade e raridade dos itens, não um drop isolado."],
 "Ex.: “Guardião no Rare Den, nota A: 4 itens, 1 raro. No campo, nota A: 4 itens, 0 raro.”",
 "Média · contínua, durante a rota de dens","Rota de Rare Dens ativa; Finding Charm ajuda a achar den dourado.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-prayer-stacking","medida","54 · Oração e Training Charm empilham ou se substituem?",
 "As fontes divergem: o arquivo registra que oferecer Charm substitui a bênção da oração; guias de farm dizem que a oração soma por cima do Charm. Uma luta com os dois, comparada a uma só com Charm, decide.",
 ["Anote o EXP de uma luta contra espécie de valor conhecido, só com Training Charm ativo.",
  "Reze uma oração paga de EXP e ofereça o Training Charm (ou o contrário, anotando a ordem) e repita a mesma luta.",
  "Compare: EXP igual ao só-Charm é substituição; EXP maior é empilhamento — anote quanto maior."],
 "Ex.: “Só Training: 15.000. Oração 1.000z + Training: 15.000 — substitui.” Ou o valor somado, se somar.",
 "Fácil · 2 lutas e uma visita ao pote","Prayer Pot, Training Charm sobrando e espécie de EXP conhecido.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-rank-retreat","medida","55 · Nota alta ajuda o monstro a fazer retreat?",
 "Paintball e condição da espécie são o caminho documentado; nota alta aumentar a chance de retreat é explícito no Stories 3 e inferido no 1 (~85%). Registrar nota e resultado em tentativas com Paintball mostra se a letra pesa.",
 ["Com Paintball e a condição de retreat cumprida, anote espécie, nota da batalha e se houve retreat.",
  "Repita umas 15 vezes na mesma espécie ou em espécies parecidas de forçar.",
  "Compare retreat em notas altas contra notas baixas."],
 "Ex.: “15 tentativas: nota S/A retreat em 6 de 8; nota B ou menos, 2 de 7.”",
 "Longa · ~15 tentativas","Paintballs no inventário e espécie com condição de retreat conhecida.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-zenny-batalha","rapida","56 · A tela de resultado da batalha paga zenny?",
 "O arquivo infere (~85%) que batalha comum não paga zenny direto: zenny vem de subquest e venda de drop. Uma foto da tela de resultado de luta fora de quest confirma ou derruba a inferência.",
 ["Vença uma batalha comum no campo, fora de qualquer subquest.",
  "Leia a tela de resultado inteira: EXP, pontos, itens — e procure uma linha de zenny.",
  "Fotografe a tela com tudo legível e envie pelo chat; a foto entra como evidência sua, creditada e datada."],
 "Ex.: “Resultado sem linha de zenny: EXP, pontos e 3 itens.” — ou o valor, se houver.",
 "Fácil · 1 luta","Nenhum — qualquer batalha de campo fora de quest.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-lucky-fortuitous","medida","57 · Lucky contra Fortuitous: qual a magnitude real de cada um?",
 "Os percentuais reportados são +50% e +100%, mas a magnitude real no Stories 1 não foi medida. Sessões iguais contra o mesmo alvo High Rank, contando itens de 10 pontos por luta, dão a ordem de grandeza — efeito pequeno pede muitas lutas, e a missão declara isso.",
 ["Faça uma sessão de 30 min contra o mesmo alvo High Rank com Lucky Charm; anote lutas, notas e itens de 10 pontos.",
  "Repita a sessão com Fortuitous Charm, mesma rota e party.",
  "Compare itens raros por luta nos dois blocos; se os números ficarem próximos, isso também é resposta."],
 "Ex.: “Lucky: 12 lutas, 3 itens de 10 pts. Fortuitous: 12 lutas, 5 itens de 10 pts.”",
 "Longa · 2 sessões de 30 min","Alvo High Rank repetível e um Fortuitous Charm que você aceite gastar.","#/jogando/recompensas","Notas e recompensas de batalha"],
["recomp-reward-up","medida","58 · “Chance for More Rewards!” aparece com que frequência?",
 "O evento raro aumenta os pontos da batalha, mas ninguém publica a frequência nem o tamanho do aumento no Stories 1. Contar aparições durante o farm normal e anotar os pontos quando ele aparece resolve os dois.",
 ["Durante o farm, conte as batalhas e marque em quantas o aviso “Chance for More Rewards!” aparece no início.",
  "Quando aparecer, anote pontos finais, letra e itens — e compare com lutas parecidas sem o evento.",
  "Junte pelo menos umas 50 batalhas contadas para a frequência significar algo."],
 "Ex.: “3 aparições em 60 lutas; pontos finais ~1,5× os das lutas vizinhas.”",
 "Longa · contínua, durante o farm","Nenhum — contagem durante a jogada normal.","#/jogando/recompensas","Notas e recompensas de batalha"],
["courier-remaster","rapida","59 · Courier no remaster: o que o Felyne de correio oferece hoje?",
 "No 3DS o Courier era o balcão do StreetPass — Rider Cards, Battle Parties e StreetPass Dens trocados ao cruzar com outro 3DS. No remaster o StreetPass não foi portado e o NPC continua nas cidades, mas nenhuma fonte consultada transcreve o que ele oferece ou diz hoje. Uma conversa fecha a lacuna.",
 ["Numa cidade com Courier (Hakum Village, Gildegaran, Oasum, Geo-Fulkright, Albarax ou Koapni Village), fale com ele e anote a cidade e em que ponto da história você está.",
  "Transcreva as falas dele como a tela mostra, em PT-BR, e liste cada opção de menu que abrir, na ordem da tela — inclusive se não abrir menu nenhum e for só diálogo.",
  "Confira o que não está lá: editar o Rider Card é no menu normal (Camp Menu), não nele — se alguma opção tocar em cartão, party ou Den, anote o texto exato.",
  "Se der, repita em outra cidade e anote se fala e opções mudam. Print da tela é bem-vindo como evidência, mas a transcrição já resolve."],
 "Ex.: “Gildegaran, pós-história: fala ‘…’; opções: … / nenhuma, só diálogo. Nada de Rider Card no menu dele.”",
 "Fácil · 5 min","Nenhum — qualquer cidade com Courier acessível.","#/ler/npcs","NPCs (04.3.1) — o Courier"],
["fishing-foto","foto","60 · Fishing: fotografar um ponto de pesca e um resultado Great",
 "A página de Fishing nasceu de manual, datamine e relatos da comunidade — falta a evidência da sua tela: como o ponto de pesca se apresenta no remaster, a redação exata do resultado Great em PT-BR e o que uma captura Great entrega. Você já tem a Angler’s Statue (26/12/2026); esta missão é o registro visual dela para o arquivo.",
 ["Quando passar por uma margem com peixes visíveis (Pondry Hills, Monsonne Plains ou Paupau Beach servem), pare com o ícone de pesca sobre a cabeça e tire um print do ponto, com a região reconhecível.",
  "Pesque reagindo o mais rápido que conseguir ao ícone sobre a boia até sair um resultado Great — print da tela do resultado, com o texto em PT-BR legível e o item capturado.",
  "Se a captura for material de Plesioth ou Green Plesioth, anote a região e o ponto exato (naufrágio de Monsonne, praia de Paupau) — é o dado que confirma o farm da página.",
  "Anote também quantas tentativas levou até o Great e se algum resultado intermediário apareceu com nome próprio na tela."],
 "Ex.: “Paupau Beach, ponto ao lado das pedras: Great na 3ª tentativa, texto ‘Ótimo!’, veio G. Plesioth Scale ×1.”",
 "Fácil · 5 min quando passar por uma margem","Nenhum — qualquer ponto de pesca acessível.","#/jogando/fishing","Fishing — lacunas e Angler’s Statue"],
["skill-elemento-poison","medida","61 · Skill de arma, multi-hit e Poison/Noxious: conferir na tela",
 "Sistemas 06.1 registra três regras: a skill da arma tem elemento próprio, multi-hit rola status uma vez por ação e Poison (6% do HP máximo por turno) acumula com Noxious Poison (12%), somando 18%. Falta a conferência em batalha, com os números de tick lidos na tela.",
 ["Equipe a Sword & Shield da Rathian (Princess Rapier ou Queen Rapier, Deadly Poison 18%) e lute contra um monstro de HP alto. Ataque normal até o Poison entrar e anote o dano do tick a cada turno.",
  "Com o Poison ativo, comande uma skill de Noxious Poison — Noxious Venom (Purple Gypceros), Noxious Poison Gas (Ruby Basarios, nível 40) ou Reckless Psn Spit (Purple Ludroth, nível 30) — e anote os dois ticks no mesmo turno.",
  "Use Octal Slash ou outra skill multi-hit contra alvo sem status e observe os cortes: o status entra no máximo uma vez por ação, nunca corte a corte. Repita em turnos seguintes e conte as tentativas.",
  "Compare uma skill Non-Elem com arma elemental na mão e uma skill elemental contra fraqueza conhecida: anote qual elemento o dano segue em cada caso."],
 "Ex.: “Poison tickou 6% do HP máximo; com Noxious junto, 18% no turno. Octal Slash: oito cortes, status entrou uma vez só, no 3º turno de tentativa.”",
 "Média · algumas batalhas","Sword & Shield da Rathian e um Monstie com skill de Noxious Poison.","#/ler/sistemas","Sistemas 06.1 — skill, multi-hit e Poison"]
];
/* Detalhe autocontido de cada missão, trazido do conteúdo que o arquivo
   já tem (bancos, glossários, Prayer Pot, Poogies, mapa, Tower, stats):
   [ícone do lugar, onde ir, já sabemos [[rótulo, valor]…], o que observar[]].
   Nada aqui é fato novo: é o dado atual/divergência resumido no card. */
var DETAIL={
"skill-elemento-poison":["sword","Batalha contra monstro de HP alto, com a Sword & Shield da Rathian equipada e um Monstie com skill de Noxious Poison na party.",
  [["Elemento da skill","Ataque normal usa elemento e status da arma; a skill usa o elemento dela. Skill Non-Elem bate Non-Elem mesmo com arma elemental."],["Multi-hit","Um golpe só: dano total calculado uma vez e repartido entre os cortes; status rola uma vez por ação. Octal Slash: oito cortes, um rolamento."],["Poison","6% do HP máximo do alvo por turno."],["Noxious Poison","12% do HP máximo por turno. Status diferente do Poison: os dois acumulam, 18% por turno."],["Fontes de Noxious","Noxious Venom (Purple Gypceros, nível 1, Kinship 15, chance alta, um alvo, 3 turnos) · Noxious Poison Gas (Ruby Basarios, nível 40, Kinship 22, todos os inimigos, 3 turnos) · Reckless Psn Spit (Purple Ludroth, nível 30, Kinship 15, dano Water, Noxious garantido, HP do usuário cai para 1)."]],
  ["Dano do tick de Poison sozinho, turno a turno","Dano dos dois ticks juntos no mesmo turno","Tentativas de multi-hit até o status entrar, e se entrou uma vez só por ação","Elemento seguido pela skill Non-Elem e pela skill elemental"]],
"fishing-foto":["fish","Qualquer margem com peixes visíveis: Pondry Hills no começo, costa de Monsonne Plains (naufrágio) para Plesioth, Paupau Beach para Green Plesioth.",
  [["Mecânica","Ícone de pesca sobre a cabeça na margem · lançar · recolher quando o ícone aparece sobre a boia · reação mais rápida = itens melhores (manual oficial)"],["Resultado máximo","Great (Ótimo em PT-BR) · 10 resultados Great = Angler’s Statue, já desbloqueada em 26/12/2026"],["Por que importa","Plesioth e Green Plesioth não existem como monstro no Stories 1: Scale e Fin só vêm pescando (ou, as Scales, da Expedition Party)"],["Lacunas","Janela exata do Great · nomes dos resultados inferiores · efeito do Gathering Charm em ponto de pesca"]],
  ["Print do ponto de pesca com o ícone visível e a região reconhecível","Print do resultado Great com o texto em PT-BR e o item capturado","Região e ponto exato, se vier material de Plesioth","Tentativas até o Great e qualquer nome de resultado intermediário"]],
"crossblaze":["heart","Batalha com 2 ou mais inimigos, Glavenus montado (Ride On) e Kinship Gauge cheio.",
  [["Cumprida por pesquisa · 21/12/2026","Resposta da pesquisa: Crossblaze atinge um inimigo, MV 2,30, sem status extra. Fontes: Kiranico + capch.net (3DS/mobile)."],["Falta","A confirmação na tela do remaster — marque o card só depois de ver."]],
  ["Quantos inimigos Crossblaze atingiu","Se algum status foi aplicado","Dano e alvo, para comparar com o MV 2,30"]],
"bottle-cap-marcos":["note","Quest Board de Gildegaran/Monsonne, na cadeia Following Dreams 1–6 do Guildmaster.",
  [["Cumprida por pesquisa · 21/12/2026","Resposta da pesquisa: entregas próprias de 3/5/8/10/12/20 Bottle Caps; recompensas Yellow Rider, Poindexter's, Cheerleader, Flu Mask, Bandaged e Red Rider's Outfit. Quatro fontes concordam: Kiranico, Game8 Japão, hrs-game e angry-mhm (3DS/mobile)."],["Notas","Barrel Lid Trade (+) troca 5 Barrel Lids por 5 Bottle Caps no pós-jogo; Eternal Romanticism pede mais 10 caps, recompensa não conhecida. Total 58 só como inferência, se os caps forem consumidos."]],
  ["Quantidade pedida em cada Following Dreams","Roupa, EXP e Zenny de cada recompensa","Se a entrega acumula ou é só daquela quest"]],
"contrapartes":["shield","Smithy ou inventário: Butterfly, Maiden's e Borealis lado a lado com Obituary, Guild Knight e Auroros.",
  [["Cumprida por pesquisa · 21/12/2026","Resposta da pesquisa: Defense, resistências e Skills iguais às contrapartes, inclusive nas versões +; Borealis tem Dragon −4."],["Lacuna declarada","Materials não foram conferidos e seguem declarados no banco de Armor, fora de missão."]],
  ["Defense e resistências de cada par","Skills de cada par, incluindo versões +","O Dragon −4 da Borealis"]],
"anime-receitas":["chest","Tela do Combine, na lista de receitas de items.",
  [["Cumprida por pesquisa · 21/12/2026","Resposta da pesquisa: Energy Drink ×2 = Hot Pepper + Honey; Potion = Herb + Blue Mushroom; Mega Potion = Potion + Honey; Hot Mist ×2 = Bitterbug + Hot Pepper + Ivy; Cool Mist ×2 = Bitterbug + Ice Crystal + Ivy."],["Só do anime","Hot Drink, Cool Drink, Rations e Dung Bomb não estão na lista de itens do jogo."]],
  ["Ingredientes e quantidade de cada receita","Presença ou ausência dos quatro itens só do anime","Qualquer receita com nome ou rendimento diferente"]],
"foto-combine-livro":["camera","Tela do Combine depois de obter um dos 11 livros de receita; print do seu jogo, alvo legível.",
  [["Cumprida por pesquisa · 21/12/2026","Resposta da pesquisa: os 11 livros estão pareados — Healer's Comp V.3/V.4, Hunter's Life: Smr/Wint, Piquant, Lavish, Royal, Cool and Healthy, Fall, Trpper's Teachings e Assassin's Qtly, com as receitas listadas no objetivo."],["Foto","Print seu entra como evidência primária, creditado e datado; screenshot de site/wiki não entra."]],
  ["Qual livro aparece na foto","Qual receita ele liberou no Combine","Data e ponto do jogo em que a foto foi tirada"]],
"recomp-kinship-final":["gauge","Tela de resultado de uma batalha terminada com Kinship Skill, comparada a uma sem.",
  [["Cumprida por pesquisa · 21/12/2026","Resposta da pesquisa: finalizar com Kinship Skill dá bônus próprio; ordem Kinship Skill > ataque montado > Double Attack > Skill. Fonte: manual oficial mobile da Capcom."],["Lacuna declarada","Os pontos exatos do bônus seguem sem número publicado — a sua tela pode fechar isso."]],
  ["Pontos, letra e itens da luta com Kinship final","Os mesmos números numa luta parecida sem Kinship final","Se a tela nomeia o bônus ou só mostra o total"]],
"dai-blade":["hammer","Smithy — lista de Great Swords forjáveis. Se não estiver lá, NPCs e quests das vilas são o segundo lugar a olhar.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: a DAI Blade não aparece na lista de Weapons da Kiranico (3DS/mobile). Falta ver a Smithy do remaster — ausência na base não fecha a tela."],["Classificação no arquivo","Legado: colaboração externa do 3DS/mobile"],["Evolução","DAI Blade → Ultra DAI Blade"],["Forja no banco","Rocker's Gloves ×1 · custo em Zenny em branco (a lacuna)"],["Ultra DAI Blade","Rocker's Gloves ×2 + High-grade Ore ×10 · 7.000z",["Pesquisa 17/12/2026","A wiki do remaster diz que a maioria do conteúdo de colaboração antiga ficou fora (licenciamento) e a lista de Great Swords do Game8 não traz a DAI Blade — ausência forte, mas inferida, não itemizada; por isso a missão fica."]]],
 ["Se a DAI Blade aparece ou não na Smithy do remaster","Materials e custo em Zenny da forja e de cada upgrade, se aparecer","Qualquer menção de NPC ou quest, se não aparecer"]],
"ska-shielding":["horn","Batalha com 2 ou mais inimigos, com Hunting Horn equipada — uma melody por vez, em batalhas separadas se preciso.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: segunda fonte em inglês diz Ska Punk em um inimigo, 1 turno (a fonte japonesa diz todos — divergência mantida); Shielding Yodel protege de Poison, Noxious Poison e Burn. Falta confirmar o alvo e contar os turnos do Yodel na tela."],["Ska Punk","Só na Fatalis Menace · combo Technical → Technical → Technical · reduz a Defense a 0 por 1 turno"],["Divergência","Fonte em inglês: um inimigo · fonte japonesa: todos os inimigos"],["Shielding Yodel","Zurogong Primo/Secundo · Technical → Technical → Technical · impede Poison, Noxious Poison e Burn nos aliados"],["Duração","Não confirmada em inglês · fonte japonesa resume como 3 turnos",["Pesquisa 17/12/2026","mhkita: Ska Punk zera a Defense de TODOS os inimigos por 1 turno e Prevention Yodel dá imunidade a status anormal por 3 turnos. A wiki em inglês diz “o inimigo” (singular) e lista só Poison/Noxious Poison/Burn, sem duração. Divergência mantida — a tela decide."]]],
 ["Quantos inimigos perderam Defense com o Ska Punk","Quantos turnos o Shielding Yodel durou até sair da party","Qual Hunting Horn você usou em cada teste"]],
"hail-queen":["note","Quest Board de Gildegaran/Monsonne, quando a quest aparecer; o objetivo é abater uma Rathian em Monsonne Plains.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: em japonês é 女王に忠誠を, quest baixada em 06/01/2017 (anúncio 4Gamer); o anúncio avisa que repetir pode mudar a recompensa. O item continua aberto: anotar se é a primeira vez."],["Quest","Hail to the Queen (+) · Special · ★7"],["EXP e Zenny","9.000 EXP · 7.000 Zenny"],["Game8","All-Res Jewel ×1"],["TheGamer","Duramboros Seal ×1",["Pesquisa 17/12/2026","Pesquisa de 17/12/2026 não achou terceira fonte: Zenny concorda (7.000z), o item segue Game8 × TheGamer. Divergência mantida."]]],
 ["O item da tela de conclusão, com a quantidade","EXP e Zenny pagos, para fechar a linha inteira"]],
"armor-skill-desc":["shield","Tela de status/Skills do Rider, com uma armor que tenha a Skill equipada.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: Power Res (L) = 15; Quick de element = 20, uma vez por batalha (descrito como “3 turnos após o início”). Unidade lida como % por inferência declarada. Falta o texto literal em PT-BR na tela."],["Power Res (L)","Reduz o dano de ataques Power recebidos · está na Gale's Clothes+ e na Shadow's Armor+, fora da Armor Skill List consultada"],["Quickfire / Quickice / Quickthunder","Bônus do element após o início da batalha"],["Divergência","Lista em inglês: 3 turnos após o início, 1× por batalha · fonte japonesa: “forte cedo, fraco depois”"],["Armors com Quick*","Quickfire: Kut-Ku U, Agnaktor · Quickice: Agnaktor U · Quickthunder: Golden",["Pesquisa 17/12/2026","Power/Speed/Tech Res (S)/(M)/(L) = −5%/−10%/−15% do dano do tipo (wiki Elemental Matchups). Quick de element: testes da comunidade dizem +20% nas 3 primeiras ações do Monstie; estimativa antiga diz ~+10% e o texto do jogo é enganoso. A descrição da tela ainda falta."]]],
 ["A descrição de cada Skill, palavra por palavra","Qualquer número ou duração que a tela mostre","Qual armor estava equipada"]],
"crossblaze":["claw","Batalha com 2 ou mais inimigos, com o Glavenus na party: encha o Kinship Gauge, use Ride On e dispare o Crossblaze.",
 [["Glavenus","Brute Wyvern · Fire · Power · ★7"],["Egg","Special Subquest Generation Gap (após Koapni); dens de Monsonne/Trese no pós-jogo"],["Crossblaze","Kinship Skill de Fire — fora da lista de Monstie Skills consultada; alvo e efeito extra sem confirmação de tela",["Pesquisa 17/12/2026","Fire confirmado; alvo, efeito extra e multiplicador do Crossblaze no Stories 1 não estão publicados nas fontes lidas. O X-Blaze de alvo único é do Stories 2/3 — não importar."]]],
 ["Quantos inimigos o Crossblaze atingiu","Element e efeito extra visível (status, buff, quebra)","O Kinship Level do disparo, e se algo muda em outro Level"]],
"prayer-settlements":["prayer-pot","Cada settlement novo, junto aos serviços da vila; e a loja da Melynx Inc. quando passar por ela.",
 [["Confirmados","Hakum (perto da casa do Rider, no caminho da saída, junto ao Quest Board e ao Catavan) e Gildegaran"],["Settlements","Hakum · Gildegaran · Oasum · Albarax · Geo-Fulkright · Koapni · acampamentos de apoio"],["Melynx Inc.","Training Charm por 3.000z a partir de Dovan Volcano, limite de 1 item por dia na loja rotativa; Tracking, Gathering e Lucky também aparecem, sem preço/estoque fechados",["Pesquisa 17/12/2026","Nenhuma lista completa de settlements com Prayer Pot nem estoque/preços fechados da Melynx Inc. foi publicada; no Stories 1 ela é mercador escondido que vende por Zenny (não por Bottle Cap). Inventário vila a vila continua sendo a coleta."]]],
 ["Vila a vila: tem Prayer Pot? Onde fica?","Cada Charm à venda na Melynx Inc., com preço","Em que ponto da história você viu (o estoque pode mudar)"]],
"rite-custo":["nest","Stable, no Rite of Channeling, com um doador selecionado — a tela de confirmação mostra tudo antes de pagar, e dá para cancelar.",
 [["Rite","Desbloqueado no arco de Darj Snowfields · transfere um Gene do doador para o receptor, no mesmo slot da grade 3×3"],["Doador","É consumido no processo"],["Custo em Zenny","Não confirmado no remaster — é a lacuna",["Pesquisa 17/12/2026","O manual oficial da Capcom confirma que o doador desaparece; nenhuma fonte publica taxa em Zenny — e ausência de menção não prova custo zero. A tela de confirmação decide."]]],
 ["O custo em Zenny da tela de confirmação (ou “sem custo”)","O que a tela diz que acontece com o doador"]],
"quest-recompensas":["note","A tela de conclusão de qualquer quest que você já ia fazer — Main, Subquest, Special ou Forge Quest.",
 [["No arquivo hoje","EXP/Zenny/item de várias quests declarados como lacuna ou divergência, linha a linha"],["Regra do arquivo","Nenhuma recompensa é inferida do título da quest"],["Exemplo de divergência","Hail to the Queen tem missão própria neste quadro",["Pesquisa 17/12/2026","O Game8 tem recompensas de Subquests extensas, mas a página se declara em andamento e sem objetivos; não há banco completo publicado de Main Quests fixas nem de gatilhos/custos de Special/Forge. Cada tela de conclusão ainda fecha uma linha."]]],
 ["Nome exato da quest","EXP, Zenny e item pagos, com quantidades","O objetivo, se for Subquest"]],
"forja-gatilhos":["hammer","Smithy, logo depois de um marco: nova região, chefe derrotado ou material pegado pela primeira vez.",
 [["No arquivo hoje","O gatilho exato que libera muitas receitas de forja não está confirmado"],["Hipóteses a testar","Avanço de região/história · chefe derrotado · material novo no inventário",["Pesquisa 17/12/2026","O diálogo dataminado do Smith sugere o gatilho geral — material novo e monstro novo liberam Forge Quests — mas não há lista receita a receita publicada. Diário de desbloqueio continua valendo."]]],
 ["A receita que apareceu de nova","O que você tinha acabado de fazer no jogo","Se ela pede um material que você pegou pela primeira vez"]],
"bottle-cap-marcos":["coin","Hunter's Guild de Gildegaran, falando com o Guildmaster (Majek). Bottle Caps vêm como recompensa de subquests — o Game8 lista, por exemplo, Riddling Rebus e Friends Fur Life pagando Bottle Cap ×3.",
 [["Coleção","Following Dreams 1–6: entregas próprias de 3, 5, 8, 10, 12 e 20 Bottle Caps ao Guildmaster, cada uma com roupa do Navirou (resolvida por pesquisa em 21/12/2026)"],["Não confundir","Comprar roupa do Navirou com Bottle Caps na Melynx Inc. é sistema do Stories 2 — no 1, a Melynx vende por Zenny"],["Roupas de subquest","As roupas do Navirou da Hunter's Guild são recompensa de subquest (cadeia Following Dreams e especiais), não da coleção de caps — até onde as fontes dizem"],["Recompensa por marco","Não publicada — é a lacuna",["Pesquisa 17/12/2026","A Monster Hunter Wiki (Majek) só diz que ele recompensa quem entrega caps, sem listar o quê; o Game8 lista subquests que pagam caps, mas não os marcos da coleção. Entregar e ler continua sendo o caminho."]]],
 ["A recompensa de cada marco alcançado, com nome e quantidade","Se algum marco pagar roupa do Navirou, o nome exato dela","O que o Quest Board paga depois dos 20 caps"]],
"navirou-menu":["chest","Baú de casa, na opção de roupas do Navirou — a mesma tela onde você troca a roupa dele.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: a base lista 24 roupas do Navirou e nenhum Floof. Falta ver o menu do remaster — gatilho e skin do Floof só a tela fecha."],["No arquivo hoje","36 roupas com nome e fonte: 15 obtidas jogando, 7 de menu, 6 de bônus/amiibo e 8 legadas de DLC do 3DS"],["Roupas de menu","Rider's, Hellblade, Silver Star e as skins dos Numbers — Blazing Beats, Cool Cryo, Flashy Fifi, Smarty-pants Spex"],["Gatilho","Não confirmado: pode ser liberação do remaster, pode ser marco de história"],["Floof","Number 6, o caçula sonolento — skin sem nome confirmado, se existir",["Pesquisa 17/12/2026","Nenhum guia consultado publica o gatilho das roupas de menu, o nome da skin do Floof nem a lista oficial completa com contagem total. Conferir o seu menu é a coleta."]]],
 ["Todas as roupas visíveis no menu, nome exato e ordem","Quais já estão disponíveis e quais bloqueadas","Em que ponto da história você conferiu","Se existe skin do Floof, o nome exato dela"]],
"rider-card-poses":["bookmark","Camp Menu, no editor do Rider Card — o mesmo lugar onde você edita título, fundo, pose e saudação.",
 [["Campos editáveis","Título, fundo, pose e saudação; o equipamento atual também pode ficar registrado no cartão"],["Já catalogado","Título: 708 componentes e 111 conjunções · Fundos: 57 registrados"],["Poses","Nenhuma fonte aberta consultada lista os nomes — é a lacuna"],["Saudação","Texto livre do jogador; no 3DS passava pelo controle parental e o limite no remaster não foi confirmado",["Pesquisa 18/12/2026","A página do Rider Card (04.5) foi montada do rascunho da wiki e das listas de títulos e fundos; poses e limite da saudação ficaram declarados como lacuna porque nenhuma fonte aberta os publica. O editor do seu cartão é a fonte primária."]]],
 ["Nome exato de cada pose, na ordem da tela, e a contagem total","Poses bloqueadas ou sem nome visível, se a tela mostrar alguma","Limite de caracteres da saudação e se há contador na tela"]],
"vs-stamps":["sword","Menus acessíveis sozinho: Camp Menu e a área de Network Battle/VS, sem confirmar partida.",
 [["Stamps","Chat do VS: ícones com mensagens prontas durante o Network Battle, como “You got me good…”"],["Preparo","A recomendação da época era preparar os stamps antes de entrar no versus"],["Conjuntos registrados","The Legend of Zelda e Kumamon, de colaboração do 3DS, em Online & downloads"],["Lista completa","Stamps e textos sem fonte aberta consultada — é a lacuna",["Pesquisa 18/12/2026","No remaster, StreetPass e QR não foram portados e a troca de cartão que resta é a do Network Battle. Se os stamps só aparecem dentro da partida, anotar onde trava já fecha a pergunta sem precisar de oponente."]]],
 ["Se a tela de stamps abre sem outro jogador, e por qual menu","Cada stamp na ordem da tela, com o texto exato, se abrir","A tela e a mensagem exatas onde trava, se exigir partida"]],
"key-items-descricoes":["key","Inventário, na aba Key Items — item a item, só os que você já tem.",
 [["Censo no arquivo","142 Key Items em seis grupos: tickets/cartas 18 · recipe books 47 · livros de skill 36 · roupas do Navirou 25 · selos 5 · penteados 11"],["Descrições","Cada item tem descrição própria; as 142 literais não estão transcritas no arquivo"],["Tickets e selos","Preço e uso exato sem fechamento; o Platinum Ticket é o que mais vende, 5.000 zenny, segundo o datamine"],["Não confundir","Item de história (Lab Key, Rider's Flute e afins) é Support, não Key Item — não procure na aba errada",["Pesquisa 18/12/2026","Contagem e grupos vêm do datamine de 870 items do mtwildwood. A descrição literal em PT-BR só a sua tela de inventário mostra; por isso a missão é parcial e contínua, sem exigir os 142."]]],
 ["Descrição literal de cada item transcrito, em PT-BR","Preço e uso de tickets e selos, quando a tela mostrar","Quais itens já foram transcritos, para continuar depois"]],
"prayer-recovery":["heal","Prayer Pot para ativar o Charm; depois, uma batalha qualquer em que Rider e Monstie tomem dano.",
 [["Recovery Charm","HP da party regenera a cada turno em batalha · dura 30 min de campo"],["Magnitude","Não confirmada — é a lacuna"],["Regras do pote","Um efeito por vez · o timer não corre em batalha, menus e eventos",["Pesquisa 17/12/2026","Nenhuma magnitude de Recovery Charm do Stories 1 está publicada; percentuais que circulam são do Prayer Pot do Stories 2. Medir na batalha continua sendo o caminho."]]],
 ["Quanto HP o Rider recupera por turno, e quanto o Monstie","O HP máximo de cada um (para saber se é fixo ou proporcional)","2–3 turnos seguidos, para confirmar o padrão"]],
"prayer-mounting":["gauge","Duas batalhas parecidas: uma sem o Charm, outra com o Mounting Charm ativo no Prayer Pot — mesma ação nas duas.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: Mounting Charm = +50% em todo ganho de Kinship, multiplica com outros bônus e arredonda para baixo. Selo: fonte única (wiki japonesa de jogadores, 3DS/mobile). Falta conferir na tela do remaster."],["Mounting Charm","Kinship Gauge enche mais facilmente · dura 30 min de campo"],["Magnitude","Não confirmada — é a lacuna"],["Ação de comparação","Vencer um Head-to-Head: a tela mostra o ganho do Gauge",["Pesquisa 17/12/2026","Nenhuma magnitude de Mounting Charm do Stories 1 está publicada (%/multiplicador/pontos). Comparação com e sem continua sendo o caminho."]]],
 ["O ganho do Gauge sem o Charm e com o Charm","A ação usada e o tipo de monstro, nas duas batalhas"]],
"prayer-teto":["clock","Prayer Pot, oferecendo o mesmo Charm ou a mesma oração paga antes de expirar; depois, uma quest com bônus de EXP ativo.",
 [["Charm","Efeito por 30 min de campo · um efeito por vez"],["Orações pagas","100z: 10 min, EXP +10% · 1.000z: 60 min, EXP +15% · 10.000z: 99 min, EXP +20% e dano +15%"],["Não confirmado","Teto de duração ao repetir · se o bônus de EXP alcança quest ou Expedition Party",["Pesquisa 17/12/2026","Repetir a oração estende a duração, isso está publicado; teto acumulado, regra de substituição e se o bônus de EXP alcança quest/Expedition Party, não. A tela do pote decide."]]],
 ["Tempo restante antes e depois de repetir, e o teto que a tela mostrar","Nome da quest, bônus de EXP ativo e EXP pago"]],
"bingo-pratica":["leaf","Batalha contra um monstro comum, com o mesmo Monstie e o mesmo ataque tipado — sem a linha de Bingo e com ela fechada.",
 [["Bingo","Linha fechada na grade de Genes, por Attack Type ou element"],["Percentual exato","Não publicado — e medir percentual pediria amostra que não é missão de jogador"],["O que a missão coleta","A comparação direta de dano, na mesma condição",["Pesquisa 17/12/2026","A wiki Elemental Matchups registra +50% por Bingo de element/tipo, sem empilhar na mesma categoria (com aviso de verificação da própria página); estimativa antiga da comunidade dizia ×1,40. O arquivo adota +50% em Fórmulas e registra a divergência — sua comparação direta é a conferência."]]],
 ["Dano sem Bingo e dano com a linha fechada","Nível do Monstie, ataque usado e tipo de alvo"]],
"weapon-heavy":["sword","Batalha contra o mesmo tipo de monstro: ataque normal da weapon, depois a Skill “heavy” ou o buff/debuff “slightly”, no mesmo alvo.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: tabela MV/Kinship/efeitos das Weapon Skills “heavy”/“slightly” e dos buffs/debuffs entrou no banco de Weapons. Selo: fonte única Kiranico (3DS/mobile), exceto Ground Slash 2,8, War Cry +35, Cheer +15 e Guard −75, que batem com valores já citados. Falta conferir na tela."],["Skills “heavy”","Smash elementais (10 Kinship) e Hunter/Slayer contra a classe certa (12 Kinship)"],["“Slightly”","Melodies de 3 turnos: Soft Rock, Acid Jazz, Heavy Metal, March of Aggression, Rondo of Fortitude, Samba of Swiftness"],["Multiplicador/magnitude","Não aparecem nas fontes — é a lacuna",["Pesquisa 17/12/2026","Valores esparsos da comunidade existem (ex.: Ground Slash ≈2,8×; Warcry +35%, Encourage +25%, Cheer +15% de Attack; Guard −75% de dano), mas sem tabela sistemática das Skills “heavy”/“slightly”. Comparação direta continua valendo."]]],
 ["Dano do ataque normal e dano da Skill, mesmo alvo e nível","Para buff/debuff: dano antes e depois do efeito"]],
"armor-sml":["shield","Tela de status do Rider, equipando e desequipando uma armor com Skill (S), (M) ou (L).",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: tabela S/M/L e valores únicos das Armor Skills entrou no banco de Armor; unidade % é inferência declarada; Dancer +20% contra +10% da wiki. Selo: fonte única Kiranico (3DS/mobile). Falta conferir na tela de status."],["Já medido pela comunidade","Might (L) e Iron Wall (L) ≈ +5% · Order Cost Dwn (L) −15% · Soul Kinship (L) +30% de ganho · Head-to-Head Ace +20% ao vencer"],["O resto","O jogo só diz “slightly/greatly” — percentual exato não publicado",["Pesquisa 17/12/2026","Publicado: Boost de element/tipo (S)/(M)/(L) +2%/+4%/+6%; Res −5%/−10%/−15%; All-Elem +1%/+2%/+3%; All-Res −2%/−4%/−6%; Vicious +10%/+20%/+30%. Dancer diverge: +10% na wiki, +20% em testes da comunidade. Sem tabela sistemática — a tela de status ainda ajuda."]]],
 ["Qualquer número que mude ao equipar/desequipar (Attack, Defense, resistências)","Se a tela não mostrar número, a descrição literal da Skill","Qual armor e qual nível de Skill"]],
"kinship-niveis":["heart","Duas batalhas parecidas com o mesmo Monstie: Kinship Skill disparada no Level 1 numa, segurada até o Level 3 na outra.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: o MV base de cada Kinship Skill está publicado (tabela por faixas em Monsties, fonte única Kiranico, 3DS/mobile). Falta o multiplicador dos Kinship Levels 1–3 — medir na tela."],["Regra","Kinship Gauge cheio → Ride On → Kinship Level 1 a 3"],["Multiplicador por Level","Não publicado — é a lacuna",["Pesquisa 17/12/2026","Só há aproximação sem verificação: multiplicador interno das Kinship Skills ≈1,6–2,6× e bônus montado ≈+150%. Multiplicador por Kinship Level 1/2/3 não está publicado."]]],
 ["Dano da mesma Kinship Skill no Level 1 e no Level 3","Tipo de alvo nas duas batalhas","Se o efeito extra (status, cura) mudou de comportamento"]],
"selvagens-partes":["claw","A batalha com a espécie que você já está caçando — do começo ao enrage, observando tendency e ataques.",
 [["Tendency","Power perde para Speed · Speed perde para Technical · Technical perde para Power"],["No arquivo hoje","Padrão por fase/enrage dos selvagens comuns está ausente dos dados abertos; parte do corpo não é alvo em monstro comum (correção do Marcos, 20/12/2026)",["Pesquisa 17/12/2026","Tendency e fraqueza elemental estão publicados; mudança de tendency por fase/enrage é sistema do Stories 2/3, sem dado do Stories 1. Observação por espécie continua valendo."]]],
 ["Ataques e tendency no começo da batalha","Se a tendency ou os ataques mudam enraged ou em outra fase","Skill nova ou ataque duplo depois da virada, se houver"]],
"items-ritual":["chest","Uma batalha controlada para o item; a tela do Rite of Channeling para o Ritual Item.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: Demondrug/Armorskin/Fleetfoot Potion 3 turnos; Seeds 1 turno; Whetstone 50% de crítico no próximo turno; Super Whetstone crítico garantido; knives 15 de dano e status por 3 turnos; traps 2 turnos; Paintball 3 turnos (fonte única Kiranico, 3DS/mobile). Faltam o tamanho dos buffs e os Ritual Items na tela."],["No arquivo hoje","Efeitos numéricos e duração de vários items e Ritual Items não confirmados"],["Regra do arquivo","Nada de importar números do Stories 2/3",["Pesquisa 17/12/2026","mhkita publica durações: Demondrug/Armorskin/Speed Potion 3 turnos, Might/Adamant Seed 1 turno, Whetstone crítico 50% por 1 turno (Whetstone+ por 3), facas de arremesso 15 de dano, traps 2 turnos. Magnitude dos buffs segue sem número."]]],
 ["O efeito que a tela mostra: número, status, ícone","Quantos turnos até o efeito acabar","Para Ritual Item: o que a tela do Rite mostra ao aplicá-lo"]],
"glavenus-stats":["gauge","Tela de status do seu Glavenus, a cada nível que ele subir no seu ritmo normal.",
 [["Lv99 no arquivo","HP 558 · Attack 354 · Defense 325 (valores da comunidade, via Kiranico)"],["Não confirmado","Speed e EXP total no Lv99 — a escala publicada diverge da tabela dos outros Monsties"],["Glavenus","Brute Wyvern · Fire · Power · ★7 · Kinship Crossblaze",["Pesquisa 17/12/2026","Speed 6 na escala pequena é consenso dos tópicos de meta — mas não é comparável à coluna Speed Lv99 da tabela (escala 30–300), por isso não entrou nela. EXP total/curva segue sem publicação; seu registro nível a nível é o dado."]]],
 ["Nível, HP, Attack, Defense e Speed da tela","EXP que falta para o próximo nível, se a tela mostrar"]],
"mapa-marcadores":["map","Mapa-múndi do jogo, na região em que você estiver — uma região por vez, quando passar por ela.",
 [["Desenho do arquivo","Pondry Hills e Hakum a sudoeste · Darj Snowfields a oeste, com lago · Mt. Celion a noroeste"],["Centro e leste","Gildegaran e Monsonne Plains no centro · Babda Rainforest a sudeste · Trese Desert e Albarax a leste"],["Norte","Dovan Volcano a nordeste · ilha de Naubaka ao norte, com Koapni Village e Paupau Beach"],["Aproximado","Costa, tamanhos relativos e o ponto exato de cada marcador",["Pesquisa 17/12/2026","Não há mapa-múndi oficial completo nem lista de conexões publicada que feche os marcadores; só listas de settlements/campos e descrições da Capcom. Conferência região a região continua valendo."]]],
 ["O que estiver deslocado, com direção: “mais a oeste”, “mais ao norte”","Vila, área ou marcador conferido"]],
"poogies-ponto":["paw","O ponto exato do resgate, antes de sair do lugar — olhe em volta e fixe o marco visual mais próximo.",
 [["Dica vaga nas fontes","“No meio da área” — ex.: Cinnamon 078 e Shamisen 065"],["No arquivo hoje","A entrada repete essa precisão em vez de inventar um ponto exato"],["Acesso","Alguns Poogies de região inicial só são alcançáveis depois, com Riding Actions novas",["Pesquisa 17/12/2026","Contexto novo: Cinnamon 078 fica no meio das Ruins of Redan, junto a destroços; Shamisen 065, no sul das Ruins of Zalam, entre ruínas (PlatGet/Game8, com capturas no PlatGet). O texto ainda não é ponto exato — seu marco visual fecha."]]],
 ["Número e nome do Poogie","Marco visual mais próximo: ruína, árvore, arco, margem, plataforma","A Riding Action que o acesso pediu, se pediu"]],
"contrapartes":["shield","Smithy — lista de armors forjáveis, procurando Butterfly, Maiden's e Borealis (versões femininas).",
 [["Butterfly (= Obituary)","Defense 52→72 · resistências Fire +2, Thunder +3 · Latent Dragon, Evasion (M)"],["Maiden's (= Guild Knight)","Defense 65→79 · sem resistência elemental · Self Heal Boost, Quick (L)"],["Borealis (= Auroros)","Defense 60→76 · Water +2, Ice +2, Dragon −4 · Potential, Might (L), Iron Wall (L)"],["Origem dos valores","Páginas das contrapartes em branco na fonte: preenchidos pela contraparte masculina, declarados linha a linha",["Pesquisa 17/12/2026","Butterfly+ e Maiden's+ estão confirmadas idênticas às contrapartes na wiki High Rank Armor (77–109 · 6.300z e 84–108 · 7.600z) e as Skills das bases constam da Armor Skill List. Borealis diverge num ponto: Dragon −4 no arquivo (via Auroros) contra −5 em relato da comunidade. A Smithy decide o resto."]]],
 ["Defense por Level, resistências, Skills e materials de cada uma","Qualquer diferença contra a tabela deste card","Se a sua Rider não mostrar a versão feminina, isso também é dado"]],
"remaster-legacy":["archive","Smithy (formas de colaboração), Quest Boards das vilas e Arena de Albarax (tournaments e quests de DLC antigos).",
 [["Classificação no arquivo","Inferência evidenciada: colaborações externas e eventos japoneses como legado; tournaments e DLCs da Capcom como remaster/base"],["Weapons legadas (12)","Captain Blade J · DAI Blade · Fox Blade · Nebulaborne Blade · Captain Buster J · Ultra DAI Blade · Discov Corps Blde · Starbirth Blade · Hero's Sword · Inazuma Works · Master Sword · Ikazuchi Works"],["Armors legadas (8)","Gen Outfit · Ultra Gen Outfit · Hero's Clothes · Epic Hero's Clothes · Pirate J Armor · Pirate King J Armor · Goukami Armor · Star Rebirth Armor",["Pesquisa 17/12/2026","Confirmado: conteúdo Ver. 1.2/1.3, voz JP/EN e Museum Mode dentro; amiibo e a maioria das colaborações fora; Epona, Kumashira e Kurenai Goukami removidos. Lista forma a forma de quests/tournaments/equipment não existe — presença/ausência na tela continua valendo."]]],
 ["O que aparece e o que não aparece, forma a forma","Tournament ou quest antiga presente ou ausente, e onde você procurou"]],
"egg-cores":["egg","O nest do den, com o Egg recém-pego na frente — antes de sair, enquanto cor e padrão estão visíveis.",
 [["Desenhos do arquivo","Esquemáticos e próprios, feitos a partir dos padrões e cores descritos nas fontes"],["Exemplo fechado","Glavenus: padrão Brute Wyvern, azul-aço com zigue-zague laranja",["Pesquisa 17/12/2026","Imagens publicadas existem: Egg List da Jadebell (71 Monsties, atualizada p/ remaster) e imagens por espécie no Monster Buddy. Conferir desenho a desenho contra o Egg da tela continua sendo conferência visual sua."]]],
 ["Espécie (se já souber) e região do den","Cor base, padrão e cores do desenho, como a tela mostra"]],
"placas-lore":["book","As vilas e locais do seu progresso, placa a placa; o Mural of Redan quando a história chegar nele. E a tela do Combine, logo depois de obter um dos livros listados no card.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — parte dos livros fechada: os 11 recipe books foram pareados (missão 43 resolvida por pesquisa). Placas, Mural of Redan e Frigid Jewel Lore continuam nesta missão."],["Recipe books","47 catalogados: 25 de história/Subquest e 22 Bead/Jewel Lore de baú vermelho; completar todos rende o Award Combination Cookbook"],["Pareamento livro–receita","11 livros pareados por pesquisa em 21/12/2026 (missão 43 resolvida); esta missão segue só por placas, Mural e Frigid Jewel Lore"],["Placas e lore","Sem catálogo aberto: o datamine de diálogos cobre pessoas, não placas"],["Mural of Redan","Documento da história — Lilia pesquisa a lenda de Redan e o mural guarda o desfecho da Kinship Stone; texto literal sem fonte aberta"],["Frigid Jewel Lore","Único dos 22 Lore sem local confirmado nas fontes abertas",["Pesquisa 18/12/2026","A página de Placas e livros (04.7) registra o que tem fonte e declara o resto. Texto de placa não se inventa: transcrever o que a tela mostra, vila a vila, é a coleta."]]],
 ["Texto literal de cada placa ou livro legível, em PT-BR","Vila e local exato de cada texto","Texto literal do Mural of Redan, quando a história chegar lá","Local do baú do Frigid Jewel Lore, se você o encontrar","Livro obtido, dos 11 listados no card, e as receitas que apareceram no Combine logo depois — ou nenhuma"]],
"falas-navirou-ptbr":["paw","Onde ele falar: campo, batalha, casa/descanso e vilas — durante a jogada normal.",
 [["Contextos da página","Campo, batalha, casa e descanso, vilas e história — agrupados pela leitura da própria fala"],["Fonte atual","Datamine de diálogos: centenas de linhas sem etiqueta de contexto, fora da ordem da história"],["PT-BR da página","Tradução do arquivo, para leitura; a frase oficial do remaster não está em fonte aberta"],["Bordões em inglês","pawtner, pawsome, purrfect, clawful — o trocadilho com gato é a assinatura dele",["Pesquisa 18/12/2026","Sem etiqueta de contexto no datamine, gatilho e frase oficial só se fecham ouvindo o jogo. Anotar contexto, gatilho e frase literal, fala a fala, é a coleta."]]],
 ["Contexto da fala: campo, batalha, casa/descanso ou vila/história","Gatilho: onde você estava e o que tinha acabado de acontecer","Frase literal em PT-BR, como a tela mostra"]]
,"anime-receitas":["chest","Combine no menu e lojas das vilas que você já visita — leitura de tela, sem gastar item.",
 [["Anime (ep. 01)","Energy Drink = Nitroshroom + Honey"],["Banco do arquivo","Energy Drink = Hot Pepper + Honey · cura Sleep"],["Clima","Anime: Hot Drink/Cool Drink · jogo: Hot Mist/Cool Mist"],["Kit do ep. 13","Flash Bomb, Sonic Bomb, Herbs e Rations — Rations não consta do banco"]],
 ["Receita literal de Energy Drink, Potion, Mega Potion, Hot Mist e Cool Mist","Se Rations e Dung Bomb existem, e onde","Qualquer nome do anime que apareça na tela"]],
"anime-baggi-fogo":["claw","Mt. Celion, onde o Great Baggi selvagem aparece; leve um ataque Fire e outro de element diferente.",
 [["Anime (ep. 63)","Great Baggi é fraco contra fogo"],["Selvagens do arquivo","Fraqueza: Fire · resiste Ice, Dragon"],["Falta","Confirmação na sua tela, com números"]],
 ["Dano Fire e dano de outro element, mesmo atacante","Ícone ou texto de fraqueza, se a tela mostrar"]],
"anime-sonic-cephadrome":["claw","Trese Desert, luta com Cephadrome; Sonic Bombs no inventário antes de sair de Oasum.",
 [["Anime (ep. 22)","Sonic Bomb é a arma contra o Cephadrome na areia"],["Banco do arquivo","Sonic Bomb: pode atordoar monstros sensíveis a som"],["Fraqueza registrada","Ice — som não consta"]],
 ["O que acontece com ele enterrado","O que acontece com ele fora da areia","Texto literal da tela, se houver"]],
"anime-sonic-kutku":["claw","Pondry Hills, onde o Yian Kut-Ku é comum; Sonic Bombs no inventário.",
 [["Manual do anime (ep. 10)","Barulho alto machuca as orelhas dele"],["Selvagens do arquivo","Fraqueza: Ice · resiste Fire, Thunder"],["Falta","Efeito de Sonic Bomb na espécie"]],
 ["Reação do Yian Kut-Ku à Sonic Bomb","Comparação com monstro comum, se der"]],
"anime-kirin-bombas":["claw","Combine e lojas primeiro (Dung Bomb existe?); depois uma luta com Kirin levando Flash Bombs.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: Dung Bomb não aparece na lista de itens (só do anime). Falta testar a Flash Bomb no Kirin na tela."],["Anime (ep. 44)","Flash Bomb e Dung Bomb não funcionaram no Kirin"],["Banco do arquivo","Flash Bomb existe · Dung Bomb não consta"],["Selvagens do arquivo","Kirin: fraqueza Fire · resiste Thunder"]],
 ["Dung Bomb existe no jogo? Onde?","Efeito da Flash Bomb no Kirin, literal"]],
"anime-garuga-cauda":["sword","Paupau Beach ou Aowa Valley, luta com Yian Garuga observando os ataques dele.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: o Yian Garuga Monstie aprende Poison Tail no Lv10 e Poison Chaser no Lv15 (fonte única Kiranico, 3DS/mobile) — o golpe existe; falta ver o selvagem usar e aplicar Poison. A divergência do Yian Garuga Gene (Technical/Non-Elem × Power/Dragon/Finishing Blow) também se confere nesta tela."],["Anime (ep. 33)","Ponto fraco é a cauda, que envenena"],["Selvagens do arquivo","Fraqueza: Water · ataque Fire, Thunder"],["No jogo","Monstro comum não tem parte atacável — sem cauda para mirar (20/12/2026)"],["Falta","Se algum ataque aplica Poison"]],
 ["Qual ataque aplicou Poison, se algum","Tendency e Skills usadas na luta"]],
"anime-gargwa-ovo":["egg","Aowa Valley, onde os Gargwas vivem; assustar e observar o chão atrás deles.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: nenhum ovo de Gargwa aparece na lista de itens. Falta só confirmar na tela que nada cai."],["Anime (ep. 06)","Gargwa bota ovo com susto · ovo dourado raro, 500 zenny"],["Selvagens do arquivo","Gargwa sem dados de combate"],["Banco do arquivo","Nenhum ovo de Gargwa registrado"]],
 ["Botou ovo? Com que frequência?","Nome exato do item e preço de venda","Ovo comum × dourado, se os dois existirem"]],
"anime-lagombi-hotmist":["shield","Darj Snowfields, área de frio que pede Hot Mist; Lagombi na party e Hot Mist no inventário só para comparar.",
 [["Manual do anime (ep. 16)","Lagombi aguenta o frio sem Hot Drink"],["Banco do arquivo","Hot Mist previne frostbite em Darj Snowfields"],["Falta","Se montar o Lagombi muda a regra"]],
 ["Frostbite montado no Lagombi: sim ou não, em quanto tempo","O mesmo a pé ou em outro Monstie, mesma área"]],
"anime-manual-medidas":["book","Monsterpedia, tela de status do Monstie e Rider Card — procurar campo de tamanho ou peso.",
 [["Manual do anime (13.7)","43 quadros com C/A/P em cm"],["Exemplos","Rathalos 313/122,6/57,7 · Aptonoth 414,0/162,4/41,2 · Kirin 295,9/190,5/31,1"],["Falta","Se o jogo mostra medida comparável em alguma tela"]],
 ["Quais telas você conferiu","Valores da tela para três espécies, se existirem"]],
"foto-mapa":["map","Mapa do jogo aberto, na região em que você está — uma foto por região, no seu ritmo.",
 [["Mapa do arquivo","Redesenhado; costa, tamanhos relativos e ponto exato de cada marcador seguem aproximados"],["Falta","A geografia como a sua tela mostra, região a região"]],
 ["Região e data da foto","Mapa inteiro sem corte, marcadores e nomes legíveis","Zoom usado, se o mapa tiver mais de um"]],
"foto-placas-mural":["book","Placas das vilas do seu progresso e o Mural of Redan quando a história chegar nele.",
 [["Placas e lore","Sem transcrição em fonte aberta consultada"],["Mural of Redan","Documento da história; texto literal sem fonte aberta"],["Falta","O texto como a tela mostra, placa a placa"]],
 ["Vila e local exato de cada placa","Caixa de texto inteira e legível, sem corte","Ordem das telas, se o Mural paginar"]],
"foto-combine-livro":["chest","Tela do Combine logo depois de obter um dos 11 livros listados no card — e antes, se der.",
 [["Sem pareamento confirmado","Healer's Comp V.3 · Healer's Comp V.4 · Hunter's Life: Smr · Hunter's Life: Wint · Piquant Recipes · Lavish Recipes · Royal Recipes"],["Associação por guia","Cool and Healthy · Hunter's Life: Fall · Trpper's Teachings · Assassin's Qtly"],["Regra","Nenhum pareamento promovido a fato antes da sua tela"]],
 ["Nome do livro obtido e data","Lista do Combine inteira e legível, rolando se precisar","Receitas novas que apareceram — ou nenhuma"]],
"foto-gargwa-ovo":["egg","Aowa Valley, onde os Gargwas ficam; câmera pronta antes de assustar o bando.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: nenhum ovo de Gargwa aparece na lista de itens. Falta só confirmar na tela que nada cai (foto do bando assustado sem ovo também é evidência)."],["Anime (ep. 06)","Gargwa assustado bota ovo; o dourado é raro e vale 500 zenny"],["Banco do arquivo","Nenhum ovo dourado consta dos items"],["Falta","Se o ovo existe no jogo, o nome do item e o valor"]],
 ["Ovo e Gargwa no mesmo quadro, antes de pegar","Nome exato do item e preço, se a tela mostrar","Tentativas sem ovo, se nada cair"]],
"foto-navirou-outfits":["paw","Baú de casa, menu de roupas do Navirou; repetir após o laboratório do Dr. Manelger e Paupau Beach.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: a base lista 24 roupas do Navirou e nenhum Floof. Falta a foto do menu do remaster."],["Roupas de menu","Rider's, Hellblade, Silver Star e skins dos Numbers — gatilho exato sem fonte"],["Floof","Skin do Number 6 sem nome confirmado"],["Falta","A lista como o seu menu mostra, neste ponto da história"]],
 ["Ponto da história e data","Lista inteira, nomes legíveis, bloqueadas como a tela apresenta","Skins dos Numbers presentes ou ausentes"]],
"foto-rider-card":["bookmark","Editor do Rider Card no Camp Menu e, se abrir sozinha, a tela de stamps do VS.",
 [["Poses","Nomes e contagem sem fonte aberta consultada"],["Stamps do VS","Lista e texto sem fonte aberta; abrir sem partida é parte da pergunta"],["Regra","Não entrar em partida só para coletar"]],
 ["Lista de poses inteira, nomes legíveis e na ordem","Stamps na tela — ou a tela exata onde travou","Quantas poses e stamps a foto mostra"]],
"foto-key-items":["key","Inventário, aba Key Items, um lote pequeno por vez — só itens que você já tem.",
 [["Censo","142 Key Items com nome e grupo; descrições literais não transcritas"],["Tickets e selos","Preço e uso exato seguem sem fechamento"],["Ritmo","Lote a lote, conforme o inventário cresce"]],
 ["Itens do lote, nomeados no envio","Nome e descrição inteiros e legíveis, sem corte","Preço e uso de tickets e selos, se a tela mostrar"]],
"foto-navirou-contextos":["paw","Onde ele falar: campo, batalha, casa/descanso e vilas — durante a jogada normal.",
 [["Fonte atual","Datamine de diálogos sem etiqueta de contexto"],["PT-BR da página","Tradução do arquivo; a frase oficial do remaster não está em fonte aberta"],["Falta","Frase, gatilho e contexto juntos, da sua tela"]],
 ["Contexto: campo, batalha, casa/descanso ou vila","Balão inteiro e legível, com o lugar reconhecível","Gatilho: onde você estava e o que tinha acabado de acontecer"]],
"recomp-rank-limiares":["gauge","Tela de resultado de qualquer batalha — o registro é de segundos, antes de fechar a tela.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: o bônus de 500 pontos garante S, logo o corte do S é de no máximo 500 (inferência declarada). Faltam os outros cortes, luta a luta na tela."],["No arquivo hoje","Letra até S confirmada; piso C em review do original, D em resumos posteriores"],["Comparação (Stories 2)","D 50 · C 150 · B 250 · A 350 · S 500 pontos; 1–5 itens bônus — não importar"],["Falta","Limiares e itens por letra no Stories 1"]],
 ["Espécie e versão (High Rank ou não)","Pontos de bônus e letra da nota","Quantos itens vieram e se algum era o raro de 10 pontos","Turnos da luta, se der para contar"]],
"recomp-h2h-invicto":["claw","Batalha controlada contra espécie de tendency conhecida — duas lutas, uma invicta e outra com uma derrota de propósito.",
 [["Inferido ~80%","Bônus de invicto documentado no Stories 2"],["Confirmado","Vencer Head-to-Head pontua e enche Kinship"],["Falta","Se existe bônus próprio além das vitórias individuais"]],
 ["Pontos, letra e turnos da luta invicta","Pontos, letra e turnos da luta com uma derrota","Diferenças de repertório entre as duas, se houver"]],
"recomp-kinship-final":["star","Batalha contra espécie conhecida, fechando uma vez com Kinship Skill e outra com ataque comum.",
 [["Confirmado","Usar a Kinship Skill pontua"],["Inferido ~75%","Golpe final com Kinship Skill daria bônus extra (Stories 2 e 3)"],["Falta","Confirmação no Stories 1, com números"]],
 ["Pontos e turnos fechando com Kinship Skill","Pontos e turnos fechando normal","Se o Kinship Level da montaria era o mesmo"]],
"recomp-parte-material":["sword","Luta controlada contra espécie de tendency conhecida — Basarios High Rank (Red Den, Tower ou Labyrinth) serve e farma Tearglands junto.",
 [["Confirmado","Três Head-to-Head consecutivos = downed, um turno sem agir (manual do 3DS; vale para os dois lados)"],["Confirmado","Atacar o monstro caído dropa item (demo do 1; observação do Marcos, 20/12/2026)"],["Inferido ~85%","Perder/empatar no meio zera a contagem"],["A definir","Item uma vez por downed ou por ataque; crítico garantido/+50% no caído"]],
 ["Sequência de Head-to-Head e se o monstro caiu","Quantos itens caíram no turno do downed, com quantos ataques","Dano e crítico no caído × nele de pé, mesmo ataque"]],
"recomp-rare-den-drop":["nest","Rare Dens da sua rota de ovos: o guardião dentro do den dourado e a mesma espécie no campo.",
 [["Confirmado","Rare Den dourado melhora o ovo: genes, peso e cheiro"],["Inferido ~80%","Não melhora o drop de batalha além de espécie e baús"],["Falta","Comparação guardião × campo, mesma espécie e nota"]],
 ["Espécie, nota, itens e EXP dentro do Rare Den","Os mesmos dados no campo","Se o den era Rare comum ou Rare High Rank"]],
"recomp-prayer-stacking":["prayer-pot","Prayer Pot e uma luta de EXP conhecido — Barrel Melynx ou espécie que você já sabe quanto paga.",
 [["Divergência","Arquivo: Charm substitui a oração. Guias de farm: oração soma por cima"],["Confirmado","Training Charm +50%; oração de 1.000z, +15% por 60 min"],["Falta","EXP final com os dois, comparado a só Charm"]],
 ["EXP só com Training Charm","EXP com oração e Charm, e a ordem em que foram ativados","Se o ícone do efeito ativo mudou ao ativar o segundo"]],
"recomp-rank-retreat":["egg","Espécie com condição de retreat conhecida, Paintball antes de finalizar, registrando nota e resultado.",
 [["Confirmado","Paintball e condição da espécie aumentam a chance; Den Protector soma"],["Inferido ~85%","Nota alta também ajudaria (explícito no Stories 3)"],["Falta","Retreat por faixa de nota, umas 15 tentativas"]],
 ["Espécie, nota e se houve retreat, tentativa a tentativa","Paintball usado e condição cumprida, sim ou não","Den Protector equipado ou não"]],
"recomp-zenny-batalha":["coin","Qualquer batalha de campo fora de subquest — a tela de resultado inteira, fotografada legível.",
 [["Inferido ~85%","Batalha comum não paga zenny direto"],["Confirmado","Zenny vem de subquest, venda de drop, baús e troca"],["Falta","A tela de resultado como prova, com ou sem linha de zenny"]],
 ["Foto da tela de resultado inteira e legível","Espécie derrotada e confirmação de que era fora de quest","Linha de zenny presente ou ausente, literal"]],
"recomp-lucky-fortuitous":["gift","Mesmo alvo High Rank, duas sessões de 30 min: uma com Lucky Charm, outra com Fortuitous.",
 [["Reportado","Lucky +50%, Fortuitous +100% de chance de raro"],["Relato de farm","Nota S rende parecido com um Fortuitous; nada garante"],["Limite declarado","Efeito provavelmente pequeno; precisa de muitas lutas"]],
 ["Lutas, notas e itens de 10 pontos na sessão Lucky","Os mesmos números na sessão Fortuitous","Alvo e rota, para a comparação ser justa"]],
"recomp-reward-up":["star","Farm normal, contando batalhas e marcando quando o aviso aparece no início da luta.",
  [["Avançada · pesquisa 21/12/2026","Pesquisa 21/12/2026 — avançada: “Chance for More Rewards!” dá 500 pontos e garante S; a chance é descrita como baixa. Frequência continua aberta: contar batalhas na tela."],["Confirmado","O evento aumenta os pontos de bônus daquela batalha"],["Confirmado","É sorte do encontro; sem gatilho controlável conhecido"],["Falta","Frequência aproximada e tamanho do aumento"]],
 ["Total de batalhas contadas e número de aparições","Pontos, letra e itens nas lutas com o evento","Comparação com lutas vizinhas sem o evento"]],
"courier-remaster":["feather","Qualquer cidade com Courier: Hakum Village, Gildegaran, Oasum, Geo-Fulkright, Albarax ou Koapni Village (censo em NPCs 04.3).",
 [["Quem é","Felyne de correio das cidades; NPC clássico da série desde Monster Hunter 3 Ultimate"],
  ["No 3DS","Balcão do StreetPass: ativar o serviço e guardar o que chegava — Rider Cards (até 100 recebidos), Battle Parties para a Rider Arena e StreetPass Dens (até 100 recebidas)"],
  ["Editar o Rider Card","É no menu normal do jogo (Camp Menu), não no Courier — correção do Marcos em jogo, 20/12/2026"],
  ["No remaster","StreetPass não portado; a função original morreu e o NPC permanece nas cidades"],
  ["Falta","O que ele oferece ou diz hoje: diálogo e opções atuais sem transcrição em fonte consultada"]],
 ["Cidade e ponto da história em que você falou com ele","Falas transcritas como a tela mostra, em PT-BR","Cada opção de menu, na ordem da tela — ou a ausência de menu","Se muda de uma cidade para outra"]]
};
var state=store(KEY)||{};
if(!state.done||typeof state.done!=="object")state.done={};
if(!state.notes||typeof state.notes!=="object")state.notes={};
if(!state.reopened||typeof state.reopened!=="object")state.reopened={};
/* Selo "por pesquisa": dado do arquivo (fonte publicada 3DS/mobile),
   nunca gravado no progresso pessoal. O visitante só promove para
   "na tela" (state.done) ou reabre por divergência (state.reopened). */
var RESEARCH_DONE={"crossblaze":1,"bottle-cap-marcos":1,"contrapartes":1,"anime-receitas":1,"foto-combine-livro":1,"recomp-kinship-final":1};
function evidence(m){
 if(state.done[m[0]])return "screen";
 if(RESEARCH_DONE[m[0]]&&!state.reopened[m[0]])return "research";
 return "open";
}
function isDone(m){return evidence(m)!=="open";}
var ADVANCED={"dai-blade":1,"ska-shielding":1,"hail-queen":1,"armor-skill-desc":1,"navirou-menu":1,"prayer-mounting":1,"weapon-heavy":1,"armor-sml":1,"kinship-niveis":1,"items-ritual":1,"anime-kirin-bombas":1,"anime-garuga-cauda":1,"anime-gargwa-ovo":1,"foto-gargwa-ovo":1,"foto-navirou-outfits":1,"recomp-rank-limiares":1,"recomp-reward-up":1,"placas-lore":1};
var filterState="all",filterType="all";
var wrap=$("fmGroups");if(!wrap)return;
var built=false,FM_PAGE=10,fmLimit=FM_PAGE,fmSig=null;
function fmMobile(){return window.matchMedia("(max-width:760px)").matches;}
function seal(ev){
 return '<span class="mark-seal mark-md" data-tone="'+(ev==="open"?"pendente":"done")+'" aria-hidden="true">'+
  '<svg class="ui-ico" aria-hidden="true" focusable="false"><use href="#ico-'+(ev==="research"?"search":ev==="screen"?"eye":"clock")+'"></use></svg></span>';
}
function ico(name){return '<svg class="ui-ico" aria-hidden="true" focusable="false"><use href="#ico-'+name+'"></use></svg>';}
function fmSec(icon,label,inner){
 return '<div class="fm-sec"><h5><span class="fm-sec-ico">'+ico(icon)+'</span>'+esc(label)+'</h5>'+inner+'</div>';
}
function render(){
 built=true;
 wrap.innerHTML="";
 GROUPS.forEach(function(g){
  var items=M.filter(function(m){return m[1]===g[0];});
  var sec=document.createElement("div");sec.className="fm-group";sec.dataset.group=g[0];
  var doneN=items.filter(isDone).length;
   var pctG=items.length?Math.round(doneN/items.length*100):0;
  sec.innerHTML='<div class="fm-group-head"><h3><span class="fm-sec-ico">'+ico(g[3])+"</span>"+esc(g[1])+"</h3>"+
    '<p class="fm-group-meter">'+doneN+" de "+items.length+" cumpridas · "+pctG+'%<span class="fm-meter" role="progressbar" aria-label="Progresso: '+esc(g[1])+'" aria-valuemin="0" aria-valuemax="'+items.length+'" aria-valuenow="'+doneN+'"><i style="width:'+pctG+'%"></i></span></p></div>'+
   '<p class="fm-group-note">'+esc(g[2])+"</p>";
  items.forEach(function(m){
   var ev=evidence(m),done=ev!=="open",screen=ev==="screen",note=state.notes[m[0]]||"";
   var art=document.createElement("article");
   art.className="fm-mission";art.id="fm-"+m[0];art.dataset.done=done?"1":"0";
   art.dataset.evidence=ev;art.dataset.reopened=state.reopened[m[0]]?"1":"0";
   art.dataset.type=m[1];art.dataset.noted=note.trim()?"1":"0";
    /* Anatomia autocontida do card: Marca + chips de tipo/estado + título
       (+ selo ao cumprir), faixa de dado-chave e seções rotuladas com ícone
       — objetivo, já sabemos, onde ir, passos numerados, anotar. */
    var d=DETAIL[m[0]]||["pin","",[],[]];
    var known=d[2].length?'<table class="fm-known" aria-label="O que o arquivo já sabe: '+esc(m[2])+'"><tbody>'+
      d[2].map(function(r){return "<tr><th scope=\"row\">"+esc(r[0])+"</th><td>"+esc(r[1])+"</td></tr>";}).join("")+
      "</tbody></table>":"";
    art.innerHTML=
     '<div class="fm-head">'+seal(ev)+'<div class="fm-titlewrap">'+
     '<p class="fm-chips"><span class="fm-type-chip" data-type="'+esc(m[1])+'">'+ico(g[3])+esc(g[1])+"</span>"+
     '<span class="fm-state-chip fm-evidence-chip">'+ico(ev==="research"?"search":ev==="screen"?"eye":"clock")+(ev==="research"?"Cumprida por pesquisa":ev==="screen"?"Cumprida na tela":state.reopened[m[0]]?"Reaberta · sua tela diverge":"Aberta")+"</span>"+(ADVANCED[m[0]]?'<span class="fm-state-chip">'+ico("search")+"Avançada · pesquisa 21/12</span>":"")+"</p>"+
     "<h4>"+esc(m[2])+"</h4></div>"+
     (done?'<span class="fm-stamp" aria-hidden="true">'+(ev==="research"?"Por pesquisa":"Na tela")+"</span>":"")+"</div>"+
     '<div class="fm-meta"><dl>'+
     "<div><dt>"+ico("gauge")+"Dificuldade · tempo</dt><dd>"+esc(m[6])+"</dd></div>"+
     "<div><dt>"+ico("book")+"Referência da lacuna</dt><dd>"+'<a href="'+esc(m[8])+'">'+esc(m[9])+"</a></dd></div>"+
     "<div><dt>"+ico("key")+"Pré-requisito</dt><dd>"+esc(m[7])+"</dd></div>"+
     "</dl></div>"+
     fmSec("target","Objetivo — o que falta e por que importa","<p>"+esc(m[3])+"</p>")+
     (known?fmSec("book","Já sabemos — valores e divergências atuais",known):"")+
     (d[1]?fmSec("map","Onde ir no jogo",'<div class="fm-place"><span class="fm-place-ico">'+ico(d[0])+"</span><p>"+esc(d[1])+"</p></div>"):"")+
     fmSec("list","Passos",'<ol class="fm-steps">'+
      m[4].map(function(st,i){return '<li><span class="fm-step-n" aria-hidden="true">'+(i+1)+"</span><span>"+esc(st)+"</span></li>";}).join("")+"</ol>")+
     fmSec("feather","Anotar — o que observar",
      (d[3].length?'<ul class="fm-observe">'+d[3].map(function(o){return "<li>"+ico("check")+"<span>"+esc(o)+"</span></li>";}).join("")+"</ul>":"")+
      '<p class="fm-example"><b>Exemplo de resposta</b><span>'+esc(m[5])+"</span></p>")+
     '<div class="fm-foot">'+
     '<label class="fm-check"><input type="checkbox" data-fm-done="'+esc(m[0])+'" aria-label="Cumprida na tela: '+esc(m[2])+'"'+(screen?" checked":"")+">"+ico(screen?"eye":"target")+(RESEARCH_DONE[m[0]]?" Conferi na minha tela — confirma a pesquisa":" Cumprida na tela — coletei essa informação no jogo")+"</label>"+
     (RESEARCH_DONE[m[0]]?'<label class="fm-reopen"><input type="checkbox" data-fm-reopened="'+esc(m[0])+'" aria-label="Minha tela diverge: '+esc(m[2])+'"'+(state.reopened[m[0]]?" checked":"")+">"+ico("clock")+" Minha tela diverge — reabrir esta missão para mim</label>":"")+
     '<label class="fm-note-label" for="fm-note-'+esc(m[0])+'">'+ico("feather")+"Sua anotação (o dado coletado)</label>"+
     '<textarea class="fm-note" id="fm-note-'+esc(m[0])+'" data-fm-note="'+esc(m[0])+'" aria-label="Sua anotação: '+esc(m[2])+'" placeholder="Escreva aqui o que você viu no jogo, no formato do exemplo acima…"></textarea>'+
     "</div>";
   art.querySelector("textarea").value=note;
   sec.appendChild(art);
  });
  wrap.appendChild(sec);
 });
 applyFilter();updateScore();
}
function save(msg){
 state.updatedAt=new Date().toISOString();
 store(KEY,state);
 var el=$("fmSaved");
 if(el)el.textContent=msg||("Salvo neste navegador às "+new Date().toLocaleTimeString("pt-BR")+" — entra no JSON de backup.");
}
function updateScore(){
 var research=M.filter(function(m){return evidence(m)==="research";}).length;
 var screen=M.filter(function(m){return evidence(m)==="screen";}).length;
 var done=research+screen;
 var noted=M.filter(function(m){return (state.notes[m[0]]||"").trim();}).length;
 $("fmDoneNum").textContent=done;
 $("fmTotalNum").textContent=M.length;
 if($("fmResearchNum"))$("fmResearchNum").textContent=research;
 if($("fmScreenNum"))$("fmScreenNum").textContent=screen;
 var pctEl=$("fmPct");if(pctEl)pctEl.textContent=(M.length?Math.round(done/M.length*100):0)+"%";
 var bar=$("fmProgress");
 bar.setAttribute("aria-valuemax",M.length);
 bar.setAttribute("aria-valuenow",done);
 $("fmBar").style.width=(M.length?done/M.length*100:0)+"%";
 $("fmScoreNote").textContent=
  done===M.length?"Quadro completo: "+done+" de "+M.length+" cumpridas · "+research+" por pesquisa · "+screen+" na sua tela. O arquivo agradece, Rider.":
  done+" de "+M.length+" cumpridas · "+research+" por pesquisa · "+screen+" na sua tela"+
  (noted?" · "+noted+" com anotação registrada":"")+".";
}
function applyFilter(){
 var sig=filterState+"|"+filterType;
 if(sig!==fmSig){fmSig=sig;fmLimit=FM_PAGE;}
 var shown=0,visible=0;
 wrap.querySelectorAll(".fm-group").forEach(function(sec){
  var any=false;
  sec.querySelectorAll(".fm-mission").forEach(function(art){
   var okType=filterType==="all"||art.dataset.type===filterType;
   var okState=filterState==="all"||
    (filterState==="done"&&art.dataset.done==="1")||
    (filterState==="pending"&&art.dataset.done!=="1")||
    (filterState==="research"&&art.dataset.evidence==="research")||
    (filterState==="screen"&&art.dataset.evidence==="screen")||
    (filterState==="noted"&&art.dataset.noted==="1");
   var ok=okType&&okState;
   art.hidden=!ok;
   art.classList.toggle("page-hidden",ok&&shown>=fmLimit);
   if(ok){shown++;if(shown<=fmLimit){any=true;visible++;}}
  });
  sec.hidden=!any;
 });
 $("fmEmpty").hidden=shown!==0;
 $("fmCount").textContent="Mostrando "+(fmMobile()?visible:shown)+" de "+shown+" missões neste filtro ("+M.length+" no quadro)."+
  (fmMobile()&&shown>fmLimit?" No celular, o resto está no botão Mostrar mais, abaixo da lista.":"");
 var btn=$("fmMore");
 if(btn){
  btn.hidden=!(fmMobile()&&shown>fmLimit);
  btn.textContent="Mostrar mais missões (mostrando "+Math.min(fmLimit,shown)+" de "+shown+")";
 }
}
window.__missionReveal=function(el){
 var art=el&&el.closest?el.closest(".fm-mission"):null;
 if(!art)return;
 if(art.hidden){
  filterState="all";filterType="all";
  document.querySelectorAll("[data-fm-state],[data-fm-type]").forEach(function(x){
   x.setAttribute("aria-pressed",String(x.dataset.fmState==="all"||x.dataset.fmType==="all"));
  });
  applyFilter();
 }
 var idx=0,found=-1;
 wrap.querySelectorAll(".fm-mission").forEach(function(a){
  if(a.hidden)return;
  if(a===art)found=idx;
  idx++;
 });
 if(found>=fmLimit){fmLimit=found+1;applyFilter();}
};
wrap.addEventListener("change",function(e){
 var cb=e.target.closest?e.target.closest("[data-fm-done]"):null;
 if(cb){
  state.done[cb.dataset.fmDone]=cb.checked;
  if(cb.checked)state.reopened[cb.dataset.fmDone]=false;
  save(cb.checked?"Cumprida na sua tela — selo promovido e salvo neste navegador.":"Marcação de tela removida, salvo neste navegador.");
  render();return;
 }
 var rb=e.target.closest?e.target.closest("[data-fm-reopened]"):null;
 if(!rb)return;
 state.reopened[rb.dataset.fmReopened]=rb.checked;
 if(rb.checked)state.done[rb.dataset.fmReopened]=false;
 save(rb.checked?"Divergência registrada: missão reaberta para você. Anote o que a tela mostrou — a correção do arquivo é manual.":"Divergência desmarcada: selo por pesquisa restaurado, salvo neste navegador.");
 render();
});
var noteTimer=null;
wrap.addEventListener("input",function(e){
 var ta=e.target.closest?e.target.closest("[data-fm-note]"):null;
 if(!ta)return;
 state.notes[ta.dataset.fmNote]=ta.value;
 var art=ta.closest(".fm-mission");
 if(art)art.dataset.noted=ta.value.trim()?"1":"0";
 clearTimeout(noteTimer);
 noteTimer=setTimeout(function(){save();updateScore();},400);
});
document.querySelectorAll("[data-fm-state]").forEach(function(b){
 b.addEventListener("click",function(){
  filterState=b.dataset.fmState;
  document.querySelectorAll("[data-fm-state]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b));});
  applyFilter();
 });
});
document.querySelectorAll("[data-fm-type]").forEach(function(b){
 b.addEventListener("click",function(){
  filterType=b.dataset.fmType;
  document.querySelectorAll("[data-fm-type]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b));});
  applyFilter();
 });
});
var clearBtn=$("fmClearFilters");
if(clearBtn)clearBtn.addEventListener("click",function(){
 filterState="all";filterType="all";
 document.querySelectorAll("[data-fm-state],[data-fm-type]").forEach(function(x){
  x.setAttribute("aria-pressed",String(x.dataset.fmState==="all"||x.dataset.fmType==="all"));
 });
 applyFilter();
});
var moreBtn=$("fmMore");
if(moreBtn)moreBtn.addEventListener("click",function(){fmLimit+=FM_PAGE;applyFilter();});
var fmResizeTimer=null;
window.addEventListener("resize",function(){
 clearTimeout(fmResizeTimer);
 fmResizeTimer=setTimeout(function(){if(built)applyFilter();},200);
});
var copyBtn=$("fmCopy");
if(copyBtn)copyBtn.addEventListener("click",function(){
 var lines=["Missões de campo — Monster Hunter Stories (anotações do Marcos)",""];
 var any=false;
 GROUPS.forEach(function(g){
  var items=M.filter(function(m){return m[1]===g[0]&&(state.done[m[0]]||state.reopened[m[0]]||(state.notes[m[0]]||"").trim());});
  if(!items.length)return;
  any=true;lines.push("## "+g[1]);
  items.forEach(function(m){
   var ev=evidence(m);
   lines.push("- ["+(ev!=="open"?"x":" ")+"] "+m[2]+" — "+(ev==="screen"?"cumprida na tela":ev==="research"?"cumprida por pesquisa":state.reopened[m[0]]?"reaberta por divergência na tela":"aberta"));
   var note=(state.notes[m[0]]||"").trim();
   if(note)lines.push("  Anotação: "+note.replace(/\n/g,"\n  "));
  });
  lines.push("");
 });
 var noteEl=$("fmCopyNote");
 if(!any){if(noteEl)noteEl.textContent="Nada para copiar ainda — faça uma missão ou deixe uma anotação primeiro.";return;}
 var text=lines.join("\n").trim()+"\n";if(window.__mhsTr)text=window.__mhsTr(text);
 function done(){if(noteEl)noteEl.textContent="Anotações copiadas em texto — cole onde quiser.";}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,function(){
  if(noteEl)noteEl.textContent="Não consegui copiar automaticamente neste navegador.";
 });
 else if(noteEl)noteEl.textContent="Cópia automática indisponível neste navegador — o JSON de backup leva as mesmas anotações.";
});
/* Link direto para uma missão: páginas da lacuna apontam com
   ?missao=<id> e data-fm-target; ao chegar, o card rola para a tela
   e ganha destaque, mesmo se um filtro o escondia. */
function goMission(id){
 var tries=0;
 (function attempt(){
  var el=document.getElementById("fm-"+id);
  var visible=el&&el.getClientRects().length&&!el.hidden;
  if(!visible&&tries++<25){setTimeout(attempt,120);return;}
  if(!el)return;
  window.__missionReveal(el);
  el.scrollIntoView({block:"start"});
  el.classList.add("fm-target");
  var h=el.querySelector("h4");
  if(h){h.setAttribute("tabindex","-1");h.focus({preventScroll:true});}
  setTimeout(function(){el.classList.remove("fm-target");},4000);
 })();
}
document.addEventListener("click",function(e){
 var a=e.target.closest?e.target.closest("a[data-fm-target]"):null;
 if(a)goMission(a.getAttribute("data-fm-target"));
});
function missionFromHash(){
 var m=/[?&]missao=([a-z0-9-]+)/.exec(location.hash||"");
 if(m)goMission(m[1]);
}
window.addEventListener("hashchange",missionFromHash);
missionFromHash();
window.__applyFieldMissions=function(){
 state=store(KEY)||{};
 if(!state.done||typeof state.done!=="object")state.done={};
 if(!state.notes||typeof state.notes!=="object")state.notes={};
 if(!state.reopened||typeof state.reopened!=="object")state.reopened={};
 if(built)render();else updateScore();
};
/* Carga (terceira revisão): os 59 cards só montam quando a seção se
   aproxima/abre, na busca global ou na impressão (__runAllLazy).
   Placar já nasce certo sem montar card nenhum. */
updateScore();
window.__lazy($("missoes-campo"),render);
})();
