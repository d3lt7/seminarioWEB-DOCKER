# 🐳 Docker Lab

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## 1. Sobre o projeto

O Docker Lab é uma aplicação acadêmica desenvolvida
para demonstrar a utilização prática do Docker
na conteinerização de aplicações web.

O sistema apresenta um dashboard que permite
visualizar informações reais do ambiente de execução,
como sistema operacional, versão do Node.js,
hostname e tempo de atividade do servidor.

A aplicação não possui dependências externas,
banco de dados ou sistema de autenticação.

## 2. Objetivos

- Demonstrar a construção de imagens Docker.
- Compreender o funcionamento dos contêineres.
- Padronizar ambientes de execução.
- Demonstrar o mapeamento de portas.
- Monitorar logs e informações do ambiente.
- Compreender o processo de deploy de aplicações.
- Comparar a execução nativa e conteinerizada.

## 3. Tecnologias utilizadas

| Tecnologia | Finalidade |
|------------|------------|
| Docker | Conteinerização da aplicação |
| Node.js | Servidor HTTP e API |
| HTML5 | Estrutura da interface |
| CSS3 | Estilização do dashboard |
| JavaScript | Comunicação com a API |
| Git | Controle de versão |
| GitHub | Hospedagem do código-fonte |
| Codespaces | Ambiente de desenvolvimento |
| Vercel | Plataforma de deploy |

## 4. Estrutura do projeto

```text
docker-lab/
├── public/
│   └── index.html
├── server.js
├── Dockerfile
├── Dockerfile.vercel
├── .dockerignore
├── .gitignore
└── README.md
```

### Responsabilidade dos arquivos

- `server.js`: servidor HTTP e endpoints da API.
- `public/index.html`: interface do dashboard.
- `Dockerfile`: construção da imagem Docker.
- `Dockerfile.vercel`: configuração de deploy.
- `.dockerignore`: exclusão de arquivos do build.
- `.gitignore`: exclusão de arquivos do versionamento.
- `README.md`: documentação do projeto.

## 5. Arquitetura da aplicação

```mermaid
flowchart TD
    A[Usuario] --> B[Navegador]
    B --> C[Servidor Node.js]
    C --> D[Interface Web]
    C --> E[API REST]
    E --> F[Informacoes do Ambiente]
    G[Dockerfile] --> H[Imagem Docker]
    H --> I[Container Docker]
    I --> C
```

A aplicação utiliza um servidor HTTP desenvolvido
com os módulos nativos do Node.js.

O servidor disponibiliza a interface web e os
endpoints responsáveis por fornecer informações
sobre o ambiente de execução.

O Docker permite empacotar o código-fonte e o
runtime em uma imagem distribuível.

## 6. Relato de implementação

### 6.1 Desenvolvimento do servidor

Inicialmente, foi desenvolvido um servidor HTTP
utilizando Node.js, sem a necessidade de frameworks
ou bibliotecas externas.

Foram utilizados os módulos:

- http: criação do servidor HTTP.
- fs: leitura dos arquivos.
- path: manipulação de caminhos.
- os: informações do sistema operacional.

O servidor foi configurado para utilizar a variável
de ambiente PORT, com valor padrão de 3000.

### 6.2 Desenvolvimento da interface

A interface foi construída utilizando HTML,
CSS e JavaScript.

O dashboard realiza requisições HTTP para a API
e atualiza as informações automaticamente
a cada cinco segundos.

As informações apresentadas são:

- Status do servidor.
- Ambiente de execução.
- Hostname.
- Sistema operacional.
- Versão do Node.js.
- Tempo de atividade.
- Resposta JSON da API.

### 6.3 Conteinerização

Foi elaborado um Dockerfile utilizando a imagem
Node.js 22 Alpine como base.

A escolha do Alpine Linux busca reduzir o tamanho
da imagem em comparação com bases mais completas.

O Dockerfile copia somente os arquivos necessários,
configura as variáveis de ambiente e define o
comando responsável pela inicialização do servidor.

### 6.4 Segurança

A aplicação foi configurada para executar com
um usuário sem privilégios de root.

Também foram adicionados os arquivos .gitignore
e .dockerignore para evitar o versionamento e
empacotamento de arquivos desnecessários.

Essa configuração reduz determinados riscos,
mas não substitui outras práticas de segurança.

### 6.5 Monitoramento

Foram implementados endpoints para consulta
da disponibilidade do servidor e das informações
do ambiente de execução.

Também foi configurado um HEALTHCHECK no Dockerfile,
permitindo verificar periodicamente a saúde
da aplicação durante a execução local com Docker.

## 7. Pré-requisitos

Para executar diretamente:

- Node.js instalado.
- Git instalado.

Para executar com Docker:

- Docker instalado e em funcionamento.
- Git instalado.

Verifique as instalações:

```bash
node --version
git --version
docker --version
docker info
```

Não é necessário executar npm install, pois
a aplicação utiliza apenas módulos nativos
do Node.js.

## 8. Execução sem Docker

Acesse a pasta do projeto:

```bash
cd docker-lab
```

Verifique a sintaxe do servidor:

```bash
node --check server.js
```

Inicie a aplicação:

```bash
node server.js
```

Resultado esperado:

```text
Docker Lab executando na porta 3000
```

Acesse:

http://localhost:3000

### GitHub Codespaces

Caso esteja utilizando o GitHub Codespaces:

1. Execute node server.js no terminal.
2. Acesse a aba PORTS.
3. Localize a porta 3000.
4. Clique em Open in Browser.

Para encerrar o servidor, pressione Ctrl + C.

A execução direta permite testar o sistema,
mas não representa uma execução conteinerizada.

## 9. Execução com Docker

### 9.1 Construir a imagem

```bash
docker build -t docker-lab .
```

O Docker interpreta as instruções presentes no
Dockerfile e constrói a imagem da aplicação.

### 9.2 Criar o contêiner

```bash
docker run -d --name docker-lab -p 8080:3000 docker-lab
```

### Explicação dos parâmetros

| Parâmetro | Finalidade |
|-----------|------------|
| docker run | Cria e executa um contêiner |
| -d | Executa em segundo plano |
| --name | Define o nome do contêiner |
| -p | Realiza o mapeamento de portas |
| 8080 | Porta da máquina hospedeira |
| 3000 | Porta interna do contêiner |
| docker-lab | Nome da imagem |

### 9.3 Acessar a aplicação

http://localhost:8080

No GitHub Codespaces, abra a porta 8080
através da aba PORTS.

### Fluxo de comunicação

```mermaid
flowchart LR
    A[Navegador] --> B[Porta 8080]
    B --> C[Container Docker]
    C --> D[Porta 3000]
    D --> E[Servidor Node.js]
```

## 10. Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | / | Interface principal |
| GET | /api/health | Disponibilidade do servidor |
| GET | /api/info | Informações do ambiente |

### Teste de disponibilidade

```bash
curl http://localhost:8080/api/health
```

Exemplo de resposta:

```json
{
    "status": "online",
    "uptime": 15.25
}
```

### Teste de informações

```bash
curl http://localhost:8080/api/info
```

Exemplo ilustrativo de resposta:

```json
{
    "hostname": "a12bc34def56",
    "platform": "linux",
    "architecture": "x64",
    "nodeVersion": "v22.x.x",
    "container": true,
    "uptime": 15
}
```

Os valores variam conforme o ambiente.

A propriedade container é definida a partir
da variável APP_CONTAINER configurada no Dockerfile.

Essa variável funciona como um marcador da
configuração, e não como uma verificação
independente do isolamento do contêiner.

## 11. Entendendo o Dockerfile

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY --chown=node:node server.js ./
COPY --chown=node:node public ./public

ENV NODE_ENV=production
ENV PORT=3000
ENV APP_CONTAINER=1

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s \
    CMD node -e "fetch('http://localhost:' + process.env.PORT + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
```

| Instrução | Finalidade |
|-----------|------------|
| FROM | Define a imagem base |
| WORKDIR | Define o diretório de trabalho |
| COPY | Copia os arquivos da aplicação |
| ENV | Configura variáveis de ambiente |
| USER | Define o usuário de execução |
| EXPOSE | Documenta a porta interna |
| HEALTHCHECK | Verifica a saúde da aplicação |
| CMD | Define o comando de inicialização |

A instrução EXPOSE não publica uma porta
automaticamente. O mapeamento é realizado
através do parâmetro -p do docker run.

## 12. Monitoramento

### Listar imagens

```bash
docker images
```

### Listar contêineres em execução

```bash
docker ps
```

### Listar todos os contêineres

```bash
docker ps -a
```

### Visualizar logs

```bash
docker logs docker-lab
```

### Acompanhar logs em tempo real

```bash
docker logs -f docker-lab
```

### Monitorar CPU e memória

```bash
docker stats docker-lab
```

### Inspecionar o contêiner

```bash
docker inspect docker-lab
```

### Verificar o estado de saúde

```bash
docker inspect --format='{{.State.Health.Status}}' docker-lab
```

### Acessar o terminal interno

```bash
docker exec -it docker-lab sh
```

Dentro do contêiner, execute:

```bash
ls -la
node --version
whoami
cat /etc/os-release
```

Esses comandos demonstram o ambiente de execução
interno da imagem, incluindo seus arquivos,
runtime, usuário e distribuição Linux.

Para sair:

```bash
exit
```

## 13. Gerenciamento de contêineres

### Parar

```bash
docker stop docker-lab
```

### Iniciar novamente

```bash
docker start docker-lab
```

### Reiniciar

```bash
docker restart docker-lab
```

### Remover

```bash
docker stop docker-lab
docker rm docker-lab
```

### Remover a imagem

```bash
docker rmi docker-lab
```

## 14. Atualização da aplicação

Após modificar o código-fonte, é necessário
reconstruir a imagem e recriar o contêiner.

```bash
docker stop docker-lab
docker rm docker-lab
docker build -t docker-lab .
docker run -d --name docker-lab -p 8080:3000 docker-lab
```

Isso acontece porque os arquivos da aplicação
foram incorporados à imagem durante o build.

## 15. Comparação dos ambientes

| Característica | Execução nativa | Docker |
|----------------|-----------------|--------|
| Node.js local | Necessário | Não necessário |
| Runtime | Instalado no ambiente | Incluído na imagem |
| Isolamento | Processo comum | Contêiner |
| Portabilidade | Depende do ambiente | Maior padronização |
| Porta externa | 3000 | 8080 |
| Monitoramento | Logs do processo | Ferramentas Docker |

A diferença entre as versões do Node.js
no ambiente local e na imagem demonstra
como o Docker permite definir o runtime
independentemente da instalação local.

## 16. Publicação no GitHub

Como o projeto está sendo desenvolvido no
GitHub Codespaces, o repositório já existe.

Verifique o repositório remoto:

```bash
git remote -v
```

Verifique as alterações:

```bash
git status
```

Adicione os arquivos:

```bash
git add .
```

Registre as alterações:

```bash
git commit -m "feat: implementacao do Docker Lab"
```

Envie para o GitHub:

```bash
git push origin main
```

O repositório deve estar público para permitir
a avaliação do código-fonte pelo professor.

## 17. Deploy na Vercel

A Vercel disponibiliza um runtime de contêineres
em beta, permitindo publicar aplicações HTTP
a partir de um Dockerfile.

Para utilizar essa configuração, mantenha
o arquivo Dockerfile.vercel na raiz da aplicação.

Caso ainda não exista, execute no terminal:

```bash
cp Dockerfile Dockerfile.vercel
```

### Passo a passo

1. Acesse https://vercel.com/new.
2. Conecte sua conta do GitHub.
3. Importe o repositório seminarioWEB-DOCKER.
4. Configure Root Directory como docker-lab,
   caso esta seja a pasta interna do repositório.
5. Confirme a utilização do runtime Container.
6. Verifique a disponibilidade do recurso no plano.
7. Clique em Deploy.
8. Acompanhe os logs de construção.
9. Teste a URL disponibilizada.

O servidor utiliza process.env.PORT para respeitar
a porta configurada pelo ambiente de execução.

Não é necessário configurar um build npm ou
um diretório de saída estático para esse deploy.

A execução na Vercel utiliza Functions e pode
escalar para zero quando não houver requisições.

Portanto, não equivale a manter um servidor
Docker permanentemente em execução.

Caso o runtime não esteja disponível, a demonstração
Docker deverá ser realizada localmente e a limitação
de deploy deverá ser informada.

### Link do deploy

A preencher após a publicação.

## 18. Plano de testes

| Teste | Resultado esperado |
|-------|--------------------|
| Executar Node.js | Servidor iniciado |
| Abrir interface | Dashboard carregado |
| Consultar API | JSON válido |
| Consultar Health Check | HTTP 200 |
| Construir imagem | Build concluído |
| Executar contêiner | Contêiner ativo |
| Verificar logs | Requisições registradas |
| Verificar usuário | Usuário node |
| Reiniciar contêiner | Servidor disponível |
| Publicar na Vercel | URL acessível |

### Evidências

Adicionar após a realização dos testes:

- Captura do dashboard.
- Captura do docker images.
- Captura do docker ps.
- Captura do docker logs.
- Captura do deploy na Vercel.

Não registrar como concluído um teste
que ainda não foi executado.

## 19. Aplicações do Docker no mercado

O Docker é utilizado em diferentes contextos
do desenvolvimento de software.

### Microsserviços

Permite empacotar e executar serviços
de forma independente.

### DevOps e CI/CD

Facilita a criação de ambientes padronizados
para testes, integração e entrega contínua.

### Computação em nuvem

Permite distribuir aplicações em ambientes
compatíveis com imagens de contêiner.

### Desenvolvimento de software

Reduz inconsistências relacionadas às versões
de runtimes, bibliotecas e configurações.

## 20. Vantagens e limitações

### Vantagens

- Padronização de ambientes.
- Portabilidade.
- Reprodutibilidade.
- Isolamento de processos.
- Facilidade de distribuição.
- Integração com CI/CD.

### Limitações

- Necessidade de conhecimento técnico.
- Gerenciamento de imagens e contêineres.
- Consumo de recursos computacionais.
- Necessidade de práticas de segurança.
- Diferenças entre arquiteturas e plataformas.

Contêineres compartilham o kernel do ambiente
hospedeiro e não são máquinas virtuais completas.

## 21. Roteiro de demonstração

1. Apresentar o problema de incompatibilidade
   entre ambientes.

2. Mostrar a estrutura do Dockerfile.

3. Construir a imagem Docker.

4. Executar o contêiner.

5. Acessar o dashboard.

6. Demonstrar os endpoints da API.

7. Apresentar os comandos de monitoramento.

8. Demonstrar a aplicação publicada,
   caso o deploy esteja concluído.

9. Relacionar o projeto com aplicações
   reais do Docker no mercado.

## 22. Conclusão

O desenvolvimento do Docker Lab permite
compreender, na prática, como a conteinerização
contribui para a padronização e distribuição
de aplicações.

A utilização do Docker possibilita empacotar
o código-fonte e seu ambiente de execução,
reduzindo inconsistências entre diferentes
ambientes de desenvolvimento e produção.

Entretanto, a conteinerização não elimina
a necessidade de monitoramento, segurança,
testes e planejamento da infraestrutura.

## 23. Referências

- https://docs.docker.com/
- https://docs.docker.com/reference/dockerfile/
- https://nodejs.org/docs/
- https://docs.github.com/
- https://vercel.com/kb/guide/docker
- https://vercel.com/changelog/deploy-a-container-from-a-plain-dockerfile

