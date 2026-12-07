# Docker Lab

Aplicação web simples, criada para um seminário acadêmico sobre Docker. A página mostra **informações reais do servidor Node.js** (status, versão do Node.js, sistema operacional e tempo de atividade), explica o que é Docker, lista os principais comandos e grava registros em um **banco PostgreSQL da Neon**.

Não há autenticação nem frameworks: apenas Node.js, HTML, CSS, JavaScript e um driver de banco de dados.

## 1. Relato de implementação

O repositório recebido tinha problemas que impediam a execução:

- `Dockerfile`, `.dockerignore`, `.gitignore`, `public/index.html` e `Dockerfile.vercel` continham a linha `cat > arquivo <<'EOF'` (e o `EOF` final) dentro do próprio conteúdo. O comando de terminal foi salvo dentro dos arquivos, e o Dockerfile era inválido por isso.
- `docker-lab` era um submódulo Git quebrado (sem `.gitmodules`) e foi removido.
- `Dockerfile.vercel` apontava para o runtime de contêiner da Vercel (beta). Foi removido para usar o runtime Node.js.

O que foi feito:

- `server.js` reescrito para a execução local e com Docker: serve a página e a API, usando só módulos nativos.
- Pasta `api/` criada para a Vercel (Vercel Functions). A lógica da API fica em `lib/servidor.js`, compartilhada com o `server.js`.
- `lib/db.js` criado: acesso ao banco Neon com o driver oficial `@neondatabase/serverless`.
- Front-end separado em `index.html`, `style.css` e `app.js`, com visual inspirado no Docker.
- `Dockerfile` corrigido, comentado e com instalação das dependências.
- `package.json` e `package-lock.json` criados.
- `.vercelignore` e `vercel.json` criados para a publicação na Vercel (veja a seção 8).

### Como o banco funciona

A tabela `registros` é criada automaticamente na primeira consulta (`CREATE TABLE IF NOT EXISTS`). O botão **Registrar este ambiente** grava uma linha com ambiente (local, Docker ou Vercel), hostname, versão do Node.js e sistema operacional. Quem preenche esses dados é o servidor, não o navegador. Todas as consultas usam parâmetros, o que evita SQL Injection.

Se `DATABASE_URL` não estiver definida, o servidor continua funcionando e a página avisa que o banco não está configurado.

## 2. Tecnologias

| Tecnologia | Uso |
|---|---|
| Node.js 22 | Servidor HTTP e API (módulos `http`, `fs`, `os`, `path`) |
| `@neondatabase/serverless` | Driver oficial da Neon (consultas por HTTPS) |
| PostgreSQL (Neon) | Banco de dados na nuvem |
| HTML, CSS e JavaScript | Interface (sem bibliotecas) |
| Docker | Empacotar e executar a aplicação em contêiner |
| Vercel | Publicação online (runtime Node.js) |

## 3. Estrutura dos arquivos

```
.
├── server.js           # Servidor Node.js para uso local e Docker (página + APIs)
├── api/
│   ├── info.js         # Vercel Function: GET /api/info
│   └── registros.js    # Vercel Function: GET e POST /api/registros
├── lib/
│   ├── servidor.js     # Lógica da API, compartilhada por server.js e api/
│   └── db.js           # Conexão e consultas ao banco Neon
├── public/
│   ├── index.html      # Estrutura da página
│   ├── style.css       # Visual
│   └── app.js          # Consulta as APIs e atualiza a tela
├── package.json        # Dependência, script "start" e versão do Node.js
├── package-lock.json   # Versões exatas das dependências
├── Dockerfile          # Receita da imagem Docker (execução local)
├── .dockerignore       # Arquivos que não entram na imagem
├── vercel.json         # Pasta dos arquivos estáticos na Vercel (public)
├── .vercelignore       # Arquivos que não vão para a Vercel
├── .gitignore          # Arquivos ignorados pelo Git
└── .env.example        # Modelo do arquivo .env (sem segredos)
```

### APIs

| Rota | Função |
|---|---|
| `GET /api/info` | Status, versão do Node.js, sistema operacional, uptime e ambiente |
| `GET /api/registros` | Total de registros e os 10 mais recentes (banco) |
| `POST /api/registros` | Grava o ambiente atual no banco |

## 4. Criar o banco na Neon

1. Crie uma conta em `https://neon.com` e um projeto (o console fica em `https://console.neon.tech`).
2. No console, clique em **Connect** e copie a **connection string** (começa com `postgresql://`).
3. No projeto, copie `.env.example` para `.env` e cole a string:

```bash
cp .env.example .env
```

```
DATABASE_URL=postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require
```

Não use aspas e **nunca envie o `.env` ao GitHub** (ele já está no `.gitignore`).

## 5. Execução local (sem Docker)

Requer Node.js 22 ou superior.

```bash
npm install
node server.js
```

O `server.js` lê o `.env` automaticamente. Abra `http://localhost:3000`. No GitHub Codespaces, abra a aba **Ports** e clique no link da porta 3000.

Sem `.env`, a página funciona normalmente e mostra "Banco não configurado".

## 6. Execução com Docker

```bash
docker build -t docker-lab .
docker run -d --name docker-lab -p 8080:3000 docker-lab
```

Com esses dois comandos, a página abre em `http://localhost:8080`, mas sem banco. Para ligar o banco, passe o `.env` ao contêiner:

```bash
docker run -d --name docker-lab -p 8080:3000 --env-file .env docker-lab
```

- `-d`: executa em segundo plano.
- `--name docker-lab`: nome do contêiner.
- `-p 8080:3000`: porta 8080 da máquina leva à porta 3000 do contêiner.
- `--env-file .env`: entrega `DATABASE_URL` ao contêiner. O `.env` não é copiado para a imagem, por segurança.

No Codespaces, use a porta 8080 na aba **Ports**. O contêiner precisa de acesso à internet para falar com a Neon.

A página mostrará "Executando dentro de um contêiner Docker" e o sistema operacional da imagem (Alpine Linux), diferente do sistema da máquina.

Para encerrar:

```bash
docker stop docker-lab
docker rm docker-lab
```

## 7. O Dockerfile, linha por linha

| Instrução | O que faz |
|---|---|
| `FROM node:22-alpine` | Define a imagem base: Node.js 22 sobre Alpine Linux (pequena). |
| `WORKDIR /app` | Define `/app` como pasta de trabalho dentro do contêiner. |
| `COPY package.json package-lock.json ./` | Copia a lista de dependências. Fica antes do código para o Docker reaproveitar o cache. |
| `RUN npm ci --omit=dev` | Instala exatamente as versões do `package-lock.json`, sem dependências de desenvolvimento. |
| `COPY server.js ./` | Copia o servidor. |
| `COPY lib ./lib` | Copia a lógica da API e o módulo do banco. |
| `COPY public ./public` | Copia o front-end. A pasta `api/` não é copiada porque só a Vercel a usa. |
| `ENV NODE_ENV=production PORT=3000 EXECUTION_ENV=docker` | Define variáveis de ambiente. `EXECUTION_ENV=docker` faz a página informar que está em contêiner. |
| `EXPOSE 3000` | Documenta a porta usada. Quem publica a porta é o `-p` do `docker run`. |
| `USER node` | Executa como usuário comum, não como root. |
| `CMD ["node", "server.js"]` | Comando que roda quando o contêiner inicia. |

O `.dockerignore` evita copiar `.git`, `node_modules`, `.env` e documentação para a imagem. Só o que o `COPY` pede entra na imagem.

## 8. Publicação na Vercel com Neon

**Local x Vercel.** Estas são duas execuções diferentes:

| | Local com Docker | Vercel |
|---|---|---|
| Como roda | Contêiner criado pelo `Dockerfile`, executando `server.js` | Vercel Functions (pasta `api/`) e arquivos estáticos (pasta `public/`) |
| Usa o Dockerfile? | Sim | Não |
| Banco | `DATABASE_URL` vinda do `--env-file .env` | `DATABASE_URL` configurada no projeto da Vercel |
| Tempo de atividade | Desde que o contêiner iniciou | Desde que a instância da Function iniciou (pode reiniciar a qualquer momento) |
| A página informa | "Executando dentro de um contêiner Docker" | "Executando na Vercel (Function)" |

**Como funciona na Vercel.** A Vercel cria uma Function para cada arquivo da pasta `api/` (`/api/info` e `/api/registros`) e serve a pasta `public/` como site estático. O `vercel.json` só indica `public` como pasta de saída. As Functions usam o mesmo código do `server.js` (`lib/servidor.js`), então a página se comporta igual nos dois ambientes. O `server.js` não é usado na Vercel.

**Por que não usar o Dockerfile na Vercel?** A documentação oficial descreve um runtime de contêiner, mas ele está em **beta** e usa um arquivo próprio (`Dockerfile.vercel`). Como o projeto deve evitar configurações experimentais, a Vercel usa o runtime Node.js padrão. O `.vercelignore` impede o envio do `Dockerfile`, porque a Vercel pode escolher o runtime de contêiner quando encontra um Dockerfile na raiz.

### Passo a passo

1. Crie o banco na Neon (seção 4).
2. Envie o projeto ao GitHub (`git add .`, `git commit`, `git push`). Confira que o `.env` não foi enviado.
3. Acesse `https://vercel.com/new` e entre com o GitHub.
4. Importe o repositório `d3lt7/seminarioWEB-DOCKER`.
5. Antes de publicar, abra **Environment Variables** e crie `DATABASE_URL` com a connection string da Neon (marque Production e Preview).
6. Em **Framework Preset**, deixe **Other**. Não preencha Build Command nem Output Directory (o `vercel.json` já cuida disso) e clique em **Deploy**.
7. Abra a URL gerada. A seção do banco deve mostrar "Conectado ao banco de dados Neon".

Alternativa: a integração da Neon no Marketplace da Vercel (`https://vercel.com/marketplace/neon`) cria o banco e injeta `DATABASE_URL` no projeto automaticamente. Nesse caso, para usar o mesmo banco localmente, copie a string pelo console da Neon ou rode `vercel env pull`.

Alternativa pela linha de comando: `npx vercel env add DATABASE_URL` e `npx vercel --prod`.

Se `DATABASE_URL` for criada depois do primeiro deploy, faça um novo deploy (Redeploy) para ela valer.

**Se a página mostrar "Offline" na Vercel:** abra `https://SEU-PROJETO.vercel.app/api/info` no navegador. Se vier um JSON, é só atualizar a página. Se vier 404, abra o deploy no painel da Vercel e confira em **Functions** (ou nos **Build Logs**) se `api/info` e `api/registros` aparecem na lista, e confirme que o repositório enviado contém a pasta `api/`.

URL do deploy: _preencher após publicar._

### Cuidados

- Qualquer pessoa com a URL pode clicar em **Registrar este ambiente**. Para um seminário isso é aceitável, mas o projeto não tem autenticação.
- Use o mesmo banco no Docker e na Vercel durante a apresentação: as linhas dos dois ambientes aparecem na mesma tabela.

## 9. Principais comandos Docker

| Comando | Função |
|---|---|
| `docker build -t docker-lab .` | Cria a imagem |
| `docker run -d --name docker-lab -p 8080:3000 docker-lab` | Inicia o contêiner |
| `docker run -d --name docker-lab -p 8080:3000 --env-file .env docker-lab` | Inicia o contêiner com o banco |
| `docker ps` | Lista contêineres em execução |
| `docker images` | Lista imagens |
| `docker logs docker-lab` | Mostra os logs |
| `docker exec -it docker-lab sh` | Abre um terminal no contêiner |
| `docker stop docker-lab` | Para o contêiner |
| `docker rm docker-lab` | Remove o contêiner |
| `docker rmi docker-lab` | Remove a imagem |

## 10. Roteiro de apresentação (2 minutos)

1. **0:00 a 0:20, problema.** "Funciona na minha máquina" é um problema clássico. Docker empacota a aplicação com seu ambiente.
2. **0:20 a 0:45, conceitos.** Dockerfile é a receita, imagem é o pacote pronto, contêiner é a imagem em execução.
3. **0:45 a 1:15, demonstração Docker.** Rode `docker build` e `docker run --env-file .env`. Abra a porta 8080, mostre o ambiente "contêiner Docker" e o sistema Alpine Linux. Clique em **Registrar este ambiente**.
4. **1:15 a 1:45, Vercel e banco.** Abra a URL da Vercel, mostre "Executando na Vercel" e clique em **Registrar este ambiente**. A tabela mostra as linhas do Docker e da Vercel, no mesmo banco Neon.
5. **1:45 a 2:00, encerramento.** O código é o mesmo nos dois ambientes; o que muda é onde ele roda. Feche com `docker stop` e `docker rm`.

## 11. Como foi testado

Testado no ambiente de desenvolvimento do projeto (Node.js 22, Ubuntu):

- Servidor: `/`, `/style.css`, `/app.js` e `/api/info` respondem 200; rota inexistente e `/../server.js` respondem 404; método não permitido responde 405.
- Variáveis `EXECUTION_ENV=docker` e `VERCEL=1` simuladas: a API informa o ambiente correto.
- Instalação limpa com `npm ci --omit=dev` (a mesma do Dockerfile) e leitura automática do `.env`.
- Banco: criação da tabela, gravação, listagem e contagem; sem `DATABASE_URL` a API responde 503; com banco inacessível responde 502 sem expor detalhes.
- Vercel: o comando oficial `vercel build` (CLI 68.7.0), executado localmente, gerou as Functions `api/info` e `api/registros` (runtime `nodejs22.x`, com `lib/` e o driver do banco incluídos) e os arquivos estáticos de `public/`. As Functions geradas foram executadas localmente com `VERCEL=1` e a página consultou a API com sucesso.
- Navegador (Chromium automatizado): a página carrega os dados, o botão atualiza o uptime, o registro aparece na tabela, sem erros no console nem rolagem horizontal.

**Limitações dos testes.** O ambiente de teste não tinha acesso à Neon, então as consultas foram executadas contra um endpoint que imita a API HTTP da Neon, usando um PostgreSQL local (PGlite). Isso valida o SQL e o fluxo da aplicação, mas **não foi testado contra uma conta Neon real**. Também **não foram testados** `docker build`/`docker run` (Docker indisponível) nem o deploy real na conta da Vercel (o `vercel build` local não publica nada). Execute os passos das seções 4, 6 e 8 para confirmar.

## 12. Referências oficiais

- Neon, driver serverless: https://neon.com/docs/serverless/serverless-driver
- Neon, integração gerenciada pela Vercel: https://neon.com/docs/guides/vercel-managed-integration
- Neon, integração com projeto existente: https://neon.com/docs/guides/neon-managed-vercel-integration
- Vercel, Node.js runtime: https://vercel.com/docs/functions/runtimes/node-js
- Vercel, runtime de contêiner (beta): https://vercel.com/docs/functions/runtimes/container
- Vercel, suporte a Docker: https://vercel.com/guides/does-vercel-support-docker-deployments
- Docker, Dockerfile reference: https://docs.docker.com/reference/dockerfile/
- Docker, CLI reference: https://docs.docker.com/reference/cli/docker/
- Docker, Get started: https://docs.docker.com/get-started/
- Imagem oficial do Node.js: https://hub.docker.com/_/node
