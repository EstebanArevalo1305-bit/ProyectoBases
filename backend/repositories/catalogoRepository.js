const pool = require('../db');

async function getEstilos() {
  const { rows } = await pool.query(
    'SELECT id AS id_estilo, nombre_estilo AS nombre FROM estilo ORDER BY nombre_estilo'
  );
  return rows;
}

async function getCategorias(estilo = null) {
  let sql = `
    SELECT c.id_categoria, c.nombre_categoria AS nombre, c.id_estilo
    FROM categoria c
  `;
  const params = [];
  if (estilo) {
    sql += ' WHERE c.id_estilo = $1';
    params.push(estilo);
  }
  sql += ' ORDER BY c.nombre_categoria';
  const { rows } = await pool.query(sql, params);
  return rows;
}

module.exports = { getEstilos, getCategorias };
