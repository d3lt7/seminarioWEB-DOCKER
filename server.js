// =====================================================================
// Docker Lab - servidor HTTP simples (somente módulos nativos do Node.js)
//
// Funciona em 3 ambientes, sem alterar o código:
//   1) Local:    node server.js
//   2) Docker:   docker run -p 8080:3000 docker-lab
//   3) Vercel:   a Vercel detecta este arquivo (server.js) e executa o servidor
// =====================================================================
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

// A porta vem do ambiente (Docker/Vercel); localmente usa 3000.
const PORT = Number(process.env.PORT) || 3000;

// ---------------------------------------------------------------------
// Arquivos estáticos do front-end.
// Lista fixa e caminhos literais: é simples de explicar, impede acesso a
// arquivos indevidos e permite à Vercel identificar quais arquivos incluir.
// ---------------------------------------------------------------------
const ARQUIVOS = {
  '/': { tipo: 'text/html; charset=utf-8', conteudo: fs.readFileSync(path.join(__dirname, 'public', 'index.html')) },
  '/style.css': { tipo: 'text/css; charset=utf-8', conteudo: fs.readFileSync(path.join(__dirname, 'public', 'style.css')) },
  '/app.js': { tipo: 'text/javascript; charset=utf-8', conteudo: fs.readFileSync(path.join(__dirname, 'public', 'app.js')) },
};

// Descobre onde o servidor está rodando.
// Em Docker, o Dockerfile define EXECUTION_ENV=docker. Na Vercel, a
// plataforma define VERCEL=1. Em qualquer outro caso, é execução local.
function ambienteDeExecucao() {
  if (process.env.VERCEL) return 'vercel';
  if (process.env.EXECUTION_ENV === 'docker') return 'docker';
  return 'local';
}

// Nome amigável do sistema operacional (ex.: "Alpine Linux v3.22").
// Dentro do contêiner, /etc/os-release mostra o SO da imagem, não o da máquina.
function nomeDoSistema() {
  try {
    const texto = fs.readFileSync('/etc/os-release', 'utf8');
    const linha = texto.split('\n').find((l) => l.startsWith('PRETTY_NAME='));
    if (linha) return linha.slice('PRETTY_NAME='.length).replace(/"/g, '');
  } catch (erro) {
    // Sem /etc/os-release (ex.: Windows): usa o valor genérico abaixo.
  }
  return `${os.type()} ${os.release()}`;
}

// Todas as informações abaixo são lidas do processo em execução (nada fixo).
function infoDoServidor() {
  return {
    status: 'online',
    ambiente: ambienteDeExecucao(),
    nodeVersion: process.version,
    sistema: nomeDoSistema(),
    plataforma: os.platform(),
    arquitetura: os.arch(),
    hostname: os.hostname(),
    uptimeSegundos: Math.floor(process.uptime()),
    horaDoServidor: new Date().toISOString(),
  };
}

function enviarJson(res, dados) {
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store', // sempre dados novos ao clicar em "Atualizar"
  });
  res.end(JSON.stringify(dados));
}

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  console.log(`${new Date().toISOString()} ${req.method} ${pathname}`);

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  // API: GET /api/info
  if (pathname === '/api/info') {
    return enviarJson(res, infoDoServidor());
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
// Na Vercel, esta chamada é como a plataforma detecta o servidor.
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Docker Lab em execução na porta ${PORT} (${ambienteDeExecucao()})`);
});
