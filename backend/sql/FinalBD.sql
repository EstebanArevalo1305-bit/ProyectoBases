-- =============================================
-- TABLAS
-- =============================================
CREATE TABLE estilo (
    id VARCHAR(10) PRIMARY KEY,
    nombre_estilo VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE rol (
    id_rol SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(300) NOT NULL
);
CREATE TABLE categoria (
    id_categoria SERIAL PRIMARY KEY,
    id_estilo VARCHAR(10) REFERENCES estilo(id),
    nombre_categoria VARCHAR(50) NOT NULL
);
CREATE TABLE usuario (
    id_usuario SERIAL PRIMARY KEY,
    id_rol INT REFERENCES rol(id_rol), 
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    contrasena VARCHAR(100) NOT NULL,
    telefono VARCHAR(10) NOT NULL,
    direccion VARCHAR(100) NOT NULL
);
CREATE TABLE ropa (
    id_ropa SERIAL PRIMARY KEY,
    id_usuario INT REFERENCES usuario(id_usuario),
    id_categoria INT REFERENCES categoria(id_categoria), 
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(300),
    precio INT NOT NULL,
    talla VARCHAR(4) NOT NULL,
    color VARCHAR(20) NOT NULL,
    marca VARCHAR(30) NOT NULL,
    material VARCHAR(30) NOT NULL,
    estado VARCHAR(20) NOT NULL,
	urlimagen VARCHAR(255) NOT NULL
);
CREATE TABLE inventario (
    id_usuario INT REFERENCES usuario(id_usuario),
    id_ropa INT REFERENCES ropa(id_ropa),
    PRIMARY KEY (id_usuario, id_ropa),
    vendido BOOLEAN NOT NULL DEFAULT FALSE 
);
CREATE TABLE carrito (  
	id_carrito INT,
    id_ropa INT REFERENCES ropa(id_ropa),
    PRIMARY KEY(id_carrito, id_ropa)
);
CREATE TABLE ventas (
    id_venta SERIAL PRIMARY KEY,
    id_usuario INT REFERENCES usuario(id_usuario),
    id_carrito INT, 
    fecha DATE DEFAULT CURRENT_DATE,
    precio_total INT
);


-- =============================================
/*INSERCIONES*/

-- =============================================
-- ESTILOS
-- =============================================

INSERT INTO estilo (id, nombre_estilo) VALUES
('EST-01', 'Urbano'),
('EST-02', 'Formal');

-- =============================================
-- ROLES
-- =============================================

INSERT INTO rol (nombre, descripcion) VALUES
('Vendedor', 'Usuario que sube y compra prendas');

-- =============================================
-- CATEGORÍAS
-- =============================================

INSERT INTO categoria (id_estilo, nombre_categoria) VALUES
('EST-01', 'Camisetas'),
('EST-01', 'Pantalones'),
('EST-02', 'Trajes'),
('EST-02', 'Camisas Formales');

-- =============================================
-- USUARIOS
-- =============================================

INSERT INTO usuario (
    id_rol,
    nombre,
    apellido,
    correo,
    contrasena,
    telefono,
    direccion
) VALUES
(1, 'Juan',   'Pérez',  'juan@mail.com',   '1234', '5551234', 'Calle Falsa 123'),
(1, 'María',  'López',  'maria@mail.com',  'abcd', '5559876', 'Av. Siempre Viva 456'),
(1, 'Carlos', 'Ruiz',   'carlos@mail.com', 'pass', '5554567', 'Cra 10 #20-30'),
(1, 'Ana',    'Torres', 'ana@mail.com',    'qwer', '5556789', 'Calle 50 #8-15');

-- =============================================
-- ROPA
-- =============================================

INSERT INTO ropa (
    id_usuario,
    id_categoria,
    nombre,
    descripcion,
    precio,
    talla,
    color,
    marca,
    material,
    estado,
    urlimagen
) VALUES
(1, 1, 'Camiseta Básica',
 'Camiseta blanca básica de algodón',
 15000, 'M', 'Blanco', 'Generic', 'Algodón', 'Nuevo',
 'https://ejemplo.com/camiseta1.jpg'),

(1, 1, 'Camiseta Premium Street',
 'Camiseta urbana premium',
 35000, 'L', 'Negro', 'BrandX', 'Algodón', 'Nuevo',
 'https://ejemplo.com/camiseta2.jpg'),

(2, 1, 'Camiseta Vintage',
 'Camiseta estilo vintage',
 28000, 'S', 'Gris', 'RetroWear', 'Algodón', 'Usado',
 'https://ejemplo.com/camiseta3.jpg'),

(1, 2, 'Jeans Económicos',
 'Jeans clásicos',
 40000, '32', 'Azul', 'DenimCo', 'Mezclilla', 'Usado',
 'https://ejemplo.com/jeans1.jpg'),

(1, 2, 'Pantalón Cargo Pro',
 'Pantalón cargo para uso diario',
 90000, '30', 'Verde', 'Tactical', 'Poliéster', 'Nuevo',
 'https://ejemplo.com/cargo1.jpg'),

(2, 4, 'Camisa Oxford',
 'Camisa formal Oxford',
 55000, 'M', 'Blanco', 'FormalCo', 'Algodón', 'Nuevo',
 'https://ejemplo.com/camisa1.jpg'),

(2, 4, 'Camisa de Vestir',
 'Camisa elegante para eventos',
 120000, 'L', 'Azul', 'ElegantX', 'Seda', 'Nuevo',
 'https://ejemplo.com/camisa2.jpg');

-- =============================================
-- INVENTARIO
-- =============================================

INSERT INTO inventario (
    id_usuario,
    id_ropa,
    vendido
) VALUES
(1, 1, FALSE),
(1, 2, TRUE),
(2, 3, FALSE),
(2, 6, FALSE);

-- =============================================
-- CARRITOS
-- =============================================

INSERT INTO carrito (
    id_carrito,
    id_ropa
) VALUES
(1, 2),
(1, 5),
(2, 7);

-- =============================================
-- VENTAS
-- =============================================

INSERT INTO ventas (
    id_usuario,
    id_carrito,
    fecha,
    precio_total
) VALUES
(1, 1, '2024-03-15', 125000),
(3, 2, '2024-04-01', 120000),
(4, NULL, '2024-02-10', 28000),
(2, 1, '2024-05-01', 80000),
(2, 2, '2024-05-03', 95000),
(3, 1, '2024-05-04', 110000),
(1, 2, '2024-05-05', 70000);





-- ===========================================
--VISTAS

--===========================================
/*
V_catalogo_ropa  Muestra cada prenda con su categoría, estilo, y el 
nombre del usuario que la publicó 
*/
 CREATE VIEW v_catalogo_ropa AS 
SELECT  
    r.id_ropa, 
    r.nombre AS nombre_prenda, 
    r.precio, 
    r.talla, 
    r.color, 
    r.marca, 
    r.material, 
    r.estado, 
    c.nombre_categoria AS categoria, 
    e.nombre_estilo AS estilo, 
    u.nombre || ' ' || u.apellido AS vendedor 
FROM ropa r 
JOIN categoria c  ON r.id_categoria = c.id_categoria 
JOIN estilo e     ON c.id_estilo    = e.id 
JOIN usuario u    ON r.id_usuario   = u.id_usuario; 

/*V_reporte_ventas Muestra cuántas ventas ha realizado cada usuario, 
el total acumulado que ha vendido y el promedio 
por venta, agrupando por usuario. */
CREATE OR REPLACE VIEW v_reporte_ventas AS
SELECT
    u.id_usuario,
    u.nombre || ' ' || u.apellido     AS vendedor,
    COUNT(DISTINCT v.id_venta)         AS transacciones,
    COUNT(r.id_ropa)                   AS prendas_vendidas,
    SUM(r.precio)                      AS ingresos_totales,
    ROUND(AVG(r.precio), 3)            AS precio_promedio,
    MAX(r.precio)                      AS venta_maxima,
    MIN(r.precio)                      AS venta_minima
FROM usuario u
JOIN ropa    r ON r.id_usuario = u.id_usuario
JOIN carrito c ON c.id_ropa    = r.id_ropa
JOIN ventas  v ON v.id_carrito = c.id_carrito
GROUP BY u.id_usuario, u.nombre, u.apellido
ORDER BY ingresos_totales DESC;

CREATE OR REPLACE VIEW V_datos_usuario AS
SELECT
    nombre,
    apellido,
    correo
FROM usuario;

--===============================================
--permisos y roles
--===============================================

grant select          on v_catalogo_ropa      to rol_cliente; 
grant select          on v_datos_usuario  to rol_cliente; 
grant select, insert  on carrito                  to rol_cliente; 
grant select, insert  on ventas                   to rol_cliente; 
grant usage, select on sequence ventas_id_venta_seq to rol_cliente; 
 
grant select, insert, update  on ropa                         to rol_vendedor; 
grant select, insert, update  on inventario                   to rol_vendedor; 
grant select                  on v_reporte_ventas to rol_vendedor; 
grant usage, select on sequence ropa_id_ropa_seq to rol_vendedor; 

create role rol_cliente; 
create role rol_vendedor; 
create user usuario_cliente  with login password 'cliente123'; 
create user usuario_vendedor with login password 'vendedor123'; 
 

 
grant rol_cliente  to usuario_cliente; 
grant rol_vendedor to usuario_vendedor;


