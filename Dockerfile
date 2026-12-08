COPY api/build.js ./api/build.js
# Imagem base: Node.js 22 sobre Alpine Linux (pequena e oficial)
FROM node:22-alpine

# Pasta de trabalho dentro do contêiner
WORKDIR /app

# Instala as dependências primeiro: o Docker reaproveita essa camada
# em cache enquanto package.json e package-lock.json não mudarem
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copia o código da aplicação (o .dockerignore remove o resto)
COPY server.js ./
COPY lib ./lib
COPY public ./public

# Evidência de build: criado na imagem, não existe no código-fonte.
RUN mkdir -p /opt/docker-lab && printf "docker-lab-oci-v1\n" > /opt/docker-lab/image-build && chmod 444 /opt/docker-lab/image-build

# Variáveis de ambiente: a aplicação usa estas informações
# (DATABASE_URL não fica na imagem: é informada ao executar o contêiner)
ENV NODE_ENV=production \
    PORT=3000

# Documenta a porta usada pela aplicação
EXPOSE 3000

# Executa como usuário comum (mais seguro do que root)
USER node

# Comando executado quando o contêiner inicia
CMD ["node", "server.js"]
