// const db = require("../config/configDB");

// // CREATE
// exports.registerGuru = async (nidn, username, password, nama) => {
//   const query =
//     "INSERT INTO guru (nidn, username, password, nama) VALUES (?, ?, ?, ?)";
//   const [result] = await db
//     .promise()
//     .query(query, [nidn, username, password, nama]);
//   return result;
// };

// // READ BY NIDN (✅ FIXED)
// exports.getGuruByNidn = async (nidn) => {
//   const query = "SELECT * FROM guru WHERE nidn = ?";
//   const [rows] = await db.promise().query(query, [nidn]);
//   return rows;
// };

// // ✅ READ ALL
// exports.getAllGuru = async () => {
//   const query = "SELECT nidn, username, nama FROM guru ORDER BY nama ASC";
//   const [rows] = await db.promise().query(query);
//   return rows;
// };
const db = require("../config/configDB");

// CREATE
exports.registerGuru = async (nidn, username, password, nama) => {
  const query =
    "INSERT INTO guru (nidn, username, password, nama) VALUES (?, ?, ?, ?)";
  const [result] = await db
    .promise()
    .query(query, [nidn, username, password, nama]);
  return result;
};

// READ BY NIDN (✅ FIXED)
exports.getGuruByNidn = async (nidn) => {
  const query = "SELECT * FROM guru WHERE nidn = ?";
  const [rows] = await db.promise().query(query, [nidn]);
  return rows;
};

// READ ALL
exports.getAllGuru = async () => {
  const query = "SELECT nidn, username, nama FROM guru ORDER BY nama ASC";
  const [rows] = await db.promise().query(query);
  return rows;
};
