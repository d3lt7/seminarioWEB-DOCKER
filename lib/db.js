// =====================================================================
// Acesso ao banco de dados Neon (PostgreSQL)
//
// Usa o driver oficial @neondatabase/serverless: cada consulta é uma
// requisição HTTPS, sem manter conexões abertas. Isso funciona tanto no
// Docker quanto na Vercel (Functions).
// O endereço do banco vem da variável de ambiente DATABASE_URL.
// =====================================================================

let sql = null;          // cliente criado sob demanda
let tabelaPronta = null; // garante que a tabela é criada uma única vez

function bancoConfigurado() {
  return Boolean(process.env.DATABASE_URL);
}

function conexao() {
  if (!sql) {
    const { neon } = require('@neondatabase/serverless');
    sql = neon(process.env.DATABASE_URL);
  }
  return sql;
}

// Cria a tabela se ela ainda não existir (não precisa rodar script manual).
async function garantirTabela() {
  if (!tabelaPronta) {
    tabelaPronta = (async () => {
      await conexao()`
        CREATE TABLE IF NOT EXISTS registros (
          id          SERIAL PRIMARY KEY,
          ambiente    TEXT NOT NULL,
          hostname    TEXT NOT NULL,
          node_version TEXT NOT NULL,
          sistema     TEXT NOT NULL,
          criado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
    })().catch((erro) => {
      tabelaPronta = null; // tenta de novo na próxima requisição
      throw erro;
    });
  }
  return tabelaPronta;
}

// Total de registros e os 10 mais recentes.
async function listarRegistros() {
  await garantirTabela();
  const db = conexao();
  const [contagem, registros] = await Promise.all([
    db`SELECT COUNT(*)::text AS total FROM registros`,
    db`SELECT id, ambiente, hostname, node_version, sistema,
              to_char(criado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS criado_em
       FROM registros ORDER BY id DESC LIMIT 10`,
  ]);
  return { total: Number(contagem[0].total), registros };
}

// Grava um registro. Os valores usam parâmetros (${...}), nunca texto
// concatenado: isso evita SQL Injection.
async function criarRegistro({ ambiente, hostname, nodeVersion, sistema }) {
  await garantirTabela();
  const [registro] = await conexao()`
    INSERT INTO registros (ambiente, hostname, node_version, sistema)
    VALUES (${ambiente}, ${hostname}, ${nodeVersion}, ${sistema})
    RETURNING id, ambiente, hostname, node_version, sistema,
              to_char(criado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS criado_em`;
  return registro;
}

module.exports = { bancoConfigurado, listarRegistros, criarRegistro };
