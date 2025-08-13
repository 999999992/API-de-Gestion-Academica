-- Crear base de datos
DROP DATABASE IF EXISTS gestion_alumnos;
CREATE DATABASE gestion_alumnos;
USE gestion_alumnos;

-- Tabla: users (para administradores, profesores y alumnos)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- Aquí se almacenará el hash de la contraseña
    fullName VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    role ENUM('admin', 'profesor', 'alumno') NOT NULL
);

-- Tabla: subjects (antes materias)
CREATE TABLE subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) UNIQUE, -- Campo nuevo para un código de materia
    description TEXT
);

-- Tabla: professor_subjects (Relación muchos a muchos entre profesores y materias)
CREATE TABLE professor_subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    professorId INT NOT NULL,
    subjectId INT NOT NULL,
    FOREIGN KEY (professorId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subjectId) REFERENCES subjects(id) ON DELETE CASCADE,
    UNIQUE (professorId, subjectId) -- Un profesor no puede estar asignado a la misma materia dos veces
);

-- Tabla: enrollments (antes matriculas)
CREATE TABLE enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    studentId INT NOT NULL,
    subjectId INT NOT NULL,
    FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subjectId) REFERENCES subjects(id) ON DELETE CASCADE,
    UNIQUE (studentId, subjectId) -- Un alumno no puede matricularse dos veces en la misma materia
);

-- Tabla: tasks (antes tareas)
CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    deliveryDate DATE NOT NULL,
    studentId INT NOT NULL,
    subjectId INT NOT NULL,
    FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subjectId) REFERENCES subjects(id) ON DELETE CASCADE
);

-- Inserciones de ejemplo con la nueva estructura
-- Nota: Las contraseñas deben ser hasheadas con bcrypt antes de insertarlas en un entorno real.
-- Aquí se usan marcadores de posición '$2a$10$HASHED_PASSWORD...'
-- Para que el servidor funcione de inmediato, podrías usar una contraseña simple sin hashear para las pruebas
-- o generar los hashes previamente y pegarlos aquí.
-- Ejemplo simple sin hashear para PRUEBAS RÁPIDAS (NO para producción): 'password_profesor'
-- INSERT INTO users (username, password, fullName, email, role) VALUES ('juanp', 'password_profesor', 'Juan Pérez', 'juan@gmail.com', 'profesor');

-- Usuarios
-- Simula contraseñas hasheadas para que sean consistentes con el createUser
-- En un entorno real, ejecutarías tu API para crear estos usuarios
-- o usarías un script para hashear estas contraseñas antes de insertarlas.
-- Por simplicidad para el despliegue inicial, puedes usar 'password' para todas las contraseñas.
-- Si insertas aquí contraseñas sin hashear, recuerda que createUser las hasheará de nuevo.
INSERT INTO users (username, password, fullName, email, role) VALUES
('admin_user', '$2a$10$tJ09f/z.a/1e5X.8Y6vNGu.F.4J5gJ9jL7M2L7I2C7S2P0Q2R0U.1', 'Administrador General', 'admin@example.com', 'admin'),
('juanp', '$2a$10$tJ09f/z.a/1e5X.8Y6vNGu.F.4J5gJ9jL7M2L7I2C7S2P0Q2R0U.2', 'Juan Pérez', 'juan@gmail.com', 'profesor'),
('xavierl', '$2a$10$tJ09f/z.a/1e5X.8Y6vNGu.F.4J5gJ9jL7M2L7I2C7S2P0Q2R0U.3', 'Xavier Lopez', 'xavier@gmail.com', 'profesor'),
('rodrigod', '$2a$10$tJ09f/z.a/1e5X.8Y6vNGu.F.4J5gJ9jL7M2L7I2C7S2P0Q2R0U.4', 'Rodrigo Diaz', 'rodrigo@gmail.com', 'profesor'),
('anal', '$2a$10$tJ09f/z.a/1e5X.8Y6vNGu.F.4J5gJ9jL7M2L7I2C7S2P0Q2R0U.5', 'Ana López', 'ana@gmail.com', 'alumno'),
('carlosd', '$2a$10$tJ09f/z.a/1e5X.8Y6vNGu.F.4J5gJ9jL7M2L7I2C7S2P0Q2R0U.6', 'Carlos Díaz', 'carlos@yahoo.com', 'alumno'),
('pedror', '$2a$10$tJ09f/z.a/1e5X.8Y6vNGu.F.4J5gJ9jL7M2L7I2C7S2P0Q2R0U.7', 'Pedro Rodriguez', 'pedro@gmail.com', 'alumno');

-- Materias (subjects)
INSERT INTO subjects (name, code, description) VALUES
('Matemática', 'MAT101', 'Curso introductorio de matemáticas'),
('Ingles', 'ING201', 'Curso avanzado de inglés'),
('Geografia', 'GEO301', 'Geografía mundial');

-- Asignación de materias a profesores (professor_subjects)
-- Asegúrate de que los IDs aquí coincidan con los IDs de los profesores insertados en 'users'.
-- Por defecto, MySQL auto-incrementa desde 1.
-- Asumimos: juanp (ID: 2), xavierl (ID: 3), rodrigod (ID: 4)
-- Asumimos: Matemática (ID: 1), Ingles (ID: 2), Geografia (ID: 3)
INSERT INTO professor_subjects (professorId, subjectId) VALUES
(2, 1), -- Juan Pérez imparte Matemática
(3, 2), -- Xavier Lopez imparte Ingles
(4, 3); -- Rodrigo Diaz imparte Geografia

-- Matrículas (enrollments)
-- Asegúrate de que los IDs aquí coincidan con los IDs de los alumnos insertados en 'users'.
-- Asumimos: anal (ID: 5), carlosd (ID: 6), pedror (ID: 7)
INSERT INTO enrollments (studentId, subjectId) VALUES
(5, 1), -- Ana López se matricula en Matemática
(6, 2), -- Carlos Díaz se matricula en Ingles
(7, 3); -- Pedro Rodriguez se matricula en Geografia

-- Tareas (tasks)
INSERT INTO tasks (title, description, deliveryDate, studentId, subjectId) VALUES
('TP Álgebra', 'Resolver ejercicios 1 al 5', '2025-06-10', 5, 1); -- Tarea para Ana López en Matemática