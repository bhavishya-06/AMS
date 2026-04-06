const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'attendance_db',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = {
  query: async (text, params) => {
    try {
      let mysqlQuery = text;
      if (params && params.length > 0) {
        mysqlQuery = text.replace(/\$(\d+)/g, (match, index) => {
          return '?';
        });
      }
      const [results, fields] = await pool.execute(mysqlQuery, params || []);
      const rows = Array.isArray(results) ? results : [results];
      const insertId = results.insertId || (results.length > 0 && results[0]?.insertId) || null;
      return { rows: rows, rowCount: Array.isArray(results) ? results.length : 1, insertId: insertId };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        error.code = '23505'; // PostgreSQL unique violation code
      }
      throw error;
    }
  },
  connect: async () => {
    try {
      const [results] = await pool.execute('SELECT 1');
      console.log('Connected to MySQL database');
      return true;
    } catch (err) {
      throw err;
    }
  },
  pool,
};

