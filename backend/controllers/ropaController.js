const ropaRepo = require('../repositories/ropaRepository');

async function getRopa(req, res) {
  try {
    const prendas = await ropaRepo.getRopa({
      categoria: req.query.categoria || null,
      estilo:    req.query.estilo    || null,
      talla:     req.query.talla     || null,
    });
    res.json(prendas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo ropa' });
  }
}

async function getRopaById(req, res) {
  try {
    const prenda = await ropaRepo.getRopaById(req.params.id);
    if (!prenda) return res.status(404).json({ error: 'No encontrada' });
    res.json(prenda);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo prenda' });
  }
}

async function getRopaMias(req, res) {
  try {
    const prendas = await ropaRepo.getRopaMias(req.user.id);
    res.json(prendas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo tus prendas' });
  }
}

async function createRopa(req, res) {
  try {
    const { id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen } = req.body;
    if (!id_categoria || !nombre || precio === undefined || !talla || !color || !marca || !material || !estado || !urlimagen)
      return res.status(400).json({ error: 'Faltan campos obligatorios' });

    const idRopa = await ropaRepo.createRopa({
      idUsuario: req.user.id, id_categoria, nombre, descripcion,
      precio, talla, color, marca, material, estado, urlimagen,
    });
    res.json({ id_ropa: idRopa, id: idRopa });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error publicando prenda' });
  }
}

async function updateRopa(req, res) {
  try {
    const dueno = await ropaRepo.getOwner(req.params.id);
    if (!dueno)                          return res.status(404).json({ error: 'No encontrada' });
    if (dueno.id_usuario !== req.user.id) return res.status(403).json({ error: 'No es tu prenda' });

    const { id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen } = req.body;
    if (!id_categoria || !nombre || precio === undefined || !talla || !color || !marca || !material || !estado || !urlimagen)
      return res.status(400).json({ error: 'Faltan campos obligatorios' });

    await ropaRepo.updateRopa(req.params.id, { id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error actualizando' });
  }
}

async function deleteRopa(req, res) {
  try {
    const dueno = await ropaRepo.getOwner(req.params.id);
    if (!dueno)                          return res.status(404).json({ error: 'No encontrada' });
    if (dueno.id_usuario !== req.user.id) return res.status(403).json({ error: 'No es tu prenda' });

    await ropaRepo.deleteRopa(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando' });
  }
}

async function buscar(req, res) {
  try {
    const prendas = await ropaRepo.buscarRopa(req.query.q || '');
    res.json(prendas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error buscando' });
  }
}

async function getRecomendaciones(req, res) {
  try {
    const cantidad  = parseInt(req.query.cantidad) || 4;
    const prendas   = await ropaRepo.getRecomendaciones(req.params.id, cantidad);
    res.json(prendas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo recomendaciones' });
  }
}

module.exports = { getRopa, getRopaById, getRopaMias, createRopa, updateRopa, deleteRopa, buscar, getRecomendaciones };
