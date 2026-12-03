/* demo/dados.js — "Banco imaginário" do Pinguinismo (somente para apresentação).
   Mesmas tabelas do MySQL (banco/instalar_tudo.sql): Usuarios, Especialistas, Postagens,
   Comentarios e Votos. Os dados são fictícios: nenhuma pessoa real.
   Na primeira visita, demo/api-demo.js copia isto para o navegador (localStorage)
   e a partir daí tudo o que for publicado, votado ou comentado fica salvo lá. */
window.PINGUINISMO_DADOS_DEMO = (() => {
  // Conta para entrar na apresentação: usua_lotus / pinguim123
  const CONTA_DEMO = { usuario: 'usua_lotus', senha: 'pinguim123' };

  // [nickname sem o prefixo, avatar (1 a 28), bio]
  const PESSOAS = [
    ['lotus', 1, 'Conta da equipe Lotus. Gosto de astronomia, jogos indie e de explicar as coisas com calma.'],
    ['foxyfan', 2, 'Teorias de FNAF a qualquer hora.'], ['silenthillbr', 3, 'Neblina, rádio chiando e trilha do Akira Yamaoka.'],
    ['speedfan', 4, 'Anéis dourados e speedrun.'], ['shadowmain', 5, ''], ['mysteryshack', 6, 'Reassistindo desenhos antigos.'],
    ['finnhumano', 7, ''], ['raptorlover', 8, 'Paleontologia é meu hiperfoco desde os 6 anos.'], ['paleonerd', 9, 'Fósseis brasileiros e museus.'],
    ['busaofan', 10, 'Anoto o número de todo ônibus que passa na minha rua.'], ['motoristadebus', 11, ''],
    ['oceanoazul', 12, 'Polvos são incríveis.'], ['mergulhobr', 13, ''], ['vhsperdido', 14, 'Coleciono fitas VHS.'],
    ['sinalfraco', 15, ''], ['maratonaseries', 16, 'Sempre no meio de alguma série.'], ['cinefilobr', 17, ''],
    ['mestredorpg', 18, 'Mestre de mesa para iniciantes, sem pressa.'], ['otakusp', 19, ''], ['monteseupc', 20, 'Peças, benchmarks e cable management.'],
    ['arduinomaker', 21, 'LEDs piscando desde 2019.'], ['historiador01', 22, ''], ['filosofiadebar', 23, ''],
    ['pincelsolto', 24, 'Aquarela e café.'], ['desenhistainiciante', 25, ''], ['nihongo', 26, 'がんばって！'], ['mochileiro', 27, ''],
    ['chefdecasa', 28, 'Cozinho o básico muito bem.'], ['paodequeijo', 1, 'Mineira de coração.'], ['pitagoras', 2, 'Números primos me acalmam.'],
    ['logicapura', 3, ''], ['hotwheelsbr', 4, '312 carrinhos e contando.'], ['tazomaster', 5, ''], ['olhaoceu', 6, 'Astronomia amadora em Sumaré.'],
    ['plutaovive', 7, 'Justiça para Plutão.'], ['opaleiro', 8, ''], ['fuscaazul', 9, ''], ['nostalgia90', 10, ''], ['carrinhocheio', 11, ''],
    ['gatopreto', 12, 'Tenho três gatos e nenhuma mesa organizada.'], ['adoteumpet', 13, 'Adote, não compre.'], ['bananalover', 14, ''],
    ['grufan', 15, ''], ['resenha10', 16, ''], ['camisadez', 17, ''], ['gamercasual', 18, ''], ['controlequebrado', 19, ''],
    ['pixelart', 20, 'Pixel art e chiptune.'], ['devsolo', 21, 'Fazendo meu primeiro jogo na Godot.'], ['construtor', 22, ''],
    ['creeperbr', 23, ''], ['spotter', 24, 'Fotos de avião em Viracopos.'], ['pilotodesofa', 25, ''], ['stanforever', 26, ''],
    ['dancepractice', 27, ''], ['oppalover', 28, ''], ['maratonak', 1, ''], ['robloxiano', 2, ''], ['devroblox', 3, ''],
    ['notasuave', 4, 'Lo-fi para estudar.'], ['pinguimcalmo', 5, 'Prefiro conversas por texto.'], ['marirocha', 6, ''], ['penguinfan', 7, 'Rock dos anos 90.']
  ];

  const ESPECIALISTAS = [
    ['ana_terapeuta', 'Ana Ribeiro', 'CRP 06/000000', 'Psicologia'],
    ['caio_fono', 'Caio Mendes', 'CRFa 2-00000', 'Fonoaudiologia']
  ];

  // Cada post: [comunidade, autor, horas atrás, votos, título, texto, comentários]
  // Comentário: [autor, texto, votos, respostas?]
  const POSTS = [
    ['Música', 'penguinfan', 2, 128, 'Qual é o melhor álbum de rock dos anos 90?', 'Estava escutando Nevermind e OK Computer hoje. Qual o preferido de vocês?', [
      ['notasuave', 'OK Computer, sem dúvida. Escuto inteiro sem pular nenhuma faixa.', 24, [['penguinfan', 'Paranoid Android é uma viagem.', 6]]],
      ['vhsperdido', 'Dookie do Green Day. Me lembra minha infância.', 11]]],
    ['Música', 'notasuave', 26, 96, 'O que vocês escutam para se concentrar?', 'Preciso estudar e música com letra me distrai. Estou testando lo-fi e trilhas de jogos. Alguma sugestão?', [
      ['pixelart', 'Trilha de Stardew Valley e de Celeste. Calmas e sem letra.', 19, [['notasuave', 'Vou testar a de Celeste hoje!', 4]]],
      ['pinguimcalmo', 'Ruído marrom com fone. Funciona melhor do que música para mim.', 15],
      ['olhaoceu', 'Música clássica bem baixinha. Debussy é ótimo.', 8]]],
    ['Jogos de Terror', 'foxyfan', 3, 312, 'Qual jogo de terror tem a melhor lore?', 'Estou procurando jogos com histórias cheias de mistérios e teorias. FNAF já zerei, quero algo novo.', [
      ['silenthillbr', 'Silent Hill 2. A história é pesada, mas muito bem contada.', 41, [['foxyfan', 'Tá na minha lista faz tempo, vou começar.', 7]]],
      ['vhsperdido', 'Little Nightmares tem quase zero texto e mesmo assim tem lore de sobra.', 22],
      ['gamercasual', 'Poppy Playtime se você curte o estilo de FNAF.', 9]]],
    ['Jogos de Terror', 'silenthillbr', 30, 204, 'O remake de Silent Hill 2 vale a pena pra quem nunca jogou o original?', 'Nunca joguei o clássico e fiquei curioso. Dá pra entender a história sem ter jogado o primeiro?', [
      ['foxyfan', 'Dá sim, a história é independente da do primeiro jogo.', 18],
      ['controlequebrado', 'Vale. Só aviso que o ritmo é lento no começo.', 7]]],
    ['Sonic', 'speedfan', 5, 177, 'Qual o melhor Sonic 3D?', 'Sonic Adventure 2, Generations ou Frontiers? Quero saber qual vale mais a pena jogar hoje.', [
      ['shadowmain', 'Adventure 2, e não aceito discussão.', 26, [['speedfan', 'Imaginei que você ia falar isso 😅', 5]]],
      ['gamercasual', 'Generations envelheceu melhor, os controles são mais firmes.', 13]]],
    ['Sonic', 'shadowmain', 50, 143, 'O Shadow merece um jogo próprio de novo?', 'Depois dos filmes ele ficou muito popular. Vocês jogariam um jogo só dele?', [
      ['speedfan', 'Jogaria, desde que não tenha armas igual ao de 2005.', 12]]],
    ['Desenhos', 'mysteryshack', 4, 221, 'Gravity Falls envelheceu bem?', 'Reassisti tudo esse mês e achei ainda melhor do que lembrava. Alguém mais sente isso?', [
      ['finnhumano', 'Envelheceu muito bem. Os enigmas nos créditos são geniais.', 17],
      ['marirocha', 'Reassisto todo ano nas férias.', 9]]],
    ['Desenhos', 'finnhumano', 72, 98, 'Desenhos antigos que ninguém lembra', 'Comenta um desenho que você assistia criança e que parece que só você lembra que existiu.', [
      ['mysteryshack', 'As Trapalhadas de Flapjack!', 14, [['finnhumano', 'Eu lembro! Era muito estranho e muito bom.', 6]]],
      ['nostalgia90', 'Ursinhos Gummi.', 8]]],
    ['Dinossauros', 'raptorlover', 6, 265, 'T-Rex ou Espinossauro: quem era maior?', 'Vejo muita discussão sobre isso. O que os estudos mais recentes dizem sobre o tamanho dos dois?', [
      ['paleonerd', 'Em comprimento o Espinossauro provavelmente era maior. Em massa, o T-Rex era mais robusto. As estimativas mudam com cada fóssil novo.', 38],
      ['olhaoceu', 'Adoro que a resposta muda conforme acham mais ossos.', 6]]],
    ['Dinossauros', 'paleonerd', 48, 189, 'Dinossauros brasileiros que vocês conhecem', 'O Brasil tem vários fósseis importantes. Quais espécies daqui vocês acham mais interessantes?', [
      ['raptorlover', 'Staurikosaurus, do Rio Grande do Sul. Um dos dinossauros mais antigos conhecidos.', 21],
      ['historiador01', 'O Maxakalisaurus, que estava no Museu Nacional.', 11]]],
    ['Busologia', 'busaofan', 8, 154, 'Olha esse ônibus antigo que achei', 'Encontrei um ônibus antigo parado numa garagem aqui da cidade. Alguém sabe identificar a carroceria?', [
      ['motoristadebus', 'Pela descrição dos faróis redondos, parece um Caio dos anos 80. Manda foto!', 16]]],
    ['Busologia', 'motoristadebus', 60, 132, 'Paradiso ou Apache: qual carroceria vocês preferem?', 'Uma pra rodoviário, outra pra urbano, mas qual tem o visual mais bonito na opinião de vocês?', [
      ['busaofan', 'Paradiso 1200. O para-brisa é muito bonito.', 13]]],
    ['Biologia Marinha', 'oceanoazul', 2, 340, 'Vocês sabiam que o polvo tem três corações?', 'Dois bombeiam sangue para as brânquias e um para o resto do corpo. Qual o fato marinho mais estranho que vocês conhecem?', [
      ['mergulhobr', 'O sangue do polvo é azul, por causa da hemocianina.', 29, [['oceanoazul', 'Exato! E o coração principal para quando ele nada.', 12]]],
      ['raptorlover', 'Tubarões existem desde antes das árvores.', 33],
      ['pinguimcalmo', 'Pinguins não vivem no Ártico, só no hemisfério sul. Precisava falar isso aqui 🐧', 47]]],
    ['Biologia Marinha', 'mergulhobr', 40, 118, 'Melhores lugares pra mergulhar no Brasil', 'Quero conhecer recifes e vida marinha de perto. Fernando de Noronha é o único lugar bom ou tem outras opções?', [
      ['oceanoazul', 'Bonito (MS) para água doce, e Arraial do Cabo é mais barato que Noronha.', 15]]],
    ['Analog Horror', 'vhsperdido', 9, 233, 'Por onde começar no analog horror?', 'Ouvi falar de Local 58 e The Mandela Catalogue. Qual série vocês recomendam pra quem nunca assistiu?', [
      ['sinalfraco', 'Local 58 primeiro. Os episódios são curtos.', 19]]],
    ['Analog Horror', 'sinalfraco', 75, 167, 'Por que fitas VHS dão tanto medo?', 'A imagem chiada, o som abafado... O que vocês acham que deixa esse estilo tão perturbador?', [
      ['vhsperdido', 'A sensação de que aquilo é real e foi encontrado por acaso.', 14]]],
    ['Cultura Pop', 'maratonaseries', 1, 145, 'Qual série vocês estão assistindo agora?', 'Terminei a minha última e estou sem nada. Me recomendem algo que prende do primeiro episódio.', [
      ['cinefilobr', 'Dark. Precisa prestar atenção, mas vale muito.', 12],
      ['mysteryshack', 'Arcane, se você curte animação.', 10]]],
    ['Cultura Pop', 'cinefilobr', 55, 201, 'Filme que todo mundo ama mas você não gostou', 'Pode falar sem medo, aqui ninguém julga (muito).', [
      ['maratonaseries', 'Titanic. Longo demais para mim.', 9, [['cinefilobr', 'Coragem, hein 😂', 4]]]]],
    ['Cultura Geek', 'mestredorpg', 3, 189, 'Procurando grupo de RPG de mesa', 'Alguém joga D&D ou Ordem Paranormal online? Estou montando uma mesa para iniciantes.', [
      ['otakusp', 'Quero entrar! Nunca joguei, mas assisto muito.', 8, [['mestredorpg', 'Perfeito, a mesa é justamente para quem está começando.', 5]]],
      ['pinguimcalmo', 'Dá para jogar só pelo chat de texto?', 7, [['mestredorpg', 'Dá sim. Metade da mesa joga só por texto.', 9]]]]],
    ['Cultura Geek', 'otakusp', 46, 176, 'Anime pra quem nunca assistiu anime', 'Meu amigo quer começar. Qual vocês indicariam pra ele não desistir no primeiro episódio?', [
      ['mestredorpg', 'Fullmetal Alchemist: Brotherhood.', 22], ['gamercasual', 'Spy x Family, bem leve.', 11]]],
    ['Tecnologia e Mecânica', 'monteseupc', 5, 211, 'Primeiro PC gamer: o que priorizar?', 'Tenho orçamento limitado. Vale mais investir na placa de vídeo ou no processador?', [
      ['arduinomaker', 'Para jogos, placa de vídeo. Mas não esquece de uma fonte de qualidade.', 27, [['monteseupc', 'Boa, fonte ruim é onde todo mundo economiza errado.', 9]]]]],
    ['Tecnologia e Mecânica', 'arduinomaker', 80, 138, 'Projetos simples com Arduino', 'Comprei um kit e não sei por onde começar. Quais projetos vocês fizeram primeiro?', [
      ['monteseupc', 'Semáforo com 3 LEDs e depois um sensor de distância.', 12]]],
    ['Humanas e Registros Históricos', 'historiador01', 7, 167, 'Qual período da história você gostaria de visitar?', 'Se pudesse passar um dia em qualquer época, qual escolheria e por quê?', [
      ['filosofiadebar', 'Atenas no século V a.C., só para ouvir uma conversa na ágora.', 14]]],
    ['Humanas e Registros Históricos', 'filosofiadebar', 70, 134, 'Livro de filosofia para iniciantes', 'Quero começar a ler filosofia mas tudo parece muito difícil. Alguma recomendação acessível?', [
      ['historiador01', 'O Mundo de Sofia. É um romance que explica a história da filosofia.', 20]]],
    ['Artes', 'pincelsolto', 4, 188, 'Van Gogh é superestimado?', 'A Noite Estrelada é linda, mas vocês acham que a fama dele vem mais da história de vida do que da técnica?', [
      ['desenhistainiciante', 'A pincelada dele é muito única. Acho que é os dois.', 11]]],
    ['Artes', 'desenhistainiciante', 50, 158, 'Como vocês treinam desenho todo dia?', 'Quero criar o hábito mas sempre desisto depois de uma semana. Dicas?', [
      ['pincelsolto', 'Cinco minutos por dia já conta. Comece pequeno e não apague nada.', 23]]],
    ['Idiomas e Cultura', 'nihongo', 6, 223, 'Aprender japonês sozinho é possível?', 'Hiragana, katakana e ainda os kanji... Alguém aqui aprendeu sem curso?', [
      ['mochileiro', 'Aprendi hiragana em duas semanas com flashcards. Kanji é aos poucos.', 15]]],
    ['Idiomas e Cultura', 'mochileiro', 54, 179, 'Costume de outro país que te surpreendeu', 'Viajou ou conheceu alguém de fora? Conta um costume que você achou diferente.', [
      ['nihongo', 'No Japão quase não tem lixeira na rua, cada um leva o lixo para casa.', 18]]],
    ['Culinária', 'chefdecasa', 5, 156, 'Receita fácil para impressionar visitas', 'Vou receber amigos no fim de semana e não sei cozinhar muito bem. O que faço?', [
      ['paodequeijo', 'Escondidinho de carne seca. Difícil errar.', 14], ['marirocha', 'Massa ao molho de tomate fresco e manjericão.', 9]]],
    ['Culinária', 'paodequeijo', 30, 211, 'Pão de queijo: polvilho doce ou azedo?', 'Aqui em casa tem briga toda vez. Qual vocês usam?', [
      ['chefdecasa', 'Metade de cada. Fica crocante e macio.', 25, [['paodequeijo', 'Isso é um acordo de paz 😄', 8]]]]],
    ['Números & Matemática', 'pitagoras', 8, 278, '0,999... é igual a 1?', 'Meu professor disse que sim e eu não consigo aceitar. Alguém explica de um jeito simples?', [
      ['logicapura', 'Se 1/3 = 0,333..., multiplica os dois lados por 3: 1 = 0,999...', 44, [['pitagoras', 'Agora fez sentido!', 10]]]]],
    ['Números & Matemática', 'logicapura', 70, 221, 'O problema de Monty Hall me quebrou', 'Por que trocar de porta aumenta a chance de ganhar? Parece que deveria ser 50/50.', [
      ['pitagoras', 'Imagina com 100 portas: o apresentador abre 98 vazias. Você trocaria?', 31]]],
    ['Colecionáveis', 'hotwheelsbr', 6, 215, 'Minha coleção de Hot Wheels passou de 300!', 'Comecei com uns carrinhos de criança e não parei mais. Qual a coleção de vocês?', [
      ['tazomaster', 'Parabéns! Eu coleciono tampinhas de garrafa.', 12]]],
    ['Colecionáveis', 'tazomaster', 90, 176, 'Alguém ainda guarda tazos?', 'Achei uma caixa cheia aqui em casa. Isso vale alguma coisa hoje?', [
      ['nostalgia90', 'Os de coleções raras valem, sim. Separa por série antes de vender.', 10]]],
    ['Astronomia', 'olhaoceu', 3, 197, 'Dá pra ver planetas sem telescópio?', 'Vi um ponto muito brilhante no céu ontem e me disseram que era um planeta. Como identificar?', [
      ['lotus', 'Planetas quase não piscam, estrelas piscam. Apps como Stellarium mostram qual é.', 21, [['olhaoceu', 'Baixei aqui, era Júpiter!', 14]]],
      ['plutaovive', 'Vênus é o mais fácil, logo depois do pôr do sol.', 9]]],
    ['Astronomia', 'plutaovive', 50, 164, 'Plutão deveria voltar a ser planeta?', 'Sei que ele foi reclassificado como planeta-anão. Vocês concordam com essa decisão?', [
      ['olhaoceu', 'Concordo com a regra, mas meu coração discorda.', 16]]],
    ['Carros', 'opaleiro', 7, 191, 'Carro antigo que vocês sonham em ter', 'O meu é um Opala. Qual clássico nacional vocês teriam na garagem?', [
      ['fuscaazul', 'Puma GTE.', 12]]],
    ['Carros', 'fuscaazul', 60, 161, 'Vale a pena restaurar um Fusca?', 'Achei um parado há anos, bem barato. Alguém aqui já restaurou e pode contar como foi?', [
      ['opaleiro', 'Vale, peça é fácil de achar. O problema costuma ser a ferrugem no assoalho.', 14]]],
    ['Lojas & Supermercados', 'nostalgia90', 5, 180, 'Lojas que fecharam e deixaram saudade', 'Alguém lembra do Mappin? Quais lojas antigas da sua cidade você sente falta?', [
      ['carrinhocheio', 'Mesbla!', 9]]],
    ['Lojas & Supermercados', 'carrinhocheio', 34, 218, 'Produto que sumiu do mercado e você quer de volta', 'Aquele salgadinho ou refrigerante que nunca mais achou. Comenta o seu!', [
      ['nostalgia90', 'Aquele chocolate em formato de guarda-chuva.', 11]]],
    ['Animais', 'gatopreto', 1, 320, 'Por que gatos derrubam coisas da mesa?', 'O meu olha pra mim e empurra o copo devagar. Alguém tem uma explicação?', [
      ['adoteumpet', 'Instinto de caça e também para chamar sua atenção. Funciona, né? 😹', 28],
      ['pinguimcalmo', 'O meu faz isso às 6 da manhã.', 15]]],
    ['Animais', 'adoteumpet', 44, 255, 'Mostrem seus pets adotados!', 'Adotei uma vira-lata mês passado e ela mudou minha vida. Contem a história dos seus.', [
      ['gatopreto', 'Os meus três vieram de feira de adoção.', 17]]],
    ['Minions', 'bananalover', 4, 133, 'Qual o Minion favorito de vocês?', 'O meu sempre vai ser o Bob com o ursinho dele. E o de vocês?', [
      ['grufan', 'Kevin, o líder.', 6]]],
    ['Minions', 'grufan', 75, 118, 'Meu Malvado Favorito ou Minions: qual filme é melhor?', 'Reassisti todos no fim de semana e fiquei em dúvida. Qual vocês preferem?', [
      ['bananalover', 'O primeiro Meu Malvado Favorito.', 8]]],
    ['Futebol', 'resenha10', 2, 267, 'Quem vai ser campeão do Brasileirão?', 'A tabela está apertada. Qual o palpite de vocês para o título?', [
      ['camisadez', 'Ainda dá pra mudar muita coisa nas últimas rodadas.', 9]]],
    ['Futebol', 'camisadez', 26, 292, 'Melhor jogador brasileiro que você viu jogar', 'Sem discussão de época: qual jogador mais te impressionou assistindo?', [
      ['resenha10', 'Ronaldinho no Barcelona.', 23], ['marirocha', 'Marta. Ninguém joga como ela.', 31]]],
    ['Jogos Diversos', 'gamercasual', 3, 156, 'O que vocês estão jogando agora?', 'Terminei meu último jogo e estou sem ideia. Me contem o que estão jogando.', [
      ['controlequebrado', 'Stardew Valley, pela quinta vez.', 12]]],
    ['Jogos Diversos', 'controlequebrado', 48, 123, 'Jogo que você largou no meio e nunca terminou', 'Tenho uma lista enorme. Qual é o seu?', [
      ['gamercasual', 'Red Dead 2. É lindo, mas é longo demais para mim.', 9]]],
    ['Jogos Indie', 'pixelart', 5, 204, 'Indie que merecia mais reconhecimento', 'Hollow Knight, Celeste e Undertale todo mundo conhece. Qual indie pouco falado vocês recomendam?', [
      ['devsolo', 'A Short Hike. Curto, tranquilo e muito bonito.', 18], ['lotus', 'Outer Wilds, se você gosta de astronomia.', 22]]],
    ['Jogos Indie', 'devsolo', 30, 167, 'Alguém aqui já tentou fazer um jogo sozinho?', 'Estou começando a programar meu primeiro jogo. Quais foram as maiores dificuldades de vocês?', [
      ['pixelart', 'Terminar. Faça um jogo bem pequeno primeiro.', 21, [['devsolo', 'Conselho anotado. Vou cortar metade das ideias.', 7]]]]],
    ['Minecraft', 'construtor', 4, 231, 'Java ou Bedrock: qual vocês jogam?', 'Estou pensando em mudar de versão. Quais as vantagens de cada uma?', [
      ['creeperbr', 'Java para mods, Bedrock para jogar com amigos no celular.', 16]]],
    ['Minecraft', 'creeperbr', 52, 294, 'Mostrem a melhor construção de vocês', 'Acabei de terminar um castelo no survival depois de meses. Quero ver as de vocês!', [
      ['construtor', 'Fiz uma estação de trem com redstone. Demorou dois meses.', 14]]],
    ['Aviação', 'spotter', 6, 154, 'Melhor aeroporto do Brasil para fotografar aviões', 'Quero começar a fazer spotting. Onde vocês recomendam ir?', [
      ['pilotodesofa', 'Guarulhos tem bastante movimento. Viracopos também é bom para cargueiros.', 12]]],
    ['Aviação', 'pilotodesofa', 50, 188, 'Como perder o medo de avião?', 'Vou viajar pela primeira vez e estou nervoso. Quem já teve medo e superou?', [
      ['spotter', 'Entender os barulhos ajuda muito: o "tum" depois da decolagem é o trem de pouso subindo.', 24],
      ['pinguimcalmo', 'Fone com abafador de ruído e uma playlist pronta me ajudaram.', 13]]],
    ['K-pop', 'stanforever', 1, 402, 'Qual grupo te fez entrar no K-pop?', 'O meu foi BTS, mas hoje escuto de tudo. E vocês, começaram por qual?', [
      ['dancepractice', 'TWICE, com Cheer Up.', 18]]],
    ['K-pop', 'dancepractice', 26, 233, 'Coreografia mais difícil que vocês já tentaram aprender', 'Estou tentando aprender uma do Stray Kids e meu joelho já desistiu.', [
      ['stanforever', 'Qualquer uma do SHINee. Desisti no primeiro refrão.', 10]]],
    ['Doramas', 'oppalover', 2, 265, 'Dorama para quem nunca assistiu', 'Uma amiga quer começar. Pensei em Pousando no Amor, mas aceito sugestões.', [
      ['maratonak', 'Pousando no Amor é a escolha certa. Depois, Uma Advogada Extraordinária.', 20]]],
    ['Doramas', 'maratonak', 75, 287, 'Final de dorama que te deixou com raiva', 'Tem final que eu ainda não superei. Contem os de vocês (sem spoiler pesado!).', [
      ['oppalover', 'Não vou falar o nome para não dar spoiler, mas você sabe qual é 😤', 12]]],
    ['Roblox', 'robloxiano', 4, 297, 'Jogos de Roblox que valem a pena', 'Já cansei de Brookhaven. Qual jogo vocês estão jogando agora?', [
      ['devroblox', 'Doors e Natural Disaster Survival.', 14]]],
    ['Roblox', 'devroblox', 50, 152, 'Alguém aqui cria jogos no Roblox Studio?', 'Quero aprender a programar em Lua para fazer meu próprio jogo. Por onde começo?', [
      ['devsolo', 'A documentação oficial do Roblox Creator Hub tem tutoriais bem passo a passo.', 15]]],
    ['Astronomia', 'lotus', 20, 88, 'Fotografei a Lua com o celular apoiado num binóculo', 'Ficou tremido, mas dá para ver as crateras. Alguém tem dica para estabilizar sem tripé?', [
      ['olhaoceu', 'Apoia o binóculo num muro e usa o temporizador de 3 segundos da câmera.', 11, [['lotus', 'Vou testar hoje à noite, obrigado!', 3]]]]],
    ['Jogos Indie', 'lotus', 100, 64, 'Joguinhos tranquilos do próprio Pinguinismo', 'Vocês já testaram a aba Jogos? Qual atividade vocês mais usam para relaxar?', [
      ['pinguimcalmo', 'Respirar no ritmo quadrado. Uso antes de dormir.', 9], ['gatopreto', 'Desenho na areia!', 6]]]
  ];

  return { CONTA_DEMO, PESSOAS, ESPECIALISTAS, POSTS };
})();
