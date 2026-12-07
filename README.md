# Docker Lab

Aplicação web simples, criada para um seminário acadêmico sobre Docker. A página mostra **informações reais do servidor Node.js** (status, versão do Node.js, sistema operacional e tempo de atividade), explica o que é Docker e lista os principais comandos.

Não há banco de dados, autenticação nem frameworks: apenas Node.js (módulos nativos), HTML, CSS e JavaScript.

## 1. Relato de implementação

O repositório recebido tinha problemas que impediam a execução:

- `Dockerfile`, `.dockerignore`, `.gitignore`, `public/index.html` e `Dockerfile.vercel` continham a linha `cat > arquivo <<'EOF'` (e o `EOF` final) dentro do próprio conteúdo. Ou seja, o comando de terminal foi salvo dentro dos arquivos. O Dockerfile, por exemplo, era inválido.
- `docker-lab` era um submódulo Git quebrado (sem `.gitmodules`) e foi removido.
- `Dockerfile.vercel` apontava para o runtime de contêiner da Vercel (beta). Foi removido para usar o runtime Node.js, que é o caminho padrão da plataforma.

O que foi feito:

- `server.js` reescrito: serve a página e a API `GET /api/info`, usando só módulos nativos.
- Front-end separado em `index.html`, `style.css` e `app.js`, com visual inspirado no Docker.
- `Dockerfile` corrigido e comentado.
- `package.json` criado (script `start` e versão do Node.js).
- `.vercelignore` criado para a Vercel não enviar o Dockerfile (veja a seção 7).
- README reescrito para corresponder aos arquivos.

## 2. Tecnologias

| Tecnologia | Uso |
|---|---|
| Node.js 22 | Servidor HTTP e API (módulos `http`, `fs`, `os`, `path`) |
| HTML, CSS e JavaScript | Interface (sem bibliotecas) |
| Docker | Empacotar e executar a aplicação em contêiner |
| Vercel | Publicação online (runtime Node.js) |

## 3. Estrutura dos arquivos

```
.
├── server.js        # Servidor Node.js: página + API /api/info
├── package.json     # Script "start" e versão do Node.js
├── Dockerfile       # Receita da imagem Docker (execução local)
├── .dockerignore    # Arquivos que não entram na imagem
├── .vercelignore    # Arquivos que não vão para a Vercel
├── .gitignore       # Arquivos ignorados pelo Git
└── public/
    ├── index.html   # Estrutura da página
    ├── style.css    # Visual
    └── app.js       # Consulta /api/info e atualiza a tela
```

## 4. Execução local (sem Docker)

Requer Node.js 22 ou superior.

```bash
node server.js
```

Abra `http://localhost:3000`. No GitHub Codespaces, abra a aba **Ports** e clique no link da porta 3000.

Para mudar a porta: `PORT=4000 node server.js`.

## 5. Execução com Docker

```bash
docker build -t docker-lab .
docker run -d --name docker-lab -p 8080:3000 docker-lab
```

Abra `http://localhost:8080` (no Codespaces, use a porta 8080 na aba **Ports**).

- `-d`: executa em segundo plano.
- `--name docker-lab`: nome do contêiner.
- `-p 8080:3000`: porta 8080 da máquina leva à porta 3000 do contêiner.

A página mostrará "Executando dentro de um contêiner Docker" e o sistema operacional da imagem (Alpine Linux), diferente do sistema da máquina. Esse contraste é o ponto central da demonstração.

Para encerrar:

```bash
docker stop docker-lab
docker rm docker-lab
```

## 6. O Dockerfile, linha por linha

| Instrução | O que faz |
|---|---|
| `FROM node:22-alpine` | Define a imagem base: Node.js 22 sobre Alpine Linux (pequena). |
| `WORKDIR /app` | Define `/app` como pasta de trabalho dentro do contêiner. |
| `COPY package.json server.js ./` | Copia o servidor para `/app`. |
| `COPY public ./public` | Copia o front-end para `/app/public`. |
| `ENV NODE_ENV=production PORT=3000 EXECUTION_ENV=docker` | Define variáveis de ambiente. `PORT` é a porta do servidor. `EXECUTION_ENV=docker` faz a página informar que está em contêiner. |
| `EXPOSE 3000` | Documenta a porta usada. Quem publica a porta é o `-p` do `docker run`. |
| `USER node` | Executa como usuário comum, não como root. |
| `CMD ["node", "server.js"]` | Comando que roda quando o contêiner inicia. |

O arquivo `.dockerignore` evita copiar `.git`, `node_modules`, `.env` e documentação para a imagem.

## 7. Publicação na Vercel

**Local x Vercel.** Estas são duas execuções diferentes:

| | Local com Docker | Vercel |
|---|---|---|
| Como roda | Contêiner criado pelo `Dockerfile` | Runtime Node.js da Vercel, executando o `server.js` |
| Usa o Dockerfile? | Sim | Não |
| Tempo de atividade | Desde que o contêiner iniciou | Desde que a instância da Function iniciou (pode reiniciar a qualquer momento) |
| A página informa | "Executando dentro de um contêiner Docker" | "Executando na Vercel (Function)" |

**Por que não usar o Dockerfile na Vercel?** A documentação oficial descreve um runtime de contêiner, mas ele está em **beta** e usa um arquivo próprio (`Dockerfile.vercel`). Como o projeto deve evitar configurações experimentais, a Vercel executa o `server.js` pelo runtime Node.js. O Dockerfile continua valendo para a demonstração local. O `.vercelignore` impede o envio do `Dockerfile`, porque a Vercel pode escolher o runtime de contêiner quando encontra um Dockerfile na raiz.

**Como a Vercel encontra o servidor.** A documentação diz que a Vercel procura um arquivo `server.js` na raiz e identifica o servidor pela chamada `server.listen()`. É o que o projeto faz. A porta passada ao `listen()` só vale localmente.

### Passo a passo

1. Envie o projeto ao GitHub (`git add .`, `git commit`, `git push`).
2. Acesse `https://vercel.com/new` e entre com o GitHub.
3. Importe o repositório `d3lt7/seminarioWEB-DOCKER`.
4. Mantenha as configurações padrão (sem Build Command e sem Output Directory).
5. Clique em **Deploy**.
6. Abra a URL gerada e confira que a página mostra "Executando na Vercel (Function)".

Alternativa pela linha de comando: `npx vercel` (preview) ou `npx vercel --prod`.

URL do deploy: _preencher após publicar._

## 8. Principais comandos Docker

| Comando | Função |
|---|---|
| `docker build -t docker-lab .` | Cria a imagem |
| `docker run -d --name docker-lab -p 8080:3000 docker-lab` | Inicia o contêiner |
| `docker ps` | Lista contêineres em execução |
| `docker images` | Lista imagens |
| `docker logs docker-lab` | Mostra os logs |
| `docker exec -it docker-lab sh` | Abre um terminal no contêiner |
| `docker stop docker-lab` | Para o contêiner |
| `docker rm docker-lab` | Remove o contêiner |
| `docker rmi docker-lab` | Remove a imagem |

## 9. Roteiro de apresentação (2 minutos)

1. **0:00 a 0:20, problema.** "Funciona na minha máquina" é um problema clássico. Docker empacota a aplicação com seu ambiente.
2. **0:20 a 0:45, conceitos.** Dockerfile é a receita, imagem é o pacote pronto, contêiner é a imagem em execução.
3. **0:45 a 1:15, demonstração local.** Rode `node server.js` e mostre a página (ambiente local, sistema Ubuntu). Pare o servidor.
4. **1:15 a 1:45, demonstração Docker.** Rode `docker build` e `docker run`. Abra a porta 8080 e mostre que o ambiente agora é "contêiner Docker" e o sistema é Alpine Linux. Clique em **Atualizar informações** para mostrar o uptime real.
5. **1:45 a 2:00, publicação.** Mostre a URL da Vercel e explique que lá roda o runtime Node.js, sem Docker. Feche com `docker stop` e `docker rm`.

## 10. Como foi testado

Testado no ambiente de desenvolvimento do projeto (Node.js 22, Ubuntu):

- `node server.js`: rotas `/`, `/style.css`, `/app.js` e `/api/info` respondem 200; rota inexistente e tentativa de acessar `/../server.js` respondem 404; `POST` responde 405.
- Variáveis `EXECUTION_ENV=docker` e `VERCEL=1` simuladas: a API retorna `ambiente` igual a `docker` e `vercel`.
- Navegador (Chromium automatizado, telas de 1280 e 390 px): a página carrega os dados reais da API, o botão atualiza o uptime, não há erros no console nem rolagem horizontal.

**Não testados nesse ambiente:** `docker build` e `docker run` (Docker indisponível) e o deploy na Vercel. Execute os passos das seções 5 e 7 para confirmar.

## 11. Referências oficiais

- Vercel, Node.js runtime: https://vercel.com/docs/functions/runtimes/node-js
- Vercel, deploy de servidor Node.js sem configuração: https://vercel.com/changelog/deploy-node-servers-with-zero-configuration
- Vercel, runtime de contêiner (beta): https://vercel.com/docs/functions/runtimes/container
- Vercel, suporte a Docker: https://vercel.com/guides/does-vercel-support-docker-deployments
- Docker, Dockerfile reference: https://docs.docker.com/reference/dockerfile/
- Docker, CLI reference: https://docs.docker.com/reference/cli/docker/
- Docker, Get started: https://docs.docker.com/get-started/
- Imagem oficial do Node.js: https://hub.docker.com/_/node
