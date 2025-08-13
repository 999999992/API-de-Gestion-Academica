import express from 'express';
import { db } from '../data/db.js'; // db es ahora el pool de conexiones

const router = express.Router();

// Obtener todas las materias (subjects)
router.get('/', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [results] = await connection.query('SELECT * FROM subjects');
        res.json(results);
    } catch (err) {
        console.error('Error al obtener materias:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Obtener materia (subject) por ID
router.get('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [results] = await connection.query('SELECT * FROM subjects WHERE id = ?', [req.params.id]);
        if (results.length === 0) return res.status(404).send('Materia no encontrada');
        res.json(results[0]);
    } catch (err) {
        console.error('Error al obtener materia por ID:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Obtener alumnos matriculados en una materia (subject)
router.get('/:id/alumnos', async (req, res) => {
    let connection;
    try {
        const subjectId = parseInt(req.params.id);
        connection = await db.getConnection();
        const sql = `
            SELECT u.id, u.username, u.fullName, u.email
            FROM users u
            JOIN enrollments e ON u.id = e.studentId
            WHERE e.subjectId = ? AND u.role = 'alumno'
        `;
        const [results] = await connection.query(sql, [subjectId]);
        if (results.length === 0) {
            return res.status(404).json({ message: 'No se encontraron alumnos matriculados en esta materia.' });
        }
        res.json(results);
    } catch (err) {
        console.error('Error al obtener alumnos matriculados en materia:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Eliminar una materia (subject)
router.delete('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [result] = await connection.query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Materia no encontrada.');
        }
        res.send('Materia eliminada exitosamente');
    } catch (err) {
        console.error('Error al eliminar materia:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Actualizar una materia (subject)
router.put('/:id', async (req, res) => {
    let connection;
    try {
        const { name, code, description } = req.body;
        if (!name || !code) {
            return res.status(400).json({ message: 'El nombre y el código de la materia son obligatorios para actualizar.' });
        }

        connection = await db.getConnection();
        const [result] = await connection.query('UPDATE subjects SET name = ?, code = ?, description = ? WHERE id = ?', [name, code, description, req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Materia no encontrada.');
        }
        res.send('Materia actualizada exitosamente');
    } catch (err) {
        console.error('Error al actualizar materia:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

export default router;