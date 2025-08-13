import { db } from '../data/db.js'; // db es ahora el pool de conexiones

// Middleware de autenticación y autorización para profesores (SIMULADO)
export const checkProfesor = (req, res, next) => {
    // ESTO ES UNA SIMULACIÓN. EN PRODUCCIÓN, DEBERÍAS TENER AUTENTICACIÓN REAL.
    if (!req.user || req.user.role !== 'profesor') {
        console.log("Simulando usuario PROFESOR para Postman. En producción, use autenticación real.");
        req.user = { id: 2, role: 'profesor' };
    }
    next();
};

// Obtener las materias que un profesor imparte
export const getTaughtSubjects = async (req, res) => {
    let connection; // Declaramos la variable de conexión
    try {
        const professorId = req.user.id;

        connection = await db.getConnection(); // <-- Obtiene una conexión del pool

        // Verificar que el ID proporcionado realmente corresponde a un profesor
        const [professorCheck] = await connection.query('SELECT id, role FROM users WHERE id = ? AND role = "profesor"', [professorId]);
        if (professorCheck.length === 0) {
            return res.status(404).json({ message: 'Profesor no encontrado o no autorizado para ver estas materias.' });
        }

        const sql = `
            SELECT s.id, s.name, s.code, s.description
            FROM subjects s
            JOIN professor_subjects ps ON s.id = ps.subjectId
            WHERE ps.professorId = ?`;

        const [taughtSubjects] = await connection.query(sql, [professorId]);

        if (taughtSubjects.length === 0) {
            return res.status(404).json({ message: 'El profesor no tiene materias asignadas.' });
        }

        res.status(200).json({ subjects: taughtSubjects });

    } catch (error) {
        console.error('Error al obtener las materias impartidas por el profesor:', error);
        res.status(500).json({ message: 'Error interno del servidor al obtener materias impartidas.', error: error.message });
    } finally {
        if (connection) connection.release(); // <-- Libera la conexión
    }
};