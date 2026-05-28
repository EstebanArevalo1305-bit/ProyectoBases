const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../auth');
const authRepo = require('../repositories/authRepository');

async function registro(req, res) {
  try {
    const { nombre, apellido, correo, contrasena, telefono, direccion } = req.body;
    if (!nombre || !apellido || !correo || !contrasena || !telefono || !direccion)
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    if (contrasena.length < 4)
      return res.status(400).json({ error: 'Contraseña muy corta (mínimo 4 caracteres)' });

    const id_rol = await authRepo.getOrCreateRolUsuario();
    const id     = await authRepo.createUsuario({ id_rol, nombre, apellido, correo, contrasena, telefono, direccion });
    const token  = jwt.sign({ id, correo, role: 'Usuario' }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, usuario: { id, nombre, apellido, correo, role: 'Usuario' } });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'El correo ya está registrado' });
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
}

async function login(req, res) {
  try {
    const correo     = req.body.correo    || req.body.username;
    const contrasena = req.body.contrasena || req.body.password;
    if (!correo || !contrasena)
      return res.status(400).json({ error: 'correo y contrasena requeridos' });

    const u = await authRepo.findUserByCorreo(correo);
    if (!u || contrasena !== u.contrasena)
      return res.status(401).json({ error: 'Credenciales inválidas' });

    const token = jwt.sign({ id: u.id_usuario, correo: u.correo, role: u.rol }, JWT_SECRET, { expiresIn: '12h' });
    res.json({
      token,
      usuario: { id: u.id_usuario, nombre: u.nombre, apellido: u.apellido, correo: u.correo, role: u.rol },
      user:    { id: u.id_usuario, username: u.correo, nombre: u.nombre, role: u.rol },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
}

module.exports = { registro, login };
