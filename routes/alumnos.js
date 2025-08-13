import express from 'express';
import { db } from '../data/db.js'; // db es ahora el pool de conexiones

const router = express.Router();

// Obtener todos los alumnos (usuarios con role 'alumno')
router.get('/', async (req, res) => {
    let connection; // Declaramos la variable de conexión
    try {
        connection = await db.getConnection(); // <-- Obtiene una conexión del pool
        const [results] = await connection.query('SELECT id, username, fullName, email, role FROM users WHERE role = "alumno"'); // <-- Usa 'connection'
        res.json(results);
    } catch (err) {
        console.error('Error al obtener alumnos:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release(); // <-- ¡Libera la conexión!
    }
});

// Obtener un alumno por ID
router.get('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [results] = await connection.query('SELECT id, username, fullName, email, role FROM users WHERE id = ? AND role = "alumno"', [req.params.id]);
        if (results.length === 0) return res.status(404).send('Alumno no encontrado');
        res.json(results[0]);
    } catch (err) {
        console.error('Error al obtener alumno por ID:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Actualizar un alumno existente
router.put('/:id', async (req, res) => {
    let connection;
    try {
        const { fullName, email } = req.body;
        if (!fullName || !email) {
            return res.status(400).json({ message: 'Los campos nombre completo y email son obligatorios para actualizar.' });
        }

        connection = await db.getConnection();
        const [result] = await connection.query('UPDATE users SET fullName = ?, email = ? WHERE id = ? AND role = "alumno"', [fullName, email, req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Alumno no encontrado o no es un alumno.');
        }
        res.send('Alumno actualizado exitosamente');
    } catch (err) {
        console.error('Error al actualizar alumno:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Eliminar un alumno
router.delete('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [result] = await connection.query('DELETE FROM users WHERE id = ? AND role = "alumno"', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Alumno no encontrado o no es un alumno.');
        }
        res.send('Alumno eliminado exitosamente');
    } catch (err) {
        console.error('Error al eliminar alumno:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

export default router;