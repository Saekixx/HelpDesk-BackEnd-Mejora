USE helpdesk_db;SET FOREIGN_KEY_CHECKS = 0;TRUNCATE TABLE auditoria_eventos;

TRUNCATE TABLE soft_locks;
TRUNCATE TABLE citas_soporte;
TRUNCATE TABLE tickets;
TRUNCATE TABLE registro_hardware;
TRUNCATE TABLE software_equipos;
TRUNCATE TABLE hardware;
TRUNCATE TABLE software;
TRUNCATE TABLE equipos;
TRUNCATE TABLE tecnicos_zonas;
TRUNCATE TABLE usuarios;
TRUNCATE TABLE area;
TRUNCATE TABLE sucursales;
TRUNCATE TABLE zonas;
TRUNCATE TABLE clientes;
TRUNCATE TABLE planes;
TRUNCATE TABLE rol;SET FOREIGN_KEY_CHECKS = 1;-- 1. Roles (IDs 1..6)

INSERT INTO rol (nombre, created_at) VALUES
('ADMINISTRADOR', NOW()),
('SOPORTE_TECNICO', NOW()),
('SOPORTE_INSITU', NOW()),
('CLIENTE_EMPRESA', NOW()),
('CLIENTE_SUCURSAL', NOW()),
('CLIENTE_TRABAJADOR', NOW());-- 2. Planes (IDs 1..3)

INSERT INTO planes (numero_plan, tipo, servicios, precio, limite_equipos, is_active, created_at, updated_at) VALUES
(10, 'Plan de soporte Básico', '["Mantenimiento mensual de equipos", "Asistencia técnica remota", "Informe técnico de equipos"]', 49.99, 30, TRUE, NOW(), NOW()),
(20, 'Plan Premium', '["Mantenimiento quincenal", "Asistencia técnica remota y presencial", "Informe técnico detallado", "Antivirus corporativo"]', 149.99, 150, TRUE, NOW(), NOW()),
(30, 'Tech Enterprise', '["Mantenimiento semanal", "Soporte 24/7", "Asignación de técnico exclusivo", "Monitoreo de red en tiempo real"]', 399.99, 500, TRUE, NOW(), NOW());-- 3. Clientes (IDs 1..4)

INSERT INTO clientes (tipo_cliente, numero_documento, nombre_principal, direccion, telefono, correo, rubro, id_plan, fecha_inicio_plan, fecha_finalizacion_plan, costo_negociado, limite_equipos_contratado, is_active, created_at, updated_at) VALUES
('JURIDICA', '20555666777', 'Innovación Global Tech', 'Av. Principal 123, San Isidro', '987654321', 'admin@innovaciontech.com', 'Tecnología', 3, '2026-01-01', '2027-01-01', 399.99, 500, TRUE, NOW(), NOW()),
('JURIDICA', '20601122334', 'Andes Logística y Carga', 'Av. Argentina 1420, Callao', '987112233', 'gerencia@andeslogistica.pe', 'Logística y Transporte', 2, '2026-02-01', '2027-02-01', 149.99, 150, TRUE, NOW(), NOW()),
('JURIDICA', '20609988771', 'Pacífico Retail Corporativo', 'Av. Javier Prado Este 4200, Surco', '987445566', 'ti@pacificoretail.pe', 'Retail y Comercio', 3, '2026-03-01', '2027-03-01', 399.99, 500, TRUE, NOW(), NOW()),
('JURIDICA', '20512398745', 'Clínica Salud Integral Lima', 'Av. Arequipa 2150, Lince', '987778899', 'sistemas@saludintegral.pe', 'Salud y Clínicas', 2, '2026-01-15', '2027-01-15', 149.99, 150, TRUE, NOW(), NOW());-- 4. Zonas Geográficas (IDs 1..4)

INSERT INTO zonas (nombre_zona, descripcion, is_active, created_at, updated_at) VALUES
('Lima Centro / San Isidro', 'Cubre las sedes financieras, corporativas y de salud del centro', TRUE, NOW(), NOW()),
('Lima Norte / Callao', 'Cubre sucursales industriales, almacenes y logística portuaria', TRUE, NOW(), NOW()),
('Lima Sur / Surco', 'Cubre centros comerciales, tiendas y puntos de atención sur', TRUE, NOW(), NOW()),
('Lima Moderna / Miraflores-Lince', 'Cubre sedes comerciales y oficinas de servicios', TRUE, NOW(), NOW());-- 5. Sucursales (IDs 1..8)

INSERT INTO sucursales (nombre_sucursal, encargado, telefono, direccion, correo, latitud, longitud, id_cliente, id_zona, is_principal, is_active, created_at, updated_at) VALUES
('Sede Central San Isidro', 'Carlos Mendoza', '01-444-5555', 'Av. Principal 123, San Isidro', 'sede.central@innovaciontech.com', -12.09641200, -77.03542100, 1, 1, TRUE, TRUE, NOW(), NOW()),
('Sucursal Lima Norte', 'María Vargas', '01-555-6666', 'Av. Alfredo Mendiola 3520, Los Olivos', 'norte@innovaciontech.com', -11.99123400, -77.06234500, 1, 2, FALSE, TRUE, NOW(), NOW()),
('Planta Callao / Logística', 'Lucía Paredes', '01-452-8890', 'Av. Argentina 1420, Callao', 'callao@andeslogistica.pe', -12.04982100, -77.11023400, 2, 2, TRUE, TRUE, NOW(), NOW()),
('Agencia Miraflores', 'Diego Salinas', '01-241-7730', 'Av. José Pardo 610, Miraflores', 'miraflores@andeslogistica.pe', -12.12114500, -77.03219800, 2, 4, FALSE, TRUE, NOW(), NOW()),
('Tienda Surco Jockey', 'Martín Flores', '01-618-3210', 'Av. Javier Prado Este 4200, Surco', 'surco@pacificoretail.pe', -12.08541000, -76.97654000, 3, 3, TRUE, TRUE, NOW(), NOW()),
('Tienda San Miguel Plaza', 'Patricia Ramos', '01-566-1920', 'Av. La Marina 2000, San Miguel', 'sanmiguel@pacificoretail.pe', -12.07721000, -77.08231000, 3, 4, FALSE, TRUE, NOW(), NOW()),
('Sede Clínica Lince', 'Dr. Héctor Silva', '01-470-9910', 'Av. Arequipa 2150, Lince', 'lince@saludintegral.pe', -12.08245000, -77.03489000, 4, 1, TRUE, TRUE, NOW(), NOW()),
('Centro Médico Barranco', 'Dra. Sofía Cáceres', '01-252-4110', 'Av. Grau 540, Barranco', 'barranco@saludintegral.pe', -12.14689000, -77.02112000, 4, 3, FALSE, TRUE, NOW(), NOW());-- 6. Áreas (IDs 1..14)

INSERT INTO area (nombre_area, contacto, telefono, correo, id_sucursal, is_active, created_at, updated_at) VALUES
('Sistemas y TI', 'Juan Pérez', '01-444-5556', 'sistemas@innovaciontech.com', 1, TRUE, NOW(), NOW()),
('Contabilidad y Finanzas', 'Ana Gómez', '01-444-5557', 'contabilidad@innovaciontech.com', 1, TRUE, NOW(), NOW()),
('Operaciones Norte', 'María Vargas', '01-555-6667', 'operaciones.norte@innovaciontech.com', 2, TRUE, NOW(), NOW()),
('Almacén Norte', 'Pedro Ruiz', '01-555-6668', 'almacen.norte@innovaciontech.com', 2, TRUE, NOW(), NOW()),
('Despacho y Flota', 'Lucía Paredes', '01-452-8891', 'despacho@andeslogistica.pe', 3, TRUE, NOW(), NOW()),
('Control de Inventarios Callao', 'Renzo Aguilar', '01-452-8892', 'inventarios@andeslogistica.pe', 3, TRUE, NOW(), NOW()),
('Atención Comercial', 'Diego Salinas', '01-241-7731', 'comercial.miraflores@andeslogistica.pe', 4, TRUE, NOW(), NOW()),
('Punto de Venta y Caja Surco', 'Martín Flores', '01-618-3211', 'pos.surco@pacificoretail.pe', 5, TRUE, NOW(), NOW()),
('Administración Tienda Surco', 'Claudia Vega', '01-618-3212', 'admin.surco@pacificoretail.pe', 5, TRUE, NOW(), NOW()),
('Caja y Atención San Miguel', 'Patricia Ramos', '01-566-1921', 'caja.sanmiguel@pacificoretail.pe', 6, TRUE, NOW(), NOW()),
('Admisión y Triaje Lince', 'Dr. Héctor Silva', '01-470-9911', 'admision@saludintegral.pe', 7, TRUE, NOW(), NOW()),
('Laboratorio Clínico Lince', 'Dra. Rosa Núñez', '01-470-9912', 'laboratorio@saludintegral.pe', 7, TRUE, NOW(), NOW()),
('Consultorios Barranco', 'Dra. Sofía Cáceres', '01-252-4111', 'consultorios.barranco@saludintegral.pe', 8, TRUE, NOW(), NOW()),
('Recepción y Farmacia Barranco', 'Luis Medina', '01-252-4112', 'farmacia.barranco@saludintegral.pe', 8, TRUE, NOW(), NOW());-- 7. Usuarios (IDs 1..34)

-- 1 ADMINISTRADOR (ID 1)
-- 3 SOPORTE_TECNICO (IDs 2..4)
-- 4 SOPORTE_INSITU (IDs 5..8)
-- 4 CLIENTE_EMPRESA (IDs 9..12)
-- 6 CLIENTE_SUCURSAL (IDs 13..18)
-- 16 CLIENTE_TRABAJADOR (IDs 19..34)
INSERT INTO usuarios (nombre, apellido, correo, password, telefono, is_active, id_rol, id_cliente, id_sucursal, id_area, created_at, updated_at) VALUES
('Jack', 'Leandro', 'admin@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987654321', TRUE, 1, NULL, NULL, NULL, NOW(), NOW()),
('Ana', 'López', 'ana.soporte@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '999888771', TRUE, 2, NULL, NULL, NULL, NOW(), NOW()),
('Bruno', 'Salazar', 'bruno.remoto@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '999888773', TRUE, 2, NULL, NULL, NULL, NOW(), NOW()),
('Carla', 'Ponce', 'carla.remoto@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '999888774', TRUE, 2, NULL, NULL, NULL, NOW(), NOW()),
('Luis', 'Torres', 'luis.insitu@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '999888772', TRUE, 3, NULL, NULL, NULL, NOW(), NOW()),
('Mario', 'Cárdenas', 'mario.insitu@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '999888775', TRUE, 3, NULL, NULL, NULL, NOW(), NOW()),
('Nadia', 'Reyes', 'nadia.insitu@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '999888776', TRUE, 3, NULL, NULL, NULL, NOW(), NOW()),
('Óscar', 'Navarro', 'oscar.insitu@zaint.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '999888777', TRUE, 3, NULL, NULL, NULL, NOW(), NOW()),
('Carlos', 'Mendoza', 'example@gmail.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '123456789', TRUE, 4, 1, 1, 1, NOW(), NOW()),
('Roberto', 'Quispe', 'empresa.andes@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987112200', TRUE, 4, 2, 3, 5, NOW(), NOW()),
('Valeria', 'Castro', 'empresa.pacifico@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987445500', TRUE, 4, 3, 5, 8, NOW(), NOW()),
('Héctor', 'Silva', 'empresa.salud@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987778800', TRUE, 4, 4, 7, 11, NOW(), NOW()),
('María', 'Vargas', 'maria.sucursal2@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '988333441', TRUE, 5, 1, 2, 3, NOW(), NOW()),
('Lucía', 'Paredes', 'sucursal.callao@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987112201', TRUE, 5, 2, 3, 5, NOW(), NOW()),
('Diego', 'Salinas', 'sucursal.miraflores@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987112202', TRUE, 5, 2, 4, 7, NOW(), NOW()),
('Martín', 'Flores', 'sucursal.surco@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987445501', TRUE, 5, 3, 5, 8, NOW(), NOW()),
('Patricia', 'Ramos', 'sucursal.sanmiguel@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987445503', TRUE, 5, 3, 6, 10, NOW(), NOW()),
('Sofía', 'Cáceres', 'sucursal.barranco@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987778802', TRUE, 5, 4, 8, 13, NOW(), NOW()),
('Jorge', 'Pérez', 'jorge.sede1@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '988555661', TRUE, 6, 1, 1, 1, NOW(), NOW()),
('Elena', 'Chávez', 'elena.contab@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '988555662', TRUE, 6, 1, 1, 2, NOW(), NOW()),
('Pedro', 'Ruiz', 'pedro.almacen@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '988555663', TRUE, 6, 1, 2, 4, NOW(), NOW()),
('Andrea', 'Morales', 'andrea.norte@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '988555664', TRUE, 6, 1, 2, 3, NOW(), NOW()),
('Sofía', 'Huamán', 'sofia.callao@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987112203', TRUE, 6, 2, 3, 5, NOW(), NOW()),
('Renzo', 'Aguilar', 'renzo.callao@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987112205', TRUE, 6, 2, 3, 6, NOW(), NOW()),
('Marco', 'Delgado', 'marco.miraflores@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987112204', TRUE, 6, 2, 4, 7, NOW(), NOW()),
('Paola', 'Espinoza', 'paola.miraflores@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987112206', TRUE, 6, 2, 4, 7, NOW(), NOW()),
('Camila', 'Rojas', 'camila.surco@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987445502', TRUE, 6, 3, 5, 8, NOW(), NOW()),
('Claudia', 'Vega', 'claudia.surco@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987445504', TRUE, 6, 3, 5, 9, NOW(), NOW()),
('Kevin', 'Tello', 'kevin.sanmiguel@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987445505', TRUE, 6, 3, 6, 10, NOW(), NOW()),
('Fiorella', 'Guerrero', 'fiorella.sanmiguel@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987445506', TRUE, 6, 3, 6, 10, NOW(), NOW()),
('Natalia', 'Mendoza', 'natalia.lab@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987778801', TRUE, 6, 4, 7, 12, NOW(), NOW()),
('Rosa', 'Núñez', 'rosa.lab@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987778803', TRUE, 6, 4, 7, 12, NOW(), NOW()),
('Luis', 'Medina', 'luis.barranco@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987778804', TRUE, 6, 4, 8, 14, NOW(), NOW()),
('Valeria', 'Ortiz', 'valeria.barranco@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', '987778805', TRUE, 6, 4, 8, 13, NOW(), NOW());-- 8. Cobertura de Técnicos InSitu (IDs 5..8) en Zonas (IDs 1..4)

INSERT INTO tecnicos_zonas (id_tecnico, id_zona, created_at) VALUES
(5, 1, NOW()),
(5, 4, NOW()),
(6, 2, NOW()),
(7, 3, NOW()),
(7, 4, NOW()),
(8, 1, NOW()),
(8, 2, NOW()),
(8, 3, NOW());-- 9. Catálogo de Software (IDs 1..6)

INSERT INTO software (id_cliente, id_sucursal, nombre_software, categoria, tipo_licencia, licencia_master_key, proveedor, limite_equipos, licencias_usadas, fecha_compra, fecha_caducidad, estado, is_active, created_at, updated_at) VALUES
(1, 1, 'Microsoft Office 365 Business', 'Ofimática', 'Corporativa Flotante', 'O365-MASTER-KEY', 'Microsoft', 50, 5, '2026-01-01', '2027-01-01', 'Activo', TRUE, NOW(), NOW()),
(1, 1, 'Adobe Creative Cloud', 'Diseño', 'Monousuario / OEM', 'PS-MASTER-KEY', 'Adobe', 5, 1, '2026-02-01', '2027-02-01', 'Activo', TRUE, NOW(), NOW()),
(2, 3, 'SAP Business One Client', 'ERP / Gestión', 'Corporativa Flotante', 'SAPB1-ANDES-KEY', 'SAP', 30, 4, '2026-02-01', '2027-02-01', 'Activo', TRUE, NOW(), NOW()),
(3, 5, 'POS Retail Suite Enterprise', 'Punto de Venta', 'Empresarial Ilimitada', 'POS-PACIFICO-KEY', 'RetailSoft', 100, 4, '2026-03-01', '2027-03-01', 'Activo', TRUE, NOW(), NOW()),
(4, 7, 'LIS & HIS Sistema Clínico', 'Salud / Laboratorio', 'Corporativa Flotante', 'LABCORE-SALUD-KEY', 'MedSoft', 40, 4, '2026-01-20', '2027-01-20', 'Activo', TRUE, NOW(), NOW()),
(1, 2, 'Endpoint Antivirus Corporativo', 'Seguridad', 'Corporativa Flotante', 'AV-CORP-2026', 'Bitdefender', 100, 3, '2026-01-10', '2027-01-10', 'Activo', TRUE, NOW(), NOW());-- 10. Equipos (IDs 1..45)

-- 10. Equipos (IDs 1..45) con valores exactos del ENUM equipos_estado
INSERT INTO equipos (nombre_equipo, tipo, marca_modelo, num_serie, estado, ult_revision, rev_programada, id_trabajador, id_cliente, id_sucursal, id_area, observaciones, is_active, created_at, updated_at) VALUES
('PC-SISTEMAS-01', 'Desktop', 'Dell OptiPlex 7090', 'DL-889900', 'Activo', '2026-01-15', '2026-07-15', 19, 1, 1, 1, 'Estación principal del área de sistemas', TRUE, NOW(), NOW()),
('LAP-SISTEMAS-02', 'Laptop', 'Lenovo ThinkPad T14', 'LN-112233', 'Activo', '2026-02-10', '2026-08-10', 19, 1, 1, 1, 'Laptop de soporte y despliegue TI', TRUE, NOW(), NOW()),
('PC-SISTEMAS-03', 'Desktop', 'Dell Precision 3660', 'DL-100103', 'Activo', '2026-03-01', '2026-09-01', 19, 1, 1, 1, 'Workstation para pruebas de compilación', TRUE, NOW(), NOW()),
('PC-CONTAB-01', 'Desktop', 'HP ProDesk 600 G8', 'HP-200101', 'Activo', '2026-02-18', '2026-08-18', 20, 1, 1, 2, 'Estación de cierre contable mensual', TRUE, NOW(), NOW()),
('LAP-CONTAB-02', 'Laptop', 'Dell Latitude 5540', 'DL-200102', 'Activo', '2026-03-05', '2026-09-05', 20, 1, 1, 2, 'Laptop para conciliación y reportes', TRUE, NOW(), NOW()),
('SRV-TEST-01', 'Servidor', 'Dell PowerEdge T350', 'DL-200103', 'En Mantenimiento', '2026-04-01', '2026-07-01', NULL, 1, 1, 1, 'Servidor interno de pruebas y staging', TRUE, NOW(), NOW()),
('PC-STOCK-01', 'Desktop', 'Lenovo ThinkCentre M75q', 'LN-200104', 'En Almacén', '2026-01-10', '2026-07-10', NULL, 1, 1, 1, 'Equipo de reemplazo en almacén TI', TRUE, NOW(), NOW()),
('IMP-SEDE1-01', 'Impresora', 'HP LaserJet Pro M404dn', 'HP-200105', 'Activo', '2026-02-12', '2026-08-12', NULL, 1, 1, 2, 'Impresora de red área contabilidad', TRUE, NOW(), NOW()),
('PC-NORTE-01', 'Desktop', 'HP ProDesk 400 G9', 'HP-774411', 'Activo', '2026-05-12', '2026-11-12', 21, 1, 2, 4, 'Estación de control en almacén norte', TRUE, NOW(), NOW()),
('PC-NORTE-02', 'Desktop', 'HP ProDesk 400 G9', 'HP-774412', 'Activo', '2026-05-15', '2026-11-15', 21, 1, 2, 4, 'Terminal de recepción de mercadería norte', TRUE, NOW(), NOW()),
('LAP-NORTE-03', 'Laptop', 'Lenovo ThinkPad E14', 'LN-774413', 'Activo', '2026-05-18', '2026-11-18', 22, 1, 2, 3, 'Laptop de coordinación operativa norte', TRUE, NOW(), NOW()),
('PC-NORTE-04', 'Desktop', 'Dell OptiPlex 3000', 'DL-774414', 'En Mantenimiento', '2026-04-20', '2026-08-20', NULL, 1, 2, 3, 'Pendiente revisión de fuente y ventilación', TRUE, NOW(), NOW()),
('IMP-NORTE-05', 'Impresora', 'Brother HL-L5210DW', 'BR-774415', 'En Almacén', '2026-02-01', '2026-08-01', NULL, 1, 2, 4, 'Impresora láser de respaldo sucursal norte', TRUE, NOW(), NOW()),
('LAP-CALLAO-01', 'Laptop', 'Dell Latitude 5440', 'DL-552299', 'Activo', '2026-06-20', '2026-12-20', 23, 2, 3, 5, 'Equipo de coordinación de flota Callao', TRUE, NOW(), NOW()),
('PC-CALLAO-02', 'Desktop', 'Dell OptiPlex 5000', 'DL-552300', 'Activo', '2026-06-22', '2026-12-22', 23, 2, 3, 5, 'Estación de despacho y guías de remisión', TRUE, NOW(), NOW()),
('PC-CALLAO-03', 'Desktop', 'HP EliteDesk 800 G8', 'HP-552301', 'Activo', '2026-05-10', '2026-11-10', 24, 2, 3, 6, 'Estación de control de inventarios Callao', TRUE, NOW(), NOW()),
('SCAN-CALLAO-04', 'Escáner', 'Honeywell Xenon 1950g', 'HW-552302', 'Activo', '2026-05-11', '2026-11-11', 24, 2, 3, 6, 'Escáner de código de barras en inventario', TRUE, NOW(), NOW()),
('PC-CALLAO-05', 'Desktop', 'Lenovo ThinkCentre M70t', 'LN-552303', 'En Almacén', '2026-03-11', '2026-09-11', NULL, 2, 3, 5, 'PC en almacén planta Callao', TRUE, NOW(), NOW()),
('IMP-CALLAO-06', 'Impresora', 'Zebra ZT411 Industrial', 'ZB-552304', 'En Mantenimiento', '2026-04-05', '2026-10-05', NULL, 2, 3, 5, 'Revisión de rodillo térmico de etiquetas', TRUE, NOW(), NOW()),
('LAP-MIRA-01', 'Laptop', 'HP ProBook 450 G10', 'HP-441001', 'Activo', '2026-04-14', '2026-10-14', 25, 2, 4, 7, 'Laptop comercial de atención Miraflores', TRUE, NOW(), NOW()),
('PC-MIRA-02', 'Desktop', 'Lenovo ThinkCentre Neo 50s', 'LN-441002', 'Activo', '2026-04-16', '2026-10-16', 25, 2, 4, 7, 'PC de ventanilla comercial Miraflores', TRUE, NOW(), NOW()),
('LAP-MIRA-03', 'Laptop', 'Dell Latitude 3440', 'DL-441003', 'Activo', '2026-04-18', '2026-10-18', 26, 2, 4, 7, 'Laptop ejecutiva de seguimiento clientes', TRUE, NOW(), NOW()),
('IMP-MIRA-04', 'Impresora', 'Epson EcoTank L5290', 'EP-441004', 'Activo', '2026-03-25', '2026-09-25', NULL, 2, 4, 7, 'Multifuncional de agencia Miraflores', TRUE, NOW(), NOW()),
('POS-SURCO-01', 'Terminal POS', 'Epson OmniLink TM-T88VI', 'EP-336699', 'Activo', '2026-07-05', '2027-01-05', 27, 3, 5, 8, 'Terminal de caja 1 en Surco', TRUE, NOW(), NOW()),
('POS-SURCO-02', 'Terminal POS', 'Epson OmniLink TM-T88VI', 'EP-336700', 'Activo', '2026-07-05', '2027-01-05', 27, 3, 5, 8, 'Terminal de caja 2 en Surco', TRUE, NOW(), NOW()),
('LAP-SURCO-03', 'Laptop', 'Lenovo ThinkPad L14', 'LN-336701', 'Activo', '2026-05-28', '2026-11-28', 28, 3, 5, 9, 'Laptop administrativa de tienda Surco', TRUE, NOW(), NOW()),
('PC-SURCO-04', 'Desktop', 'HP ProDesk 400 G9', 'HP-336702', 'Activo', '2026-05-29', '2026-11-29', 28, 3, 5, 9, 'PC de oficina administrativa Surco', TRUE, NOW(), NOW()),
('POS-SURCO-05', 'Terminal POS', 'Star Micronics mPOP', 'SM-336703', 'En Almacén', '2026-02-20', '2026-08-20', NULL, 3, 5, 8, 'Caja móvil de respaldo para campañas', TRUE, NOW(), NOW()),
('PC-SURCO-06', 'Desktop', 'Dell OptiPlex 3090', 'DL-336704', 'Retirado', '2025-11-10', NULL, NULL, 3, 5, 9, 'Dado de baja por obsolescencia', FALSE, NOW(), NOW()),
('POS-SM-01', 'Terminal POS', 'Epson OmniLink TM-T88VI', 'EP-600101', 'Activo', '2026-06-01', '2026-12-01', 29, 3, 6, 10, 'Caja principal San Miguel', TRUE, NOW(), NOW()),
('POS-SM-02', 'Terminal POS', 'Epson OmniLink TM-T88VI', 'EP-600102', 'Activo', '2026-06-02', '2026-12-02', 30, 3, 6, 10, 'Caja secundaria San Miguel', TRUE, NOW(), NOW()),
('LAP-SM-03', 'Laptop', 'HP ProBook 440 G10', 'HP-600103', 'En Mantenimiento', '2026-04-12', '2026-10-12', NULL, 3, 6, 10, 'Cambio de teclado y revisión de bisagras', TRUE, NOW(), NOW()),
('PC-SM-04', 'Desktop', 'Dell OptiPlex 3080', 'DL-600104', 'Retirado', '2025-10-15', NULL, NULL, 3, 6, 10, 'Retirado por daño de placa', FALSE, NOW(), NOW()),
('PC-CLINICA-01', 'Desktop', 'HP ProOne 440 G9', 'HP-700101', 'Activo', '2026-06-12', '2026-12-12', 31, 4, 7, 12, 'All-in-One laboratorio clínico 1', TRUE, NOW(), NOW()),
('PC-CLINICA-02', 'Desktop', 'HP ProOne 440 G9', 'HP-700102', 'Activo', '2026-06-14', '2026-12-14', 32, 4, 7, 12, 'All-in-One laboratorio clínico 2', TRUE, NOW(), NOW()),
('LAP-CLINICA-03', 'Laptop', 'Dell Latitude 7440', 'DL-700103', 'Activo', '2026-05-19', '2026-11-19', 31, 4, 7, 12, 'Laptop de control de muestras Lince', TRUE, NOW(), NOW()),
('PC-CLINICA-04', 'Desktop', 'Lenovo ThinkCentre M75t', 'LN-700104', 'Activo', '2026-05-20', '2026-11-20', NULL, 4, 7, 11, 'PC de admisión y triaje Lince', TRUE, NOW(), NOW()),
('IMP-CLINICA-05', 'Impresora', 'Zebra ZD421 Etiquetadora', 'ZB-700105', 'En Almacén', '2026-05-21', '2026-11-21', NULL, 4, 7, 12, 'Impresora térmica de respaldo laboratorio', TRUE, NOW(), NOW()),
('PC-CLINICA-06', 'Desktop', 'Dell OptiPlex 7080', 'DL-700106', 'Retirado', '2025-10-05', NULL, NULL, 4, 7, 11, 'Retirado tras renovación de parque en Lince', FALSE, NOW(), NOW()),
('PC-BARR-01', 'Desktop', 'HP ProOne 440 G9', 'HP-800101', 'Activo', '2026-06-05', '2026-12-05', 33, 4, 8, 14, 'Estación de farmacia y dispensación Barranco', TRUE, NOW(), NOW()),
('PC-BARR-02', 'Desktop', 'HP ProOne 440 G9', 'HP-800102', 'Activo', '2026-06-06', '2026-12-06', 33, 4, 8, 14, 'PC de caja y facturación farmacia Barranco', TRUE, NOW(), NOW()),
('LAP-BARR-03', 'Laptop', 'Dell Latitude 5440', 'DL-800103', 'Activo', '2026-06-08', '2026-12-08', 34, 4, 8, 13, 'Laptop de consultorio médico Barranco', TRUE, NOW(), NOW()),
('PC-BARR-04', 'Desktop', 'Lenovo ThinkCentre Neo 50s', 'LN-800104', 'Activo', '2026-06-09', '2026-12-09', 34, 4, 8, 13, 'PC de registro de historias clínicas Barranco', TRUE, NOW(), NOW()),
('IMP-BARR-05', 'Impresora', 'Brother HL-L2350DW', 'BR-800105', 'En Mantenimiento', '2026-04-18', '2026-10-18', NULL, 4, 8, 13, 'Atasco recurrente en alimentador Barranco', TRUE, NOW(), NOW()),
('LAP-BARR-06', 'Laptop', 'HP ProBook 450 G8', 'HP-800106', 'En Almacén', '2026-03-15', '2026-09-15', NULL, 4, 8, 14, 'Equipo portátil de reserva en Barranco', TRUE, NOW(), NOW());

-- 11. Catálogo de Hardware (IDs 1..60: componentes instalados en equipos y piezas retiradas/en stock)
INSERT INTO hardware (tipo_componente, marca_modelo, numero_serie, proveedor, fecha_compra, costo_unitario, url_factura, estado, id_equipo_actual, created_at, updated_at) VALUES
-- Equipo 1 (PC-SISTEMAS-01): Placa Base, CPU, RAM, NVMe + 1 pieza retirada histórica
('Placa Base', 'Dell OptiPlex 7090 System Board', 'HW-EQ01-MB', 'PC Factory', '2025-11-15', 145.00, NULL, 'Instalado', 1, NOW(), NOW()),
('Procesador (CPU)', 'Intel Core i7-11700', 'HW-EQ01-CPU', 'Memory Kings', '2025-11-15', 295.00, NULL, 'Instalado', 1, NOW(), NOW()),
('Memoria RAM', 'Corsair 16GB DDR4 3200MHz', 'HW-EQ01-RAM', 'PC Factory', '2025-12-01', 40.00, NULL, 'Instalado', 1, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Western Digital NVMe 500GB', 'HW-EQ01-SSD', 'PC Factory', '2025-12-01', 50.00, NULL, 'Instalado', 1, NOW(), NOW()),
('Almacenamiento HDD', 'Seagate Barracuda 500GB HDD', 'HW-EQ01-OLD-HDD', 'PC Factory', '2023-05-10', 32.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),

-- Equipo 2 (LAP-SISTEMAS-02): Placa Base, CPU, RAM, NVMe + 1 RAM retirada histórica
('Placa Base', 'Lenovo ThinkPad T14 Mainboard', 'HW-EQ02-MB', 'Memory Kings', '2025-12-01', 180.00, NULL, 'Instalado', 2, NOW(), NOW()),
('Procesador (CPU)', 'AMD Ryzen 7 PRO 5850U', 'HW-EQ02-CPU', 'Memory Kings', '2025-12-01', 270.00, NULL, 'Instalado', 2, NOW(), NOW()),
('Memoria RAM', 'Corsair 16GB DDR4 3200MHz', 'HW-EQ02-RAM', 'PC Factory', '2026-01-10', 42.00, NULL, 'Instalado', 2, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Kingston NV2 512GB NVMe', 'HW-EQ02-SSD', 'Impacto', '2025-12-01', 45.00, NULL, 'Instalado', 2, NOW(), NOW()),
('Memoria RAM', 'Samsung 8GB DDR4 SO-DIMM', 'HW-EQ02-OLD-RAM', 'Impacto', '2024-02-15', 24.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),

-- Equipo 3 (PC-SISTEMAS-03): Placa Base, CPU, RAM, NVMe
('Placa Base', 'Dell Precision 3660 Motherboard', 'HW-EQ03-MB', 'PC Factory', '2026-01-05', 165.00, NULL, 'Instalado', 3, NOW(), NOW()),
('Procesador (CPU)', 'Intel Core i7-12700', 'HW-EQ03-CPU', 'Memory Kings', '2026-01-05', 310.00, NULL, 'Instalado', 3, NOW(), NOW()),
('Memoria RAM', 'Crucial 32GB DDR5 4800MHz', 'HW-EQ03-RAM', 'Memory Kings', '2026-01-05', 98.00, NULL, 'Instalado', 3, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Samsung 980 PRO 1TB NVMe', 'HW-EQ03-SSD', 'Impacto', '2026-01-05', 95.00, NULL, 'Instalado', 3, NOW(), NOW()),

-- Equipo 4 (PC-CONTAB-01): Placa Base, CPU, RAM, NVMe + 1 PSU retirada histórica
('Placa Base', 'HP ProDesk 600 G8 System Board', 'HW-EQ04-MB', 'Memory Kings', '2026-01-12', 135.00, NULL, 'Instalado', 4, NOW(), NOW()),
('Procesador (CPU)', 'Intel Core i5-11500', 'HW-EQ04-CPU', 'Memory Kings', '2026-01-12', 195.00, NULL, 'Instalado', 4, NOW(), NOW()),
('Memoria RAM', 'Kingston Fury 16GB DDR4', 'HW-EQ04-RAM', 'Impacto', '2026-01-12', 41.00, NULL, 'Instalado', 4, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Kingston NV2 500GB PCIe 4.0', 'HW-EQ04-SSD', 'Memory Kings', '2026-01-15', 42.00, NULL, 'Instalado', 4, NOW(), NOW()),
('Fuente de Poder (PSU)', 'HP 180W Internal PSU Gen1', 'HW-EQ04-OLD-PSU', 'PC Factory', '2023-08-20', 48.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),

-- Equipo 5 (LAP-CONTAB-02): Placa Base, CPU, RAM, NVMe
('Placa Base', 'Dell Latitude 5540 System Board', 'HW-EQ05-MB', 'PC Factory', '2026-01-18', 175.00, NULL, 'Instalado', 5, NOW(), NOW()),
('Procesador (CPU)', 'Intel Core i5-1345U', 'HW-EQ05-CPU', 'Memory Kings', '2026-01-18', 220.00, NULL, 'Instalado', 5, NOW(), NOW()),
('Memoria RAM', 'Crucial 16GB DDR4 3200MHz', 'HW-EQ05-RAM', 'Impacto', '2026-01-20', 38.00, NULL, 'Instalado', 5, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Crucial P3 Plus 500GB NVMe', 'HW-EQ05-SSD', 'Impacto', '2026-01-20', 48.00, NULL, 'Instalado', 5, NOW(), NOW()),

-- Equipo 6 (SRV-TEST-01 - En Mantenimiento): Placa Base, CPU, Fuente PSU + 1 Fuente PSU retirada
('Placa Base', 'Dell PowerEdge T350 System Board', 'HW-EQ06-MB', 'PC Factory', '2025-10-01', 260.00, NULL, 'Instalado', 6, NOW(), NOW()),
('Procesador (CPU)', 'Intel Xeon E-2334', 'HW-EQ06-CPU', 'Memory Kings', '2025-10-01', 340.00, NULL, 'Instalado', 6, NOW(), NOW()),
('Fuente de Poder (PSU)', 'Dell 550W Redundant PSU', 'HW-EQ06-PSU', 'PC Factory', '2026-02-01', 120.00, NULL, 'Instalado', 6, NOW(), NOW()),
('Fuente de Poder (PSU)', 'Dell 350W Standard PSU', 'HW-EQ06-OLD-PSU', 'PC Factory', '2023-04-10', 75.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),

-- Equipos 7..13 (Stock y Sucursal Norte): componentes principales + retirados en equipos 9 y 12
('Placa Base', 'Lenovo ThinkCentre M75q Board', 'HW-EQ07-MB', 'Memory Kings', '2026-01-08', 125.00, NULL, 'Instalado', 7, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Crucial P3 Plus 500GB NVMe', 'HW-EQ07-SSD', 'Impacto', '2026-01-08', 48.00, NULL, 'Instalado', 7, NOW(), NOW()),
('Placa Base', 'HP LaserJet Pro M404 Formatter', 'HW-EQ08-MB', 'Memory Kings', '2026-02-05', 85.00, NULL, 'Instalado', 8, NOW(), NOW()),
('Placa Base', 'HP ProDesk 400 G9 System Board', 'HW-EQ09-MB', 'PC Factory', '2026-02-20', 130.00, NULL, 'Instalado', 9, NOW(), NOW()),
('Memoria RAM', 'Kingston Fury 8GB DDR4', 'HW-EQ09-RAM', 'Impacto', '2026-03-01', 28.00, NULL, 'Instalado', 9, NOW(), NOW()),
('Memoria RAM', 'Kingston ValueRAM 4GB DDR4', 'HW-EQ09-OLD-RAM', 'Impacto', '2023-09-12', 18.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'WD Blue SN580 500GB NVMe', 'HW-EQ10-SSD', 'PC Factory', '2026-03-02', 46.00, NULL, 'Instalado', 10, NOW(), NOW()),
('Placa Base', 'Lenovo ThinkPad E14 Board', 'HW-EQ11-MB', 'Memory Kings', '2026-03-04', 150.00, NULL, 'Instalado', 11, NOW(), NOW()),
('Memoria RAM', 'Samsung 16GB DDR4 SO-DIMM', 'HW-EQ11-RAM', 'Memory Kings', '2026-03-05', 44.00, NULL, 'Instalado', 11, NOW(), NOW()),
('Fuente de Poder (PSU)', 'Dell OptiPlex 260W PSU', 'HW-EQ12-PSU', 'PC Factory', '2026-02-12', 58.00, NULL, 'Instalado', 12, NOW(), NOW()),
('Fuente de Poder (PSU)', 'Dell OptiPlex 200W Legacy PSU', 'HW-EQ12-OLD-PSU', 'PC Factory', '2023-03-18', 39.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),
('Placa Base', 'Brother HL-L5210DW Mainboard', 'HW-EQ13-MB', 'Memory Kings', '2026-01-22', 70.00, NULL, 'Instalado', 13, NOW(), NOW()),

-- Equipos 14..23 (Callao y Miraflores): Placa Base, CPU, RAM/SSD + retirados en 14 y 19
('Placa Base', 'Dell Latitude 5440 Mainboard', 'HW-EQ14-MB', 'PC Factory', '2026-02-10', 170.00, NULL, 'Instalado', 14, NOW(), NOW()),
('Procesador (CPU)', 'Intel Core i5-1335U', 'HW-EQ14-CPU', 'Memory Kings', '2026-02-10', 210.00, NULL, 'Instalado', 14, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Kingston NV2 1TB PCIe 4.0', 'HW-EQ14-SSD', 'Memory Kings', '2026-02-15', 75.00, NULL, 'Instalado', 14, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Kingston NV2 256GB NVMe', 'HW-EQ14-OLD-SSD', 'Memory Kings', '2024-01-10', 32.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),
('Placa Base', 'Dell OptiPlex 5000 Board', 'HW-EQ15-MB', 'PC Factory', '2026-02-18', 140.00, NULL, 'Instalado', 15, NOW(), NOW()),
('Memoria RAM', 'Corsair Vengeance 16GB DDR4', 'HW-EQ15-RAM', 'PC Factory', '2026-02-18', 42.00, NULL, 'Instalado', 15, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Samsung 980 PRO 1TB NVMe', 'HW-EQ16-SSD', 'Impacto', '2026-02-20', 95.00, NULL, 'Instalado', 16, NOW(), NOW()),
('Placa Base', 'Honeywell Xenon Logic Board', 'HW-EQ17-MB', 'Memory Kings', '2026-02-25', 65.00, NULL, 'Instalado', 17, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Crucial MX500 500GB SATA', 'HW-EQ18-SSD', 'Impacto', '2026-01-30', 49.00, NULL, 'Instalado', 18, NOW(), NOW()),
('Placa Base', 'Zebra ZT411 Main Logic Board', 'HW-EQ19-MB', 'Memory Kings', '2026-02-14', 110.00, NULL, 'Instalado', 19, NOW(), NOW()),
('Placa Base', 'Zebra ZT411 Legacy Board', 'HW-EQ19-OLD-MB', 'Memory Kings', '2023-07-04', 82.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),
('Placa Base', 'HP ProBook 450 G10 Board', 'HW-EQ20-MB', 'PC Factory', '2026-03-04', 160.00, NULL, 'Instalado', 20, NOW(), NOW()),
('Memoria RAM', 'Kingston 16GB DDR5 4800MHz', 'HW-EQ20-RAM', 'PC Factory', '2026-03-04', 56.00, NULL, 'Instalado', 20, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'WD Black SN770 500GB NVMe', 'HW-EQ21-SSD', 'Impacto', '2026-03-06', 54.00, NULL, 'Instalado', 21, NOW(), NOW()),
('Memoria RAM', 'Crucial 16GB DDR4 SO-DIMM', 'HW-EQ22-RAM', 'Memory Kings', '2026-03-08', 41.00, NULL, 'Instalado', 22, NOW(), NOW()),
('Placa Base', 'Epson EcoTank L5290 Board', 'HW-EQ23-MB', 'PC Factory', '2026-02-19', 78.00, NULL, 'Instalado', 23, NOW(), NOW()),

-- Equipos 24..45 (Surco, San Miguel, Clínica Lince y Barranco): componentes variados + retirados
('Placa Base', 'Epson TM-T88VI Interface Board', 'HW-EQ24-MB', 'Memory Kings', '2026-03-11', 64.00, NULL, 'Instalado', 24, NOW(), NOW()),
('Placa Base', 'Epson TM-T88VI Logic Board', 'HW-EQ25-MB', 'Memory Kings', '2026-03-12', 64.00, NULL, 'Instalado', 25, NOW(), NOW()),
('Placa Base', 'Lenovo ThinkPad L14 Board', 'HW-EQ26-MB', 'Memory Kings', '2026-03-14', 148.00, NULL, 'Instalado', 26, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Kingston NV2 500GB NVMe', 'HW-EQ26-SSD', 'Impacto', '2026-03-14', 43.00, NULL, 'Instalado', 26, NOW(), NOW()),
('Memoria RAM', 'Corsair 16GB DDR4 3200MHz', 'HW-EQ27-RAM', 'PC Factory', '2026-03-15', 39.00, NULL, 'Instalado', 27, NOW(), NOW()),
('Placa Base', 'Star mPOP Control Board', 'HW-EQ28-MB', 'Memory Kings', '2026-01-28', 69.00, NULL, 'Instalado', 28, NOW(), NOW()),
('Almacenamiento HDD', 'Seagate Barracuda 1TB HDD', 'HW-EQ29-HDD', 'PC Factory', '2024-06-10', 45.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),
('Placa Base', 'Epson POS Logic Unit SM-01', 'HW-EQ30-MB', 'Memory Kings', '2026-03-18', 66.00, NULL, 'Instalado', 30, NOW(), NOW()),
('Placa Base', 'Epson POS Logic Unit SM-02', 'HW-EQ31-MB', 'Memory Kings', '2026-03-19', 66.00, NULL, 'Instalado', 31, NOW(), NOW()),
('Memoria RAM', 'HP 16GB DDR4 SO-DIMM', 'HW-EQ32-RAM', 'Impacto', '2026-02-22', 45.00, NULL, 'Instalado', 32, NOW(), NOW()),
('Almacenamiento HDD', 'WD Blue 500GB SATA HDD', 'HW-EQ33-HDD', 'PC Factory', '2024-05-12', 35.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),
('Placa Base', 'HP ProOne 440 G9 System Board', 'HW-EQ34-MB', 'Memory Kings', '2026-03-01', 175.00, NULL, 'Instalado', 34, NOW(), NOW()),
('Procesador (CPU)', 'Intel Core i5-13500', 'HW-EQ34-CPU', 'Memory Kings', '2026-03-01', 240.00, NULL, 'Instalado', 34, NOW(), NOW()),
('Memoria RAM', 'Crucial 16GB DDR5 4800MHz', 'HW-EQ34-RAM', 'Memory Kings', '2026-03-01', 55.00, NULL, 'Instalado', 34, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Samsung 980 PRO 500GB NVMe', 'HW-EQ35-SSD', 'Impacto', '2026-03-03', 68.00, NULL, 'Instalado', 35, NOW(), NOW()),
('Memoria RAM', 'Kingston 16GB DDR5 SO-DIMM', 'HW-EQ36-RAM', 'PC Factory', '2026-03-07', 58.00, NULL, 'Instalado', 36, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Lenovo 512GB Opal NVMe', 'HW-EQ37-SSD', 'Memory Kings', '2026-03-09', 52.00, NULL, 'Instalado', 37, NOW(), NOW()),
('Placa Base', 'Zebra ZD421 Thermal Board', 'HW-EQ38-MB', 'PC Factory', '2026-03-13', 88.00, NULL, 'Instalado', 38, NOW(), NOW()),
('Almacenamiento HDD', 'Seagate 1TB Enterprise HDD', 'HW-EQ39-HDD', 'Impacto', '2024-04-18', 52.00, NULL, 'Baja / Descarte', NULL, NOW(), NOW()),
('Memoria RAM', 'Crucial 16GB DDR4 3200MHz', 'HW-EQ40-RAM', 'PC Factory', '2026-03-20', 40.00, NULL, 'Instalado', 40, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'Kingston KC3000 512GB NVMe', 'HW-EQ41-SSD', 'Memory Kings', '2026-03-21', 59.00, NULL, 'Instalado', 41, NOW(), NOW()),
('Memoria RAM', 'Corsair 16GB DDR4 SO-DIMM', 'HW-EQ42-RAM', 'Impacto', '2026-03-22', 43.00, NULL, 'Instalado', 42, NOW(), NOW()),
('Almacenamiento SSD/NVMe', 'WD Blue SN580 1TB NVMe', 'HW-EQ43-SSD', 'PC Factory', '2026-03-24', 72.00, NULL, 'Instalado', 43, NOW(), NOW()),
('Placa Base', 'Brother HL-L2350DW Mainboard', 'HW-EQ44-MB', 'Memory Kings', '2026-02-27', 61.00, NULL, 'Instalado', 44, NOW(), NOW()),
('Memoria RAM', 'HP 8GB DDR4 SO-DIMM', 'HW-EQ45-RAM', 'Impacto', '2026-02-16', 27.00, NULL, 'Instalado', 45, NOW(), NOW());

INSERT INTO software_equipos (id_software, id_equipo, licencia_especifica, correo_asociado, password_enc, fecha_instalacion, fecha_vencimiento, observaciones, is_active, created_at, updated_at) VALUES
(1, 1, 'O365-KEY-1111', 'jorge.sede1@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-01', 'Office en estación sistemas', TRUE, NOW(), NOW()),
(1, 2, 'O365-KEY-2222', 'jorge.sede1@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-01', 'Office en laptop sistemas', TRUE, NOW(), NOW()),
(1, 4, 'O365-KEY-3333', 'elena.contab@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-01', 'Office en PC contabilidad', TRUE, NOW(), NOW()),
(1, 5, 'O365-KEY-4444', 'elena.contab@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-01', 'Office en laptop contabilidad', TRUE, NOW(), NOW()),
(1, 11, 'O365-KEY-4455', 'andrea.norte@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-01', 'Office en laptop norte', TRUE, NOW(), NOW()),
(2, 2, 'PS-KEY-9999', 'diseno@innovaciontech.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-02-01', 'Licencia creativa asignada', TRUE, NOW(), NOW()),
(3, 14, 'SAP-KEY-5001', 'sofia.callao@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-02-01', 'Cliente SAP en laptop Callao', TRUE, NOW(), NOW()),
(3, 15, 'SAP-KEY-5002', 'sofia.callao@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-02-01', 'Cliente SAP en despacho Callao', TRUE, NOW(), NOW()),
(3, 16, 'SAP-KEY-5003', 'renzo.callao@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-02-01', 'Cliente SAP en inventarios Callao', TRUE, NOW(), NOW()),
(3, 20, 'SAP-KEY-5004', 'marco.miraflores@andeslogistica.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-02-01', 'Cliente SAP en agencia Miraflores', TRUE, NOW(), NOW()),
(4, 24, 'POS-KEY-6001', 'camila.surco@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-03-01', 'POS en caja 1 Surco', TRUE, NOW(), NOW()),
(4, 25, 'POS-KEY-6002', 'camila.surco@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-03-01', 'POS en caja 2 Surco', TRUE, NOW(), NOW()),
(4, 30, 'POS-KEY-6003', 'kevin.sanmiguel@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-03-01', 'POS en caja 1 San Miguel', TRUE, NOW(), NOW()),
(4, 31, 'POS-KEY-6004', 'fiorella.sanmiguel@pacificoretail.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-03-01', 'POS en caja 2 San Miguel', TRUE, NOW(), NOW()),
(5, 33, 'LIS-KEY-7001', 'natalia.lab@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-20', 'Módulo LIS en laboratorio 1', TRUE, NOW(), NOW()),
(5, 34, 'LIS-KEY-7002', 'rosa.lab@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-20', 'Módulo LIS en laboratorio 2', TRUE, NOW(), NOW()),
(5, 39, 'LIS-KEY-7003', 'luis.barranco@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-20', 'Módulo HIS en farmacia Barranco', TRUE, NOW(), NOW()),
(5, 41, 'LIS-KEY-7004', 'valeria.barranco@saludintegral.pe', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-20', 'Módulo HIS en consultorio Barranco', TRUE, NOW(), NOW()),
(6, 9, 'AV-KEY-8001', 'pedro.almacen@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-10', 'Antivirus en almacén norte 1', TRUE, NOW(), NOW()),
(6, 10, 'AV-KEY-8002', 'pedro.almacen@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-10', 'Antivirus en almacén norte 2', TRUE, NOW(), NOW()),
(6, 11, 'AV-KEY-8003', 'andrea.norte@empresa1.com', '$2b$10$L9WqvZ/2MA57qBqdmzp6PuthNnR51zuKAv2vwswCwCH1lDmNe2A5S', NOW(), '2027-01-10', 'Antivirus en laptop norte', TRUE, NOW(), NOW());-- 13. Historial de Hardware

-- 13. Historial de Hardware (componentes instalados is_actual = TRUE + registros retirados is_actual = FALSE)
INSERT INTO registro_hardware (fecha_instalacion, motivo_instalacion, fecha_retiro, motivo_retiro, salud_smart, is_actual, id_hardware, id_equipo, id_tecnico_resp, created_at, updated_at) VALUES
-- Equipo 1 (instalados + 1 retirado)
('2025-11-16 09:00:00', 'Instalación inicial de placa base en estación sistemas', NULL, NULL, '100% OK - Placa Estable', TRUE, 1, 1, 5, NOW(), NOW()),
('2025-11-16 09:15:00', 'Instalación de procesador Core i7 en estación sistemas', NULL, NULL, '100% OK - CPU Temperatura Normal', TRUE, 2, 1, 5, NOW(), NOW()),
('2025-12-02 09:30:00', 'Ampliación de memoria RAM a 16GB DDR4', NULL, NULL, '98% OK - RAM Estable', TRUE, 3, 1, 5, NOW(), NOW()),
('2025-12-02 10:00:00', 'Instalación de unidad NVMe 500GB para SO', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 4, 1, 5, NOW(), NOW()),
('2023-05-11 10:00:00', 'Disco mecánico original de fábrica', '2025-12-02 09:55:00', 'Reemplazado por unidad NVMe 500GB por mayor velocidad', '74% OK - Reemplazado por Upgrade', FALSE, 5, 1, 5, NOW(), NOW()),

-- Equipo 2 (instalados + 1 retirado)
('2025-12-02 11:00:00', 'Placa base original de laptop sistemas', NULL, NULL, '100% OK - Placa Operativa', TRUE, 6, 2, 5, NOW(), NOW()),
('2025-12-02 11:15:00', 'Procesador Ryzen 7 PRO integrado en laptop', NULL, NULL, '100% OK - CPU Estable', TRUE, 7, 2, 5, NOW(), NOW()),
('2026-01-11 10:00:00', 'Ampliación a RAM 16GB DDR4 SO-DIMM', NULL, NULL, '99% OK - RAM Estable', TRUE, 8, 2, 5, NOW(), NOW()),
('2025-12-02 11:30:00', 'Instalación de SSD NVMe 512GB', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 9, 2, 5, NOW(), NOW()),
('2024-02-16 09:00:00', 'Módulo RAM inicial de 8GB', '2026-01-11 09:50:00', 'Retirado por upgrade a 16GB DDR4', '82% OK - Sin Errores', FALSE, 10, 2, 5, NOW(), NOW()),

-- Equipo 3 (Placa Base, CPU, RAM, NVMe)
('2026-01-06 09:00:00', 'Ensamblaje inicial placa base workstation', NULL, NULL, '100% OK - Placa Operativa', TRUE, 11, 3, 5, NOW(), NOW()),
('2026-01-06 09:20:00', 'Instalación de procesador Intel Core i7-12700', NULL, NULL, '100% OK - CPU Estable', TRUE, 12, 3, 5, NOW(), NOW()),
('2026-01-06 09:40:00', 'Instalación de 32GB DDR5 para compilación', NULL, NULL, '100% OK - RAM Estable', TRUE, 13, 3, 5, NOW(), NOW()),
('2026-01-06 10:00:00', 'Instalación de NVMe 1TB de alto rendimiento', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 14, 3, 5, NOW(), NOW()),

-- Equipo 4 (instalados + 1 PSU retirada)
('2026-01-13 08:30:00', 'Placa base estación contabilidad', NULL, NULL, '100% OK - Operativa', TRUE, 15, 4, 5, NOW(), NOW()),
('2026-01-13 08:45:00', 'Procesador Core i5-11500 para oficina', NULL, NULL, '100% OK - CPU Estable', TRUE, 16, 4, 5, NOW(), NOW()),
('2026-01-13 09:00:00', 'Memoria RAM 16GB DDR4', NULL, NULL, '99% OK - RAM Estable', TRUE, 17, 4, 5, NOW(), NOW()),
('2026-01-16 11:00:00', 'Disco NVMe 500GB para cierre contable', NULL, NULL, '99% OK - NVMe Saludable', TRUE, 18, 4, 5, NOW(), NOW()),
('2023-08-21 10:00:00', 'Fuente de poder original de fábrica', '2026-01-13 08:20:00', 'Retirada por caída de voltaje en estabilizador', '65% OK - Falla Eléctrica', FALSE, 19, 4, 5, NOW(), NOW()),

-- Equipo 5 (Placa Base, CPU, RAM, NVMe)
('2026-01-19 10:00:00', 'Placa base laptop contabilidad', NULL, NULL, '100% OK - Operativa', TRUE, 20, 5, 5, NOW(), NOW()),
('2026-01-19 10:15:00', 'Procesador Core i5-1345U', NULL, NULL, '100% OK - CPU Estable', TRUE, 21, 5, 5, NOW(), NOW()),
('2026-01-21 10:15:00', 'Memoria RAM 16GB DDR4', NULL, NULL, '98% OK - RAM Estable', TRUE, 22, 5, 5, NOW(), NOW()),
('2026-01-21 10:30:00', 'Unidad NVMe 500GB', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 23, 5, 5, NOW(), NOW()),

-- Equipo 6 (SRV-TEST-01: Placa Base, CPU, PSU + 1 PSU retirada)
('2025-10-02 09:00:00', 'Placa base servidor staging', NULL, NULL, '98% OK - Operativa', TRUE, 24, 6, 5, NOW(), NOW()),
('2025-10-02 09:30:00', 'Procesador Xeon E-2334', NULL, NULL, '99% OK - CPU Estable', TRUE, 25, 6, 5, NOW(), NOW()),
('2026-02-02 08:45:00', 'Instalación de fuente redundante 550W', NULL, NULL, '95% OK - PSU En Revisión', TRUE, 26, 6, 5, NOW(), NOW()),
('2023-04-11 11:00:00', 'Fuente de poder 350W inicial del servidor', '2026-02-02 08:30:00', 'Retirada por insuficiencia de carga y desgaste', '60% OK - Retirada por Upgrade', FALSE, 27, 6, 5, NOW(), NOW()),

-- Equipos 7..13 (incluyendo retirados en equipos 9 y 12)
('2026-01-09 13:30:00', 'Placa base equipo de stock TI', NULL, NULL, '100% OK - Operativa', TRUE, 28, 7, 5, NOW(), NOW()),
('2026-01-09 14:00:00', 'Unidad NVMe 500GB equipo de stock', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 29, 7, 5, NOW(), NOW()),
('2026-02-06 15:20:00', 'Placa formateadora impresora sede central', NULL, NULL, '100% OK - Operativa', TRUE, 30, 8, 5, NOW(), NOW()),
('2026-02-21 09:00:00', 'Placa base estación almacén norte', NULL, NULL, '99% OK - Operativa', TRUE, 31, 9, 6, NOW(), NOW()),
('2026-03-02 09:10:00', 'Memoria RAM 8GB estación almacén norte', NULL, NULL, '99% OK - RAM Estable', TRUE, 32, 9, 6, NOW(), NOW()),
('2023-09-13 10:00:00', 'Módulo RAM 4GB anterior en almacén norte', '2026-03-02 09:00:00', 'Retirado para ampliar capacidad a 8GB', '80% OK - Reemplazado', FALSE, 33, 9, 6, NOW(), NOW()),
('2026-03-03 11:40:00', 'Unidad NVMe 500GB terminal recepción norte', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 34, 10, 6, NOW(), NOW()),
('2026-03-05 09:30:00', 'Placa base laptop operativa norte', NULL, NULL, '99% OK - Operativa', TRUE, 35, 11, 6, NOW(), NOW()),
('2026-03-06 10:00:00', 'Memoria RAM 16GB laptop operativa norte', NULL, NULL, '99% OK - RAM Estable', TRUE, 36, 11, 6, NOW(), NOW()),
('2026-02-13 16:00:00', 'Fuente de poder 260W en revisión norte', NULL, NULL, '94% OK - Revisión Pendiente', TRUE, 37, 12, 6, NOW(), NOW()),
('2023-03-19 11:20:00', 'Fuente de poder 200W anterior en equipo norte', '2026-02-13 15:45:00', 'Retirada por calentamiento y ruido de cooler', '62% OK - Baja por Desgaste', FALSE, 38, 12, 6, NOW(), NOW()),
('2026-01-23 12:30:00', 'Placa controladora impresora respaldo norte', NULL, NULL, '100% OK - Operativa', TRUE, 39, 13, 6, NOW(), NOW()),

-- Equipos 14..23 (incluyendo retirados en equipos 14 y 19)
('2026-02-11 09:00:00', 'Placa base laptop coordinación Callao', NULL, NULL, '100% OK - Operativa', TRUE, 40, 14, 6, NOW(), NOW()),
('2026-02-11 09:20:00', 'Procesador Core i5-1335U laptop Callao', NULL, NULL, '100% OK - CPU Estable', TRUE, 41, 14, 6, NOW(), NOW()),
('2026-02-16 09:00:00', 'Upgrade a SSD NVMe 1TB para logística', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 42, 14, 6, NOW(), NOW()),
('2024-01-11 08:30:00', 'SSD NVMe 256GB inicial en laptop Callao', '2026-02-16 08:50:00', 'Retirado por falta de espacio para guías y ERP', '78% OK - Reemplazado por 1TB', FALSE, 43, 14, 6, NOW(), NOW()),
('2026-02-19 10:00:00', 'Placa base estación despacho Callao', NULL, NULL, '99% OK - Operativa', TRUE, 44, 15, 6, NOW(), NOW()),
('2026-02-19 10:30:00', 'Memoria RAM 16GB estación despacho Callao', NULL, NULL, '98% OK - RAM Estable', TRUE, 45, 15, 6, NOW(), NOW()),
('2026-02-21 11:15:00', 'SSD NVMe 1TB estación inventarios Callao', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 46, 16, 8, NOW(), NOW()),
('2026-02-26 14:10:00', 'Placa lectora escáner inventario Callao', NULL, NULL, '99% OK - Operativa', TRUE, 47, 17, 8, NOW(), NOW()),
('2026-01-31 15:00:00', 'Unidad SATA 500GB equipo almacén Callao', NULL, NULL, '97% OK - Disco Estable', TRUE, 48, 18, 6, NOW(), NOW()),
('2026-02-15 16:45:00', 'Placa lógica nueva impresora térmica Callao', NULL, NULL, '95% OK - En Mantenimiento', TRUE, 49, 19, 6, NOW(), NOW()),
('2023-07-05 12:00:00', 'Placa lógica anterior impresora térmica Callao', '2026-02-15 16:30:00', 'Retirada por falla en puerto de corte térmico', '58% OK - Falla de Interfaz', FALSE, 50, 19, 6, NOW(), NOW()),
('2026-03-05 09:00:00', 'Placa base laptop comercial Miraflores', NULL, NULL, '100% OK - Operativa', TRUE, 51, 20, 5, NOW(), NOW()),
('2026-03-05 09:20:00', 'Memoria RAM 16GB DDR5 laptop Miraflores', NULL, NULL, '100% OK - RAM Estable', TRUE, 52, 20, 5, NOW(), NOW()),
('2026-03-07 10:50:00', 'Unidad NVMe 500GB PC ventanilla Miraflores', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 53, 21, 5, NOW(), NOW()),
('2026-03-09 13:15:00', 'Memoria RAM 16GB laptop ejecutiva Miraflores', NULL, NULL, '99% OK - RAM Estable', TRUE, 54, 22, 7, NOW(), NOW()),
('2026-02-20 11:40:00', 'Placa principal multifuncional Miraflores', NULL, NULL, '98% OK - Operativa', TRUE, 55, 23, 7, NOW(), NOW()),

-- Equipos 24..45 (incluyendo retirados en equipos 29, 33 y 39)
('2026-03-12 08:30:00', 'Placa interfaz caja 1 Surco', NULL, NULL, '100% OK - Operativa', TRUE, 56, 24, 7, NOW(), NOW()),
('2026-03-13 09:00:00', 'Placa lógica caja 2 Surco', NULL, NULL, '100% OK - Operativa', TRUE, 57, 25, 7, NOW(), NOW()),
('2026-03-15 10:00:00', 'Placa base laptop administrativa Surco', NULL, NULL, '99% OK - Operativa', TRUE, 58, 26, 7, NOW(), NOW()),
('2026-03-15 10:20:00', 'Unidad NVMe 500GB laptop administrativa Surco', NULL, NULL, '99% OK - NVMe Saludable', TRUE, 59, 26, 7, NOW(), NOW()),
('2026-03-16 11:30:00', 'Memoria RAM 16GB PC oficina Surco', NULL, NULL, '98% OK - RAM Estable', TRUE, 60, 27, 7, NOW(), NOW()),
('2026-01-29 15:10:00', 'Placa control caja móvil Surco', NULL, NULL, '100% OK - Operativa', TRUE, 61, 28, 7, NOW(), NOW()),
('2024-06-11 10:00:00', 'Disco HDD retirado en equipo de baja Surco', '2025-11-10 17:00:00', 'Equipo dado de baja por obsolescencia', '70% OK - Baja de Equipo', FALSE, 62, 29, 7, NOW(), NOW()),
('2026-03-19 09:40:00', 'Placa lógica caja 1 San Miguel', NULL, NULL, '100% OK - Operativa', TRUE, 63, 30, 7, NOW(), NOW()),
('2026-03-20 10:10:00', 'Placa lógica caja 2 San Miguel', NULL, NULL, '99% OK - Operativa', TRUE, 64, 31, 7, NOW(), NOW()),
('2026-02-23 12:00:00', 'Memoria RAM 16GB laptop en mantenimiento SM', NULL, NULL, '96% OK - RAM Estable', TRUE, 65, 32, 7, NOW(), NOW()),
('2024-05-13 11:00:00', 'Disco HDD retirado en equipo de baja SM', '2025-10-15 16:00:00', 'Retirado por daño de placa madre', '72% OK - Baja de Equipo', FALSE, 66, 33, 7, NOW(), NOW()),
('2026-03-02 08:40:00', 'Placa base laboratorio clínico 1 Lince', NULL, NULL, '100% OK - Operativa', TRUE, 67, 34, 8, NOW(), NOW()),
('2026-03-02 08:50:00', 'Procesador Core i5-13500 laboratorio 1', NULL, NULL, '100% OK - CPU Estable', TRUE, 68, 34, 8, NOW(), NOW()),
('2026-03-02 09:00:00', 'Memoria RAM 16GB DDR5 laboratorio 1', NULL, NULL, '100% OK - RAM Estable', TRUE, 69, 34, 8, NOW(), NOW()),
('2026-03-04 10:15:00', 'Unidad NVMe 500GB laboratorio clínico 2', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 70, 35, 8, NOW(), NOW()),
('2026-03-08 11:30:00', 'Memoria RAM 16GB DDR5 control muestras Lince', NULL, NULL, '99% OK - RAM Estable', TRUE, 71, 36, 5, NOW(), NOW()),
('2026-03-10 14:20:00', 'Unidad NVMe 512GB admisión Lince', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 72, 37, 5, NOW(), NOW()),
('2026-03-14 15:40:00', 'Placa térmica etiquetadora laboratorio Lince', NULL, NULL, '99% OK - Operativa', TRUE, 73, 38, 8, NOW(), NOW()),
('2024-04-19 10:30:00', 'Disco HDD retirado en equipo de baja Lince', '2025-10-05 15:30:00', 'Retirado tras renovación de parque en Lince', '68% OK - Baja de Equipo', FALSE, 74, 39, 5, NOW(), NOW()),
('2026-03-21 09:00:00', 'Memoria RAM 16GB farmacia Barranco', NULL, NULL, '100% OK - RAM Estable', TRUE, 75, 40, 8, NOW(), NOW()),
('2026-03-22 10:05:00', 'Unidad NVMe 512GB caja farmacia Barranco', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 76, 41, 8, NOW(), NOW()),
('2026-03-23 11:25:00', 'Memoria RAM 16GB consultorio Barranco', NULL, NULL, '99% OK - RAM Estable', TRUE, 77, 42, 8, NOW(), NOW()),
('2026-03-25 13:50:00', 'Unidad NVMe 1TB historias clínicas Barranco', NULL, NULL, '100% OK - NVMe Saludable', TRUE, 78, 43, 8, NOW(), NOW()),
('2026-02-28 16:15:00', 'Placa principal impresora en mantenimiento Barranco', NULL, NULL, '95% OK - Revisión Alimentador', TRUE, 79, 44, 8, NOW(), NOW()),
('2026-02-17 09:45:00', 'Memoria RAM 8GB laptop reserva Barranco', NULL, NULL, '99% OK - RAM Estable', TRUE, 80, 45, 8, NOW(), NOW());

-- 14. Tickets (IDs 1..14) con valores exactos del ENUM tickets_estado
INSERT INTO tickets (pin, asunto, detalle, estado, id_equipo, id_trabajador, id_soporte, es_software, created_at, updated_at) VALUES
('TK-101', 'Falla en encendido de PC', 'La computadora de escritorio no enciende tras corte eléctrico en Sede Central.', 'Derivado InSitu', 1, 19, 2, FALSE, NOW(), NOW()),
('TK-102', 'Error de activación en Office 365', 'Aparece aviso de suscripción pendiente de sincronización.', 'En Progreso', 1, 19, 2, TRUE, NOW(), NOW()),
('TK-103', 'Lentitud al exportar archivos pesados', 'El equipo portátil tarda en procesar archivos grandes.', 'Asignado', 2, 19, 3, TRUE, NOW(), NOW()),
('TK-104', 'Revisión de complementos en Excel', 'Solicita validación de complementos contables en estación contable.', 'Cerrado', 4, 20, 2, TRUE, DATE_SUB(NOW(), INTERVAL 2 DAY), NOW()),
('TK-105', 'Sin conexión a red en almacén norte', 'No obtiene IP por cableado estructurado en sucursal norte.', 'Derivado InSitu', 9, 21, 3, FALSE, NOW(), NOW()),
('TK-106', 'Error de sesión en SAP Business One', 'Se cierra la sesión al consultar guías en planta Callao.', 'Derivado InSitu', 14, 23, 2, TRUE, NOW(), NOW()),
('TK-107', 'Falla de impresión de tickets en caja', 'La impresora térmica del punto de venta no corta el papel.', 'Derivado InSitu', 24, 27, 4, FALSE, NOW(), NOW()),
('TK-108', 'Actualización de agente en agencia Miraflores', 'Solicita actualización de cliente de gestión comercial.', 'Asignado', 20, 25, 3, TRUE, DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
('TK-109', 'Falla en terminal de laboratorio clínico', 'Demora al cargar resultados en estación de laboratorio Lince.', 'Derivado InSitu', 33, 31, 4, TRUE, NOW(), NOW()),
('TK-110', 'Revisión preventiva de estación de despacho', 'Chequeo general de periféricos y red en Callao.', 'Cerrado', 15, 23, 2, FALSE, DATE_SUB(NOW(), INTERVAL 3 DAY), NOW()),
('TK-111', 'Configuración de VPN en sucursal norte', 'Usuario solicita acceso remoto seguro desde laptop operativa.', 'En Progreso', 11, 22, 3, TRUE, DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
('TK-112', 'Falla en escáner de inventario Callao', 'El lector no envía caracteres al sistema de almacén.', 'Derivado InSitu', 17, 24, 4, FALSE, NOW(), NOW()),
('TK-113', 'Incidencia en caja principal San Miguel', 'Terminal POS solicita reinicio de servicio de impresión.', 'Derivado InSitu', 30, 29, 2, FALSE, NOW(), NOW()),
('TK-114', 'Soporte en farmacia de Centro Médico Barranco', 'Error de conexión con servidor de dispensación.', 'Derivado InSitu', 39, 33, 3, TRUE, NOW(), NOW());

INSERT INTO citas_soporte (id_ticket, id_tecnico, id_sucursal, fecha_programada, hora_inicio, hora_fin, estado, observaciones, created_at, updated_at) VALUES
(1, 5, 1, CURDATE(), '09:00:00', '11:00:00', 'Pendiente', 'Revisión in-situ de fuente y encendido en Sede Central', NOW(), NOW()),
(5, 6, 2, CURDATE(), '11:30:00', '13:30:00', 'En Camino', 'Verificación de punto de red y switch en Lima Norte', NOW(), NOW()),
(6, 8, 3, CURDATE(), '14:30:00', '16:30:00', 'Pendiente', 'Revisión de red local y cliente SAP en Planta Callao', NOW(), NOW()),
(7, 7, 5, CURDATE(), '17:00:00', '19:00:00', 'Pendiente', 'Diagnóstico de terminal POS en Tienda Surco Jockey', NOW(), NOW()),
(9, 5, 7, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:30:00', '11:30:00', 'Pendiente', 'Soporte presencial en laboratorio de Clínica Lince', NOW(), NOW()),
(12, 6, 3, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:00:00', '15:00:00', 'Pendiente', 'Revisión de escáner de inventario en Planta Callao', NOW(), NOW()),
(13, 7, 6, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '10:30:00', '12:30:00', 'Pendiente', 'Revisión de caja en Tienda San Miguel', NOW(), NOW()),
(14, 8, 8, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '15:30:00', '17:30:00', 'Pendiente', 'Soporte en farmacia de Centro Médico Barranco', NOW(), NOW()),
(4, 5, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '14:00:00', '16:00:00', 'Completada', 'Revisión completada sin incidencias en Sede Central', DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
(10, 6, 3, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '10:00:00', '12:00:00', 'Completada', 'Mantenimiento preventivo completado en Callao', DATE_SUB(NOW(), INTERVAL 2 DAY), NOW());-- 16. Auditoría de Eventos (IDs 1..10)

INSERT INTO auditoria_eventos (id_ticket, id_cita, id_usuario, tipo_evento, payload, created_at) VALUES
(1, 1, 2, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 5, "franja": "09:00 - 11:00", "motivo": "Falla de encendido en Sede Central"}', NOW()),
(5, 2, 3, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 6, "franja": "11:30 - 13:30", "motivo": "Sin conexión de red en Lima Norte"}', NOW()),
(6, 3, 2, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 8, "franja": "14:30 - 16:30", "motivo": "Incidencia SAP en Planta Callao"}', NOW()),
(7, 4, 4, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 7, "franja": "17:00 - 19:00", "motivo": "Falla en POS de Tienda Surco"}', NOW()),
(9, 5, 4, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 5, "franja": "09:30 - 11:30", "motivo": "Soporte programado en Clínica Lince"}', NOW()),
(12, 6, 4, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 6, "franja": "13:00 - 15:00", "motivo": "Falla en escáner de inventario Callao"}', NOW()),
(13, 7, 2, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 7, "franja": "10:30 - 12:30", "motivo": "Revisión de caja San Miguel"}', NOW()),
(14, 8, 3, 'SOPORTE_INSITU_ASIGNADO', '{"tecnico_id": 8, "franja": "15:30 - 17:30", "motivo": "Soporte en farmacia Barranco"}', NOW()),
(4, 9, 2, 'SOPORTE_INSITU_COMPLETADO', '{"tecnico_id": 5, "resultado": "Revisión completada"}', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(10, 10, 2, 'SOPORTE_INSITU_COMPLETADO', '{"tecnico_id": 6, "resultado": "Mantenimiento preventivo finalizado"}', DATE_SUB(NOW(), INTERVAL 2 DAY));