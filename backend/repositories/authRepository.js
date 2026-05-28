const pool = require('../db');

async function findUserByCorreo(correo) {
  const { rows } = await pool.query(
    `SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.contrasena, r.nombre AS rol
     FROM usuario u LEFT JOIN rol r ON r.id_rol = u.id_rol
     WHERE u.correo = $1`,
    [correo]
  );
  return rows[0] || null;
}

async function getOrCreateRolUsuario() {
  const { rows } = await pool.query(`SELECT id_rol FROM rol WHERE nombre = 'Usuario' LIMIT 1`);
  if (rows[0]) return rows[0].id_rol;
  const { rows: created } = await pool.query(
    `INSERT INTO rol (nombre, descripcion) VALUES ($1,$2) RETURNING id_rol`,
    ['Usuario', 'Puede publicar prendas y realizar compras']
  );
  return created[0].id_rol;
}

async function createUsuario({ id_rol, nombre, apellido, correo, contrasena, telefono, direccion }) {
  const { rows } = await pool.query(
    `INSERT INTO usuario (id_rol, nombre, apellido, correo, contrasena, telefono, direccion)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id_usuario`,
    [id_rol, nombre, apellido, correo, contrasena, telefono, direccion]
  );
  return rows[0].id_usuario;
}

module.exports = { findUserByCorreo, getOrCreateRolUsuario, createUsuario };
