require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const fs       = require('fs');
const { authenticateToken } = require('./auth');

// ── Controllers ──────────────────────────────────────────────
const authCtrl     = require('./controllers/authController');
const catalogoCtrl = require('./controllers/catalogoController');
const ropaCtrl     = require('./controllers/ropaController');
const carritoCtrl  = require('./controllers/carritoController');
const adminCtrl    = require('./controllers/adminController');

// ── App ───────────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json());

// ── Archivos estáticos ────────────────────────────────────────
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/images',  express.static(path.join(__dirname, '../frontend/public/images')));

// ── Multer (subida de imágenes) ───────────────────────────────
let multer;
try { multer = require('multer'); } catch { multer = null; }

if (multer) {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename:    (_req, file,  cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `prenda-${Date.now()}${ext}`);
    },
  });
  const upload = multer({
    storage,
    limits:     { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      file.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Solo imágenes'));
    },
  });
  app.post('/upload', authenticateToken, upload.single('imagen'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No se recibió imagen' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });
} else {
  app.post('/upload', (_req, res) =>
    res.status(503).json({ error: 'Subida de imágenes no disponible.' })
  );
}

// ── Rutas: Auth ───────────────────────────────────────────────
app.post('/auth/registro', authCtrl.registro);
app.post('/auth/login',    authCtrl.login);
// Alias legado
app.post('/auth/register', (req, res) => {
  req.body.nombre     = req.body.nombre     || req.body.username || '';
  req.body.apellido   = req.body.apellido   || '';
  req.body.correo     = req.body.correo     || req.body.username || '';
  req.body.contrasena = req.body.contrasena || req.body.password || '';
  req.body.telefono   = req.body.telefono   || '0000000000';
  req.body.direccion  = req.body.direccion  || 'N/A';
  authCtrl.registro(req, res);
});

// ── Rutas: Catálogo ───────────────────────────────────────────
app.get('/estilos',    catalogoCtrl.getEstilos);
app.get('/categorias', catalogoCtrl.getCategorias);

// ── Rutas: Ropa ───────────────────────────────────────────────
app.get('/ropa',                       ropaCtrl.getRopa);
app.get('/ropa/mias',  authenticateToken, ropaCtrl.getRopaMias);
app.get('/ropa/:id',                   ropaCtrl.getRopaById);
app.post('/ropa',      authenticateToken, ropaCtrl.createRopa);
app.put('/ropa/:id',   authenticateToken, ropaCtrl.updateRopa);
app.delete('/ropa/:id',authenticateToken, ropaCtrl.deleteRopa);

// Alias /productos
app.get('/productos',         ropaCtrl.getRopa);
app.get('/productos/:id',     ropaCtrl.getRopaById);
app.post('/productos',        authenticateToken, ropaCtrl.createRopa);
app.put('/productos/:id',     authenticateToken, ropaCtrl.updateRopa);
app.delete('/productos/:id',  authenticateToken, ropaCtrl.deleteRopa);

// Búsqueda y recomendaciones
app.get('/buscar',                            ropaCtrl.buscar);
app.get('/productos/:id/recomendaciones',     ropaCtrl.getRecomendaciones);

// ── Rutas: Carrito ────────────────────────────────────────────
app.get('/carrito',             authenticateToken, carritoCtrl.getCarrito);
app.post('/carrito/items',      authenticateToken, carritoCtrl.addItem);
app.delete('/carrito/items/:id_ropa', authenticateToken, carritoCtrl.removeItem);
app.post('/carrito/checkout',   authenticateToken, carritoCtrl.checkout);
app.post('/comprar',            authenticateToken, carritoCtrl.checkout);

// ── Rutas: Ventas ─────────────────────────────────────────────
app.get('/ventas/mias',     authenticateToken, carritoCtrl.getVentasMias);
app.get('/ventas/vendidas', authenticateToken, carritoCtrl.getVendidasPorMi);

// ── Rutas: Admin ──────────────────────────────────────────────
const auth_admin = [authenticateToken, adminCtrl.requireAdmin];
app.get('/admin/usuarios',           ...auth_admin, adminCtrl.getUsuarios);
app.delete('/admin/usuarios/:id',    ...auth_admin, adminCtrl.deleteUsuario);
app.put('/admin/usuarios/:id/rol',   ...auth_admin, adminCtrl.updateRolUsuario);
app.get('/admin/roles',              ...auth_admin, adminCtrl.getRoles);
app.get('/admin/prendas',            ...auth_admin, adminCtrl.getPrendas);
app.delete('/admin/prendas/:id',     ...auth_admin, adminCtrl.deletePrenda);
app.get('/admin/stats',              ...auth_admin, adminCtrl.getStats);

// ── Servidor ──────────────────────────────────────────────────
app.listen(3000, () => console.log('Servidor corriendo en http://localhost:3000'));