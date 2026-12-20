# Política de Segurança / Security Policy

## Escopo

Este projeto é um **site estático de um único arquivo** (`index.html`), sem servidor, sem contas e sem coleta de dados: checklists, diário e preferências ficam no `localStorage` do navegador de cada visitante. Não há backend para atacar nem dados de usuários para vazar.

Ainda assim, levamos a sério problemas como:

- Cross-site scripting (XSS) via conteúdo do arquivo, busca ou importação de JSON.
- Links externos comprometidos ou apontando para destinos maliciosos.
- Qualquer forma de o site exfiltrar os dados locais do visitante.

## Como relatar

Se você encontrar uma vulnerabilidade, **não abra uma issue pública com os detalhes**. Use o relato privado do GitHub: na aba **Security** deste repositório, clique em **Report a vulnerability** (relato privado de vulnerabilidade). Se esse botão não estiver disponível, contate o mantenedor pelo perfil https://github.com/mflipe pedindo um canal privado, sem incluir os detalhes técnicos na mensagem inicial.

Inclua, se possível: a página/rota afetada, passos para reproduzir, impacto esperado e qualquer prova de conceito mínima.

## Resposta

Este é um projeto pessoal mantido em tempo livre, sem SLA. Relatos serão lidos e tratados com prioridade proporcional ao impacto; correções entram na próxima sincronização do site. Agradecemos a divulgação responsável e creditamos quem relata, se desejar.

## Versões suportadas

Somente a versão publicada mais recente (branch `release`, servida em https://mflipe.github.io/mhstory/) recebe correções.

---

*English summary: a single static HTML file with no server and no data collection. Report vulnerabilities privately via the repository's Security tab ("Report a vulnerability"), not in a public issue. Only the latest published version is supported.*
