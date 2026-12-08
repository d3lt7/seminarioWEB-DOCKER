const { createHash, timingSafeEqual } = require('node:crypto');

function hash(texto) {
  return createHash('sha256').update(texto).digest();
}

module.exports = async function build(req, res) {
  function responder(status, dados) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify(dados));
  }

  const { BUILD_REPO, BUILD_TOKEN, BUILD_KEY, BUILD_BRANCH = 'main' } = process.env;

  if (!BUILD_REPO || !BUILD_TOKEN || !BUILD_KEY) {
    return responder(503, {
      erro: 'Configure BUILD_REPO, BUILD_TOKEN e BUILD_KEY na Vercel.'
    });
  }

  const recebida = req.headers.authorization || '';
  // Mostra as instruções quando alguém abre /api/build no navegador.
const url = new URL(req.url, 'http://localhost');

if (req.method === 'GET' && !url.searchParams.has('id')) {
  return responder(200, {
    rota: '/api/build',
    descricao: 'Constrói uma imagem Docker do projeto pelo GitHub Actions.',
    comoUsar: 'Abra o site, acesse Terminal Docker e clique em Executar.',
    site: 'https://seminario-delta.vercel.app',
    comando: 'docker build -t docker-lab .'
  });
}
  if (!timingSafeEqual(hash(recebida), hash('Bearer ' + BUILD_KEY))) {
    return responder(403, { erro: 'Chave da apresentação incorreta.' });
  }

  async function github(caminho, metodo = 'GET', dados) {
    const resposta = await fetch(
      `https://api.github.com/repos/${BUILD_REPO}/actions/${caminho}`,
      {
        method: metodo,
        signal: AbortSignal.timeout(15000),
        headers: {
          Authorization: `Bearer ${BUILD_TOKEN}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'X-GitHub-Api-Version': '2026-03-10'
        },
        body: dados ? JSON.stringify(dados) : undefined
      }
    );

    if (!resposta.ok) {
      const detalhe = await resposta.json().catch(() => ({}));
      throw new Error(
        `GitHub HTTP ${resposta.status}: ${detalhe.message || resposta.statusText}`
      );
    }

    return resposta.json();
  }

  try {
    if (req.method === 'POST') {
      const execucao = await github(
        'workflows/docker-image.yml/dispatches',
        'POST',
        { ref: BUILD_BRANCH }
      );

      if (!execucao.workflow_run_id) {
        throw new Error('O GitHub não informou o número do build.');
      }

      return responder(202, { id: String(execucao.workflow_run_id) });
    }

    if (req.method !== 'GET') {
      return responder(405, { erro: 'Método inválido.' });
    }

    const id = new URL(req.url, 'http://localhost').searchParams.get('id');
    if (!/^\d+$/.test(id || '')) {
      return responder(400, { erro: 'Número do build inválido.' });
    }

    const execucao = await github(`runs/${id}`);
    if (execucao.path !== '.github/workflows/docker-image.yml') {
      return responder(404, { erro: 'Build do Docker Lab não encontrado.' });
    }

    const resultado = {
      estado: execucao.status,
      conclusao: execucao.conclusion
    };

    if (execucao.conclusion === 'success') {
      const { artifacts } = await github(`runs/${id}/artifacts`);
      const padrao = /^docker-lab-([a-f0-9]{64})-(\d+)$/;
      const arquivo = artifacts.find(item => padrao.test(item.name));

      if (!arquivo) {
        throw new Error('O build terminou, mas o artefato da imagem está indisponível.');
      }

      const [, idImagem, tamanho] = arquivo.name.match(padrao);
      resultado.imagem = {
        nome: 'docker-lab:latest',
        id: `sha256:${idImagem}`,
        bytes: Number(tamanho)
      };
    }

    return responder(200, resultado);
  } catch (erro) {
    return responder(502, { erro: erro.message });
  }
};
