# Docker Lab

Demonstração de Docker com uma aplicação Node.js. Pelo navegador, você pode construir uma imagem do projeto e consultar os dados do servidor publicado na Vercel.

## Documentação - Relato de implementação

A interface foi desenvolvida em HTML, CSS e JavaScript. O servidor Node.js atende a página e expõe a rota `/api/info`, que mostra dados reais do processo, como a versão do Node.js e o tempo de atividade.

Para executar a aplicação com a mesma versão do Node.js no computador e na Vercel, o `Dockerfile` usa a imagem `node:22-alpine`, instala as dependências com `npm ci` e inicia o `server.js` como usuário sem privilégios de administrador.

Na demonstração pelo navegador, o terminal da página envia o pedido à rota `/api/build`. O servidor aciona o workflow `docker-image.yml` no GitHub Actions e consulta o andamento para exibir o resultado na página. Os registros de ambiente ficam no PostgreSQL da Neon e continuam disponíveis após o reinício do contêiner.

## Testar no navegador

1. Abra o [Docker Lab](https://seminario-delta.vercel.app) e acesse **Terminal Docker**.
2. Em **Chave da apresentação**, digite `renan`.
3. No campo **Comando**, digite o comando abaixo e clique em **Executar**.

```sh
docker build -t docker-lab .
```

O GitHub Actions usa o `Dockerfile` para construir a imagem. Ao concluir, o site mostra o nome `docker-lab:latest`, o ID e o tamanho da imagem.

O botão **Consultar API** mostra os dados do servidor em execução na Vercel. Com o banco Neon configurado, **Registrar este ambiente** salva esses dados no PostgreSQL.

## Rodar no computador

A **imagem** empacota o código do site, o Node.js e as dependências. Se você já carregou a imagem do GitHub Actions, execute `docker images docker-lab` para ver a tag e o ID. Para construir a imagem a partir do código, execute `docker build -t docker-lab .` na pasta do projeto.

Na primeira execução, crie e inicie um **contêiner** a partir dessa imagem:

```sh
docker run -d --name docker-lab-demo -p 127.0.0.1:8080:3000 docker-lab:latest
```

Abra [localhost:8080](http://localhost:8080). Você vê o mesmo site porque o contêiner executa uma cópia da aplicação no seu computador. O navegador acessa a porta 8080, e o Docker encaminha a requisição ao Node.js na porta 3000 do contêiner. A versão publicada na Vercel roda separadamente.

### Demonstração para o professor

1. Com o site local aberto, execute `docker ps --filter name=docker-lab-demo` e mostre o contêiner em execução.
2. Execute `docker stop docker-lab-demo` e atualize a página. O site local deixa de responder. Use `docker images docker-lab` para mostrar que a imagem continua disponível.
3. Execute `docker start docker-lab-demo` e atualize a página novamente. O mesmo contêiner volta a servir o site usando a mesma imagem, sem precisar de outro build.

## Rotas da API

| Rota | Método | Função |
| --- | --- | --- |
| [`/api/registros`](https://seminario-o2xb870r8-d3lt7s-projects.vercel.app/api/registros) | `GET` / `POST` | Lista os registros do Neon ou grava o ambiente atual. |
| [`/api/info`](https://seminario-o2xb870r8-d3lt7s-projects.vercel.app/api/info) | `GET` | Mostra os dados do servidor em JSON. |
| [`/api/build`](https://seminario-o2xb870r8-d3lt7s-projects.vercel.app/api/build) | `POST` / `GET` | Inicia a construção da imagem ou consulta um build pelo parâmetro `id`. |

Para consultar os dados, abra os links de `/api/info` e `/api/registros` no navegador. Para gerar a imagem, use o **Terminal Docker** do site. Ele envia a chave da apresentação e acompanha o build.

## Referências

- Docker. [Dockerfile reference](https://docs.docker.com/reference/dockerfile/) — instruções usadas para construir a imagem.
- Docker. [docker container run](https://docs.docker.com/reference/cli/docker/container/run/) — execução do contêiner e publicação de portas.
- GitHub. [Workflows](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows) — automação da construção da imagem com GitHub Actions.
- Vercel. [Container Runtime](https://vercel.com/docs/functions/runtimes/container) — publicação da aplicação conteinerizada.
- Neon. [Connect from any application](https://neon.com/docs/connect/connect-from-any-app) — conexão da aplicação com o PostgreSQL.

## Visualização das imagens geradas pelo docker
- https://github.com/d3lt7/seminarioWEB-DOCKER/actions/runs/47972013537

### OBS: ULTILIZEI CLAUDE PARA AJUDAR-ME NA IMPLEMENTACAO DO DOCKER E NA COMPLETUDE DO PROJETO
