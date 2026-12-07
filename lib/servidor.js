// =====================================================================
// API servida pelo mesmo server.js no Node local, Docker e Vercel Container.
// =====================================================================
const fs = require('node:fs');
const os = require('node:os');
const db = require('./db');

// A marca é criada durante o build da imagem, não por uma variável de ambiente.
// Ela indica a origem da imagem; os logs do deploy confirmam o runtime real.
function marcaDaImagem() {
  try {
    const marca = fs.readFileSync('/opt/docker-lab/image-build', 'utf8').trim();
    return marca === 'docker-lab-oci-v1' ? marca : null;
  } catch { return null; }
}

function ambienteDeExecucao() {
  if (marcaDaImagem()) return process.env.VERCEL === '1' ? 'vercel-docker' : 'docker';
  return process.env.VERCEL === '1' ? 'vercel' : 'local';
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
    plataformaVercel: process.env.VERCEL === '1',
    marcaDaImagem: marcaDaImagem(),
    uid: typeof process.getuid === 'function' ? process.getuid() : null,
    pid: process.pid,
    porta: Number(process.env.PORT) || 3000,
    nodeVersion: process.version,
    sistema: nomeDoSistema(),
    plataforma: os.platform(),
    arquitetura: os.arch(),
    hostname: os.hostname(),
    uptimeSegundos: Math.floor(process.uptime()),
    horaDoServidor: new Date().toISOString(),
  };
}

function enviarJson(res, dados, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store', // sempre dados novos ao clicar em "Atualizar"
  });
  res.end(JSON.stringify(dados));
}

// GET /api/info
function rotaInfo(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  return enviarJson(res, infoDoServidor());
}

// GET /api/registros lista, POST /api/registros grava o ambiente atual.
async function rotaRegistros(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.writeHead(405, { Allow: 'GET, POST' });
    return res.end();
  }
  if (!db.bancoConfigurado()) {
    return enviarJson(res, {
      erro: 'banco_nao_configurado',
      mensagem: 'Defina a variável DATABASE_URL com a conexão do Neon.',
    }, 503);
  }
  try {
    if (req.method === 'POST') {
      // Os dados gravados vêm do próprio servidor, não do cliente.
      const info = infoDoServidor();
      const registro = await db.criarRegistro({
        ambiente: info.ambiente,
        hostname: info.hostname,
        nodeVersion: info.nodeVersion,
        sistema: info.sistema,
      });
      return enviarJson(res, registro, 201);
    }
    return enviarJson(res, await db.listarRegistros());
  } catch (erro) {
    console.error('Erro no banco:', erro.message);
    return enviarJson(res, {
      erro: 'falha_no_banco',
      mensagem: 'Não foi possível acessar o banco de dados.',
    }, 502);
  }
}

module.exports = { rotaInfo, rotaRegistros, ambienteDeExecucao };
