import { db } from '../data/db.js'; // db es ahora el pool de conexiones

// Middleware de autenticación y autorización para alumnos (SIMULADO)
export const checkAlumno = (req, res, next) => {
    // ESTO ES UNA SIMULACIÓN. EN PRODUCCIÓN, DEBERÍAS TENER AUTENTICACIÓN REAL.
    if (!req.user || req.user.role !== 'alumno') {
        console.log("Simulando usuario ALUMNO para Postman. En producción, use autenticación real.");
        req.user = { id: 5, role: 'alumno' };
    }
    next();
};

// Obtener las materias en las que un alumno está inscrito
export const getEnrolledSubjects = async (req, res) => {
    let connection; // Declaramos la variable de conexión
    try {
        const studentId = req.user.id;

        connection = await db.getConnection(); // <-- Obtiene una conexión del pool

        // Verificar que el ID proporcionado realmente corresponde a un alumno
        const [studentCheck] = await connection.query('SELECT id, role FROM users WHERE id = ? AND role = "alumno"', [studentId]);
        if (studentCheck.length === 0) {
            return res.status(404).json({ message: 'Alumno no encontrado o no autorizado para ver estas materias.' });
        }

        const sql = `
            SELECT s.id, s.name, s.code, s.description
            FROM subjects s
            JOIN enrollments e ON s.id = e.subjectId
            WHERE e.studentId = ?`;

        const [enrolledSubjects] = await connection.query(sql, [studentId]);

        if (enrolledSubjects.length === 0) {
            return res.status(404).json({ message: 'El alumno no está inscrito en ninguna materia.' });
        }

        res.status(200).json({ subjects: enrolledSubjects });

    } catch (error) {
        console.error('Error al obtener las materias inscritas del alumno:', error);
        res.status(500).json({ message: 'Error interno del servidor al obtener materias inscritas.', error: error.message });
    } finally {
        if (connection) connection.release(); // <-- Libera la conexión
    }
};