const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {

    console.log(new Date().toISOString(), req.method, req.url);

    if (req.url === '/api/health') {
        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        return res.end(JSON.stringify({
            status: 'online',
            uptime: process.uptime()
        }));
    }

    if (req.url === '/api/info') {
        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        return res.end(JSON.stringify({
            hostname: os.hostname(),
            platform: os.platform(),
            architecture: os.arch(),
            nodeVersion: process.version,
            container: process.env.APP_CONTAINER === '1',
            uptime: Math.floor(process.uptime())
        }));
    }

    if (req.url === '/') {
        const html = fs.readFileSync(
            path.join(__dirname, 'public', 'index.html')
        );

        res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8'
        });

        return res.end(html);
    }

    res.writeHead(404);
    res.end('Pagina nao encontrada');
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Docker Lab executando na porta ${PORT}`);
});