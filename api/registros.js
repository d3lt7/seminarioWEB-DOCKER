// Vercel Function: GET e POST /api/registros (banco Neon)
// Toda a lógica está em lib/servidor.js (a mesma usada por server.js).
const { rotaRegistros } = require('../lib/servidor');

module.exports = rotaRegistros;
