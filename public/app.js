// Front-end do Docker Lab: consulta a API (/api/info) e preenche a página.
// O endereço é relativo, por isso funciona igual no Docker, localmente e na Vercel.

const $ = (id) => document.getElementById(id);

const MENSAGENS_AMBIENTE = {
  docker: 'Executando dentro de um contêiner Docker.',
  'vercel-docker': 'Vercel Container Runtime — imagem OCI do Dockerfile.',
  vercel: 'Vercel sem marca da imagem. Confira a configuração do Container Runtime.',
  local: 'Executando diretamente com Node.js, fora de contêiner.',
};

// 3725 -> "1h 2min 5s"
function formatarUptime(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const partes = [];
  if (h) partes.push(`${h}h`);
  if (h || m) partes.push(`${m}min`);
  partes.push(`${s}s`);
  return partes.join(' ');
}

function mostrarDados(d) {
  $('status').textContent = d.status === 'online' ? 'Online' : d.status;
  $('dot').className = 'dot on';
  $('node').textContent = d.nodeVersion;
  $('sistema').textContent = d.sistema;
  $('uptime').textContent = formatarUptime(d.uptimeSegundos);
  $('ambiente').textContent = MENSAGENS_AMBIENTE[d.ambiente] || '';
  $('meta').classList.remove('erro');
  $('meta').textContent =
    `Hostname: ${d.hostname}. Arquitetura: ${d.arquitetura}. ` +
    `PID: ${d.pid}. UID: ${d.uid ?? 'N/D'}. Porta: ${d.porta}. ` +
    `Marca de build: ${d.marcaDaImagem || 'ausente'}. ` +
    `Atualizado às ${new Date(d.horaDoServidor).toLocaleTimeString('pt-BR')}.`;
}

function mostrarErro(motivo) {
  $('status').textContent = 'Offline';
  $('dot').className = 'dot off';
  ['node', 'sistema', 'uptime'].forEach((id) => { $(id).textContent = '-'; });
  $('ambiente').textContent = 'Sem resposta da API do servidor.';
  $('meta').classList.add('erro');
  // 404 = a página veio de um servidor que não é o server.js (ex.: Live Server ou deploy só estático).
  const dica = motivo === 'HTTP 404'
    ? 'Esta página não está sendo servida pelo server.js. Confira o endereço e o Container Runtime no deploy.'
    : 'Verifique se o servidor está em execução e consulte os logs.';
  $('meta').textContent = `Falha ao consultar /api/info (${motivo}). ${dica}`;
}

async function atualizar() {
  const botao = $('atualizar');
  botao.disabled = true;
  try {
    const resposta = await fetch('/api/info', { cache: 'no-store' });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    mostrarDados(await resposta.json());
  } catch (erro) {
    mostrarErro(erro.message);
  } finally {
    botao.disabled = false;
  }
}

// ---------------------------------------------------------------------
// Banco de dados (Neon): lista e grava registros pela API /api/registros
// ---------------------------------------------------------------------
const NOMES_AMBIENTE = { docker: 'Docker local', 'vercel-docker': 'Docker na Vercel', vercel: 'Vercel (sem marca)', local: 'Local' };

function mostrarBanco(estado, mensagem) {
  $('bd-status').textContent = mensagem;
  $('registrar').disabled = estado !== 'ok';
}

function desenharTabela(dados) {
  const corpo = $('bd-linhas');
  corpo.textContent = '';
  if (dados.registros.length === 0) {
    const tr = corpo.insertRow();
    const td = tr.insertCell();
    td.colSpan = 5;
    td.className = 'vazio';
    td.textContent = 'Nenhum registro ainda. Clique em "Registrar este ambiente".';
  }
  for (const r of dados.registros) {
    const tr = corpo.insertRow();
    // textContent (e não innerHTML) evita injeção de HTML vinda do banco.
    tr.insertCell().textContent = new Date(r.criado_em).toLocaleString('pt-BR');
    tr.insertCell().textContent = NOMES_AMBIENTE[r.ambiente] || r.ambiente;
    tr.insertCell().textContent = r.hostname;
    tr.insertCell().textContent = r.node_version;
    tr.insertCell().textContent = r.sistema;
  }
  $('bd-total').textContent = `Total de registros na tabela: ${dados.total}. Exibindo os 10 mais recentes.`;
}

async function carregarRegistros() {
  try {
    const resposta = await fetch('/api/registros', { cache: 'no-store' });
    const dados = await resposta.json();
    if (resposta.status === 503) {
      mostrarBanco('off', 'Banco não configurado. Defina DATABASE_URL e reinicie o servidor.');
      $('bd-total').textContent = '';
      return;
    }
    if (!resposta.ok) throw new Error(dados.mensagem || `HTTP ${resposta.status}`);
    mostrarBanco('ok', 'Conectado ao banco de dados Neon.');
    desenharTabela(dados);
  } catch (erro) {
    mostrarBanco('erro', 'Não foi possível acessar o banco. Verifique a DATABASE_URL.');
    $('bd-total').textContent = '';
  }
}

async function registrar() {
  const botao = $('registrar');
  botao.disabled = true;
  try {
    const resposta = await fetch('/api/registros', { method: 'POST' });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    await carregarRegistros();
  } catch (erro) {
    mostrarBanco('erro', 'Não foi possível gravar no banco.');
  }
}

$('atualizar').addEventListener('click', () => { atualizar(); carregarRegistros(); });
$('registrar').addEventListener('click', registrar);
atualizar();          // primeira consulta ao abrir a página
carregarRegistros();
