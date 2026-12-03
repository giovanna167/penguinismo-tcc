# Pinguinismo — comunidades, jogos e ícones

Comunidade para pessoas autistas, com uma página inicial próxima da estrutura original e acabamento mais consistente. Login, cadastro e seus scripts estão idênticos aos do primeiro ZIP enviado.

## Abrir

1. Extraia o ZIP inteiro e abra a pasta `pinguinismo-seguro/pinguinismo`.
2. Abra `index.html` com o Live Server do VS Code, neste projeto configurado em `http://127.0.0.1:5501`.
3. Para login, cadastro, publicações, votos e comentários reais, use seu MySQL e o `.env` original, execute `npm install` e depois `npm start` nessa mesma pasta.

Copie a pasta inteira. A interface usa `base.css` (visual da 1ª versão), `classico.css`, `social.css`, `jogos.css`, `forum.js`, `interface.js`, `avatares.js`, `jogos.js`, `leitura.js` e as imagens da pasta `img`.

## Comunidades e telas

As 30 comunidades aparecem na página inicial, sem um botão para carregar o restante. A busca e os filtros de categoria ajudam a encontrar uma específica; Mostrar todas volta ao catálogo completo.

Explorar mantém pesquisa, abas Para você / Em alta / Pessoas e a coluna lateral. Conversas mantém a lista à esquerda e as mensagens à direita. Perfil mantém capa, foto, bio, publicações e respostas, com uma aba adicional para itens salvos. A pegada azul de pinguim permanece junto ao nome.

## Joguinhos tranquilos

Abra Jogos no menu inferior ou Joguinhos tranquilos na página inicial. As atividades não têm som, cronômetro, placar competitivo ou penalidade por tempo.

- Bolhas tranquilas: toque ou use Tab e Enter para estourar as bolhas. Há duas opções de tamanho e um botão para repor.
- Jardim de cores: escolha uma cor e pinte os 64 quadradinhos. É possível clicar, arrastar, usar o teclado, apagar e desfazer a última mudança.
- Pares de pinguins: encontre seis pares. Quando duas cartas são diferentes, elas ficam abertas até a pessoa tocar em Continuar.

Trocar de atividade ou de página interna conserva o progresso durante a visita. Recarregar ou reabrir a página reinicia os jogos. Cada pessoa pode escolher o que gosta e parar quando quiser.

## Ícones de perfil

No Perfil, toque na foto ou em Trocar ícone. A galeria tem 28 pinguins. O ícone escolhido e a bio ficam salvos no banco (colunas `avatar` e `bio` da tabela `Usuarios`), por isso aparecem para todo mundo nos posts e comentários e em qualquer computador. Sem ícone, aparece a inicial do nome. As imagens foram reduzidas para 320 px (de 20 MB para cerca de 3 MB no total).

## Perfil e Explorar reais

O Perfil mostra a conta que está logada: publicações, respostas (com o post onde foram feitas), quantidade de comentários e votos recebidos. O Explorar mostra posts de todas as comunidades (Recentes e Em alta), as pessoas cadastradas e as comunidades mais ativas. Dá para votar e abrir o post para comentar direto do Explorar ou do Perfil.

## Preferências de leitura

O botão Aa / Leitura oferece visual simples, texto maior e redução de movimento. As opções são individuais, ficam no navegador e podem ser mudadas a qualquer momento. A preferência de redução de movimento do sistema continua sendo respeitada.

## Integração original

O servidor, os arquivos SQL, o `.env`, o login e o cadastro foram preservados. Para o perfil real, rode também o `banco/perfil.sql` depois do `seguranca.sql`.

Os tópicos de demonstração estão identificados como exemplos. Ao entrar em uma comunidade, as publicações reais da API continuam aparecendo quando o servidor está disponível. Conversas mantém a demonstração local original: não envia mensagens reais a outras pessoas.

## Conferência

- `npm run check`: sintaxe dos arquivos JavaScript.
- Navegação em desktop e celular, catálogo com 30 comunidades e busca retornando uma comunidade e voltando às 30.
- Bolhas: estourar e atualizar o estado no computador e celular.
- Jardim de cores: pintar e desfazer.
- Pares: cartas diferentes aguardam Continuar; partida concluída com seis pares.
- Galeria com 20 ícones, atualização simultânea do perfil/cabeçalho e persistência após reabrir.
- Layout de 375 px úteis sem rolagem horizontal e campo de mensagem acima do menu inferior.
- Comparação byte a byte do login, cadastro, scripts de autenticação, servidor, configuração e SQL com o ZIP original.

O login com uma conta real e a gravação no MySQL dependem do servidor e banco do seu ambiente e não foram executados aqui.


## Jogos para acalmar

Cinco atividades, todas sem som, sem cronômetro e sem pontuação:

- **Bolhas tranquilas:** toque para estourar.
- **Jardim de cores:** preencha um mosaico.
- **Pares de pinguins:** jogo da memória sem tempo.
- **Respirar:** respiração guiada. O círculo cresce para inspirar e diminui para soltar. Ritmos: calmo (4 e 4), lento (4 e 6) e quadrado (4, 4, 4 e 4). Pausa sozinha ao sair da aba. Com "reduzir movimento", o círculo fica parado e só o texto guia.
- **Desenho na areia:** jardim zen com rastelo de 3 linhas ou com o dedo.

## Catálogo

As 30 comunidades ficam sempre visíveis, separadas em Games, Cultura, Ciência e Vida real. Cada card mostra quantas publicações e comentários a comunidade tem (dados do banco, rota `/api/comunidades`). No Explorar, "Comunidades populares" lista todas as 30.


## Versão 8 — apresentação

- Modo apresentação com banco imaginário (`demo/`): o site funciona por completo sem MySQL e sem internet.
- Topo da página inicial com os números da comunidade e as conversas mais recentes, vindos do banco.
- Fonte guardada no projeto (`fontes/`) e ilustrações próprias em `img/temas/` no lugar das 6 imagens que vinham de outros sites.
- Removidas sobras de um projeto Expo/React Native (`app.json` "Movee", `Cadastro.js`, `assets/`).
