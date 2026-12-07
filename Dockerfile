# Imagem base: Node.js 22 sobre Alpine Linux (pequena e oficial)
FROM node:22-alpine

# Pasta de trabalho dentro do contêiner
WORKDIR /app

# Copia apenas o necessário (o .dockerignore remove o resto)
COPY package.json server.js ./
COPY public ./public

# Variáveis de ambiente: a aplicação usa estas informações
ENV NODE_ENV=production \
    PORT=3000 \
    EXECUTION_ENV=docker

# Documenta a porta usada pela aplicação
EXPOSE 3000

# Executa como usuário comum (mais seguro do que root)
USER node

# Comando executado quando o contêiner inicia
CMD ["node", "server.js"]
