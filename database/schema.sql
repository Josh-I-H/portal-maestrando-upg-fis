-- ============================================================
-- PROTOTIPO DE SISTEMA ACADEMICO - UPG FIS / UNCP
-- Base de datos relacional (MySQL / MariaDB)
-- ============================================================
CREATE DATABASE IF NOT EXISTS upg_fis_academico
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE upg_fis_academico;

CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL UNIQUE
);
INSERT INTO roles (nombre) VALUES ('Maestrando'),('Docente'),('Administrativo'),('Soporte');

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  rol_id INT NOT NULL,
  clave_hash VARCHAR(255) NOT NULL,
  estado ENUM('Activo','Bloqueado','Inactivo') NOT NULL DEFAULT 'Activo',
  ultimo_acceso DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (rol_id) REFERENCES roles(id)
);
INSERT INTO usuarios (codigo,nombre,rol_id,estado,clave_hash) VALUES
 ('MG-2026-014','CHÁVEZ MENDOZA, ANDREA VALERIA',1,'Activo','$2y$10$6C0/oz354f75WbzlnlF2seM1yK0wp/M8bke1voSj1oytg2zCNEnAS'),
 ('MG-2026-011','Quispe Rojas, Ana',1,'Activo','$2y$10$6C0/oz354f75WbzlnlF2seM1yK0wp/M8bke1voSj1oytg2zCNEnAS'),
 ('MG-2026-022','Condor Ramos, Pedro',1,'Bloqueado','$2y$10$6C0/oz354f75WbzlnlF2seM1yK0wp/M8bke1voSj1oytg2zCNEnAS'),
 ('DOC-0042','Dr. Mendoza Paredes, Luis',2,'Activo','$2y$10$6C0/oz354f75WbzlnlF2seM1yK0wp/M8bke1voSj1oytg2zCNEnAS'),
 ('ADM-0003','Rojas Salas, Carla',3,'Activo','$2y$10$6C0/oz354f75WbzlnlF2seM1yK0wp/M8bke1voSj1oytg2zCNEnAS'),
 ('SOP-0001','Soporte FIS',4,'Activo','$2y$10$6C0/oz354f75WbzlnlF2seM1yK0wp/M8bke1voSj1oytg2zCNEnAS');

CREATE TABLE programas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(160) NOT NULL,
  estado ENUM('Vigente','Programado','Cerrado') NOT NULL DEFAULT 'Vigente'
);
INSERT INTO programas (nombre) VALUES
 ('Maestría en Inteligencia Artificial'),
 ('Maestría en Transformación Digital y Gobernanza'),
 ('Maestría en Ingeniería de Sistemas con Mención en Ingeniería de la Calidad y Sistemas Integrados de Gestión'),
 ('Maestría en Ciberseguridad y Resiliencia de Sistemas');

CREATE TABLE periodos (
  id VARCHAR(10) PRIMARY KEY,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NULL,
  estado ENUM('Vigente','Cerrado','Programado') NOT NULL DEFAULT 'Programado'
);
INSERT INTO periodos VALUES
 ('2026-1','2026-03-15','2026-07-30','Cerrado'),
 ('2026-2','2026-08-15','2026-12-20','Vigente'),
 ('2027-1','2027-02-20',NULL,'Programado');

CREATE TABLE plan_estudios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  programa_id INT NOT NULL,
  ciclo INT NOT NULL,
  credits INT NOT NULL,
  estado ENUM('Vigente','Programado') NOT NULL DEFAULT 'Vigente',
  FOREIGN KEY (programa_id) REFERENCES programas(id)
);
INSERT INTO plan_estudios (programa_id,ciclo,credits) VALUES (1,1,15),(1,2,18),(1,3,19);

CREATE TABLE cursos (
  codigo VARCHAR(10) PRIMARY KEY,
  nombre VARCHAR(160) NOT NULL,
  creditos INT NOT NULL,
  modalidad ENUM('Presencial','Virtual') NOT NULL,
  docente VARCHAR(120) NOT NULL,
  ciclo INT NOT NULL,
  prerrequisito VARCHAR(60) NULL,
  FOREIGN KEY (ciclo) REFERENCES plan_estudios(id)
);
INSERT INTO cursos (codigo,nombre,creditos,modalidad,docente,ciclo,prerrequisito) VALUES
 ('A101','Fundamentos y Matemáticas para la IA',4,'Virtual','Dr. Vilcapoma Ríos',1,NULL),
 ('A102','Estadística y Probabilidad para Ciencia de Datos',4,'Virtual','Dra. Salazar Quispe',1,NULL),
 ('A103','Algoritmos Bioinspirados para Analítica de Datos',4,'Presencial','Dr. Ccora Medina',1,NULL),
 ('A104','Gestión de Datos y Gobernanza',3,'Virtual','Dra. Aliaga Lazo',1,NULL),
 ('A201','Machine Learning I',4,'Presencial','Dr. Mendoza Paredes',2,'A101, A102'),
 ('A202','Big Data y Arquitecturas de Datos',4,'Presencial','Dra. Salazar Quispe',2,'A104'),
 ('A203','Analítica Predictiva y Prescriptiva',4,'Presencial','Dr. Vilcapoma Ríos',2,'A102'),
 ('A204','Ética y Regulación de la Inteligencia Artificial',2,'Virtual','Dr. Ccora Medina',2,NULL),
 ('A205','Seminario de Investigación I',4,'Virtual','Dra. Aliaga Lazo',2,NULL),
 ('A301','Deep Learning',4,'Presencial','Dr. Mendoza Paredes',3,'A201, A103'),
 ('A302','Machine Learning II',4,'Presencial','Dr. Ccora Medina',3,'A201'),
 ('A303','Visualización Avanzada de Datos',3,'Presencial','Dra. Salazar Quispe',3,'A203'),
 ('A304','Procesamiento de Lenguaje Natural y LLMs',4,'Presencial','Dr. Vilcapoma Ríos',3,'A103'),
 ('A305','Seminario de Investigación II',4,'Virtual','Dra. Aliaga Lazo',3,'A205');

CREATE TABLE matriculas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_codigo VARCHAR(20) NOT NULL,
  periodo_id VARCHAR(10) NOT NULL,
  curso_codigo VARCHAR(10) NOT NULL,
  estado ENUM('Matriculado','Observado','Finalizada') NOT NULL DEFAULT 'Matriculado',
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_codigo) REFERENCES usuarios(codigo),
  FOREIGN KEY (periodo_id) REFERENCES periodos(id),
  FOREIGN KEY (curso_codigo) REFERENCES cursos(codigo)
);
INSERT INTO matriculas (usuario_codigo,periodo_id,curso_codigo) VALUES
 ('MG-2026-014','2026-2','A201'),('MG-2026-014','2026-2','A202'),('MG-2026-014','2026-2','A203'),
 ('MG-2026-014','2026-2','A204'),('MG-2026-014','2026-2','A205');

CREATE TABLE notas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_codigo VARCHAR(20) NOT NULL,
  curso_codigo VARCHAR(10) NOT NULL,
  unidad TINYINT NOT NULL,
  valor DECIMAL(4,2) NOT NULL,
  peso DECIMAL(4,2) NOT NULL DEFAULT 50,
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_notas (usuario_codigo,curso_codigo,unidad),
  FOREIGN KEY (usuario_codigo) REFERENCES usuarios(codigo),
  FOREIGN KEY (curso_codigo) REFERENCES cursos(codigo)
);
INSERT INTO notas (usuario_codigo,curso_codigo,unidad,valor) VALUES
 ('MG-2026-014','A201',1,16.00),('MG-2026-014','A202',1,15.00),('MG-2026-014','A203',1,17.00),
 ('MG-2026-014','A204',1,17.00),('MG-2026-014','A205',1,18.00);

CREATE TABLE asistencia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_codigo VARCHAR(20) NOT NULL,
  curso_codigo VARCHAR(10) NOT NULL,
  fecha DATE NOT NULL,
  horas TINYINT NOT NULL,
  estado ENUM('Asistio','Falta','Justificada') NOT NULL,
  FOREIGN KEY (usuario_codigo) REFERENCES usuarios(codigo),
  FOREIGN KEY (curso_codigo) REFERENCES cursos(codigo)
);

CREATE TABLE pagos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_codigo VARCHAR(20) NOT NULL,
  concepto VARCHAR(120) NOT NULL,
  importe DECIMAL(8,2) NOT NULL,
  vencimiento DATE NOT NULL,
  estado ENUM('Pagado','Pendiente') NOT NULL DEFAULT 'Pendiente',
  FOREIGN KEY (usuario_codigo) REFERENCES usuarios(codigo)
);
INSERT INTO pagos (usuario_codigo,concepto,importe,vencimiento,estado) VALUES
 ('MG-2026-014','Derecho de matrícula 2026-2',400.00,'2026-08-14','Pagado'),
 ('MG-2026-014','Cuota 1 · Ciclo II',600.00,'2026-08-31','Pagado'),
 ('MG-2026-014','Cuota 2 · Ciclo II',600.00,'2026-09-30','Pagado'),
 ('MG-2026-014','Cuota 3 · Ciclo II',600.00,'2026-10-30','Pagado'),
 ('MG-2026-014','Cuota 4 · Ciclo II',600.00,'2026-11-30','Pendiente');

CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(12) NOT NULL UNIQUE,
  solicitante VARCHAR(120) NOT NULL,
  categoria VARCHAR(40) NOT NULL,
  asunto VARCHAR(200) NOT NULL,
  prioridad ENUM('Baja','Media','Alta') NOT NULL DEFAULT 'Media',
  estado ENUM('Abierto','En atencion','Resuelto') NOT NULL DEFAULT 'Abierto',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO tickets (numero,solicitante,categoria,asunto,prioridad,estado) VALUES
 ('T-0148','Condor Ramos, Pedro','Acceso','No puedo ingresar al campus','Alta','En atencion'),
 ('T-0147','Quispe Rojas, Ana','Aula virtual','No veo la Unidad 2','Media','Abierto'),
 ('T-0146','Dra. Aliaga Lazo','Notas','Error al registrar notas','Alta','Abierto'),
 ('T-0145','Chávez Mendoza, Andrea','Matrícula','Pago no reflejado','Media','En atencion');

CREATE TABLE auditoria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  usuario VARCHAR(120) NOT NULL,
  accion VARCHAR(200) NOT NULL,
  modulo VARCHAR(60) NOT NULL,
  ip VARCHAR(40)
);

CREATE TABLE parametros (
  nombre VARCHAR(60) PRIMARY KEY,
  valor VARCHAR(60) NOT NULL
);
INSERT INTO parametros VALUES
 ('nota_minima_aprobatoria','14'),('maximo_inasistencia','30 %'),
 ('vigencia_contrasena','90 dias'),('intentos_bloqueo','5');

-- Indices de apoyo
CREATE INDEX idx_mat_usuario ON matriculas(usuario_codigo);
CREATE INDEX idx_notas_curso ON notas(curso_codigo);
CREATE INDEX idx_tickets_estado ON tickets(estado);
