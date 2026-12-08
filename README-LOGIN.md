# Login obrigatório — Proteja a Mente (Node.js)

O portal agora exige login para abrir a página inicial e qualquer outra página HTML. Quem tentar acessar uma página diretamente será enviado para `login.html` e, após entrar, voltará ao destino solicitado. CSS, JavaScript e imagens necessários para renderizar o formulário continuam acessíveis. As palavras-passe são armazenadas como hash com bcrypt e as sessões são mantidas no MySQL.

## Fluxo de acesso

1. Ao abrir o site (`http://localhost:3000`), a primeira tela é sempre a de **Entrar / Criar conta**. A tela de login não tem o menu do site.
2. Depois de entrar, o utilizador vai para a página inicial (ou para a página que tentou abrir).
3. Em todas as páginas, o menu tem o botão **Encerrar sessão**. Ao clicar, a sessão é destruída no servidor e o utilizador volta à tela de Entrar / Criar conta.
4. Se alguém com sessão ativa abrir `login.html`, é levado direto ao site.

## Requisitos

- Node.js 18 ou superior e npm.
- MySQL Server ativo.
- MySQL Workbench (ou outra ferramenta para executar SQL).

## Instalar e iniciar

1. Abra a pasta principal do projeto no terminal.
2. Numa instalação nova, execute `server/schema.sql` no MySQL Workbench. Se estiver a atualizar uma base criada pela versão anterior, faça uma cópia de segurança e execute `server/migrate-matricula.sql` uma única vez.
3. Copie `.env.example` para `.env` na raiz do projeto:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - macOS/Linux: `cp .env.example .env`
4. Edite `.env`: preencha `DB_USER` e `DB_PASSWORD`. Gere um segredo de sessão com:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Cole o valor produzido em `SESSION_SECRET`.
5. Na pasta principal, execute:

   ```bash
   npm install
   npm start
   ```

6. Abra `http://localhost:3000`. Escolha **Criar conta**, informe a matrícula e crie uma palavra-passe exclusiva do Proteja a Mente. Depois entre com esses dados; o sistema encaminhará para a página inicial ou para a página que tentou abrir.

Para verificar a sintaxe dos ficheiros JavaScript, execute `npm run check`. Para desenvolvimento com reinício automático, use `npm run dev`.

O servidor protege as páginas HTML mesmo quando os endereços são digitados diretamente; não é apenas um redirecionamento visual no navegador. A sessão expira após 8 horas. O servidor aplica consultas parametrizadas, limite de tentativas e cookie `HttpOnly`. O ficheiro `server/schema.sql` cria as tabelas de utilizadores e de sessões. O servidor confirma que ambas existem antes de aceitar pedidos. Configure a conta MySQL com permissões de leitura e escrita nessas tabelas; não precisa de permissões para criar tabelas durante a execução. A palavra-passe é do Proteja a Mente e é armazenada como hash. Não introduza a palavra-passe do SUAP neste portal. A autenticação SUAP só deve ser integrada por um fluxo oficial autorizado pela instituição. Nunca envie o `.env` ao GitHub.

## Divisão da equipa

| Pessoa | Parte | Ficheiros principais |
|---|---|---|
| Alexander | Estrutura e formulário HTML | `login.html` |
| Andrey | Identidade visual e responsividade | bloco Login em `style.css` |
| Kalil | JavaScript do formulário e redirecionamento | `login.js` |
| PH | Estrutura da base de dados | `server/schema.sql` |
| Vynicius | API, autenticação, sessões e bloqueio das páginas | `server/server.js`, `server/db.js`, `.env.example`, `server/package.json` |
