# Monster Hunter Stories — Arquivo Completo

Arquivo pessoal e de fã sobre o primeiro **Monster Hunter Stories** (3DS, 2016; remaster de 2024), em português brasileiro com suporte a inglês na interface. História, sistemas, Monsties, equipamentos, versões, bastidores, comunidade e fontes — em profundidade, com lacunas declaradas onde não há fonte aberta.

**Site:** https://mflipe.github.io/mhstory/

## O que tem dentro

Oito páginas dedicadas, com busca global e links profundos:

- **Início** — atlas vivo com contadores do próprio arquivo e atalhos por intenção.
- **Jogando** — guia sem spoiler, mapa interativo redesenhado, evolução do Rider (simulador reativo de nível/stats), 100 Lost Poogies com checklist, Prayer Pot, Achievements (50 do remaster, com sincronização assistida da Steam), controles do remaster (incl. Quick Heal), notas e recompensas de batalha e 59 missões de campo — incluindo missões de foto — para coletar jogando as lacunas que só o jogo resolve.
- **Monsties** — catálogo pesquisável dos 68 Monsties (Egg, Riding Action, Kinship Skill, tendências, retreat, stats) e comparador reativo 1 contra 1.
- **Montar** — Genes e Bingo com simulador, banco de 105 Genes, montador de time, Weapons (183 formas em 100 linhas), Armor (205 formas em 109 linhas), Talismans, itens e glossários de skills.
- **Ler** — história completa em envelopes de spoiler, personagens, Navirou (roupas e irmãos/Numbers), NPCs, mensagens dos ovos, Rider Card, placas e livros, Key Items, sistemas, versões, conteúdo online e downloads, entrevistas traduzidas em resumo, o registro de disponibilidade do anime *Ride On*, o guia mesclado anime × jogo com contextualizações, divergências e resenhas dos 75 episódios, o Manual de Monsties dos encerramentos, as legendas PT-BR dos 75 episódios feitas pelo autor do arquivo, o Media Trigger Plus como lost media e o Courier do StreetPass.
- **Comunidade** — conhecimento acumulado: tier lists com raciocínio, builds consagradas, pós-jogo, farm, PvP, speedruns, datamining e mods — com uma seção contida de curiosidades e desejos futuros sobre mods do remaster, marcada como conteúdo externo e não oficial.
- **Diário** — diário do Rider, marcos e selos, tudo salvo no navegador.
- **Arquivo** — fontes, lacunas, glossário EN–PT, histórico do projeto e a página DELTA, que apresenta o registro de decisões, evidências e estados do próprio arquivo em tabelas.

## Como funciona

- Site estático em **um único `index.html`** — sem build, sem servidor, sem dependências externas para ler. É só abrir o arquivo ou o link acima.
- **PT/EN**: seletor de idioma na barra superior; a escolha fica guardada no navegador. Interface, navegação, busca, filtros e rótulos dos bancos estão traduzidos; a prosa editorial longa ainda está em PT-BR, e o site declara isso em Ajustes quando o inglês está ligado. Nomes e termos do jogo ficam em inglês nos dois idiomas, como aparecem na tela do jogo.
- **Tema** automático/claro/escuro, também persistido.
- **Dados pessoais locais**: checklists, diário, time, marcadores e preferências vivem no `localStorage` do navegador de cada visitante — nada é enviado para servidor nenhum. Exportação e importação em JSON são o backup.
- Pensado para celular e web: tabelas continuam tabelas no telefone (rolagem horizontal dentro da tabela), alvos de toque grandes e controles flutuantes em vidro.

## Honestidade do arquivo

- Nenhum asset da Capcom ou da Nintendo: sem sprites, ícones, logos, screenshots ou arte do mapa. Ícones e mapa são redesenhados; textos de terceiros são resumidos/parafraseados com link para o original.
- Fatos têm selo de certeza (confirmado / inferido / a definir) e fonte datada; onde as fontes divergem ou não existem, o arquivo declara a lacuna em vez de inventar — parte dessas lacunas vira missão de campo para coletar jogando.
- Números do jogo são do primeiro Stories; sistemas de Stories 2 (SP, Bottle Caps como moeda de roupas etc.) são marcados como ausentes, não importados.

## Publicação

Este repositório guarda a versão publicada do site, na branch `release`: `index.html` + este README. O desenvolvimento acontece fora daqui; cada sincronização substitui o `index.html` inteiro por uma nova exportação completa.

Para servir via GitHub Pages: **Settings → Pages → Deploy from a branch → branch `release` → pasta `/ (root)`**.

## Comunidade

- [Como contribuir](CONTRIBUTING.md) — correções com fonte são o que mais ajuda.
- [Código de Conduta](CODE_OF_CONDUCT.md) · [Suporte](SUPPORT.md) · [Segurança](SECURITY.md)
- [Licença MIT](LICENSE) para o código, design e textos originais do arquivo.

---

*Projeto de fã, sem afiliação com a Capcom. Monster Hunter Stories é marca de seus respectivos detentores.*

## English summary

A personal fan archive about the first **Monster Hunter Stories** (3DS, 2016; 2024 remaster): story, systems, all 68 Monsties, Weapons/Armor/Talisman databases, a 1-vs-1 Monstie comparator, Gene/Bingo planner, 100 Lost Poogies checklist, achievements, interviews, community knowledge, sources and declared gaps. Single static `index.html`, no build step. PT-BR by default with a PT/EN language switch (interface, navigation, search and database labels translated; long-form prose still PT-BR, declared in the site). Personal checklists, diary and team live only in the visitor's browser, with JSON export/import as backup. No Capcom/Nintendo assets — icons and map are redrawn, third-party texts are summarised with links. Unofficial fan project, not affiliated with Capcom.
