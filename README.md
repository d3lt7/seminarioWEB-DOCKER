# Docker Lab — seminário acadêmico

Aplicação web Node.js, HTML, CSS e JavaScript que mostra dados reais do processo e registra ambientes no PostgreSQL da Neon. O mesmo servidor `server.js` atende a página e a API em todas as modalidades. Na Vercel, o preset **Container** constrói uma imagem OCI a partir do Dockerfile e encaminha o tráfego ao servidor HTTP; não há rotas serverless Node.js independentes.

## 1. Estrutura

- `Dockerfile`: Node.js 22 Alpine, instalação reprodutível via `npm ci`, usuário não root, porta 3000 e marca de build.
- `server.js`: servidor HTTP, arquivos estáticos, API e health check.
- `lib/servidor.js`: informações do processo e rotas de registros.
- `lib/db.js`: integração com Neon; dependência carregada somente quando necessário.
- `public/`: interface original do seminário.
- `vercel.json`: força o preset `container`.

## 2. Executar no Linux com Docker

Na raiz do projeto:

```sh
docker build -t docker-lab .
docker run --rm --name docker-lab -p 8080:3000 docker-lab
```

Abra http://localhost:8080. Em outro terminal:

```sh
docker ps
docker images
docker logs docker-lab
docker exec docker-lab cat /etc/os-release
docker exec docker-lab cat /opt/docker-lab/image-build
curl http://localhost:8080/health
curl http://localhost:8080/api/info
```

Para gravar registros, crie um `.env` local com a string de conexão Neon (nunca publique a senha):

```dotenv
DATABASE_URL=postgresql://USUARIO:SENHA@HOST/BANCO?sslmode=require
```

Pare o contêiner (`Ctrl+C` ou `docker stop docker-lab`) e inicie novamente:

```sh
docker run --rm --name docker-lab -p 8080:3000 --env-file .env docker-lab
```

O sistema cria automaticamente a tabela `registros` na primeira consulta. Sem o banco, a página e o health check continuam funcionando, e o botão de registros fica desativado. Não são gerados dados falsos.

## 3. Publicar na Vercel (contêiner real)

1. Atualize o repositório GitHub com os arquivos desta versão. Remova também as antigas rotas em `api/` e o `db.js` duplicado. Não mantenha um antigo `.vercelignore` que exclua o Dockerfile.
2. No painel Vercel, abra o projeto, em Settings → Build and Deployment selecione o Framework Preset **Container** (o `vercel.json` também força esse preset). Use a raiz do repositório. Desative overrides antigos de Build Command, Install Command e Output Directory.
3. Em Settings → Environment Variables, adicione `PORT` com valor `3000` para Production e Preview. A Vercel usa porta 80 por padrão, por isso a configuração explícita é importante.
4. Adicione `DATABASE_URL` com a conexão do seu banco Neon (opcional para a demonstração de contêiner). Garanta que a exposição automática das variáveis de ambiente do sistema esteja habilitada, para a interface reconhecer `VERCEL=1`.
5. Faça um novo deploy. Alternativamente, após instalar ou usar a versão atual da CLI:

```sh
npx vercel@latest link
npx vercel@latest project update --framework container --yes
npx vercel@latest --prod
```

A CLI não substitui a necessidade de configurar `PORT=3000` no projeto. O runtime está em beta em todos os planos, sujeito a limites e cobrança de compute. Consulte a documentação oficial: https://vercel.com/docs/functions/runtimes/container

## 4. Validar a publicação

- Build Logs: confirme a construção da imagem pelo Dockerfile e seu envio ao Vercel Container Registry. Não considere um build convencional de Node.js como confirmação.
- Abra `https://SEU-PROJETO.vercel.app/health` e verifique a resposta `{"status":"ok"}`.
- Abra `https://SEU-PROJETO.vercel.app/api/info`. Espera-se `ambiente: "vercel-docker"`, `marcaDaImagem: "docker-lab-oci-v1"`, `plataformaVercel: true`, sistema Alpine Linux e porta 3000. A marca é um arquivo criado na imagem, não prova independente de isolamento; a confirmação vem também dos logs e do preset Container.
- Se `ambiente` for `docker` com a marca presente, verifique a exposição de `VERCEL=1`. Se a marca estiver ausente, investigue o runtime selecionado.
- Se o banco estiver configurado, clique em **Registrar este ambiente** e confira os dados reais gravados. Registros antigos com ambiente `vercel` continuam aparecendo como Vercel sem marca.

A instância pode escalar a zero e reiniciar; hostname e uptime podem mudar. A Vercel executa uma imagem OCI gerenciada, não disponibiliza o daemon Docker público nem oferece `docker exec` no servidor remoto. Os comandos Docker são demonstrados no computador local, enquanto o site publicado mostra os dados da imagem em execução.

## 5. Roteiro de demonstração

1. Mostre o Dockerfile e explique imagem, contêiner e porta.
2. Execute `docker build` e `docker run` no computador e abra o site local.
3. Mostre `docker ps` e o arquivo `/etc/os-release` dentro do contêiner.
4. Abra o site na Vercel e compare as informações com as da execução local. Mostre os logs do build da imagem no painel.
5. Se Neon estiver configurado, registre os dois ambientes e mostre a tabela compartilhada. Explique que a persistência é externa ao contêiner.

## 6. Executar diretamente com Node.js (sem contêiner)

```sh
npm ci
npm start
```

Abra http://localhost:3000. A API não deve mostrar a marca da imagem. Esse modo é útil para desenvolvimento, não substitui o deploy conteinerizado.
