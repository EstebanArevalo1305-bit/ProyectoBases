# Guía de Usuario - Stilato

## 🔐 Sistema de Autenticación

### Registro de Nueva Cuenta
1. Haz clic en el ícono de usuario (esquina superior derecha)
2. Se abrirá el Panel de Administrador
3. Haz clic en "¿No tienes cuenta? Regístrate"
4. Ingresa tu usuario y contraseña (mínimo 4 caracteres)
5. Haz clic en "Registrarse"

### Iniciar Sesión
1. Haz clic en el ícono de usuario
2. Ingresa tus credenciales
3. Haz clic en "Entrar"

### Credenciales de Admin por Defecto
- Usuario: `admin`
- Password: `admin123`

## 🏠 Navegación

### Logo Stilato (centro del header)
El logo es **clickeable** y siempre te llevará a la página de inicio, sin importar en qué página estés:
- Panel de Administrador → Inicio
- Página de Resultados → Inicio
- Detalle de Producto → Cierra y vuelve al inicio

## 👤 Sidebar de Usuario

### Usuario Admin verá:
- Avatar con inicial del nombre
- Nombre de usuario
- Rol (ADMIN)
- **Botón "Panel de Administrador"** → Abre página completa de administración
- **Botón "Cerrar sesión"** → Limpia sesión y recarga

### Usuario Normal verá:
- Avatar con inicial del nombre
- Nombre de usuario
- Rol (USER)
- **Botón "Cerrar sesión"** → Limpia sesión y recarga

## 🛠️ Panel de Administrador

### Funcionalidades Disponibles:
- **Ver todos los productos** con detalles completos
- **Crear nuevos productos** (nombre, categoría, precio, stock)
- **Editar productos existentes** (nombre, categoría, precio)
- **Eliminar productos**
- **Actualizar stock** directamente en la tabla

### Navegación:
- El botón "Cerrar sesión" cierra la sesión del admin
- El **logo Stilato** en el centro del header te lleva al inicio

## 🔍 Búsqueda

### Abrir Sidebar de Búsqueda:
Haz clic en el ícono de lupa (esquina superior derecha)

### Filtros Disponibles:
- **Categorías**: Camisetas, Pantalones, Camisas, Chaquetas, Sacos
- **Colores**: blanco, negro, azul, gris, café, beige, celeste, camel, rojo, azul oscuro
- **Precio máximo**: Slider hasta $300,000

### Ver Resultados:
- Los resultados reemplazan la página completa
- El **logo Stilato** te devuelve al inicio

## 🛒 Productos

### Productos Recomendados (Inicio):
- Muestra 3 productos aleatorios
- Haz clic en cualquier producto para ver detalles completos

### Detalle de Producto:
- Imagen grande del producto
- Información completa (nombre, categoría, color, precio, stock)
- Selector de cantidad
- Botón "Agregar al carrito"
- Botón "X" para cerrar

## 🧪 Para Desarrollo/Testing

### Agregar Usuario Manualmente (Consola del Navegador):
```javascript
// Usuario admin
localStorage.setItem('user', JSON.stringify({ 
  username: 'admin', 
  role: 'admin' 
}));

// Usuario normal
localStorage.setItem('user', JSON.stringify({ 
  username: 'usuario', 
  role: 'user' 
}));
```

### Limpiar Sesión:
```javascript
localStorage.removeItem('user');
localStorage.removeItem('admin_token');
```

## 📋 Características Clave

✅ **Registro de usuarios** con validación (mínimo 4 caracteres)  
✅ **Login funcional** que guarda token JWT y usuario  
✅ **Logo clickeable** para volver siempre al inicio  
✅ **Sin botones "Volver"** - navegación centralizada en el logo  
✅ **Sidebars animados** desde la derecha (búsqueda y usuario)  
✅ **Páginas completas** para admin y resultados  
✅ **Sistema de roles** (admin con privilegios, user básico)

