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

// PATCH update a report's status/priority (used by AI logic)
app.patch("/reports/:id", async (req, res) => {
  const { id } = req.params;
  const { status, priority_score } = req.body;
  try {
    const [result] = await pool.query(
      `UPDATE reports SET status = COALESCE(?, status), priority_score = COALESCE(?, priority_score) WHERE id = ?`,
      [status, priority_score, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Report not found" });
    }
    res.json({ message: "Report updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST assign a team to a report
app.post("/reports/:id/assign", async (req, res) => {
  const { id } = req.params;
  const { team_id } = req.body;
  try {
    await pool.query(`UPDATE volunteers_teams SET status = 'assigned', assigned_report_id = ? WHERE id = ?`, [id, team_id]);
    await pool.query(`UPDATE reports SET status = 'fulfilled' WHERE id = ?`, [id]);
    res.json({ message: "Team assigned to report" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} (also accessible on your network IP)`);
});