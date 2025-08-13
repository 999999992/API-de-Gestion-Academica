import express from 'express';
import dotenv from 'dotenv';
import { db } from './data/db.js'; // Importa el pool de conexiones

// Carga las variables de entorno desde el archivo .env
dotenv.config();

// Importar controladores
import * as adminController from './controllers/admin.controller.js';
import * as alumnoController from './controllers/alumno.controller.js';
import * as profesorController from './controllers/profesor.controller.js';

// Importar routers de rutas
import alumnosRoutes from './routes/alumnos.js';
import materiasRoutes from './routes/materias.js';
import matriculasRoutes from './routes/matriculas.js';
import profesoresRoutes from './routes/profesores.js';
import tareasRoutes from './routes/tareas.js';

const app = express();

// Middlewares
app.use(express.json());

// --- RUTAS DE LA API ---

// Ruta de prueba
app.get('/', (req, res) => {
    res.send('¡API de Gestión Académica funcionando!');
});

// Rutas de Administración
app.post('/api/admin/users', adminController.checkAdmin, adminController.createUser);
app.post('/api/admin/subjects', adminController.checkAdmin, adminController.createSubject);
app.post('/api/admin/assign-subjects', adminController.checkAdmin, adminController.assignSubjectsToProfessor);

// Rutas de Alumnos
app.use('/api/alumnos', alumnosRoutes);
app.get('/api/alumno/materias', alumnoController.checkAlumno, alumnoController.getEnrolledSubjects);

// Rutas de Materias
app.use('/api/materias', materiasRoutes);

// Rutas de Profesores
app.use('/api/profesores', profesoresRoutes);
app.get('/api/profesor/materias', profesorController.checkProfesor, profesorController.getTaughtSubjects);

// Rutas de Matrículas
app.use('/api/matriculas', matriculasRoutes);

// Rutas de Tareas
app.use('/api/tareas', tareasRoutes);

// Iniciar el servidor
// **CORRECCIÓN AQUÍ:** Cambia el puerto a uno que no esté en uso.
// Los puertos comunes para aplicaciones web son 3000, 5000, 8080, etc.
const PORT = process.env.PORT || 3000; // Por ejemplo, usa el puerto 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});