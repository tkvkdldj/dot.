/* mysql 연결 설정 */

const mysql = require('mysql2');

// .env 파일에 있는 DB 설정값을 불러오기 위해 dotenv 사용
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST, 
  user: process.env.DB_USER, 
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true, 
  connectionLimit: 10,
  queueLimit: 0, 
  connectTimeout: 10000,
  multipleStatements: false
});

const promisePool = pool.promise();

module.exports = { pool, promisePool };