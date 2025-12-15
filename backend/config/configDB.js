const mysql = require("mysql2");

// Use a connection pool to avoid 'closed state' errors when multiple
// queries are executed or connections are reused across requests.
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "sistem_absensi",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // optional: increase timeout values if needed
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error("MySQL pool connection error:", err);
    return;
  }
  console.log("MySQL Pool Connected...");
  connection.release();
});

module.exports = pool;
