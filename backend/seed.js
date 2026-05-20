const dbPromise = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  const db = await dbPromise;

  // Crear tabla products si no existe (con columna stock)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      category TEXT,
      price REAL,
      features_json TEXT,
      stock INTEGER DEFAULT 0,
      image TEXT
    )
  `);

  // Verificar si la columna 'stock' existe (en caso de esquemas anteriores)
  const cols = await db.all("PRAGMA table_info('products')");
  const hasStock = cols.some(c => c.name === 'stock');
  if (!hasStock) {
    console.log("Columna 'stock' no encontrada — agregando columna...");
    await db.run('ALTER TABLE products ADD COLUMN stock INTEGER DEFAULT 0');
  }
  
  // Verificar si la columna 'image' existe
  const hasImage = cols.some(c => c.name === 'image');
  if (!hasImage) {
    console.log("Columna 'image' no encontrada — agregando columna...");
    await db.run('ALTER TABLE products ADD COLUMN image TEXT');
  }

  // Crear tabla users si no existe
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password_hash TEXT,
      role TEXT DEFAULT 'user'
    )
  `);

  // Productos base (incluye un ejemplo por categoría)
  const products = [
    // CAMISETAS
    { name: 'Camiseta Overzise Celeste', category: 'Camisetas', price: 80000, features: { color: 'celeste', tipo: 'streetwear' }, stock: 15, image: '/images/products/camiseta-oversize-celeste.jpg' },
    { name: 'Camiseta Overzise Blanca', category: 'Camisetas', price: 80000, features: { color: 'blanco', tipo: 'streetwear' }, stock: 15, image: '/images/products/camiseta-oversize-blanca.jpg' },
    { name: 'Camiseta Overzise Camel', category: 'Camisetas', price: 80000, features: { color: 'camel', tipo: 'streetwear' }, stock: 15, image: '/images/products/camiseta-oversize-camel.jpg' },
    { name: 'Camiseta Polo Blanca', category: 'Camisetas', price: 150000, features: { color: 'blanco', tipo: 'formal' }, stock: 10, image: '/images/products/camiseta-polo-blanca.jpg' },
    { name: 'Camiseta Polo Azul Oscuro', category: 'Camisetas', price: 150000, features: { color: 'azul oscuro', tipo: 'formal' }, stock: 10, image: '/images/products/camiseta-polo-azul-oscuro.jpg' },
    { name: 'Camiseta Sencilla Café', category: 'Camisetas', price: 60000, features: { color: 'café', tipo: 'casual' }, stock: 20, image: '/images/products/camiseta-sencilla-cafe.jpg' },
    { name: 'Camiseta Sencilla Blanca', category: 'Camisetas', price: 60000, features: { color: 'blanco', tipo: 'casual' }, stock: 20, image: '/images/products/camiseta-sencilla-blanca.jpg' },
    { name: 'Camiseta Sencilla Negra', category: 'Camisetas', price: 60000, features: { color: 'negro', tipo: 'casual' }, stock: 20, image: '/images/products/camiseta-sencilla-negra.jpg' },
    
    // PANTALONES
    { name: 'Pantalón Cargo Negro', category: 'Pantalones', price: 120000, features: { color: 'negro', tipo: 'streetwear' }, stock: 12, image: '/images/products/pantalon-cargo-negro.jpg' },
    { name: 'Pantalón Cargo Gris', category: 'Pantalones', price: 120000, features: { color: 'gris', tipo: 'streetwear' }, stock: 12, image: '/images/products/pantalon-cargo-gris.jpg' },
    { name: 'Jean Azul', category: 'Pantalones', price: 100000, features: { color: 'azul', tipo: 'casual' }, stock: 14, image: '/images/products/jean-azul.jpg' },
    { name: 'Jean Negro', category: 'Pantalones', price: 100000, features: { color: 'negro', tipo: 'casual' }, stock: 14, image: '/images/products/jean-negro.jpg' },
    { name: 'Pantalón Drill Blanco', category: 'Pantalones', price: 140000, features: { color: 'blanco', tipo: 'formal' }, stock: 10, image: '/images/products/pantalon-drill-blanco.jpg' },
    { name: 'Pantalón Drill Beige', category: 'Pantalones', price: 140000, features: { color: 'beige', tipo: 'formal' }, stock: 10, image: '/images/products/pantalon-drill-beige.jpg' },
    
    // CAMISAS
    { name: 'Camisa Blanca', category: 'Camisas', price: 80000, features: { color: 'blanco', tipo: 'formal/casual' }, stock: 16, image: '/images/products/camisa-blanca.jpg' },
    { name: 'Camisa Negra', category: 'Camisas', price: 80000, features: { color: 'negro', tipo: 'formal/casual' }, stock: 16, image: '/images/products/camisa-negra.jpg' },
    { name: 'Camisa Azul', category: 'Camisas', price: 80000, features: { color: 'azul', tipo: 'formal/casual' }, stock: 16, image: '/images/products/camisa-azul.jpg' },
    
    // CHAQUETAS
    { name: 'Chaqueta Streetwear', category: 'Chaquetas', price: 150000, features: { color: 'negro', tipo: 'streetwear' }, stock: 8, image: '/images/products/chaqueta-streetwear.jpg' },
    { name: 'Chaqueta Jean', category: 'Chaquetas', price: 100000, features: { color: 'azul', tipo: 'casual' }, stock: 10, image: '/images/products/chaqueta-jean.jpg' },
    { name: 'Gabán Negro', category: 'Chaquetas', price: 250000, features: { color: 'negro', tipo: 'formal' }, stock: 5, image: '/images/products/gaban-negro.jpg' },
    
    // SACOS
    { name: 'Saco Blanco', category: 'Sacos', price: 80000, features: { color: 'blanco', tipo: 'casual' }, stock: 12, image: '/images/products/saco-blanco.jpg' },
    { name: 'Saco Rojo', category: 'Sacos', price: 80000, features: { color: 'rojo', tipo: 'casual' }, stock: 12, image: '/images/products/saco-rojo.jpg' },
    { name: 'Saco con Estampado', category: 'Sacos', price: 120000, features: { color: 'negro', tipo: 'streetwear' }, stock: 10, image: '/images/products/saco-estampado.jpg' }
  ];

  // Limpia y vuelve a insertar (para desarrollo)
  console.log('Borrando productos existentes...');
  await db.run('DELETE FROM products');

  console.log('Insertando productos de ejemplo...');
  for (const p of products) {
    await db.run('INSERT INTO products (name, category, price, features_json, stock, image) VALUES (?, ?, ?, ?, ?, ?)', 
      [p.name, p.category, p.price, JSON.stringify(p.features), p.stock, p.image || null]);
  }

  const countRow = await db.get('SELECT COUNT(*) AS c FROM products');
  console.log('Productos en la tabla:', countRow.c);

  // Inserta admin si no existe
  const adminUser = await db.get('SELECT * FROM users WHERE username = ?', ['admin']);
  if (!adminUser) {
    const password = process.env.ADMIN_PASS || 'admin123';
    const hash = await bcrypt.hash(password, 10);
    const result = await db.run('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', ['admin', hash, 'admin']);
    console.log('Usuario admin creado (username: admin)');
    if (!process.env.ADMIN_PASS) console.log('Password por defecto: admin123 (cámbiala en producción)');
  } else {
    console.log('Usuario admin ya existe.');
  }

  const usersCount = await db.get('SELECT COUNT(*) AS c FROM users');
  console.log('Usuarios en la tabla:', usersCount.c);

  console.log('Seed completado.');
}

seed().catch(err => {
  console.error('Error en seed:', err);
});
