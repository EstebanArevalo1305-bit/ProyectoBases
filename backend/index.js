const express = require('express');
const dbPromise = require('./db');
const ordenar = require('./algorithms/sort');
const buscar = require('./algorithms/search');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authenticateToken, adminOnly, JWT_SECRET } = require('./auth');

const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

app.get('/productos', async (req, res) => {
        console.log("➡️ Entró a /productos");

        try {
                const db = await dbPromise;
                console.log("➡️ Conexión DB OK");

                const productos = await db.all("SELECT * FROM products");
                console.log("➡️ SELECT OK:", productos.length);

                const orden = req.query.orden;
                const ordenados = ordenar(productos, orden);

                res.json(ordenados);
        } catch (err) {
                console.error("❌ ERROR en /productos:", err);
                res.status(500).send("Error en la ruta /productos");
        }
});


app.get('/productos/buscar', async (req, res) => {
        const db = await dbPromise;
        const nombre = req.query.nombre;
        const productos = await db.all("SELECT * FROM products");
        const resultado = buscar(productos, nombre);
        res.json(resultado);
});

// Endpoint para obtener un producto por ID
app.get('/productos/:id', async (req, res) => {
        try {
                const db = await dbPromise;
                const { id } = req.params;
                const producto = await db.get("SELECT * FROM products WHERE id = ?", [id]);
                
                if (!producto) {
                        return res.status(404).json({ error: "Producto no encontrado" });
                }
                
                res.json(producto);
        } catch (err) {
                console.error("Error obteniendo producto:", err);
                res.status(500).json({ error: "Error del servidor" });
        }
});

// Endpoint para recomendaciones basadas en grafo
app.get('/productos/:id/recomendaciones', async (req, res) => {
        try {
                const db = await dbPromise;
                const { id } = req.params;
                const cantidad = parseInt(req.query.cantidad) || 4;
                
                // Obtener todos los productos
                const productos = await db.all("SELECT * FROM products");
                
                // Construir grafo de similitud
                const { ConstructorGrafo, Recomendador } = require('./algorithms/graphs');
                const grafo = ConstructorGrafo.construirGrafoPorSimilitud(productos);
                const recomendador = new Recomendador(grafo);
                
                // Obtener recomendaciones con variación aleatoria
                const recomendaciones = recomendador.obtenerRecomendacionesVariadas(parseInt(id), cantidad);
                
                res.json(recomendaciones);
        } catch (err) {
                console.error("Error obteniendo recomendaciones:", err);
                res.status(500).json({ error: "Error del servidor" });
        }
});

// auth: login
app.post('/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'username y password requeridos' });
        const db = await dbPromise;
        const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
        if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ error: 'Credenciales inválidas' });
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '12h' });
        res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error interno' });
    }
});

// auth: register
app.post('/auth/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'username y password requeridos' });
        if (password.length < 4) return res.status(400).json({ error: 'Password debe tener al menos 4 caracteres' });
        
        const db = await dbPromise;
        const existing = await db.get('SELECT * FROM users WHERE username = ?', [username]);
        if (existing) return res.status(400).json({ error: 'Usuario ya existe' });
        
        const password_hash = await bcrypt.hash(password, 10);
        const result = await db.run('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', [username, password_hash, 'user']);
        
        const token = jwt.sign({ id: result.lastID, username, role: 'user' }, JWT_SECRET, { expiresIn: '12h' });
        res.json({ token, user: { id: result.lastID, username, role: 'user' } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error interno' });
    }
});

// Admin routes to manage products
app.post('/productos', authenticateToken, adminOnly, async (req, res) => {
    try {
        const db = await dbPromise;
        const { name, category, price, features, stock } = req.body;
        const features_json = JSON.stringify(features || {});
        const result = await db.run('INSERT INTO products (name, category, price, features_json, stock) VALUES (?, ?, ?, ?, ?)', [name, category, price, features_json, stock || 0]);
        res.json({ id: result.lastID });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error creando producto' });
    }
});

app.put('/productos/:id', authenticateToken, adminOnly, async (req, res) => {
    try {
        const db = await dbPromise;
        const { id } = req.params;
        const { name, category, price, features, stock } = req.body;
        await db.run('UPDATE products SET name = ?, category = ?, price = ?, features_json = ?, stock = ? WHERE id = ?', [name, category, price, JSON.stringify(features || {}), stock || 0, id]);
        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error actualizando producto' });
    }
});

app.delete('/productos/:id', authenticateToken, adminOnly, async (req, res) => {
    try {
        const db = await dbPromise;
        const { id } = req.params;
        await db.run('DELETE FROM products WHERE id = ?', [id]);
        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error eliminando producto' });
    }
});

app.patch('/productos/:id/stock', authenticateToken, adminOnly, async (req, res) => {
    try {
        const db = await dbPromise;
        const { id } = req.params;
        const { stock } = req.body;
        await db.run('UPDATE products SET stock = ? WHERE id = ?', [stock, id]);
        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error actualizando stock' });
    }
});

// Endpoint para procesar compras
app.post('/comprar', async (req, res) => {
    try {
        const db = await dbPromise;
        const { items } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'Carrito vacío' });
        }

        // Verificar stock disponible para cada producto
        for (const item of items) {
            const producto = await db.get('SELECT * FROM products WHERE id = ?', [item.id]);
            
            if (!producto) {
                return res.status(404).json({ error: `Producto ${item.name} no encontrado` });
            }

            if (producto.stock < item.quantity) {
                return res.status(400).json({ 
                    error: `Stock insuficiente para ${producto.name}. Disponible: ${producto.stock}, solicitado: ${item.quantity}` 
                });
            }
        }

        // Si todo está bien, descontar del stock
        for (const item of items) {
            await db.run('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.id]);
        }

        res.json({ 
            ok: true, 
            message: 'Compra realizada con éxito',
            items: items.length,
            total: items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        });

    } catch (err) {
        console.error('Error procesando compra:', err);
        res.status(500).json({ error: 'Error del servidor al procesar compra' });
    }
});

app.listen(3000, () => {
        console.log("Servidor backend en http://localhost:3000");
});
