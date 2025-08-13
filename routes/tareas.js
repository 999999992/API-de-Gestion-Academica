import express from 'express';
import { db } from '../data/db.js'; // db es ahora el pool de conexiones

const router = express.Router();

// Crear (subir) una nueva tarea (task)
router.post('/', async (req, res) => {
    let connection;
    try {
        const { title, description, deliveryDate, studentId, subjectId } = req.body;

        if (!title || !description || !deliveryDate || !studentId || !subjectId) {
            return res.status(400).json({ message: 'Todos los campos de la tarea son obligatorios.' });
        }

        connection = await db.getConnection();

        // Verificar que el alumno exista y tenga el role 'alumno'
        const [studentCheck] = await connection.query('SELECT id FROM users WHERE id = ? AND role = "alumno"', [studentId]);
        if (studentCheck.length === 0) {
            return res.status(404).json({ message: 'Alumno no encontrado.' });
        }

        // Verificar que la materia exista
        const [subjectCheck] = await connection.query('SELECT id FROM subjects WHERE id = ?', [subjectId]);
        if (subjectCheck.length === 0) {
            return res.status(404).json({ message: 'Materia no encontrada.' });
        }

        const insertSql =
            'INSERT INTO tasks (title, description, deliveryDate, studentId, subjectId) VALUES (?, ?, ?, ?, ?)';
        const [result] = await connection.query(
            insertSql,
            [title, description, deliveryDate, studentId, subjectId]
        );
        res.status(201).json({ message: 'Tarea creada exitosamente', id: result.insertId, title, description, deliveryDate, studentId, subjectId });
    } catch (err) {
        console.error('Error al crear tarea:', err);
        res.status(500).json({ message: 'Error interno del servidor al crear tarea.', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

// Obtener todas las tareas (tasks)
router.get('/', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const sql = `
            SELECT t.id, t.title, t.description, t.deliveryDate,
                    u.fullName AS studentName, s.name AS subjectName
            FROM tasks t
            JOIN users u ON t.studentId = u.id
            JOIN subjects s ON t.subjectId = s.id;
        `;
        const [results] = await connection.query(sql);
        res.json(results);
    } catch (err) {
        console.error('Error al obtener todas las tareas:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});


// Ver tareas de una materia específica (subject)
router.get('/materia/:id', async (req, res) => {
    let connection;
    try {
        const subjectId = parseInt(req.params.id);
        connection = await db.getConnection();
        const sql = `
            SELECT t.id, t.title, t.description, t.deliveryDate,
                    u.fullName AS studentName
            FROM tasks t
            JOIN users u ON t.studentId = u.id
            WHERE t.subjectId = ?
        `;
        const [results] = await connection.query(sql, [subjectId]);
        if (results.length === 0) {
            return res.status(404).json({ message: 'No se encontraron tareas para esta materia.' });
        }
        res.json(results);
    } catch (err) {
        console.error('Error al obtener tareas de la materia:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Ver tareas de un alumno específico
router.get('/alumno/:id', async (req, res) => {
    let connection;
    try {
        const studentId = parseInt(req.params.id);
        connection = await db.getConnection();
        const sql = `
            SELECT t.id, t.title, t.description, t.deliveryDate,
                    s.name AS subjectName
            FROM tasks t
            JOIN subjects s ON t.subjectId = s.id
            WHERE t.studentId = ?
        `;
        const [results] = await connection.query(sql, [studentId]);
        if (results.length === 0) {
            return res.status(404).json({ message: 'No se encontraron tareas para este alumno.' });
        }
        res.json(results);
    } catch (err) {
        console.error('Error al obtener tareas del alumno:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Eliminar una tarea (task)
router.delete('/:id', async (req, res) => {
    let connection;
    try {
        connection = await db.getConnection();
        const [result] = await connection.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Tarea no encontrada.');
        }
        res.send('Tarea eliminada exitosamente');
    } catch (err) {
        console.error('Error al eliminar tarea:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

// Actualizar una tarea (task)
router.put('/:id', async (req, res) => {
    let connection;
    try {
        const { title, description, deliveryDate } = req.body;
        if (!title || !description || !deliveryDate) {
            return res.status(400).json({ message: 'Los campos título, descripción y fecha de entrega son obligatorios para actualizar.' });
        }

        connection = await db.getConnection();
        const [result] = await connection.query('UPDATE tasks SET title = ?, description = ?, deliveryDate = ? WHERE id = ?', [title, description, deliveryDate, req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Tarea no encontrada.');
        }
        res.send('Tarea actualizada exitosamente');
    } catch (err) {
        console.error('Error al actualizar tarea:', err);
        res.status(500).send(err);
    } finally {
        if (connection) connection.release();
    }
});

export default router;