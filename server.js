// =====================================================================
// Docker Lab - servidor HTTP simples (somente módulos nativos do Node.js)
//
// O mesmo servidor atende todas as rotas localmente, no Docker e na Vercel
// via Container Runtime. Não há Functions Node.js separadas.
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

  // Health check independente do banco.
  if (pathname === '/health' && ['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ status: 'ok' }));
  }

  // API atendida dentro da mesma imagem.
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
  
  '/Dockerfile.txt': {
  tipo: 'text/plain; charset=utf-8',
  conteudo: fs.readFileSync(path.join(__dirname, 'public', 'Dockerfile.txt')),
},

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Página não encontrada');
});

// '0.0.0.0' é necessário no Docker: aceita conexões vindas de fora do contêiner.
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Docker Lab em execução na porta ${PORT} (${ambienteDeExecucao()})`);
});

// Encerramento gracioso quando a Vercel reduz instâncias ou o Docker para.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
