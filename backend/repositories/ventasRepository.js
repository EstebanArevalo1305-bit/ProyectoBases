const pool = require('../db');

async function getVentasMias(id_usuario) {
  const { rows } = await pool.query(
    `SELECT v.id_venta, v.fecha, v.precio_total,
       json_agg(json_build_object(
         'id_ropa', r.id_ropa,
         'nombre',  r.nombre,
         'precio',  r.precio,
         'urlimagen', r.urlimagen
       )) AS items
     FROM ventas v
     JOIN carrito c ON c.id_carrito = v.id_carrito
     JOIN ropa r    ON r.id_ropa    = c.id_ropa
     WHERE v.id_usuario = $1
     GROUP BY v.id_venta, v.fecha, v.precio_total
     ORDER BY v.fecha DESC`,
    [id_usuario]
  );
  return rows;
}

async function getVendasPorVendedor(id_usuario) {
  const { rows } = await pool.query(
    `SELECT v.id_venta, v.fecha, r.id_ropa, r.nombre, r.precio,
       u.correo AS comprador_correo, u.nombre AS comprador_nombre
     FROM ventas v
     JOIN carrito c ON c.id_carrito = v.id_carrito
     JOIN ropa r    ON r.id_ropa    = c.id_ropa
     JOIN usuario u ON u.id_usuario = v.id_usuario
     WHERE r.id_usuario = $1
     ORDER BY v.fecha DESC`,
    [id_usuario]
  );
  return rows;
}

module.exports = { getVentasMias, getVendasPorVendedor };
