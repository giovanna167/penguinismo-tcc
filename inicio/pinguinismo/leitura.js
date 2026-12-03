// Optional presentation preferences. They do not change community access or content.
(() => {
  const painel = document.createElement('div');
  painel.className = 'modal-fundo';
  painel.id = 'modal-leitura';
  painel.addEventListener('click', event => {
    if (event.target === painel) fecharModalInterface('modal-leitura');
  });
  painel.innerHTML = `
    <div class="modal reading-settings" role="dialog" aria-modal="true" aria-labelledby="leitura-titulo" tabindex="-1">
      <h2 id="leitura-titulo">Leitura e visual</h2>
      <button class="modal-close" onclick="fecharModalInterface('modal-leitura')" aria-label="Fechar">×</button>
      <p>Escolha a apresentação que funciona melhor para você. As opções são individuais e podem ser mudadas a qualquer momento.</p>
      <div class="reading-option">
        <input id="leitura-simples" type="checkbox" aria-labelledby="leitura-simples-titulo" aria-describedby="leitura-simples-descricao">
        <label for="leitura-simples"><strong id="leitura-simples-titulo">Visual simples</strong><span id="leitura-simples-descricao">Oculta capas e elementos decorativos. Mantém os assuntos e os controles.</span></label>
      </div>
      <div class="reading-option">
        <input id="leitura-maior" type="checkbox" aria-labelledby="leitura-maior-titulo" aria-describedby="leitura-maior-descricao">
        <label for="leitura-maior"><strong id="leitura-maior-titulo">Texto maior</strong><span id="leitura-maior-descricao">Amplia o texto das discussões, descrições e botões.</span></label>
      </div>
      <div class="reading-option">
        <input id="leitura-movimento" type="checkbox" aria-labelledby="leitura-movimento-titulo" aria-describedby="leitura-movimento-descricao">
        <label for="leitura-movimento"><strong id="leitura-movimento-titulo">Reduzir movimento</strong><span id="leitura-movimento-descricao">Desativa transições e rolagem suave. A preferência do seu sistema também é respeitada.</span></label>
      </div>
      <small>As escolhas são salvas neste navegador.</small>
      <div class="modal-botoes"><button class="btn-publicar" onclick="fecharModalInterface('modal-leitura')">Concluir</button></div>
    </div>`;
  document.body.append(painel);

  function aplicarPreferencias() {
    const preferencias = lerPreferencia('leitura', {});
    const opcoes = [
      ['leitura-simples', 'visualSimples', 'leitura-simples'],
      ['leitura-maior', 'textoMaior', 'leitura-texto-maior'],
      ['leitura-movimento', 'reduzirMovimento', 'leitura-sem-movimento']
    ];
    opcoes.forEach(([id, chave, classe]) => {
      const ativo = preferencias[chave] === true;
      document.getElementById(id).checked = ativo;
      document.documentElement.classList.toggle(classe, ativo);
    });
  }
  painel.addEventListener('change', event => {
    if (event.target.type !== 'checkbox') return;
    const preferencias = {
      visualSimples: document.getElementById('leitura-simples').checked,
      textoMaior: document.getElementById('leitura-maior').checked,
      reduzirMovimento: document.getElementById('leitura-movimento').checked
    };
    if (salvarPreferencia('leitura', preferencias)) aplicarPreferencias();
  });
  window.addEventListener('storage', event => {
    if (event.key === 'pinguinismo:leitura' || event.key === null) aplicarPreferencias();
  });
  aplicarPreferencias();
})();
