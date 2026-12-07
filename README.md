# Docker Lab — Demonstração de conteinerização

Projeto acadêmico para apresentar Docker na prática. A aplicação HTTP usa Node.js sem dependências externas e exibe informações reais do processo, além de um teste de saúde. Não exige cadastro ou senha.

## 1. Relato de implementação

A solução foi estruturada em três partes: servidor HTTP (`server.js`), interface (`public/index.html`) e empacotamento (`Dockerfile`). O servidor disponibiliza `/`, `/api/status` e `/health`. O Dockerfile utiliza a imagem base Node.js 22 Alpine, copia somente os arquivos necessários e executa o processo como usuário não root. A configuração `vercel.json` seleciona explicitamente o runtime de contêiner da Vercel.

A escolha de Node.js sem bibliotecas adicionais reduz a complexidade da demonstração. A imagem contém o runtime e os arquivos da aplicação, evitando depender do Node instalado na máquina do usuário. Contêineres compartilham o kernel do ambiente hospedeiro; não são máquinas virtuais completas.

A interface consulta a API de verdade. A variável `APP_CONTAINER` é um marcador da configuração da imagem, não uma prova independente de isolamento. O tempo exibido é o do processo atual e pode reiniciar na nuvem. Os comandos mostrados são exemplos para executar no terminal, não uma simulação de execução.

## 2. Estrutura

```text
Dockerfile
vercel.json
.dockerignore
.gitignore
server.js
public/index.html
README.md
```

## 3. Pré-requisitos

Instale Git e Docker (Docker Desktop no Windows ou Docker Engine no Linux). No Windows, inicie o Docker Desktop com contêineres Linux. No Linux, use `sudo` nos comandos Docker caso seu usuário não tenha permissão. Confira:

```bash
docker --version
docker info
git --version
```

## 4. Executar localmente

Abra o terminal na pasta deste projeto:

```bash
docker build -t docker-lab .
docker run -d --name docker-lab -p 8080:3000 docker-lab
```

Abra http://localhost:8080 no navegador. O ponto no comando build indica o contexto atual; `-t` nomeia a imagem; `-d` roda em segundo plano; `--name` nomeia o contêiner; `-p 8080:3000` encaminha a porta 8080 do host para a 3000 do contêiner.

```bash
docker images
docker ps
docker logs docker-lab
docker inspect docker-lab
curl http://localhost:8080/health
```

No PowerShell, use `curl.exe` se necessário. Esperado: HTTP 200 e `{"status":"ok"}`. Abra `/api/status` para verificar informações do processo. Para mostrar o isolamento de arquivos: `docker exec docker-lab ls -la /app`.

Para parar, reiniciar e remover:

```bash
docker stop docker-lab
docker start docker-lab
docker rm -f docker-lab
```

Remover o contêiner não remove a imagem. Se a porta 8080 estiver ocupada, use `-p 8081:3000`. Se o nome estiver em uso, remova apenas o contêiner anterior deste projeto ou escolha outro nome. Para testar sem Docker (Node 22 instalado), execute `node server.js` e abra http://localhost:3000; isso não equivale à execução conteinerizada.

## 5. Dockerfile explicado

| Instrução | Função |
|---|---|
| FROM | Imagem base com Node.js e Alpine Linux |
| WORKDIR | Define a pasta de trabalho |
| COPY | Copia os arquivos necessários |
| ENV | Define configuração do processo |
| USER | Evita executar como root |
| EXPOSE | Documenta a porta interna; não publica a porta sozinho |
| CMD | Define o comando padrão do contêiner |

## 6. Publicação no GitHub

Crie um repositório público vazio chamado `docker-lab` em https://github.com/new (não inicialize com README). Na pasta extraída:

```bash
git init
git add .
git commit -m "Implementa demonstracao Docker Lab"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/docker-lab.git
git push -u origin main
```

Substitua SEU-USUARIO pelo seu login. Se Git solicitar identidade, configure `git config user.name "Seu Nome"` e `git config user.email "Seu email"`. Autentique-se pelo navegador ou gerenciador de credenciais. Não coloque tokens no código.

## 7. Deploy na Vercel com Docker

1. Entre em https://vercel.com/new usando sua conta GitHub.
2. Importe `docker-lab` e selecione a raiz do projeto.
3. Confirme o preset Container (o `vercel.json` já o define). Não configure build npm nem diretório de saída estático.
4. Em Environment Variables, configure `PORT` com valor `3000` para Production e Preview, caso a plataforma utilize a porta padrão 80. O Dockerfile também define 3000.
5. Confira a disponibilidade do runtime beta e as condições do seu plano. Clique em Deploy.
6. Nos logs de build, confirme que o Dockerfile foi construído. Abra a URL pública e teste `/health` e `/api/status`.
7. Caso seja necessário, desative a proteção de acesso à URL de produção conforme as opções permitidas pela conta para o professor testar sem login.

A Vercel suporta Dockerfile na raiz com preset Container desde 27/10/2026. O runtime é beta e funciona sobre Vercel Functions; não equivale a manter uma VM ou um Docker Compose permanentemente ativo. Confira a cobrança e disponibilidade antes de publicar. Se o recurso não estiver habilitado, não apresente um deploy estático como Docker: demonstre localmente e informe a limitação ao professor.

## 8. Roteiro de apresentação (2 minutos)

- 0:00–0:25 — Problema: diferenças de ambiente causam falhas entre desenvolvimento e produção.
- 0:25–0:55 — Mostre o Dockerfile: runtime, código, porta e comando inicial.
- 0:55–1:25 — Mostre `docker images`, `docker ps`, a página local e teste `/health`.
- 1:25–1:45 — Mostre `docker logs docker-lab` após o teste e explique rastreabilidade.
- 1:45–2:00 — Mostre a URL publicada e conclua: portabilidade, consistência e integração com CI/CD. Docker não elimina a necessidade de segurança, configuração e monitoramento.

## 9. Evidências e entrega

Preencha depois de executar: URL do GitHub, URL de produção da Vercel, captura de `docker ps`, captura dos logs de build da Vercel e resultado do teste HTTP. Não há usuário de teste: a aplicação é pública e somente leitura.

Validação realizada na preparação: servidor Node.js executado diretamente e endpoints verificados. Build Docker e deploy Vercel ainda precisam ser executados em ambiente com Docker e conta autorizada.

## Referências

- https://docs.docker.com/build/concepts/dockerfile/
- https://docs.docker.com/engine/network/port-publishing/
- https://vercel.com/changelog/deploy-a-container-from-a-plain-dockerfile
- https://vercel.com/kb/guide/does-vercel-support-docker-deployments
