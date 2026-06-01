# DevBD Store

## Descripción

DevBD Store es una plataforma de compra y venta de ropa desarrollada como proyecto final de Bases de Datos. El sistema permite gestionar usuarios, prendas, categorías, inventario, carritos de compra y ventas mediante una API REST conectada a PostgreSQL.

La aplicación está orientada a clientes, vendedores y administradores que necesitan una solución centralizada para administrar productos de moda de manera eficiente.

---

# Integrantes

JUAN FELIPE CHIBUQUE LÓPEZ-20232020093 
JUAN DAVID PARRA CABALLERO-20222020097 
ANDERSON ESTEBAN AREVALO RODRIGUEZ-20222020063 
JUAN DAVID MAYORGA VEGA-20211020137

---

# Tecnologías Utilizadas

### Backend

* Node.js
* Express.js
* PostgreSQL
* pg (PostgreSQL Driver)

### Frontend

* React.js
* JavaScript
* HTML5
* CSS3

### Base de Datos

* PostgreSQL

### Herramientas

* Git
* GitHub
* Visual Studio Code

---

# Requisitos Previos

Antes de ejecutar el proyecto debe tener instalado:

* Node.js 18 o superior
* PostgreSQL 15 o superior
* Git
* Visual Studio Code

---

# Instalación

## 1. Clonar el repositorio

```bash
git clone https://github.com/usuario/ProyectoBases-devBD.git
```

```bash
cd ProyectoBases-devBD
```

---

## 2. Crear la Base de Datos

Ingresar a PostgreSQL y ejecutar:

```sql
CREATE DATABASE devbd_store;
```

---

## 3. Ejecutar Script SQL

Ubicado en:

```text
/sql/devbd_store.sql
```

Este script crea:

* Tablas
* Restricciones
* Llaves foráneas
* Vista (VIEW)
* Datos de prueba

---

## 4. Configurar Variables de Entorno

Crear un archivo:

```text
backend/.env
```

Ejemplo:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=devbd_store
DB_USER=postgres
DB_PASSWORD=123456
PORT=3000
```

---

## 5. Instalar Dependencias del Backend

```bash
cd backend
npm install
```

---

## 6. Ejecutar Backend

```bash
npm start
```

o

```bash
node index.js
```

Servidor disponible en:

```text
http://localhost:3000
```

---

## 7. Instalar Dependencias Frontend

```bash
cd frontend
npm install
```

---

## 8. Ejecutar Frontend

```bash
npm run dev
```

o

```bash
npm start
```

---

# Diagrama Entidad Relación
<img width="378" height="693" alt="image" src="https://github.com/user-attachments/assets/426d4eb8-f3a6-4d2d-8870-7727d11643d7" />

# Endpoints de la API

## Autenticación

| Método | Endpoint       | Descripción       |
| ------ | -------------- | ----------------- |
| POST   | /auth/register | Registrar usuario |
| POST   | /auth/login    | Iniciar sesión    |

---

## Usuarios

| Método | Endpoint      | Descripción            |
| ------ | ------------- | ---------------------- |
| GET    | /usuarios     | Obtener usuarios       |
| GET    | /usuarios/:id | Obtener usuario por ID |
| POST   | /usuarios     | Crear usuario          |
| PUT    | /usuarios/:id | Actualizar usuario     |
| DELETE | /usuarios/:id | Eliminar usuario       |

---

## Ropa

| Método | Endpoint  | Descripción               |
| ------ | --------- | ------------------------- |
| GET    | /ropa     | Obtener todas las prendas |
| GET    | /ropa/:id | Obtener prenda por ID     |
| POST   | /ropa     | Registrar prenda          |
| PUT    | /ropa/:id | Actualizar prenda         |
| DELETE | /ropa/:id | Eliminar prenda           |

---

## Categorías

| Método | Endpoint    | Descripción        |
| ------ | ----------- | ------------------ |
| GET    | /categorias | Obtener categorías |
| POST   | /categorias | Crear categoría    |

---

## Carrito

| Método | Endpoint     | Descripción       |
| ------ | ------------ | ----------------- |
| GET    | /carrito     | Obtener carrito   |
| POST   | /carrito     | Agregar producto  |
| DELETE | /carrito/:id | Eliminar producto |

---

## Ventas

| Método | Endpoint | Descripción     |
| ------ | -------- | --------------- |
| GET    | /ventas  | Obtener ventas  |
| POST   | /ventas  | Registrar venta |

---

# Requerimientos Funcionales Implementados

## RF1. Gestión de Usuarios

Permite registrar, consultar, actualizar y eliminar usuarios.

## RF2. Gestión de Prendas

Permite registrar prendas de vestir con información detallada y fotografías.

## RF3. Catálogo de Productos

Los usuarios pueden consultar prendas organizadas por categorías y estilos.

## RF4. Carrito de Compras

Permite agregar y eliminar productos antes de realizar una compra.

## RF5. Gestión de Ventas

Permite registrar ventas y almacenar el historial de compras.

## RF6. Administración de Inventario

Controla el estado de disponibilidad de cada prenda.

---

# Restricciones Implementadas

* PRIMARY KEY
* FOREIGN KEY
* UNIQUE
* NOT NULL
* DEFAULT
* CHECK

---

# Vista Implementada

### vista_catalogo_ropa

Combina las tablas:

* ropa
* categoria
* estilo
* usuario

Permitiendo consultar el catálogo completo desde un único endpoint.

---

# Subconsulta Implementada

Consulta que obtiene prendas cuyo precio es superior al promedio de precios registrados en el sistema.


```sql
SELECT *
FROM ropa
WHERE precio >
(
    SELECT AVG(precio)
    FROM ropa
);
```

---

# Estructura del Proyecto

```text
ProyectoBases-devBD
│
├── backend
│   ├── controllers
│   ├── routes
│   ├── models
│   ├── middleware
│   ├── uploads
│   └── index.js
│
├── frontend
│   ├── src
│   ├── public
│   └── package.json
│
├── sql
│   └── devbd_store.sql
│
└── README.md
```

---

# Licencia

Proyecto desarrollado con fines académicos para la asignatura Bases de Datos – 2026-I.
