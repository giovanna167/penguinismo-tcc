# Pinguinismo

Comunidade de fóruns para pessoas autistas: 30 comunidades de interesse, publicações com comentários em árvore, votos, perfil com ícones e joguinhos tranquilos (sem som, sem cronômetro, sem placar). TCC do grupo Lotus, Técnico em Desenvolvimento de Sistemas (SENAI).

Front-end em HTML, CSS e JavaScript puro, com a fonte Atkinson Hyperlegible guardada em `fontes/`. Back-end em Node.js com Express e MySQL: senhas com bcrypt, login com JWT, limite de tentativas, validação de entradas e consultas parametrizadas (detalhes no topo do `server.js`).

## Rodar

Veja `COMO-RODAR.txt`. Para apresentar, basta abrir o `index.html`: sem servidor, o site entra no modo apresentação com um banco de exemplo (conta `usua_lotus` / `pinguim123`). Com o banco real, rode `banco/instalar_tudo.sql`, depois `npm install` e `node server.js`, e abra `http://localhost:3000`.

## Modo apresentação

`demo/api-demo.js` imita as rotas do `server.js` dentro do navegador, com as mesmas validações e mensagens, e guarda as tabelas `Usuarios`, `Especialistas`, `Postagens`, `Comentarios` e `Votos` no `localStorage`. Os dados iniciais ficam em `demo/dados.js` e são todos fictícios. O jogo de cartas usa a mesma lógica do `salas.js`, com dois jogadores-robô.

Antes de cada chamada, o site pergunta ao servidor real (`/api/saude`). Se o servidor e o banco responderem, nada é simulado.
