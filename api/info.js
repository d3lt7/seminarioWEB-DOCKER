// Vercel Function: GET /api/info
// Toda a lógica está em lib/servidor.js (a mesma usada por server.js).
const { rotaInfo } = require('../lib/servidor');

module.exports = rotaInfo;
