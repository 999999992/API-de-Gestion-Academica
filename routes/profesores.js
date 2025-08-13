import express from 'express';
import { db } from '../data/db.js'; // db es ahora el pool de conexiones

const router = express.Router();

// Obtener todos los profesores (usuarios con role 'profesor')
router.get('/', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [results] = await connection.query('SELECT id, username, fullName, email, role FROM users WHERE role = "profesor"');
        res.json(results);
    } catch (err) {
        console.error('Error al obtener profesores:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Obtener un profesor por ID
router.get('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [results] = await connection.query('SELECT id, username, fullName, email, role FROM users WHERE id = ? AND role = "profesor"', [req.params.id]);
        if (results.length === 0) return res.status(404).send('Profesor no encontrado');
        res.json(results[0]);
    } catch (err) {
        console.error('Error al obtener profesor por ID:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Actualizar un profesor existente
router.put('/:id', async (req, res) => {
    let connection;
    try {
        const { fullName, email } = req.body;
        if (!fullName || !email) {
            return res.status(400).json({ message: 'Los campos nombre completo y email son obligatorios para actualizar.' });
        }

        connection = await db.getConnection();
        const [result] = await connection.query('UPDATE users SET fullName = ?, email = ? WHERE id = ? AND role = "profesor"', [fullName, email, req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Profesor no encontrado o no es un profesor.');
        }
        res.send('Profesor actualizado exitosamente');
    } catch (err) {
        console.error('Error al actualizar profesor:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Eliminar un profesor
router.delete('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [result] = await connection.query('DELETE FROM users WHERE id = ? AND role = "profesor"', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Profesor no encontrado o no es un profesor.');
        }
        res.send('Profesor eliminado exitosamente');
    } catch (err) {
        console.error('Error al eliminar profesor:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

export default router;