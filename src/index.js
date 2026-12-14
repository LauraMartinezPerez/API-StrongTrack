// StrongTrack API: gestión de entrenamientos con Express y MySQL

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const server = express();
server.use(cors());
server.use(express.json({ limit: "1mb" }));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "strongtrack_db",
  charset: "utf8mb4",
  dateStrings: true,
  connectionLimit: 10,
});

const REQUIRED_FIELDS = ["fecha", "grupo_muscular", "equipamiento", "series", "repeticiones"];
const OPTIONAL_FIELDS = ["descripcion", "tiempo_descanso", "fk_usuario"];

function getMissingFields(body) {
  return REQUIRED_FIELDS.filter((field) => body[field] === undefined || body[field] === null || body[field] === "");
}

function isValidId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

// GET: todos los entrenamientos
server.get("/strongtrack/entrenamientos", async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM entrenamientos ORDER BY fecha DESC");
    res.status(200).json({ success: true, count: rows.length, result: rows });
  } catch (error) {
    next(error);
  }
});

// GET: un entrenamiento por id
server.get("/strongtrack/entrenamientos/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ success: false, message: "El id debe ser un número entero positivo" });
  }
  try {
    const [rows] = await pool.query("SELECT * FROM entrenamientos WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Entrenamiento no encontrado" });
    }
    res.status(200).json({ success: true, result: rows[0] });
  } catch (error) {
    next(error);
  }
});

// POST: crear un entrenamiento
server.post("/strongtrack/entrenamientos", async (req, res, next) => {
  const body = req.body || {};
  const missing = getMissingFields(body);
  if (missing.length > 0) {
    return res.status(400).json({ success: false, message: `Faltan campos obligatorios: ${missing.join(", ")}` });
  }
  const fields = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];
  const values = fields.map((field) => body[field] ?? null);
  try {
    const [result] = await pool.query(
      `INSERT INTO entrenamientos (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
      values
    );
    res.status(201).json({ success: true, message: "Entrenamiento creado", id: result.insertId });
  } catch (error) {
    next(error);
  }
});

// PUT: actualizar un entrenamiento
server.put("/strongtrack/entrenamientos/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ success: false, message: "El id debe ser un número entero positivo" });
  }
  const body = req.body || {};
  const missing = getMissingFields(body);
  if (missing.length > 0) {
    return res.status(400).json({ success: false, message: `Faltan campos obligatorios: ${missing.join(", ")}` });
  }
  const fields = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];
  const values = fields.map((field) => body[field] ?? null);
  try {
    const [result] = await pool.query(
      `UPDATE entrenamientos SET ${fields.map((field) => `${field} = ?`).join(", ")} WHERE id = ?`,
      [...values, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Entrenamiento no encontrado" });
    }
    res.status(200).json({ success: true, message: "Entrenamiento actualizado", id: Number(id) });
  } catch (error) {
    next(error);
  }
});

// DELETE: eliminar un entrenamiento
server.delete("/strongtrack/entrenamientos/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ success: false, message: "El id debe ser un número entero positivo" });
  }
  try {
    const [result] = await pool.query("DELETE FROM entrenamientos WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Entrenamiento no encontrado" });
    }
    res.status(200).json({ success: true, message: "Entrenamiento eliminado", id: Number(id) });
  } catch (error) {
    next(error);
  }
});

// Rutas que no existen
server.use((req, res) => {
  res.status(404).json({ success: false, message: "Ruta no encontrada" });
});

// Errores no controlados (base de datos, JSON mal formado...)
server.use((error, req, res, next) => {
  console.error(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "El cuerpo de la petición no es un JSON válido" });
  }
  if (error.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ success: false, message: "El usuario indicado en fk_usuario no existe" });
  }
  res.status(500).json({ success: false, message: "Error interno del servidor" });
});

const serverPort = process.env.PORT || 4001;
server.listen(serverPort, () => {
  console.log(`Servidor en marcha en http://localhost:${serverPort}`);
});
