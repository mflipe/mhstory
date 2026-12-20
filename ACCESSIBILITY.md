# Acessibilidade / Accessibility

## Compromisso

Este arquivo quer ser legível por qualquer Rider. O site é um único `index.html` estático, sem contas e sem coleta de dados, pensado para celular e web.

## O que já fazemos

- **Estrutura semântica e navegação por teclado**: títulos hierárquicos, links e botões reais, foco visível e rotas profundas compartilháveis.
- **Contraste**: texto de leitura com contraste mínimo de 4.5:1 nos temas claro e escuro; tema automático/claro/escuro persistido no navegador.
- **Movimento reduzido**: animações respeitam `prefers-reduced-motion`.
- **Transparência reduzida**: os controles flutuantes em vidro têm alternativa opaca para `prefers-reduced-transparency`; conteúdo de leitura nunca fica sobre vidro.
- **Alvos de toque** grandes (48–56 px) e entradas de 16 px no celular, sem zoom forçado do iOS.
- **Tabelas de verdade** também no telefone, com rolagem horizontal dentro da tabela em vez de empilhar linhas.
- **Idioma**: PT-BR padrão com seletor PT/EN; o atributo `lang` acompanha a escolha. Nomes e termos do jogo ficam em inglês, como na tela do jogo.
- **Símbolos com legenda**: marcas visuais de estado (feito, próximo, pendente, incerto, selado) têm significado acessível e legenda na ajuda, em vez de depender só de cor.

## Limitações conhecidas

- A prosa editorial longa ainda está só em PT-BR; a interface, busca e rótulos têm inglês.
- Parte do conteúdo visual (mapa redesenhado, radar do comparador, gráficos do Rider) é decorativa ou redundante com tabelas e textos ao lado, mas nem todo gráfico tem descrição textual completa.
- Testes com leitores de tela reais ainda são limitados; o arquivo foi verificado em navegadores de celular, tablet e desktop.

## Como relatar uma barreira

Abra uma issue de *Bug do site* descrevendo a barreira: página/rota, aparelho, navegador, tecnologia assistiva (se houver) e o que você tentava fazer. Correções de acessibilidade têm prioridade sobre conteúdo novo.

---

*English summary: semantic structure, keyboard navigation, 4.5:1 reading contrast in light/dark themes, reduced-motion and reduced-transparency support, large touch targets, real tables on phones, PT/EN switch with matching `lang`, and state symbols with a legend instead of colour alone. Known limits: long-form prose is PT-BR only, some charts lack full text descriptions, and real screen-reader testing is still limited. Report barriers as a site-bug issue.*
