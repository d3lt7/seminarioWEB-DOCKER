// =====================================================================
// Docker Lab - servidor HTTP simples (somente módulos nativos do Node.js)
//
// Este arquivo é usado na execução LOCAL e no DOCKER:
//   node server.js
//   docker run -p 8080:3000 docker-lab
//
// Na VERCEL ele não é usado: a página vem da pasta public/ e a API vem da
// pasta api/ (Vercel Functions). A lógica da API é a mesma: lib/servidor.js.
// =====================================================================
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Carrega o arquivo .env (se existir) para process.env. Isso permite usar
// `node server.js` localmente com DATABASE_URL. Variáveis já definidas pelo
// Docker não são sobrescritas.
try { process.loadEnvFile(); } catch (erro) { /* sem .env: segue normalmente */ }

const { rotaInfo, rotaRegistros, ambienteDeExecucao } = require('./lib/servidor');

// A porta vem do ambiente (Docker); localmente usa 3000.
const PORT = Number(process.env.PORT) || 3000;

// Arquivos estáticos do front-end: lista fixa (simples de explicar e
// impede acesso a arquivos indevidos).
const ARQUIVOS = {
  '/': { tipo: 'text/html; charset=utf-8', conteudo: fs.readFileSync(path.join(__dirname, 'public', 'index.html')) },
  '/style.css': { tipo: 'text/css; charset=utf-8', conteudo: fs.readFileSync(path.join(__dirname, 'public', 'style.css')) },
  '/app.js': { tipo: 'text/javascript; charset=utf-8', conteudo: fs.readFileSync(path.join(__dirname, 'public', 'app.js')) },
};

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  console.log(`${new Date().toISOString()} ${req.method} ${pathname}`);

  // API (mesmas funções usadas na Vercel)
  if (pathname === '/api/info') return rotaInfo(req, res);
  if (pathname === '/api/registros') return rotaRegistros(req, res);

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  // Front-end
  const arquivo = ARQUIVOS[pathname];
  if (arquivo) {
    res.writeHead(200, { 'Content-Type': arquivo.tipo });
    return res.end(req.method === 'HEAD' ? undefined : arquivo.conteudo);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Página não encontrada');
});

// '0.0.0.0' é necessário no Docker: aceita conexões vindas de fora do contêiner.
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Docker Lab em execução na porta ${PORT} (${ambienteDeExecucao()})`);
});
