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

Com o Docker instalado, execute na pasta do projeto:

```sh
docker build -t docker-lab .
docker run --rm --name docker-lab -p 8080:3000 docker-lab
```

O primeiro comando cria a **imagem**. O segundo inicia um **contêiner** a partir dela. Abra [localhost:8080](http://localhost:8080) para acessar a aplicação. Para encerrar, pressione `Ctrl+C`.

## Rotas da API

| Rota | Método | Função |
| --- | --- | --- |
| [`/api/registros`](https://seminario-o2xb870r8-d3lt7s-projects.vercel.app/api/registros) | `GET` / `POST` | Lista os registros do Neon ou grava o ambiente atual. |
| [`/api/info`](https://seminario-o2xb870r8-d3lt7s-projects.vercel.app/api/info) | `GET` | Mostra os dados do servidor em JSON. |
| [`/api/build`](https://seminario-o2xb870r8-d3lt7s-projects.vercel.app/api/build) | `POST` / `GET` | Inicia a construção da imagem ou consulta um build pelo parâmetro `id`. |

Para consultar os dados, abra os links de `/api/info` e `/api/registros` no navegador. Para gerar a imagem, use o **Terminal Docker** do site. Ele envia a chave da apresentação e acompanha o build.

## Visualização das imagens geradas pelo docker
- https://github.com/d3lt7/seminarioWEB-DOCKER/actions/runs/47972013537

### OBS: ULTILIZEI CLAUDE PARA AJUDAR-ME NA IMPLEMENTACAO DO DOCKER E NA COMPLETUDE DO PROJETO
