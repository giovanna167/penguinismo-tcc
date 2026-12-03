/* Quiet activities: no sound, autoplay, countdown, score or timed penalty. */
let jogoAtivo='bolhas';
const jogosProntos=new Set();
const PALETA_JARDIM=[
  {nome:'Azul',cor:'#80b4cc'},{nome:'Verde',cor:'#91b5a2'},
  {nome:'Lavanda',cor:'#b3a4c7'},{nome:'Rosa',cor:'#d0a7b6'},
  {nome:'Areia',cor:'#d3c197'},{nome:'Pêssego',cor:'#d1ab91'},
  {nome:'Apagar',cor:''}
];
let corJardim=0;
let mosaico=Array(64).fill('');
let historicoCores=[];
let desenhandoCores=false;
let cartasPares=[];
let viradasPares=[];
let bloqueioPares=false;
const configuracoesJogos={
  bolhas:{titulo:'Bolhas tranquilas',instrucao:'Toque em uma bolha para estourar. Você pode parar a qualquer momento.',reiniciar:'Repor bolhas'},
  cores:{titulo:'Jardim de cores',instrucao:'Escolha uma cor e preencha os quadradinhos. Não existe desenho certo.',reiniciar:'Limpar mosaico'},
  pares:{titulo:'Pares de pinguins',instrucao:'Vire duas cartas e procure os pinguins iguais. As cartas diferentes ficam abertas até você continuar.',reiniciar:'Recomeçar pares'},
  respirar:{titulo:'Respirar',instrucao:'Acompanhe o círculo: ele cresce quando é para inspirar e diminui quando é para soltar o ar.',reiniciar:'Recomeçar'},
  mesa:{titulo:'Cartas em grupo',instrucao:'Jogue com outras pessoas, cada uma no seu aparelho. Sem tempo limite e sem pressa.',reiniciar:'Sair da sala'},
  areia:{titulo:'Desenho na areia',instrucao:'Arraste o dedo ou o mouse para desenhar. Quando quiser, alise a areia e comece de novo.',reiniciar:'Alisar a areia'}
};
const PREPARAR_JOGO={bolhas:()=>prepararBolhas(),cores:()=>prepararJardim(),pares:()=>prepararPares(),respirar:()=>prepararRespiracao(),areia:()=>prepararAreia(),mesa:()=>prepararMesa()};
const RETOMAR_JOGO={bolhas:'Toque nas bolhas que quiser.',cores:'Seu mosaico continua aqui.',respirar:'Toque em Começar quando quiser.',areia:'Seu desenho continua aqui.',mesa:'Sua sala continua aqui.'};
function mensagemJogo(texto){document.getElementById('jogo-mensagem').textContent=texto;}
function abrirJogo(nome){
  if(!configuracoesJogos[nome])return;
  if(nome!=='respirar')pararRespiracao();
  jogoAtivo=nome;
  document.querySelectorAll('.game-choice').forEach(b=>{const ativa=b.dataset.jogo===nome;b.classList.toggle('active',ativa);b.setAttribute('aria-pressed',String(ativa));});
  document.querySelectorAll('.jogo-painel').forEach(p=>p.classList.toggle('active',p.id==='jogo-'+nome));
  const c=configuracoesJogos[nome];document.getElementById('jogo-titulo').textContent=c.titulo;document.getElementById('jogo-instrucao').textContent=c.instrucao;document.getElementById('jogo-reiniciar').textContent=c.reiniciar;
  if(!jogosProntos.has(nome)){PREPARAR_JOGO[nome]();jogosProntos.add(nome);}
  else mensagemJogo(nome==='pares'?(bloqueioPares?'As duas cartas são diferentes. Toque em Continuar quando quiser.':'Continue no seu ritmo.'):RETOMAR_JOGO[nome]);
  if(nome==='areia')ajustarAreia();
}
function reiniciarJogo(){if(jogoAtivo==='mesa'){sairDaMesa();return;}if(jogoAtivo==='cores'){mosaico=Array(64).fill('');historicoCores=[];renderizarJardim();mensagemJogo('O mosaico está em branco. Escolha suas cores.');}else PREPARAR_JOGO[jogoAtivo]();}
function prepararBolhas(){
  const board=document.getElementById('bubble-board');board.replaceChildren();
  const grande=document.getElementById('tamanho-bolha').value==='grande';board.classList.toggle('large-bubbles',grande);
  const total=grande?16:24;
  for(let i=0;i<total;i++){
    const b=document.createElement('button');b.className='quiet-bubble';b.style.setProperty('--bubble-color',PALETA_JARDIM[i%6].cor);b.setAttribute('aria-label','Estourar bolha '+(i+1));
    b.addEventListener('click',()=>{
      b.classList.add('popped');b.disabled=true;b.setAttribute('aria-label','Bolha '+(i+1)+' estourada');
      const restantes=board.querySelectorAll('button:not(:disabled)').length;
      mensagemJogo(restantes?'Bolha estourada. Continue se quiser.':'Todas as bolhas foram estouradas. Você pode repor quando quiser.');
    });
    board.append(b);
  }
  mensagemJogo('As bolhas estão prontas. Não tem pressa.');
}
function mudarTamanhoBolhas(){prepararBolhas();}
function prepararJardim(){
  const palette=document.getElementById('color-palette');palette.replaceChildren();
  PALETA_JARDIM.forEach((c,i)=>{
    const b=document.createElement('button');b.className='palette-color';b.setAttribute('aria-label','Cor '+c.nome);b.dataset.cor=i;b.style.setProperty('--swatch-color',c.cor||'#263341');
    const dot=document.createElement('span');dot.className='palette-dot';dot.setAttribute('aria-hidden','true');if(!c.cor)dot.textContent='×';
    const name=document.createElement('span');name.textContent=c.nome;b.append(dot,name);b.onclick=()=>selecionarCor(i);palette.append(b);
  });
  selecionarCor(corJardim);renderizarJardim();
  const board=document.getElementById('color-board');
  board.addEventListener('pointerdown',e=>{const cell=e.target.closest('.color-cell');if(!cell)return;desenhandoCores=true;pintarCelula(Number(cell.dataset.celula));});
  board.addEventListener('pointerover',e=>{if(!desenhandoCores||e.buttons!==1)return;const cell=e.target.closest('.color-cell');if(cell)pintarCelula(Number(cell.dataset.celula));});
  document.addEventListener('pointerup',()=>{desenhandoCores=false;});
  document.addEventListener('pointercancel',()=>{desenhandoCores=false;});
  mensagemJogo('Seu jardim de cores está pronto para começar.');
}
function selecionarCor(indice){
  if(!PALETA_JARDIM[indice])return;corJardim=indice;
  document.querySelectorAll('.palette-color').forEach(b=>{const ativa=Number(b.dataset.cor)===indice;b.classList.toggle('active',ativa);b.setAttribute('aria-pressed',String(ativa));});
}
function renderizarJardim(){
  const board=document.getElementById('color-board');board.replaceChildren();
  mosaico.forEach((cor,i)=>{const b=document.createElement('button');b.className='color-cell';b.dataset.celula=i;b.onclick=()=>pintarCelula(i);board.append(b);atualizarCelula(i);});
  document.getElementById('desfazer-cor').disabled=historicoCores.length===0;
}
function atualizarCelula(indice){
  const b=document.querySelector('.color-cell[data-celula="'+indice+'"]');if(!b)return;
  b.style.backgroundColor=mosaico[indice]||'';
  const nome=PALETA_JARDIM.find(c=>c.cor===mosaico[indice])?.nome||'vazia';
  b.setAttribute('aria-label','Linha '+(Math.floor(indice/8)+1)+', coluna '+(indice%8+1)+': '+(mosaico[indice]?nome:'vazia'));
}
function pintarCelula(indice){
  if(!Number.isInteger(indice)||indice<0||indice>=64)return;
  const nova=PALETA_JARDIM[corJardim].cor;if(mosaico[indice]===nova)return;
  historicoCores.push({indice,antes:mosaico[indice]});if(historicoCores.length>1000)historicoCores.shift();
  mosaico[indice]=nova;atualizarCelula(indice);document.getElementById('desfazer-cor').disabled=false;
  mensagemJogo(nova?'Uma cor de cada vez, do seu jeito.':'Quadradinho apagado.');
}
function desfazerCor(){const ultimo=historicoCores.pop();if(!ultimo)return;mosaico[ultimo.indice]=ultimo.antes;atualizarCelula(ultimo.indice);document.getElementById('desfazer-cor').disabled=historicoCores.length===0;mensagemJogo('A última mudança foi desfeita.');}
function embaralharCartas(lista){const resultado=lista.slice();for(let i=resultado.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[resultado[i],resultado[j]]=[resultado[j],resultado[i]];}return resultado;}
function prepararPares(){
  const ids=[1,2,3,8,12,20];
  cartasPares=embaralharCartas(ids.flatMap(id=>[{id,aberta:false,encontrada:false},{id,aberta:false,encontrada:false}]));
  viradasPares=[];bloqueioPares=false;document.getElementById('memory-continue').hidden=true;renderizarPares();mensagemJogo('As cartas estão prontas. Encontre os pares no seu tempo.');
}
function renderizarPares(){
  const board=document.getElementById('memory-board');board.replaceChildren();
  cartasPares.forEach((c,i)=>{
    const b=document.createElement('button');b.className='memory-card';b.dataset.carta=i;b.onclick=()=>virarCarta(i);
    if(c.aberta||c.encontrada){
      const icon=ICONES_PERFIL.find(p=>p.id===c.id);const img=document.createElement('img');img.src=icon.src;img.alt='';
      b.append(img);b.classList.add('face-up');b.setAttribute('aria-label','Carta '+(i+1)+': '+icon.nome+(c.encontrada?', par encontrado':''));
    }else{b.textContent='?';b.setAttribute('aria-label','Virar carta '+(i+1));}
    b.disabled=c.encontrada||c.aberta||bloqueioPares;if(c.encontrada)b.classList.add('matched');board.append(b);
  });
  const pares=cartasPares.filter(c=>c.encontrada).length/2;document.getElementById('memory-progress').textContent=pares+' de 6 pares';
}
function virarCarta(indice){
  const carta=cartasPares[indice];if(!carta||carta.aberta||carta.encontrada||bloqueioPares)return;
  carta.aberta=true;viradasPares.push(indice);
  if(viradasPares.length===2){
    const [a,b]=viradasPares;
    if(cartasPares[a].id===cartasPares[b].id){
      cartasPares[a].encontrada=true;cartasPares[b].encontrada=true;viradasPares=[];
      mensagemJogo(cartasPares.every(c=>c.encontrada)?'Você encontrou todos os pares. Pode jogar de novo ou fazer uma pausa.':'Você encontrou um par. Continue quando quiser.');
    }else{bloqueioPares=true;document.getElementById('memory-continue').hidden=false;mensagemJogo('As cartas são diferentes. Observe e toque em Continuar quando quiser.');}
  }else mensagemJogo('Escolha outra carta para procurar o par.');
  renderizarPares();
  if(bloqueioPares)document.getElementById('memory-continue').focus();
  else { const proxima=cartasPares.map((c,i)=>({c,i})).filter(x=>!x.c.aberta&&!x.c.encontrada); const alvo=proxima.find(x=>x.i>indice)||proxima[0]; if(alvo)document.querySelector('.memory-card[data-carta="'+alvo.i+'"]')?.focus();else document.getElementById('jogo-reiniciar').focus(); }
}
function continuarPares(){
  if(!bloqueioPares)return;
  const primeiro=viradasPares[0];viradasPares.forEach(i=>{cartasPares[i].aberta=false;});viradasPares=[];bloqueioPares=false;
  document.getElementById('memory-continue').hidden=true;renderizarPares();mensagemJogo('Tudo bem. Escolha outras duas cartas.');
  document.querySelector('.memory-card[data-carta="'+primeiro+'"]')?.focus();
}
abrirJogo('bolhas');


/* ================= RESPIRAR =================
   Respiração guiada: o círculo cresce (inspirar), para (segurar) e diminui (soltar).
   Sem som. Com "reduzir movimento" ligado, o círculo não anima e só o texto guia. */
const RITMOS_RESPIRACAO = {
  calmo: [{ fase: 'Inspire', segundos: 4, tamanho: 1 }, { fase: 'Solte o ar', segundos: 4, tamanho: 0.55 }],
  lento: [{ fase: 'Inspire', segundos: 4, tamanho: 1 }, { fase: 'Solte o ar', segundos: 6, tamanho: 0.55 }],
  quadrado: [
    { fase: 'Inspire', segundos: 4, tamanho: 1 }, { fase: 'Segure', segundos: 4, tamanho: 1 },
    { fase: 'Solte o ar', segundos: 4, tamanho: 0.55 }, { fase: 'Segure', segundos: 4, tamanho: 0.55 }
  ]
};
var respiracaoTimer = null;
var respiracaoFase = 0;
var respiracaoRestante = 0;
var respiracaoCiclos = 0;

function prepararRespiracao() {
  pararRespiracao();
  respiracaoFase = 0;
  respiracaoCiclos = 0;
  const circulo = document.getElementById('respiro-circulo');
  circulo.style.transitionDuration = '0.6s';
  circulo.style.transform = 'scale(0.55)';
  document.getElementById('respiro-fase').textContent = 'Pronto';
  document.getElementById('respiro-segundos').textContent = '';
  document.getElementById('respiro-ciclos').textContent = 'Nenhuma respiração completa ainda';
  mensagemJogo('Escolha um ritmo e toque em Começar.');
}

function alternarRespiracao() {
  if (respiracaoTimer) {
    pararRespiracao();
    mensagemJogo('Pausado. Continue quando quiser.');
  } else {
    document.getElementById('respiro-botao').textContent = 'Pausar';
    mensagemJogo('Respire no ritmo do círculo.');
    iniciarFaseRespiracao();
  }
}

function pararRespiracao() {
  clearTimeout(respiracaoTimer);
  respiracaoTimer = null;
  const botao = document.getElementById('respiro-botao');
  if (botao) botao.textContent = 'Começar';
}

function iniciarFaseRespiracao() {
  const ritmo = RITMOS_RESPIRACAO[document.getElementById('ritmo-respiro').value];
  const etapa = ritmo[respiracaoFase];
  const circulo = document.getElementById('respiro-circulo');
  circulo.style.transitionDuration = etapa.segundos + 's';
  circulo.style.transform = 'scale(' + etapa.tamanho + ')';
  document.getElementById('respiro-fase').textContent = etapa.fase;
  respiracaoRestante = etapa.segundos;
  contarRespiracao();
}

function contarRespiracao() {
  document.getElementById('respiro-segundos').textContent = respiracaoRestante;
  respiracaoTimer = setTimeout(() => {
    respiracaoRestante--;
    if (respiracaoRestante > 0) return contarRespiracao();

    const ritmo = RITMOS_RESPIRACAO[document.getElementById('ritmo-respiro').value];
    respiracaoFase = (respiracaoFase + 1) % ritmo.length;
    if (respiracaoFase === 0) {
      respiracaoCiclos++;
      document.getElementById('respiro-ciclos').textContent =
        respiracaoCiclos + (respiracaoCiclos === 1 ? ' respiração completa' : ' respirações completas');
    }
    iniciarFaseRespiracao();
  }, 1000);
}

/* ================= DESENHO NA AREIA =================
   Um "jardim zen": desenhe sulcos na areia com um ou três dentes de rastelo. */
var areiaContexto = null;
var areiaDesenhando = false;
var areiaUltimo = null;

function corDaAreia() { return '#d9c8a3'; }

function ajustarAreia() {
  const canvas = document.getElementById('areia-canvas');
  if (!canvas) return;
  const largura = canvas.clientWidth;
  const altura = canvas.clientHeight;
  if (!largura || (canvas.width === Math.round(largura * devicePixelRatio) && areiaContexto)) return;
  const copia = areiaContexto ? canvas.toDataURL() : null;
  canvas.width = Math.round(largura * devicePixelRatio);
  canvas.height = Math.round(altura * devicePixelRatio);
  areiaContexto = canvas.getContext('2d');
  areiaContexto.scale(devicePixelRatio, devicePixelRatio);
  alisarAreia();
  if (copia) {
    const img = new Image();
    img.onload = () => areiaContexto.drawImage(img, 0, 0, largura, altura);
    img.src = copia;
  }
}

function alisarAreia() {
  const canvas = document.getElementById('areia-canvas');
  areiaContexto.fillStyle = corDaAreia();
  areiaContexto.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
}

function prepararAreia() {
  const canvas = document.getElementById('areia-canvas');
  if (!canvas.dataset.pronto) {
    canvas.dataset.pronto = '1';
    canvas.addEventListener('pointerdown', e => {
      areiaDesenhando = true;
      areiaUltimo = pontoAreia(e);
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!areiaDesenhando) return;
      const ponto = pontoAreia(e);
      desenharSulco(areiaUltimo, ponto);
      areiaUltimo = ponto;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(tipo => canvas.addEventListener(tipo, () => { areiaDesenhando = false; }));
    window.addEventListener('resize', ajustarAreia);
  }
  ajustarAreia();
  if (areiaContexto) alisarAreia();
  mensagemJogo('A areia está lisa. Desenhe o que quiser.');
}

function pontoAreia(e) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function desenharSulco(de, para) {
  const dentes = document.getElementById('areia-ferramenta').value === 'rastelo' ? [-14, 0, 14] : [0];
  const dx = para.x - de.x;
  const dy = para.y - de.y;
  const comprimento = Math.hypot(dx, dy) || 1;
  const nx = -dy / comprimento;
  const ny = dx / comprimento;

  dentes.forEach(deslocamento => {
    const a = { x: de.x + nx * deslocamento, y: de.y + ny * deslocamento };
    const b = { x: para.x + nx * deslocamento, y: para.y + ny * deslocamento };
    areiaContexto.lineCap = 'round';
    // sombra do sulco e brilho da borda dão a sensação de areia funda
    areiaContexto.strokeStyle = '#b8a47c';
    areiaContexto.lineWidth = 7;
    areiaContexto.beginPath(); areiaContexto.moveTo(a.x, a.y); areiaContexto.lineTo(b.x, b.y); areiaContexto.stroke();
    areiaContexto.strokeStyle = '#e8dbbd';
    areiaContexto.lineWidth = 2;
    areiaContexto.beginPath(); areiaContexto.moveTo(a.x + 2, a.y + 2); areiaContexto.lineTo(b.x + 2, b.y + 2); areiaContexto.stroke();
  });
}

// Sair da aba de jogos pausa a respiração (nada fica rodando escondido)
document.addEventListener('pinguinismo:aba', e => { if (e.detail !== 'aba-jogos') pararRespiracao(); });
