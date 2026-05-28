const catalogoRepo = require('../repositories/catalogoRepository');

async function getEstilos(_req, res) {
  try {
    const estilos = await catalogoRepo.getEstilos();
    res.json(estilos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo estilos' });
  }
}

async function getCategorias(req, res) {
  try {
    const categorias = await catalogoRepo.getCategorias(req.query.estilo || null);
    res.json(categorias);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo categorías' });
  }
}

module.exports = { getEstilos, getCategorias };
