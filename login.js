const loginForm = document.querySelector('#loginForm');
const loginFeedback = document.querySelector('#loginFeedback');
const loginSubmit = document.querySelector('#loginSubmit');
const modeToggle = document.querySelector('#modeToggle');
const loginTitle = document.querySelector('#login-title');
const loginIntro = document.querySelector('#login-intro');
const passwordInput = document.querySelector('#senha');

const getSafeNextPath = () => {
  const requestedPath = new URLSearchParams(window.location.search).get('next');
  if (!requestedPath) return 'index.html';
  try {
    const destination = new URL(requestedPath, window.location.origin);
    if (destination.origin !== window.location.origin || destination.pathname.toLowerCase().endsWith('/login.html')) {
      return 'index.html';
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch (error) {
    return 'index.html';
  }
};

if (loginForm && loginFeedback && loginSubmit && modeToggle) {
  let isSignup = false;

  const showFeedback = (kind, text) => {
    loginFeedback.className = `form-feedback login-feedback${kind ? ` ${kind}` : ''}`;
    loginFeedback.textContent = text;
  };

  const setMode = (signup) => {
    isSignup = signup;
    loginTitle.textContent = signup ? 'Criar conta' : 'Entrar';
    loginIntro.textContent = signup
      ? 'Crie a conta com a sua matrícula e uma palavra-passe exclusiva deste portal. Não use a do SUAP.'
      : 'Entre com a sua matrícula e a palavra-passe criada para este portal.';
    loginSubmit.textContent = signup ? 'Criar conta' : 'Entrar';
    modeToggle.textContent = signup ? 'Já tem uma conta? Entrar' : 'Ainda não tem conta? Criar conta';
    modeToggle.setAttribute('aria-pressed', String(signup));
    passwordInput.autocomplete = signup ? 'new-password' : 'current-password';
    showFeedback('', '');
  };

  modeToggle.addEventListener('click', () => setMode(!isSignup));

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    showFeedback('', '');

    if (!loginForm.reportValidity()) return;

    const matricula = loginForm.elements.matricula.value.trim();
    const senha = loginForm.elements.senha.value;
    if (matricula.length < 3 || senha.length < 8) {
      showFeedback('error', 'Confirme a matrícula e use uma palavra-passe própria do portal com pelo menos 8 caracteres.');
      return;
    }

    loginSubmit.disabled = true;
    loginSubmit.textContent = isSignup ? 'A criar conta…' : 'A entrar…';

    try {
      const response = await fetch(isSignup ? 'api/cadastro' : 'api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ matricula, senha })
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        showFeedback('error', result.message || 'Não foi possível concluir o pedido. Tente novamente.');
        return;
      }

      if (isSignup) {
        loginForm.elements.senha.value = '';
        setMode(false);
        showFeedback('success', 'Conta criada. Já pode entrar com os seus dados.');
        loginForm.elements.matricula.focus();
        return;
      }

      showFeedback('success', `Sessão iniciada para a matrícula ${result.user.matricula}. A abrir o portal…`);
      window.location.assign(getSafeNextPath());
    } catch (error) {
      showFeedback('error', 'Não foi possível ligar ao servidor. Confirme que o Node.js e a base de dados estão em execução.');
    } finally {
      loginSubmit.disabled = false;
      loginSubmit.textContent = isSignup ? 'Criar conta' : 'Entrar';
    }
  });

  // Mensagem mostrada depois de encerrar a sessão pelo menu.
  if (new URLSearchParams(window.location.search).get('saiu') === '1') {
    showFeedback('success', 'Sessão encerrada. Entre novamente ou crie uma conta.');
  }

  // Se já houver sessão ativa, não faz sentido mostrar o login: vai direto ao site.
  fetch('api/me', { credentials: 'same-origin', cache: 'no-store' })
    .then((response) => response.ok ? response.json() : null)
    .then((result) => {
      if (result?.user) window.location.replace(getSafeNextPath());
    })
    .catch(() => {
      // A tela permanece renderizada mesmo se o servidor não responder.
    });
}
