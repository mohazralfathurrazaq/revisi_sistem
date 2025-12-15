const db = require("../config/configDB");

// Use promise-based API for clearer async/await usage
exports.registerGuru = async (nidn, username, password, nama) => {
  const query =
    "INSERT INTO guru (nidn, username, password, nama) VALUES (?, ?, ?, ?)";
  const [result] = await db
    .promise()
    .query(query, [nidn, username, password, nama]);
  return result;
};

exports.getGuruByNidn = async (nidn) => {
  const query = "SELECT * FROM guru WHERE nidn = ?";
  const [rows] = await db.promise().query(query, [nidn]);
  return rows;
};
