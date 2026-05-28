const carritoRepo = require('../repositories/carritoRepository');
const ventasRepo  = require('../repositories/ventasRepository');

async function getCarrito(req, res) {
  try {
    const id_carrito = req.query.id_carrito ? Number(req.query.id_carrito) : null;
    const carrito    = await carritoRepo.getCarrito(id_carrito);
    res.json(carrito);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo carrito' });
  }
}

async function addItem(req, res) {
  try {
    const { id_ropa, id_carrito = null } = req.body;
    const result = await carritoRepo.addToCarrito(id_ropa, id_carrito);

    // Evitar que el vendedor se compre a sí mismo
    if (result.id_vendedor === req.user.id)
      return res.status(400).json({ error: 'No puedes comprar tu propia prenda' });

    res.json({ ok: true, id_carrito: result.id_carrito });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'No se puede agregar' });
  }
}

async function removeItem(req, res) {
  try {
    const id_carrito = req.query.id_carrito ? Number(req.query.id_carrito) : null;
    const result     = await carritoRepo.removeFromCarrito(req.params.id_ropa, id_carrito);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando del carrito' });
  }
}

async function checkout(req, res) {
  try {
    const id_carrito = req.body?.id_carrito || null;
    const result     = await carritoRepo.checkout(id_carrito, req.user.id);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'Error en checkout' });
  }
}

async function getVentasMias(req, res) {
  try {
    const ventas = await ventasRepo.getVentasMias(req.user.id);
    res.json(ventas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo ventas' });
  }
}

async function getVendidasPorMi(req, res) {
  try {
    const ventas = await ventasRepo.getVendasPorVendedor(req.user.id);
    res.json(ventas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo prendas vendidas' });
  }
}

module.exports = { getCarrito, addItem, removeItem, checkout, getVentasMias, getVendidasPorMi };
