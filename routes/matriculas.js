import express from 'express';
import { db } from '../data/db.js'; // db es ahora el pool de conexiones

const router = express.Router();

// Matricular alumno en materia (Crear enrollment)
router.post('/', async (req, res) => {
    let connection;
    try {
        const { studentId, subjectId } = req.body;

        if (!studentId || !subjectId) {
            return res.status(400).json({ message: 'Se requiere el ID del alumno y el ID de la materia.' });
        }

        connection = await db.getConnection();

        // Verificar si el alumno y la materia existen
        const [studentCheck] = await connection.query('SELECT id FROM users WHERE id = ? AND role = "alumno"', [studentId]);
        if (studentCheck.length === 0) {
            return res.status(404).json({ message: 'Alumno no encontrado.' });
        }
        const [subjectCheck] = await connection.query('SELECT id FROM subjects WHERE id = ?', [subjectId]);
        if (subjectCheck.length === 0) {
            return res.status(404).json({ message: 'Materia no encontrada.' });
        }

        // Verificar si la matrícula ya existe (UNIQUE constraint en la DB)
        const checkEnrollmentSql = 'SELECT id FROM enrollments WHERE studentId = ? AND subjectId = ?';
        const [existingEnrollment] = await connection.query(checkEnrollmentSql, [studentId, subjectId]);

        if (existingEnrollment.length > 0) {
            return res.status(409).json({ message: 'El alumno ya está matriculado en esta materia.' });
        }

        const insertSql = 'INSERT INTO enrollments (studentId, subjectId) VALUES (?, ?)';
        const [result] = await connection.query(
            insertSql,
            [studentId, subjectId]
        );
        res.status(201).json({ message: 'Matrícula creada exitosamente', id: result.insertId, studentId, subjectId });
    } catch (err) {
        console.error('Error al matricular alumno:', err);
        res.status(500).json({ message: 'Error interno del servidor al matricular alumno.', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

// Ver todas las matrículas (enrollments)
router.get('/', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const sql = `
            SELECT e.id, u.fullName AS studentName, s.name AS subjectName
            FROM enrollments e
            JOIN users u ON e.studentId = u.id
            JOIN subjects s ON e.subjectId = s.id;
        `;
        const [results] = await connection.query(sql);
        res.json(results);
    } catch (err) {
        console.error('Error al obtener todas las matrículas:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Ver matrículas de un alumno específico
router.get('/alumno/:id', async (req, res) => {
    let connection;
    try {
        const studentId = parseInt(req.params.id);
        connection = await db.getConnection();
        const sql = `
            SELECT s.id, s.name, s.code, s.description
            FROM subjects s
            JOIN enrollments e ON s.id = e.subjectId
            WHERE e.studentId = ?
        `;
        const [results] = await connection.query(sql, [studentId]);
        if (results.length === 0) {
            return res.status(404).json({ message: 'El alumno no está matriculado en ninguna materia.' });
        }
        res.json(results);
    } catch (err) {
        console.error('Error al obtener materias del alumno:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Eliminar una matrícula (enrollment)
router.delete('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [result] = await connection.query('DELETE FROM enrollments WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Matrícula no encontrada.');
        }
        res.send('Matrícula eliminada exitosamente');
    } catch (err) {
        console.error('Error al eliminar matrícula:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

export default router;