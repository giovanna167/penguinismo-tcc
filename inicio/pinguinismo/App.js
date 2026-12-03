// app.js

// O visual do login fica em acesso.css (cores e fonte em tokens.css).


document.addEventListener('DOMContentLoaded', () => {
  document.body.innerHTML = `<div id="root" style="width:100%; display:flex; justify-content:center;"></div>`;
  const root = document.getElementById('root');

  function renderLoginScreen() {
    root.innerHTML = `
      <div class="container-geral">
        <h1 class="titulo-fora-app">Entrar no Pinguinismo</h1>
        <p class="subtitulo-fora-app">Use o usuário e a senha do seu cadastro.</p>

        <div class="cadastro-box">
          <div class="pinguim-container">
            <img class="pinguim-img" alt="Mascote do Pinguinismo: um pinguim com crachá" src="img/mascote.png">
          </div>

          <form id="form-login">
            <div class="campo">
              <label class="campo-label" for="username">Usuário</label>
              <input class="custom-input" id="username" placeholder="Ex: usua_gigi" type="text" autocomplete="username" required>
            </div>

            <div class="campo">
              <label class="campo-label" for="password">Senha</label>
              <input class="custom-input" id="password" type="password" autocomplete="current-password" required>
            </div>

            <a href="#" class="link-suave">Esqueceu a senha?</a>

            <div id="erro-login" class="mensagem-erro" role="alert">Usuário ou senha incorretos.</div>
            <div id="sucesso-login" class="mensagem-sucesso" role="status">Login feito. Entrando…</div>

            <button class="btn-submit" type="submit">Entrar</button>
          </form>

          <p class="rodape-acesso">Não tem conta? <span id="ir-para-cadastro" class="link-suave" role="link" tabindex="0">Cadastre-se</span></p>
        </div>
      </div>
    `;
    setupEvents();
  }

  function setupEvents() {
    const irCadastro = document.getElementById('ir-para-cadastro');
    irCadastro.addEventListener('click', () => { window.location.href = 'cadastro.html'; });
    irCadastro.addEventListener('keydown', (e) => { if (e.key === 'Enter') window.location.href = 'cadastro.html'; });

    const form = document.getElementById('form-login');
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const userInput = document.getElementById('username');
      const passwordInput = document.getElementById('password');
      const erroTexto = document.getElementById('erro-login');
      const mensagemErroPadrao = erroTexto.dataset.padrao || (erroTexto.dataset.padrao = erroTexto.textContent);
      const sucessoTexto = document.getElementById('sucesso-login');

      const userValue = userInput.value.trim().toLowerCase();
      const passwordValue = passwordInput.value;

      userInput.classList.remove('input-error');
      passwordInput.classList.remove('input-error');
      erroTexto.style.display = 'none';
      sucessoTexto.style.display = 'none';

      fetch((location.port === '3000' ? '' : 'http://localhost:3000') + '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: userValue, senha: passwordValue })
      })
      .then(async res => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const erro = new Error(data.erro || '');
          erro.status = res.status;
          throw erro;
        }
        return data;
      })
      .then(data => {
        if (data.sucesso) {
          // Guarda quem está logado e o token de acesso (o servidor usa o token para saber quem é)
          localStorage.setItem('usuarioLogado', JSON.stringify({
            id: data.id,
            nickname: data.nickname,
            tipo: data.tipo,
            token: data.token
          }));
          sucessoTexto.style.display = 'block';
          setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        }
      })
      .catch((erro) => {
        userInput.classList.add('input-error');
        passwordInput.classList.add('input-error');
        // Muitas tentativas erradas (429) ou servidor desligado: mostra o motivo real
        if (erro.status === 429) {
          erroTexto.textContent = erro.message;
        } else if (!erro.status) {
          erroTexto.textContent = 'Servidor desligado. Rode "node server.js" no terminal.';
        } else {
          erroTexto.textContent = mensagemErroPadrao;
        }
        erroTexto.style.display = 'block';
      });
    });
  }

  renderLoginScreen();
});