// Front-end do Docker Lab: consulta a API (/api/info) e preenche a página.
// O endereço é relativo, por isso funciona igual no Docker, localmente e na Vercel.

const $ = (id) => document.getElementById(id);

const MENSAGENS_AMBIENTE = {
  docker: 'Executando dentro de um contêiner Docker.',
  vercel: 'Executando na Vercel (Function). Este é o deploy publicado, sem Docker.',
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
    `Atualizado às ${new Date().toLocaleTimeString('pt-BR')}.`;
}

function mostrarErro() {
  $('status').textContent = 'Offline';
  $('dot').className = 'dot off';
  ['node', 'sistema', 'uptime'].forEach((id) => { $(id).textContent = '-'; });
  $('meta').classList.add('erro');
  $('meta').textContent = 'Não foi possível consultar /api/info. Verifique se o servidor está em execução e clique em Atualizar.';
}

async function atualizar() {
  const botao = $('atualizar');
  botao.disabled = true;
  try {
    const resposta = await fetch('/api/info', { cache: 'no-store' });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    mostrarDados(await resposta.json());
  } catch (erro) {
    mostrarErro();
  } finally {
    botao.disabled = false;
  }
}

$('atualizar').addEventListener('click', atualizar);
atualizar(); // primeira consulta ao abrir a página
