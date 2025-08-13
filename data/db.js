import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost', // O '127.0.0.1'
  user: process.env.DB_USER || 'root',      // Usuario por defecto de XAMPP
  password: process.env.DB_PASSWORD || '',   // Contraseña por defecto de XAMPP (vacía)
  database: process.env.DB_NAME || 'gestion_alumnos', // ¡Asegúrate de que este nombre sea EXACTAMENTE el de tu base de datos!
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306, // Puerto por defecto de MySQL
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

db.getConnection()
  .then(connection => {
    console.log('Conectado al pool de la base de datos MySQL con ID:', connection.threadId);
    connection.release();
  })
  .catch(err => {
    console.error('Error FATAL: No se pudo conectar al pool de la base de datos MySQL. Revisa tus credenciales y que MySQL esté corriendo.', err.stack);
    process.exit(1);
  });