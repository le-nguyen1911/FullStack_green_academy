const mysql = require("mysql2/promise");

const isServerlessOrProd =
  process.env.VERCEL === "1" || process.env.NODE_ENV === "production";

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  },
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  waitForConnections: true,
  connectionLimit: Number(
    process.env.DB_POOL_LIMIT || (isServerlessOrProd ? 5 : 10),
  ),
  queueLimit: 0,
});

async function testConnection() {
  try {
    await pool.query("SELECT 1 + 1 AS result");
    console.log("Đã kết nối thành công đến MySQL! ");
  } catch (error) {
    console.error("❌ Kết nối MySQL thất bại. Vui lòng kiểm tra lại cấu hình!");
    console.error("Chi tiết lỗi:", error.message);
    process.exit(1);
  }
}

if (!isServerlessOrProd) {
  testConnection();
}

module.exports = pool;
