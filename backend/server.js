const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "ReliefMesh AI Backend is running!"
    });
});

// GET all reports
app.get("/reports", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM reports ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST a new report
app.post("/reports", async (req, res) => {
  const { type, item, quantity, area_name, lat, lng, reported_by, synced_offline } = req.body;
  try {
    const [result] = await pool.query(
      `INSERT INTO reports (type, item, quantity, area_name, lat, lng, reported_by, synced_offline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [type, item, quantity, area_name, lat, lng, reported_by, synced_offline || false]
    );
    res.status(201).json({ id: result.insertId, message: "Report created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});