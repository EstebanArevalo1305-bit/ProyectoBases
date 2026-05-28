const adminRepo = require('../repositories/adminRepository');
const ropaRepo  = require('../repositories/ropaRepository');

function requireAdmin(req, res, next) {
  if (!req.user)                         return res.status(401).json({ error: 'No autenticado' });
  if (req.user.role !== 'Administrador') return res.status(403).json({ error: 'Solo administradores' });
  next();
}

async function getUsuarios(_req, res) {
  try {
    res.json(await adminRepo.getUsuarios());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo usuarios' });
  }
}

async function deleteUsuario(req, res) {
  try {
    if (Number(req.params.id) === req.user.id)
      return res.status(400).json({ error: 'No puedes eliminar tu cuenta' });
    await adminRepo.deleteUsuario(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando usuario' });
  }
}

async function updateRolUsuario(req, res) {
  try {
    await adminRepo.updateRolUsuario(req.params.id, req.body.id_rol);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error actualizando rol' });
  }
}

async function getRoles(_req, res) {
  try {
    res.json(await adminRepo.getRoles());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo roles' });
  }
}

async function getPrendas(_req, res) {
  try {
    // Admin ve todas las prendas incluyendo vendidas
    const prendas = await adminRepo.getPrendasAdmin();
    res.json(prendas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo prendas' });
  }
}

async function deletePrenda(req, res) {
  try {
    await adminRepo.deletePrenda(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando prenda' });
  }
}

async function getStats(_req, res) {
  try {
    res.json(await adminRepo.getStats());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo estadísticas' });
  }
}

module.exports = { requireAdmin, getUsuarios, deleteUsuario, updateRolUsuario, getRoles, getPrendas, deletePrenda, getStats };
