
    // Ícones em SVG (no lugar de emojis)
    const ICONE = {
      comentario: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.5A7.5 7.5 0 1 1 20 11.5z"/></svg>',
      compartilhar: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11"/><path d="m7 9 5-5 5 5"/><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></svg>',
      cima: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5 5 12.5h4.5v7h5v-7H19z"/></svg>',
      baixo: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.5 5 11.5h4.5v-7h5v7H19z"/></svg>',
      abrir: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
    };

    function mudarAba(idAba) {
      const abaAtiva = document.getElementById(idAba);

      // Se a aba não existir, não esconde nada (antes isso deixava a tela preta)
      if (!abaAtiva) {
        console.warn('A aba "' + idAba + '" não existe.');
        return;
      }

      document.querySelectorAll('.aba-conteudo').forEach(aba => aba.classList.remove('active'));
      abaAtiva.classList.add('active');

      // Acende no rodapé o botão que corresponde à aba (se existir)
      document.querySelectorAll('.btn-aba').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.aba === idAba);
      });

      window.scrollTo(0, 0);
    }

    // Troca os painéis internos (Para você / Em alta / Pessoas, Publicações / Respostas)
    function trocarPainel(grupo, idPainel, botao) {
      const pai = botao.closest('main');
      pai.querySelectorAll('.painel').forEach(p => p.classList.remove('active'));
      botao.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      document.getElementById(idPainel).classList.add('active');
      botao.classList.add('active');
    }

    // ===== POSTS DE CADA FÓRUM =====
    // A chave é o título do card (exatamente igual ao <h3>).
    // Para adicionar um post, basta incluir mais um objeto na lista do fórum.
    const postsPorForum = {
      "Música": [
        { autor: "PenguinFan", tempo: "há 2 horas", titulo: "Qual é o melhor álbum de rock dos anos 90?", texto: "Estava escutando Nevermind e OK Computer hoje. Qual o preferido de vocês?", comentarios: 42, votos: 128 },
        { autor: "NotaSuave", tempo: "há 1 dia", titulo: "O que vocês escutam para se concentrar?", texto: "Preciso estudar e música com letra me distrai. Estou testando lo-fi e trilhas de jogos. Alguma sugestão?", comentarios: 3, votos: 96 }
      ],
      "Jogos de Terror": [
        { autor: "FoxyFan", tempo: "há 3 horas", titulo: "Qual jogo de terror tem a melhor lore?", texto: "Estou procurando jogos com histórias cheias de mistérios e teorias. FNAF já zerei, quero algo novo.", comentarios: 87, votos: 312 },
        { autor: "SilentHillBR", tempo: "há 1 dia", titulo: "O remake de Silent Hill 2 vale a pena pra quem nunca jogou o original?", texto: "Nunca joguei o clássico e fiquei curioso. Dá pra entender a história sem ter jogado o primeiro?", comentarios: 54, votos: 198 }
      ],
      "Sonic": [
        { autor: "SpeedFan", tempo: "há 5 horas", titulo: "Qual o melhor Sonic 3D?", texto: "Sonic Adventure 2, Generations ou Frontiers? Quero saber qual vale mais a pena jogar hoje.", comentarios: 63, votos: 240 },
        { autor: "ShadowMain", tempo: "há 2 dias", titulo: "O Shadow merece um jogo próprio de novo?", texto: "Depois dos filmes ele ficou muito popular. Vocês jogariam um jogo só dele?", comentarios: 41, votos: 156 }
      ],
      "Desenhos": [
        { autor: "MysteryShack", tempo: "há 4 horas", titulo: "Gravity Falls envelheceu bem?", texto: "Reassisti tudo esse mês e achei ainda melhor do que lembrava. Alguém mais sente isso?", comentarios: 72, votos: 289 },
        { autor: "FinnHumano", tempo: "há 1 dia", titulo: "Desenhos antigos que ninguém lembra", texto: "Comenta um desenho que você assistia criança e que parece que só você lembra que existiu.", comentarios: 130, votos: 401 }
      ],
      "Dinossauros": [
        { autor: "RaptorLover", tempo: "há 2 horas", titulo: "T-Rex ou Espinossauro: quem era maior?", texto: "Vejo muita discussão sobre isso. O que os estudos mais recentes dizem sobre o tamanho dos dois?", comentarios: 95, votos: 275 },
        { autor: "PaleoNerd", tempo: "há 3 dias", titulo: "Dinossauros brasileiros que vocês conhecem", texto: "O Brasil tem vários fósseis importantes. Quais espécies daqui vocês acham mais interessantes?", comentarios: 38, votos: 142 }
      ],
      "Busologia": [
        { autor: "BusaoFan", tempo: "há 6 horas", titulo: "Olha esse ônibus antigo que achei", texto: "Encontrei um ônibus antigo parado numa garagem aqui da cidade. Alguém sabe identificar a carroceria?", comentarios: 29, votos: 117 },
        { autor: "MotoristaDeBus", tempo: "há 1 dia", titulo: "Paradiso ou Apache: qual carroceria vocês preferem?", texto: "Uma pra rodoviário, outra pra urbano, mas qual tem o visual mais bonito na opinião de vocês?", comentarios: 44, votos: 133 }
      ],
      "Biologia Marinha": [
        { autor: "OceanoAzul", tempo: "há 3 horas", titulo: "Vocês sabiam que o polvo tem três corações?", texto: "Dois bombeiam sangue para as brânquias e um para o resto do corpo. Qual o fato marinho mais estranho que vocês conhecem?", comentarios: 66, votos: 354 },
        { autor: "MergulhoBR", tempo: "há 2 dias", titulo: "Melhores lugares pra mergulhar no Brasil", texto: "Quero conhecer recifes e vida marinha de perto. Fernando de Noronha é o único lugar bom ou tem outras opções?", comentarios: 47, votos: 168 }
      ],
      "Analog Horror": [
        { autor: "VHSPerdido", tempo: "há 2 horas", titulo: "Por onde começar no analog horror?", texto: "Ouvi falar de Local 58 e The Mandela Catalogue. Qual série vocês recomendam pra quem nunca assistiu?", comentarios: 58, votos: 221 },
        { autor: "SinalFraco", tempo: "há 1 dia", titulo: "Por que fitas VHS dão tanto medo?", texto: "A imagem chiada, o som abafado... O que vocês acham que deixa esse estilo tão perturbador?", comentarios: 34, votos: 147 }
      ],
      "Cultura Pop": [
        { autor: "MaratonaSeries", tempo: "há 4 horas", titulo: "Qual série vocês estão assistindo agora?", texto: "Terminei a minha última e estou sem nada. Me recomendem algo que prende do primeiro episódio.", comentarios: 112, votos: 260 },
        { autor: "CinefiloBR", tempo: "há 2 dias", titulo: "Filme que todo mundo ama mas você não gostou", texto: "Pode falar sem medo, aqui ninguém julga (muito).", comentarios: 189, votos: 433 }
      ],
      "Cultura Geek": [
        { autor: "MestreDoRPG", tempo: "há 5 horas", titulo: "Procurando grupo de RPG de mesa", texto: "Alguém joga D&D ou Ordem Paranormal online? Estou montando uma mesa para iniciantes.", comentarios: 40, votos: 121 },
        { autor: "OtakuSP", tempo: "há 1 dia", titulo: "Anime pra quem nunca assistiu anime", texto: "Meu amigo quer começar. Qual vocês indicariam pra ele não desistir no primeiro episódio?", comentarios: 97, votos: 302 }
      ],
      "Tecnologia e Mecânica": [
        { autor: "MonteSeuPC", tempo: "há 3 horas", titulo: "Primeiro PC gamer: o que priorizar?", texto: "Tenho orçamento limitado. Vale mais investir na placa de vídeo ou no processador?", comentarios: 76, votos: 210 },
        { autor: "ArduinoMaker", tempo: "há 2 dias", titulo: "Projetos simples com Arduino", texto: "Comprei um kit e não sei por onde começar. Quais projetos vocês fizeram primeiro?", comentarios: 31, votos: 98 }
      ],
      "Humanas e Registros Históricos": [
        { autor: "Historiador01", tempo: "há 6 horas", titulo: "Qual período da história você gostaria de visitar?", texto: "Se pudesse passar um dia em qualquer época, qual escolheria e por quê?", comentarios: 83, votos: 245 },
        { autor: "FilosofiaDeBar", tempo: "há 3 dias", titulo: "Livro de filosofia para iniciantes", texto: "Quero começar a ler filosofia mas tudo parece muito difícil. Alguma recomendação acessível?", comentarios: 52, votos: 176 }
      ],
      "Artes": [
        { autor: "PincelSolto", tempo: "há 2 horas", titulo: "Van Gogh é superestimado?", texto: "A Noite Estrelada é linda, mas vocês acham que a fama dele vem mais da história de vida do que da técnica?", comentarios: 104, votos: 287 },
        { autor: "DesenhistaIniciante", tempo: "há 1 dia", titulo: "Como vocês treinam desenho todo dia?", texto: "Quero criar o hábito mas sempre desisto depois de uma semana. Dicas?", comentarios: 45, votos: 139 }
      ],
      "Idiomas e Cultura": [
        { autor: "Nihongo", tempo: "há 4 horas", titulo: "Aprender japonês sozinho é possível?", texto: "Hiragana, katakana e ainda os kanji... Alguém aqui aprendeu sem curso?", comentarios: 61, votos: 190 },
        { autor: "Mochileiro", tempo: "há 2 dias", titulo: "Costume de outro país que te surpreendeu", texto: "Viajou ou conheceu alguém de fora? Conta um costume que você achou diferente.", comentarios: 78, votos: 224 }
      ],
      "Culinária": [
        { autor: "ChefDeCasa", tempo: "há 3 horas", titulo: "Receita fácil para impressionar visitas", texto: "Vou receber amigos no fim de semana e não sei cozinhar muito bem. O que faço?", comentarios: 69, votos: 185 },
        { autor: "PaoDeQueijo", tempo: "há 1 dia", titulo: "Pão de queijo: polvilho doce ou azedo?", texto: "Aqui em casa tem briga toda vez. Qual vocês usam?", comentarios: 120, votos: 340 }
      ],
      "Números & Matemática": [
        { autor: "Pitagoras", tempo: "há 5 horas", titulo: "0,999... é igual a 1?", texto: "Meu professor disse que sim e eu não consigo aceitar. Alguém explica de um jeito simples?", comentarios: 143, votos: 398 },
        { autor: "LogicaPura", tempo: "há 2 dias", titulo: "O problema de Monty Hall me quebrou", texto: "Por que trocar de porta aumenta a chance de ganhar? Parece que deveria ser 50/50.", comentarios: 88, votos: 256 }
      ],
      "Colecionáveis": [
        { autor: "HotWheelsBR", tempo: "há 2 horas", titulo: "Minha coleção de Hot Wheels passou de 300!", texto: "Comecei com uns carrinhos de criança e não parei mais. Qual a coleção de vocês?", comentarios: 37, votos: 164 },
        { autor: "TazoMaster", tempo: "há 3 dias", titulo: "Alguém ainda guarda tazos?", texto: "Achei uma caixa cheia aqui em casa. Isso vale alguma coisa hoje?", comentarios: 59, votos: 201 }
      ],
      "Astronomia": [
        { autor: "OlhaOCeu", tempo: "há 4 horas", titulo: "Dá pra ver planetas sem telescópio?", texto: "Vi um ponto muito brilhante no céu ontem e me disseram que era um planeta. Como identificar?", comentarios: 48, votos: 177 },
        { autor: "PlutaoVive", tempo: "há 1 dia", titulo: "Plutão deveria voltar a ser planeta?", texto: "Sei que ele foi reclassificado como planeta-anão. Vocês concordam com essa decisão?", comentarios: 91, votos: 263 }
      ],
      "Carros": [
        { autor: "Opaleiro", tempo: "há 3 horas", titulo: "Carro antigo que vocês sonham em ter", texto: "O meu é um Opala. Qual clássico nacional vocês teriam na garagem?", comentarios: 74, votos: 229 },
        { autor: "FuscaAzul", tempo: "há 2 dias", titulo: "Vale a pena restaurar um Fusca?", texto: "Achei um parado há anos, bem barato. Alguém aqui já restaurou e pode contar como foi?", comentarios: 50, votos: 144 }
      ],
      "Lojas & Supermercados": [
        { autor: "Nostalgia90", tempo: "há 5 horas", titulo: "Lojas que fecharam e deixaram saudade", texto: "Alguém lembra do Mappin? Quais lojas antigas da sua cidade você sente falta?", comentarios: 67, votos: 198 },
        { autor: "CarrinhoCheio", tempo: "há 1 dia", titulo: "Produto que sumiu do mercado e você quer de volta", texto: "Aquele salgadinho ou refrigerante que nunca mais achou. Comenta o seu!", comentarios: 154, votos: 376 }
      ],
      "Animais": [
        { autor: "GatoPreto", tempo: "há 2 horas", titulo: "Por que gatos derrubam coisas da mesa?", texto: "O meu olha pra mim e empurra o copo devagar. Alguém tem uma explicação?", comentarios: 102, votos: 420 },
        { autor: "AdoteUmPet", tempo: "há 2 dias", titulo: "Mostrem seus pets adotados!", texto: "Adotei uma vira-lata mês passado e ela mudou minha vida. Contem a história dos seus.", comentarios: 86, votos: 315 }
      ],
      "Minions": [
        { autor: "BananaLover", tempo: "há 2 horas", titulo: "Qual o Minion favorito de vocês?", texto: "O meu sempre vai ser o Bob com o ursinho dele. E o de vocês?", comentarios: 58, votos: 230 },
        { autor: "GruFan", tempo: "há 1 dia", titulo: "Meu Malvado Favorito ou Minions: qual filme é melhor?", texto: "Reassisti todos no fim de semana e fiquei em dúvida. Qual vocês preferem?", comentarios: 41, votos: 147 }
      ],
      "Futebol": [
        { autor: "Resenha10", tempo: "há 3 horas", titulo: "Quem vai ser campeão do Brasileirão?", texto: "A tabela está apertada. Qual o palpite de vocês para o título?", comentarios: 210, votos: 389 },
        { autor: "CamisaDez", tempo: "há 2 dias", titulo: "Melhor jogador brasileiro que você viu jogar", texto: "Sem discussão de época: qual jogador mais te impressionou assistindo?", comentarios: 175, votos: 352 }
      ],
      "Jogos Diversos": [
        { autor: "GamerCasual", tempo: "há 4 horas", titulo: "O que vocês estão jogando agora?", texto: "Terminei meu último jogo e estou sem ideia. Me contem o que estão jogando.", comentarios: 96, votos: 214 },
        { autor: "ControleQuebrado", tempo: "há 1 dia", titulo: "Jogo que você largou no meio e nunca terminou", texto: "Tenho uma lista enorme. Qual é o seu?", comentarios: 88, votos: 199 }
      ],
      "Jogos Indie": [
        { autor: "PixelArt", tempo: "há 2 horas", titulo: "Indie que merecia mais reconhecimento", texto: "Hollow Knight, Celeste e Undertale todo mundo conhece. Qual indie pouco falado vocês recomendam?", comentarios: 64, votos: 241 },
        { autor: "DevSolo", tempo: "há 3 dias", titulo: "Alguém aqui já tentou fazer um jogo sozinho?", texto: "Estou começando a programar meu primeiro jogo. Quais foram as maiores dificuldades de vocês?", comentarios: 39, votos: 128 }
      ],
      "Minecraft": [
        { autor: "Construtor", tempo: "há 5 horas", titulo: "Java ou Bedrock: qual vocês jogam?", texto: "Estou pensando em mudar de versão. Quais as vantagens de cada uma?", comentarios: 102, votos: 276 },
        { autor: "CreeperBR", tempo: "há 1 dia", titulo: "Mostrem a melhor construção de vocês", texto: "Acabei de terminar um castelo no survival depois de meses. Quero ver as de vocês!", comentarios: 73, votos: 310 }
      ],
      "Aviação": [
        { autor: "Spotter", tempo: "há 3 horas", titulo: "Melhor aeroporto do Brasil para fotografar aviões", texto: "Quero começar a fazer spotting. Onde vocês recomendam ir?", comentarios: 34, votos: 121 },
        { autor: "PilotoDeSofa", tempo: "há 2 dias", titulo: "Como perder o medo de avião?", texto: "Vou viajar pela primeira vez e estou nervoso. Quem já teve medo e superou?", comentarios: 67, votos: 188 }
      ],
      "K-pop": [
        { autor: "StanForever", tempo: "há 1 hora", titulo: "Qual grupo te fez entrar no K-pop?", texto: "O meu foi BTS, mas hoje escuto de tudo. E vocês, começaram por qual?", comentarios: 143, votos: 402 },
        { autor: "DancePractice", tempo: "há 1 dia", titulo: "Coreografia mais difícil que vocês já tentaram aprender", texto: "Estou tentando aprender uma do Stray Kids e meu joelho já desistiu.", comentarios: 59, votos: 233 }
      ],
      "Doramas": [
        { autor: "OppaLover", tempo: "há 2 horas", titulo: "Dorama para quem nunca assistiu", texto: "Uma amiga quer começar. Pensei em Pousando no Amor, mas aceito sugestões.", comentarios: 81, votos: 265 },
        { autor: "MaratonaK", tempo: "há 3 dias", titulo: "Final de dorama que te deixou com raiva", texto: "Tem final que eu ainda não superei. Contem os de vocês (sem spoiler pesado!).", comentarios: 94, votos: 287 }
      ],
      "Roblox": [
        { autor: "Robloxiano", tempo: "há 4 horas", titulo: "Jogos de Roblox que valem a pena", texto: "Já cansei de Brookhaven. Qual jogo vocês estão jogando agora?", comentarios: 118, votos: 297 },
        { autor: "DevRoblox", tempo: "há 2 dias", titulo: "Alguém aqui cria jogos no Roblox Studio?", texto: "Quero aprender a programar em Lua para fazer meu próprio jogo. Por onde começo?", comentarios: 46, votos: 152 }
      ]
    };

    // Endereço do server.js (precisa estar rodando: node server.js)
    // Aberto pelo próprio servidor (localhost:3000)? Usa o mesmo endereço. Pelo Live Server? Chama a porta 3000.
    const API = window.PINGUINISMO_API || (location.port === '3000' ? '' : 'http://localhost:3000');

    let forumAtual = '';
    let postsCarregados = {};   // posts do fórum aberto, guardados pelo id
    let postAtual = null;       // post aberto na página de comentários
    let comentariosAtuais = []; // comentários do post aberto (lista plana do banco)
    let respondendoA = null;    // id do comentário que está recebendo resposta
    const colapsados = new Set();          // comentários recolhidos (⊖)
    const respostasExpandidas = new Set(); // comentários com "outras respostas" abertas

    // ================= FUNÇÕES DE APOIO =================

    // Evita que alguém escreva HTML/JavaScript num post e ele seja executado na página
    function escaparHTML(texto) {
      const div = document.createElement('div');
      div.textContent = texto == null ? '' : String(texto);
      return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // Transforma a data do banco em "há 5 min", "há 2 horas", etc.
    function tempoDesde(data) {
      const segundos = Math.floor((Date.now() - new Date(data)) / 1000);
      if (segundos < 60) return 'agora mesmo';
      const minutos = Math.floor(segundos / 60);
      if (minutos < 60) return 'há ' + minutos + ' min';
      const horas = Math.floor(minutos / 60);
      if (horas < 24) return 'há ' + horas + (horas === 1 ? ' hora' : ' horas');
      const dias = Math.floor(horas / 24);
      return 'há ' + dias + (dias === 1 ? ' dia' : ' dias');
    }

    // 5500 vira "5,5 mil", igual ao Reddit
    function formatarNumero(n) {
      if (Math.abs(n) < 1000) return String(n);
      return (n / 1000).toFixed(1).replace('.', ',').replace(',0', '') + ' mil';
    }

    function usuarioLogado() {
      try {
        return JSON.parse(localStorage.getItem('usuarioLogado'));
      } catch (e) {
        return null;
      }
    }

    // Chama a API do server.js mandando o token de login (quando houver).
    // Se o token vencer ou for inválido, o servidor responde 401 e a pessoa volta para o login.
    async function api(caminho, opcoes = {}) {
      const usuario = usuarioLogado();
      const cabecalhos = { 'Content-Type': 'application/json' };
      if (usuario && usuario.token) cabecalhos['Authorization'] = 'Bearer ' + usuario.token;

      const resposta = await fetch(API + caminho, { ...opcoes, headers: cabecalhos, signal: opcoes.signal || AbortSignal.timeout(6000) });
      const dados = await resposta.json().catch(() => ({}));

      if (resposta.status === 401 && usuario) {
        localStorage.removeItem('usuarioLogado');
        alert('Sua sessão expirou. Faça login novamente.');
        window.location.href = 'login.html';
        throw new Error('Sessão expirada.');
      }
      if (!resposta.ok) throw new Error(dados.erro || 'Erro no servidor.');
      return dados;
    }

    function sair() {
      localStorage.removeItem('usuarioLogado');
      window.location.href = 'login.html';
    }

    // Pede login se não houver ninguém logado. Retorna o usuário ou null.
    function exigirLogin(acao) {
      const usuario = usuarioLogado();
      if (!usuario || !usuario.token) {
        if (confirm('Você precisa estar logado para ' + acao + '. Ir para o login?')) {
          window.location.href = 'login.html';
        }
        return null;
      }
      return usuario;
    }

    function nomeComunidade(titulo) {
      return 'r/' + titulo.replace(/[^A-Za-zÀ-ÿ0-9]/g, '');
    }

    // ================= VOTOS =================
    // O servidor guarda 1 voto por pessoa (tabela Votos) e devolve qual é o seu
    // em cada post/comentário (1 = cima, -1 = baixo, 0 = nenhum).
    const meusVotos = {};

    function meuVoto(tipo, id) {
      return meusVotos[tipo + '_' + id] || 0;
    }

    function htmlVotos(tipo, id, total) {
      const v = meuVoto(tipo, id);
      const classe = v === 1 ? 'subiu' : v === -1 ? 'desceu' : '';
      return `
        <span class="votos ${classe}" data-tipo="${tipo}" data-id="${id}" data-total="${total}">
          <button class="cima ${v === 1 ? 'ativo' : ''}" title="Votar para cima" onclick="votar(event, '${tipo}', ${id}, 1)">${ICONE.cima}</button>
          <b>${formatarNumero(total)}</b>
          <button class="baixo ${v === -1 ? 'ativo' : ''}" title="Votar para baixo" onclick="votar(event, '${tipo}', ${id}, -1)">${ICONE.baixo}</button>
        </span>`;
    }

    async function votar(evento, tipo, id, direcao) {
      evento.stopPropagation(); // não abre o post quando clica no voto
      if (!exigirLogin('votar')) return;

      const anterior = meuVoto(tipo, id);
      const novo = anterior === direcao ? 0 : direcao; // clicar de novo tira o voto
      const variacao = novo - anterior;

      atualizarVotosNaTela(tipo, id, variacao, novo); // muda na hora, sem esperar o servidor
      meusVotos[tipo + '_' + id] = novo;

      try {
        const dados = await api('/api/votar', {
          method: 'POST',
          body: JSON.stringify({ tipo: tipo, id: id, valor: novo })
        });

        // O servidor devolve o total oficial: a tela fica igual ao banco
        const el = document.querySelector(`.votos[data-tipo="${tipo}"][data-id="${id}"]`);
        const naTela = el ? parseInt(el.dataset.total) : dados.votos;
        atualizarVotosNaTela(tipo, id, dados.votos - naTela, dados.meu_voto);
        meusVotos[tipo + '_' + id] = dados.meu_voto;

        if (tipo === 'post' && postsCarregados[id]) postsCarregados[id].votos = dados.votos;
        if (tipo === 'comentario') {
          const c = comentariosAtuais.find(x => x.id_comentario === id);
          if (c) c.votos = dados.votos;
        }
      } catch (e) {
        // Deu erro: desfaz
        atualizarVotosNaTela(tipo, id, -variacao, anterior);
        meusVotos[tipo + '_' + id] = anterior;
        alert(e.message === 'Failed to fetch' ? 'Não foi possível votar. O servidor está ligado?' : e.message);
      }
    }

    function atualizarVotosNaTela(tipo, id, variacao, voto) {
      document.querySelectorAll(`.votos[data-tipo="${tipo}"][data-id="${id}"]`).forEach(el => {
        const total = parseInt(el.dataset.total) + variacao;
        el.dataset.total = total;
        el.querySelector('b').textContent = formatarNumero(total);
        el.classList.toggle('subiu', voto === 1);
        el.classList.toggle('desceu', voto === -1);
        el.querySelector('.cima').classList.toggle('ativo', voto === 1);
        el.querySelector('.baixo').classList.toggle('ativo', voto === -1);
      });
    }

    // ================= LISTA DE POSTS DO FÓRUM =================

    function htmlDoPost(post) {
      // Posts que vieram do banco têm id: dá para abrir, votar e comentar
      if (post.id) {
        return `
          <div class="post-card clicavel" onclick="abrirPostGlobal(${post.id})">
            <div class="post-header">
              ${htmlAvatarUsuario(post.autor, post.avatar, 'avatar-p')}
              <span class="post-autor">@${escaparHTML(nomeVisivel(post.autor))}</span>
              ${post.mostrarComunidade && post.categoria ? `<button class="chip-comunidade" data-comunidade="${escaparHTML(post.categoria)}" onclick="event.stopPropagation(); abrirForumPorNome(this.dataset.comunidade)">${escaparHTML(post.categoria)}</button>` : ''}
              <span class="post-tempo">${escaparHTML(post.tempo)}</span>
            </div>
            <h2 class="post-title">${escaparHTML(post.titulo)}</h2>
            <p class="post-content">${escaparHTML(post.texto)}</p>
            <div class="post-footer">
              ${htmlVotos('post', post.id, post.votos)}
              <button class="acao-post">${ICONE.comentario} ${formatarNumero(post.comentarios)} Comentários</button>
              <button class="acao-post" onclick="compartilhar(event)">${ICONE.compartilhar} Compartilhar</button>
            </div>
          </div>`;
      }

      // Posts de exemplo (servidor desligado): só leitura
      return `
        <div class="post-card">
          <div class="post-header"><span>@${escaparHTML(post.autor)}</span> • ${escaparHTML(post.tempo)}</div>
          <h2 class="post-title">${escaparHTML(post.titulo)}</h2>
          <p class="post-content">${escaparHTML(post.texto)}</p>
          <div class="post-footer">
            <span>${ICONE.comentario} ${post.comentarios} Comentários</span>
            <span>${ICONE.cima} ${post.votos} Votos</span>
          </div>
        </div>`;
    }

    async function mostrarPosts(titulo) {
      const lista = document.getElementById('forum-posts');
      postsCarregados = {};

      try {
        const doBanco = await api('/api/postagens?categoria=' + encodeURIComponent(titulo));

        if (titulo !== forumAtual) return; // trocou de fórum enquanto carregava

        const posts = doBanco.map(p => ({
          id: p.id_post,
          autor: p.nickname || 'anônimo',
          tempo: tempoDesde(p.data_postagem),
          titulo: p.titulo_post,
          texto: p.conteudo_post,
          comentarios: p.total_comentarios || 0,
          votos: p.votos || 0,
          avatar: p.avatar,
          categoria: p.categoria
        }));

        doBanco.forEach(p => meusVotos['post_' + p.id_post] = p.meu_voto);
        posts.forEach(p => postsCarregados[p.id] = p);
        lista.innerHTML = posts.map(htmlDoPost).join('');
      } catch (erro) {
        if (titulo !== forumAtual) return;
        // Servidor desligado: mostra os posts de exemplo, só para leitura
        console.warn('Servidor desligado: mostrando posts de exemplo (sem comentários).');
        lista.innerHTML = (postsPorForum[titulo] || []).map(htmlDoPost).join('');
      }

      if (lista.innerHTML.trim() === '') {
        lista.innerHTML = `
          <div class="post-card forum-vazio">
            <h2>Nenhuma postagem ainda</h2>
            <p>Seja o primeiro a publicar neste fórum!</p>
          </div>`;
      }
    }

    function compartilhar(evento) {
      evento.stopPropagation();
      alert('Link copiado!');
    }

    // ================= NOVA POSTAGEM =================

    function abrirFormPost() {
      const usuario = exigirLogin('postar');
      if (!usuario) return;

      document.getElementById('modal-titulo').textContent = 'Nova postagem em ' + nomeComunidade(forumAtual);
      document.getElementById('modal-autor').textContent = 'Postando como @' + nomeVisivel(usuario.nickname);
      document.getElementById('post-titulo').value = '';
      document.getElementById('post-conteudo').value = '';
      document.getElementById('modal-erro').style.display = 'none';
      document.getElementById('modal-post').classList.add('aberto');
      document.getElementById('post-titulo').focus();
    }

    function fecharFormPost() {
      document.getElementById('modal-post').classList.remove('aberto');
    }

    function mostrarErroPost(mensagem) {
      const erro = document.getElementById('modal-erro');
      erro.textContent = mensagem;
      erro.style.display = 'block';
    }

    async function publicarPost() {
      const titulo = document.getElementById('post-titulo').value.trim();
      const conteudo = document.getElementById('post-conteudo').value.trim();
      const botao = document.getElementById('btn-publicar');

      if (titulo === '' || conteudo === '') {
        mostrarErroPost('Preencha o título e o conteúdo.');
        return;
      }

      botao.disabled = true;
      botao.textContent = 'Publicando...';

      try {
        await api('/api/postagens', {
          method: 'POST',
          body: JSON.stringify({ titulo: titulo, conteudo: conteudo, categoria: forumAtual })
        });

        fecharFormPost();
        mostrarPosts(forumAtual);
      } catch (erro) {
        mostrarErroPost(erro.message === 'Failed to fetch'
          ? 'Servidor desligado. Rode "node server.js" no terminal.'
          : erro.message);
      } finally {
        botao.disabled = false;
        botao.textContent = 'Publicar';
      }
    }

    // ================= PÁGINA DO POST =================

    async function abrirPost(id) {
      postAtual = postsCarregados[id];
      if (!postAtual) return;

      respondendoA = null;
      colapsados.clear();
      respostasExpandidas.clear();
      document.getElementById('busca-comentarios').value = '';
      document.getElementById('ordem-comentarios').value = 'melhores';
      fecharCaixaComentario();

      document.getElementById('post-voltar-nome').textContent = nomeComunidade(forumAtual);
      desenharPostAberto();
      document.getElementById('lista-comentarios').innerHTML = '<p class="comentarios-vazio">Carregando comentários...</p>';

      mudarAba('aba-post');
      await carregarComentarios();
    }

    function desenharPostAberto() {
      const p = postAtual;
      document.getElementById('post-detalhe').innerHTML = `
        <div class="post-card post-aberto">
          <div class="post-header">
            ${htmlAvatarUsuario(p.autor, p.avatar, 'avatar-p')}
            <span class="post-autor">@${escaparHTML(nomeVisivel(p.autor))}</span>
            <button class="chip-comunidade" data-comunidade="${escaparHTML(forumAtual)}" onclick="abrirForumPorNome(this.dataset.comunidade)">${escaparHTML(forumAtual)}</button>
            <span class="post-tempo">${escaparHTML(p.tempo)}</span>
          </div>
          <h1>${escaparHTML(p.titulo)}</h1>
          <p class="post-content">${escaparHTML(p.texto)}</p>
          <div class="post-footer">
            ${htmlVotos('post', p.id, p.votos)}
            <button class="acao-post" onclick="document.getElementById('campo-comentario').focus()">${ICONE.comentario} ${formatarNumero(p.comentarios)} Comentários</button>
            <button class="acao-post" onclick="compartilhar(event)">${ICONE.compartilhar} Compartilhar</button>
          </div>
        </div>`;
    }

    function voltarParaForum() {
      mudarAba('aba-forum');
      mostrarPosts(forumAtual); // atualiza o número de comentários e votos
    }

    async function carregarComentarios() {
      try {
        comentariosAtuais = await api('/api/postagens/' + postAtual.id + '/comentarios');
        comentariosAtuais.forEach(c => meusVotos['comentario_' + c.id_comentario] = c.meu_voto);
        postAtual.comentarios = comentariosAtuais.length;
        desenharPostAberto();
        desenharComentarios();
      } catch (e) {
        document.getElementById('lista-comentarios').innerHTML =
          '<p class="comentarios-vazio">Não foi possível carregar os comentários. O servidor está ligado?</p>';
      }
    }

    // ================= COMENTÁRIOS =================

    function ordenar(lista) {
      const ordem = document.getElementById('ordem-comentarios').value;
      return lista.slice().sort((a, b) => {
        if (ordem === 'novos') return new Date(b.data_comentario) - new Date(a.data_comentario);
        if (ordem === 'antigos') return new Date(a.data_comentario) - new Date(b.data_comentario);
        return b.votos - a.votos; // melhores
      });
    }

    // Transforma a lista plana do banco em uma árvore (cada comentário com suas respostas)
    function montarArvore() {
      const porId = {};
      comentariosAtuais.forEach(c => porId[c.id_comentario] = { ...c, respostas: [] });

      const raiz = [];
      Object.values(porId).forEach(c => {
        if (c.id_comentario_pai && porId[c.id_comentario_pai]) {
          porId[c.id_comentario_pai].respostas.push(c);
        } else {
          raiz.push(c);
        }
      });
      return raiz;
    }

    function contarRespostas(c) {
      return c.respostas.reduce((total, r) => total + 1 + contarRespostas(r), 0);
    }

    function destacar(texto, termo) {
      const seguro = escaparHTML(texto);
      if (!termo) return seguro;
      const termoSeguro = escaparHTML(termo).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return seguro.replace(new RegExp('(' + termoSeguro + ')', 'gi'), '<span class="destaque">$1</span>');
    }

    function htmlCaixaResposta(id) {
      return `
        <div class="caixa-comentar aberta caixa-resposta">
          <textarea id="campo-resposta-${id}" placeholder="Escreva sua resposta..."></textarea>
          <div class="erro" id="erro-resposta-${id}"></div>
          <div class="botoes">
            <button class="btn-postar" onclick="cancelarResposta()">Cancelar</button>
            <button class="btn-publicar" onclick="enviarComentario(${id})">Responder</button>
          </div>
        </div>`;
    }

    function htmlComentario(c, termo) {
      const id = c.id_comentario;
      const ehOP = c.nickname === postAtual.autor;
      const recolhido = colapsados.has(id);
      const totalRespostas = contarRespostas(c);
      const autor = c.nickname || 'anônimo';

      let html = `
        <div class="comentario">
          <div class="comentario-topo">
            ${totalRespostas > 0 && !termo
              ? `<button class="btn-colapsar" title="${recolhido ? 'Expandir' : 'Recolher'}" onclick="alternarColapso(${id})">${recolhido ? '+' : '−'}</button>`
              : ''}
            ${htmlAvatarUsuario(autor, c.avatar, 'avatar-p')}
            <b>@${escaparHTML(nomeVisivel(autor))}</b>
            ${ehOP ? '<span class="selo-op">OP</span>' : ''}
            <span>• ${tempoDesde(c.data_comentario)}</span>
            ${recolhido ? `<span>(${totalRespostas} ${totalRespostas === 1 ? 'resposta' : 'respostas'} recolhidas)</span>` : ''}
          </div>`;

      if (!recolhido) {
        html += `
          <div class="comentario-corpo">
            <div class="comentario-texto">${destacar(c.conteudo, termo)}</div>
            <div class="comentario-acoes">
              ${htmlVotos('comentario', id, c.votos)}
              <button onclick="responderA(${id})">${ICONE.comentario} Responder</button>
              <button onclick="compartilhar(event)">${ICONE.compartilhar} Compartilhar</button>
            </div>
            ${respondendoA === id ? htmlCaixaResposta(id) : ''}`;

        // Respostas: mostra as 2 primeiras, o resto fica atrás de "N outras respostas"
        if (!termo && c.respostas.length > 0) {
          const ordenadas = ordenar(c.respostas);
          const mostrarTodas = respostasExpandidas.has(id);
          const visiveis = mostrarTodas ? ordenadas : ordenadas.slice(0, 2);

          html += visiveis.map(r => htmlComentario(r, termo)).join('');

          const escondidas = ordenadas.length - visiveis.length;
          if (escondidas > 0) {
            html += `<button class="btn-mais-respostas" onclick="mostrarMaisRespostas(${id})">${ICONE.abrir} ${escondidas} ${escondidas === 1 ? 'outra resposta' : 'outras respostas'}</button>`;
          }
        }

        html += `</div>`;
      }

      html += `</div>`;
      return html;
    }

    function desenharComentarios() {
      const lista = document.getElementById('lista-comentarios');
      const termo = document.getElementById('busca-comentarios').value.trim();

      if (comentariosAtuais.length === 0) {
        lista.innerHTML = '<p class="comentarios-vazio">Nenhum comentário ainda. Seja o primeiro a comentar!</p>';
        return;
      }

      // Com busca: mostra só os comentários que têm o texto, sem a árvore
      if (termo) {
        const achados = ordenar(comentariosAtuais.filter(c =>
          c.conteudo.toLowerCase().includes(termo.toLowerCase()) ||
          (c.nickname || '').toLowerCase().includes(termo.toLowerCase())
        ));
        lista.innerHTML = achados.length
          ? achados.map(c => htmlComentario({ ...c, respostas: [] }, termo)).join('')
          : '<p class="comentarios-vazio">Nenhum comentário encontrado.</p>';
        return;
      }

      lista.innerHTML = ordenar(montarArvore()).map(c => htmlComentario(c, '')).join('');
    }

    function alternarColapso(id) {
      colapsados.has(id) ? colapsados.delete(id) : colapsados.add(id);
      desenharComentarios();
    }

    function mostrarMaisRespostas(id) {
      respostasExpandidas.add(id);
      desenharComentarios();
    }

    function responderA(id) {
      if (!exigirLogin('responder')) return;
      respondendoA = id;
      desenharComentarios();
      document.getElementById('campo-resposta-' + id).focus();
    }

    function cancelarResposta() {
      respondendoA = null;
      desenharComentarios();
    }

    function abrirCaixaComentario() {
      document.getElementById('caixa-comentar').classList.add('aberta');
    }

    function fecharCaixaComentario() {
      const caixa = document.getElementById('caixa-comentar');
      caixa.classList.remove('aberta');
      document.getElementById('campo-comentario').value = '';
      document.getElementById('erro-comentario').style.display = 'none';
    }

    // idPai = null: comentário direto no post. idPai = número: resposta a um comentário
    async function enviarComentario(idPai) {
      if (!exigirLogin('comentar')) return;

      const campo = document.getElementById(idPai ? 'campo-resposta-' + idPai : 'campo-comentario');
      const erro = document.getElementById(idPai ? 'erro-resposta-' + idPai : 'erro-comentario');
      const texto = campo.value.trim();

      if (texto === '') {
        erro.textContent = 'Escreva alguma coisa antes de enviar.';
        erro.style.display = 'block';
        return;
      }

      try {
        await api('/api/postagens/' + postAtual.id + '/comentarios', {
          method: 'POST',
          body: JSON.stringify({ conteudo: texto, id_comentario_pai: idPai })
        });

        if (idPai) {
          respondendoA = null;
          colapsados.delete(idPai);
          respostasExpandidas.add(idPai); // garante que a resposta nova apareça
        } else {
          fecharCaixaComentario();
          document.getElementById('ordem-comentarios').value = 'novos'; // mostra o novo no topo
        }

        await carregarComentarios();
      } catch (e) {
        erro.textContent = e.message === 'Failed to fetch'
          ? 'Servidor desligado. Rode "node server.js" no terminal.'
          : e.message;
        erro.style.display = 'block';
      }
    }

    // Abre a página do fórum usando os dados do próprio card clicado
    function abrirForum(link) {
      const titulo = link.querySelector('h3').textContent;
      const descricao = link.querySelector('p').textContent;
      const imagem = link.querySelector('img').src;

      // "Lojas & Supermercados" vira "r/LojasSupermercados"
      const nomeComunidade = titulo.replace(/[^A-Za-zÀ-ÿ0-9]/g, '');

      // Alguns fóruns têm um banner próprio; os outros usam a imagem do card
      const bannersEspeciais = {
        "Música": "img/temas/musica.svg"
      };
      const banner = bannersEspeciais[titulo] || imagem;

      document.getElementById('forum-banner').style.setProperty('--banner-img', 'url("' + banner + '")');
      document.getElementById('forum-icone').src = imagem;
      document.getElementById('forum-titulo').textContent = 'r/' + nomeComunidade;
      document.getElementById('forum-descricao').textContent = descricao;
      document.title = titulo + ' - Pinguinismo';
      forumAtual = titulo;
      mostrarPosts(titulo);

      mudarAba('aba-forum');
    }

    function voltarHome() {
      document.title = 'Pinguinismo';
      mudarAba('aba-home');
    }

    // Abre um fórum pelo nome (usado no Explorar)
    function abrirForumPorNome(nome) {
      const card = [...document.querySelectorAll('.card-link')]
        .find(c => c.querySelector('h3').textContent === nome);
      if (card) abrirForum(card);
    }

    // ================= EXPLORAR =================
    function pesquisarExplorar(texto) {
      const termo = texto.toLowerCase();
      document.querySelectorAll('#aba-explorar .exp-principal .exp-post, #aba-explorar .exp-principal .trend, #painel-pessoas .pessoa')
        .forEach(item => {
          item.style.display = item.textContent.toLowerCase().includes(termo) ? '' : 'none';
        });
    }

    function seguir(botao) {
      const seguindo = botao.classList.toggle('seguindo');
      botao.textContent = seguindo ? 'Seguindo' : 'Seguir';
    }

    // ================= BATE-PAPO =================
    const conversas = {
      FoxyFan: {
        hora: "10:42",
        previa: "você viu aquela teoria nova?",
        mensagens: [
          { de: "FoxyFan", texto: "Você viu aquela teoria nova sobre FNAF?", hora: "10:40" },
          { de: "eu", texto: "VI KKKKKKKK. Eu fiquei pensando nisso por horas.", hora: "10:41" },
          { de: "FoxyFan", texto: "KKKKKKK eu também. Essa comunidade não deixa ninguém em paz.", hora: "10:42" }
        ]
      },
      RaptorLover: {
        hora: "09:18",
        previa: "KKKKKKK eu também achei",
        mensagens: [
          { de: "eu", texto: "Viu o post sobre o Espinossauro? Achei muito exagerado.", hora: "09:15" },
          { de: "RaptorLover", texto: "KKKKKKK eu também achei", hora: "09:18" }
        ]
      },
      SpeedFan: {
        hora: "ontem",
        previa: "você já jogou esse?",
        mensagens: [
          { de: "SpeedFan", texto: "Comecei Sonic Frontiers ontem.", hora: "ontem" },
          { de: "SpeedFan", texto: "você já jogou esse?", hora: "ontem" }
        ]
      },
      BusaoFan: {
        hora: "ontem",
        previa: "olha esse ônibus antigo",
        mensagens: [
          { de: "BusaoFan", texto: "olha esse ônibus antigo", hora: "ontem" }
        ]
      }
    };

    let conversaAtual = "FoxyFan";

    function desenharConversas(filtro = "") {
      const lista = document.getElementById('lista-conversas');
      lista.innerHTML = '';

      Object.keys(conversas).forEach(nome => {
        if (!nome.toLowerCase().includes(filtro.toLowerCase())) return;
        const c = conversas[nome];

        const item = document.createElement('div');
        item.className = 'conversa' + (nome === conversaAtual ? ' active' : '');
        item.setAttribute('role','button');
        item.tabIndex = 0;
        item.onclick = () => abrirConversa(nome);
        item.onkeydown = event => { if(event.key==='Enter'||event.key===' '){event.preventDefault();abrirConversa(nome);} };

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = nome[0].toUpperCase();

        const info = document.createElement('div');
        info.className = 'conversa-info';
        const nomeEl = document.createElement('strong');
        nomeEl.textContent = nome;
        const previa = document.createElement('p');
        previa.textContent = c.previa;
        info.append(nomeEl, previa);

        const hora = document.createElement('small');
        hora.textContent = c.hora;

        item.append(avatar, info, hora);
        lista.appendChild(item);
      });
    }

    function abrirConversa(nome) {
      conversaAtual = nome;
      document.getElementById('chat-nome').textContent = nome;
      document.getElementById('chat-avatar').textContent = nome[0].toUpperCase();
      desenharConversas();
      desenharMensagens();
    }

    function desenharMensagens() {
      const caixa = document.getElementById('chat-mensagens');
      caixa.innerHTML = '';

      conversas[conversaAtual].mensagens.forEach(m => {
        const balao = document.createElement('div');
        balao.className = 'msg' + (m.de === 'eu' ? ' minha' : '');

        if (m.de !== 'eu') {
          const autor = document.createElement('div');
          autor.className = 'msg-autor';
          autor.textContent = m.de;
          balao.appendChild(autor);
        }

        const texto = document.createElement('div');
        texto.textContent = m.texto; // textContent impede que alguém injete HTML pela mensagem
        balao.appendChild(texto);

        const hora = document.createElement('div');
        hora.className = 'msg-hora';
        hora.textContent = m.hora;
        balao.appendChild(hora);

        caixa.appendChild(balao);
      });

      caixa.scrollTop = caixa.scrollHeight;
    }

    function enviarMensagem() {
      const campo = document.getElementById('campo-mensagem');
      const texto = campo.value.trim();
      if (texto === '') return;

      const agora = new Date();
      const hora = String(agora.getHours()).padStart(2, '0') + ':' + String(agora.getMinutes()).padStart(2, '0');

      const c = conversas[conversaAtual];
      c.mensagens.push({ de: 'eu', texto: texto, hora: hora });
      c.previa = texto;
      c.hora = hora;

      campo.value = '';
      desenharConversas();
      desenharMensagens();
    }

    function filtrarConversas(texto) {
      desenharConversas(texto);
    }

    function novaConversa() {
      const nome = prompt('Com quem você quer conversar? (nome de usuário)');
      if (!nome || nome.trim() === '') return;
      const limpo = nome.trim();

      if (!conversas[limpo]) {
        conversas[limpo] = { hora: '', previa: 'Nova conversa', mensagens: [] };
      }
      abrirConversa(limpo);
    }

    // ================= PERFIL =================
    function curtir(botao) {
      const numero = botao.querySelector('span');
      const curtido = botao.classList.toggle('curtido');
      let valor = parseInt(numero.textContent);
      numero.textContent = curtido ? valor + 1 : valor - 1;
      botao.firstChild.textContent = curtido ? '♥ ' : '♡ ';
    }

    function editarPerfil() {
      const bio = document.getElementById('perfil-bio');
      const nova = prompt('Escreva sua nova bio:', bio.textContent);
      if (nova !== null && nova.trim() !== '') {
        bio.textContent = nova.trim();
      }
    }

    // Desenha o bate-papo quando a página carrega
    desenharConversas();
    desenharMensagens();
