# 📁 Carpeta de Imágenes de Productos

## Ubicación

```
frontend/public/images/products/
```

## Cómo Agregar Imágenes

### 1. Guarda tus imágenes aquí

Coloca las fotos de tus productos en esta carpeta con nombres descriptivos:

```
frontend/public/images/products/
  ├── camiseta-oversize-celeste.jpg
  ├── camiseta-oversize-blanca.jpg
  ├── pantalon-cargo-negro.jpg
  ├── camisa-blanca-formal.jpg
  └── ...
```

### 2. Actualiza la base de datos

Opción A: **Usando el Panel de Administrador**
- Inicia sesión como admin
- Ve al panel de administrador
- Edita cada producto y pega la ruta de la imagen:
  ```
  /images/products/camiseta-oversize-celeste.jpg
  ```

Opción B: **Directamente en la base de datos**

Abre `backend/database.db` con un editor SQLite y ejecuta:

```sql
-- Ejemplo para actualizar un producto
UPDATE products 
SET image = '/images/products/camiseta-oversize-celeste.jpg'
WHERE id = 1;

-- Actualizar varios productos a la vez
UPDATE products SET image = '/images/products/camiseta-oversize-celeste.jpg' WHERE id = 1;
UPDATE products SET image = '/images/products/camiseta-oversize-blanca.jpg' WHERE id = 2;
UPDATE products SET image = '/images/products/camiseta-oversize-camel.jpg' WHERE id = 3;
-- etc...
```

Opción C: **Actualizar el archivo seed.js**

Si quieres empezar desde cero con imágenes, edita `backend/seed.js`:

```javascript
const productos = [
  {
    name: "Camiseta Oversize Celeste",
    category: "Camisetas",
    price: 80000,
    stock: 20,
    description: "Camiseta oversize cómoda y moderna",
    image: "/images/products/camiseta-oversize-celeste.jpg", // ← Agrega aquí
    features_json: JSON.stringify({
      color: "celeste",
      tipo: "streetwear"
    })
  },
  // ... resto de productos
];
```

Luego ejecuta:
```powershell
cd backend
node seed.js
```

## Formatos Recomendados

### Tamaños
- **Principal:** 800x800px (cuadrado)
- **Miniaturas:** Se ajustan automáticamente
- **Peso:** Menos de 500KB por imagen

### Formatos Aceptados
- `.jpg` / `.jpeg` (recomendado para fotos)
- `.png` (si necesitas fondo transparente)
- `.webp` (mejor compresión, navegadores modernos)

### Nombres de Archivo
- Usa minúsculas y guiones: `pantalon-cargo-negro.jpg`
- Sin espacios ni caracteres especiales
- Descriptivos pero cortos

## Ejemplo Completo

### 1. Tienes una foto de una camiseta

Archivo: `camiseta-azul.jpg`

### 2. Copia la imagen a la carpeta

```
frontend/public/images/products/camiseta-azul.jpg
```

### 3. Actualiza la base de datos

En el Panel de Admin o en SQLite:
```
/images/products/camiseta-azul.jpg
```

### 4. La imagen se verá automáticamente

- En la página principal (RecommendedProducts)
- En la página de detalle del producto
- En las recomendaciones

## Imágenes Temporales

Si aún no tienes fotos, el sistema muestra placeholders automáticamente:
- `https://via.placeholder.com/500` para imágenes principales
- `https://via.placeholder.com/200` para recomendaciones

## Optimización de Imágenes

Para mejor rendimiento, usa herramientas online como:
- **TinyPNG** (https://tinypng.com) - Comprime sin perder calidad
- **Squoosh** (https://squoosh.app) - Editor de Google
- **ImageOptim** (https://imageoptim.com) - App de escritorio

## Troubleshooting

### ❌ No se ven las imágenes

1. **Verifica la ruta en la base de datos:**
   ```sql
   SELECT id, name, image FROM products;
   ```
   
2. **Asegúrate que el archivo existe:**
   ```powershell
   Test-Path "frontend/public/images/products/tu-imagen.jpg"
   ```

3. **Revisa la consola del navegador (F12):**
   - Busca errores 404 (archivo no encontrado)
   - Verifica la ruta completa que intenta cargar

4. **Recarga el frontend:**
   - A veces Vite necesita reiniciarse para ver nuevas imágenes en `public/`
   - Presiona Ctrl+C en el terminal del frontend y ejecuta `npm run dev` de nuevo

### ❌ Las imágenes se ven distorsionadas

Verifica el CSS en `App.css`:
```css
.recommendation-image {
  object-fit: contain; /* Mantiene proporciones */
  /* object-fit: cover; ← Para llenar todo el espacio */
}
```

## Estructura de URLs

Cuando guardas en la base de datos:
```
/images/products/producto.jpg
```

El navegador carga desde:
```
http://localhost:5173/images/products/producto.jpg
```

Vite automáticamente sirve todo lo que está en `public/` desde la raíz.

## Backup

Recuerda hacer backup de tus imágenes periódicamente:
```powershell
# Copiar toda la carpeta
Copy-Item -Recurse "frontend/public/images" -Destination "D:/backup/stilato-images-$(Get-Date -Format 'yyyy-MM-dd')"
```
