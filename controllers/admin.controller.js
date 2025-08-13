import { db } from '../data/db.js'; // db es ahora el pool de conexiones
import bcrypt from 'bcryptjs';

// Middleware de autenticación y autorización básico (SIMULADO para fines de prueba con Postman)
export const checkAdmin = (req, res, next) => {
    // ESTO ES UNA SIMULACIÓN. EN PRODUCCIÓN, DEBERÍAS TENER AUTENTICACIÓN REAL.
    if (!req.user || req.user.role !== 'admin') {
        console.log("Simulando usuario ADMIN para Postman. En producción, use autenticación real.");
        req.user = { id: 1, role: 'admin' };
    }
    next();
};

// Crear un nuevo usuario (admin, profesor o alumno) en la tabla 'users'
export const createUser = async (req, res) => {
    let connection; // Declaramos la variable de conexión
    try {
        const { username, password, fullName, email, role } = req.body;

        if (!username || !password || !fullName || !email || !role) {
            return res.status(400).json({ message: 'Todos los campos (username, password, fullName, email, role) son obligatorios.' });
        }

        if (role !== 'alumno' && role !== 'profesor' && role !== 'admin') {
            return res.status(400).json({ message: 'El rol debe ser "alumno", "profesor" o "admin".' });
        }

        connection = await db.getConnection(); // <-- Obtiene una conexión del pool

        // Verificar si el username o email ya existen
        const [existingUsers] = await connection.query('SELECT id, username, email FROM users WHERE username = ? OR email = ?', [username, email]);

        if (existingUsers.length > 0) {
            if (existingUsers.some(user => user.username === username)) {
                return res.status(409).json({ message: 'El nombre de usuario ya existe.' });
            }
            if (existingUsers.some(user => user.email === email)) {
                return res.status(409).json({ message: 'El email ya existe.' });
            }
        }

        // Hashear la contraseña antes de guardarla
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insertar el nuevo usuario en la tabla 'users'
        const insertUserSql = 'INSERT INTO users (username, password, fullName, email, role) VALUES (?, ?, ?, ?, ?)';
        const [result] = await connection.query(insertUserSql, [username, hashedPassword, fullName, email, role]);

        res.status(201).json({ message: 'Usuario creado exitosamente', userId: result.insertId });

    } catch (error) {
        console.error('Error al crear usuario:', error);
        res.status(500).json({ message: 'Error interno del servidor al crear usuario.', error: error.message });
    } finally {
        if (connection) connection.release(); // <-- ¡Libera la conexión de vuelta al pool!
    }
};

// Crear una nueva materia en la tabla 'subjects'
export const createSubject = async (req, res) => {
    let connection;
    try {
        const { name, code, description } = req.body;

        if (!name || !code) {
            return res.status(400).json({ message: 'El nombre y el código de la materia son obligatorios.' });
        }

        connection = await db.getConnection(); // <-- Obtiene una conexión del pool

        // Verificar si la materia ya existe por nombre o código
        const [existingSubjects] = await connection.query('SELECT id FROM subjects WHERE name = ? OR code = ?', [name, code]);

        if (existingSubjects.length > 0) {
            return res.status(409).json({ message: 'Ya existe una materia con ese nombre o código.' });
        }

        // Insertar la nueva materia en la tabla 'subjects'
        const insertSubjectSql = 'INSERT INTO subjects (name, code, description) VALUES (?, ?, ?)';
        const [result] = await connection.query(insertSubjectSql, [name, code, description]);

        res.status(201).json({ message: 'Materia creada exitosamente', subjectId: result.insertId });

    } catch (error) {
        console.error('Error al crear materia:', error);
        res.status(500).json({ message: 'Error interno del servidor al crear materia.', error: error.message });
    } finally {
        if (connection) connection.release(); // <-- Libera la conexión
    }
};

// Asignar materias a un profesor usando la tabla 'professor_subjects'
export const assignSubjectsToProfessor = async (req, res) => {
    let connection;
    try {
        const { professorId, subjectIds } = req.body;

        if (!professorId || !subjectIds || !Array.isArray(subjectIds) || subjectIds.length === 0) {
            return res.status(400).json({ message: 'Se requiere el ID del profesor y un array de IDs de materias no vacío.' });
        }

        connection = await db.getConnection(); // <-- Obtiene una conexión del pool

        // Verificar que el profesor exista y tenga el role 'profesor'
        const [professors] = await connection.query('SELECT id, role FROM users WHERE id = ? AND role = "profesor"', [professorId]);

        if (professors.length === 0) {
            return res.status(404).json({ message: 'Profesor no encontrado o no es un profesor.' });
        }

        // Verificar que todas las materias existan
        const subjectPlaceholders = subjectIds.map(() => '?').join(',');
        const [existingSubjects] = await connection.query(`SELECT id FROM subjects WHERE id IN (${subjectPlaceholders})`, subjectIds);

        if (existingSubjects.length !== subjectIds.length) {
            const validSubjectIds = existingSubjects.map(sub => sub.id);
            const invalidSubjectIds = subjectIds.filter(id => !validSubjectIds.includes(id));
            return res.status(400).json({ message: 'Algunas materias no son válidas.', invalidSubjectIds });
        }

        // Eliminar asignaciones existentes para el profesor para evitar duplicados antes de reasignar
        await connection.query('DELETE FROM professor_subjects WHERE professorId = ?', [professorId]);

        // Insertar las nuevas asignaciones
        const insertAssignmentsSql = 'INSERT INTO professor_subjects (professorId, subjectId) VALUES (?, ?)';
        // Usamos Promise.all con connection.query para que cada inserción use la misma conexión obtenida del pool
        const inserts = subjectIds.map(subjectId => connection.query(insertAssignmentsSql, [professorId, subjectId]));
        await Promise.all(inserts);

        res.status(200).json({ message: 'Materias asignadas exitosamente al profesor.' });

    } catch (error) {
        console.error('Error al asignar materias al profesor:', error);
        res.status(500).json({ message: 'Error interno del servidor al asignar materias.', error: error.message });
    } finally {
        if (connection) connection.release(); // <-- Libera la conexión
    }
};