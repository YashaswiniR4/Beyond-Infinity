const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


// ======================================================
// TEST ROUTE
// ======================================================

app.get("/", (req, res) => {
    res.json({
        message: "ReliefMesh AI Backend is running!"
    });
});


// ======================================================
// GET ALL REPORTS
// ======================================================

app.get("/reports", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM reports ORDER BY created_at DESC"
        );

        res.json(rows);
    } catch (err) {
        console.error("Error fetching reports:", err);

        res.status(500).json({
            error: err.message
        });
    }
});


// ======================================================
// POST A NEW REPORT
// ======================================================

app.post("/reports", async (req, res) => {

    const {
        type,
        item,
        quantity,
        area_name,
        lat,
        lng,
        reported_by,
        synced_offline
    } = req.body;

    try {

        // ------------------------------------------------
        // STEP 1: INSERT REPORT INTO DATABASE
        // ------------------------------------------------

        const [result] = await pool.query(
            `INSERT INTO reports
            (
                type,
                item,
                quantity,
                area_name,
                lat,
                lng,
                reported_by,
                synced_offline
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                type,
                item,
                quantity,
                area_name,
                lat,
                lng,
                reported_by,
                synced_offline || false
            ]
        );

        const reportId = result.insertId;


        // ------------------------------------------------
        // STEP 2: GET EXISTING REPORTS
        // ------------------------------------------------

        const [existingReportsRaw] = await pool.query(
            "SELECT * FROM reports WHERE id != ?",
            [reportId]
        );


        // ------------------------------------------------
        // STEP 3: GET ALL VOLUNTEER TEAMS
        // ------------------------------------------------

        const [teamsRaw] = await pool.query(
            "SELECT * FROM volunteers_teams"
        );


        // ------------------------------------------------
        // STEP 4: GET ALL NEED REQUESTS
        // ------------------------------------------------

        const [needRows] = await pool.query(
            `SELECT area_name, item, quantity
             FROM reports
             WHERE type = 'need'`
        );


        // ------------------------------------------------
        // STEP 5: GET AVAILABLE RESOURCES
        // ------------------------------------------------

        const [supplyRows] = await pool.query(
            `SELECT item, SUM(quantity) AS total
             FROM reports
             WHERE type = 'supply'
             GROUP BY item`
        );


        // ------------------------------------------------
        // STEP 6: FORMAT all_requests
        // ------------------------------------------------

        const all_requests = needRows.map((row) => ({
            area: row.area_name,
            resource: row.item,
            quantity: row.quantity
        }));


        // ------------------------------------------------
        // STEP 7: FORMAT available_resources
        // ------------------------------------------------

        const available_resources = {};

        supplyRows.forEach((row) => {
            available_resources[row.item] = Number(row.total);
        });


        // ------------------------------------------------
        // STEP 8: CREATE AI REPORT OBJECT
        // ------------------------------------------------

        const aiReport = {
            id: reportId,

            description:
                `${quantity} people need ${item} in ${area_name}`,

            need_type: item,

            latitude: lat,

            longitude: lng,

            people_affected: quantity,

            // Your current DB does not have urgency
            // so we use a temporary default.
            urgency: "medium",

            // Your current DB does not have waiting_minutes
            // so we use 0 for now.
            waiting_minutes: 0,

            resource_available:
                (available_resources[item] || 0) > 0,

            quantity_required: quantity,

            quantity_available:
                available_resources[item] || 0
        };


        // ------------------------------------------------
        // STEP 9: FORMAT EXISTING REPORTS
        // ------------------------------------------------

        const existing_reports = existingReportsRaw.map((row) => ({
            id: row.id,

            description:
                `${row.quantity} people need ${row.item} in ${row.area_name}`,

            need_type: row.item,

            latitude: row.lat,

            longitude: row.lng,

            people_affected: row.quantity
        }));


        // ------------------------------------------------
        // STEP 10: FORMAT TEAMS
        // ------------------------------------------------

        const teams = teamsRaw.map((team) => ({
            id: team.id,

            name: team.name,

            lat: team.lat,

            lng: team.lng,

            status: team.status
        }));


        // ------------------------------------------------
        // STEP 11: PREPARE AI REQUEST
        // ------------------------------------------------

        const aiRequestBody = {
            report: aiReport,

            existing_reports: existing_reports,

            all_requests: all_requests,

            available_resources: available_resources,

            teams: teams
        };


        console.log("\n========================================");
        console.log("Sending report to ReliefMesh AI...");
        console.log("========================================");

        console.log(
            JSON.stringify(aiRequestBody, null, 2)
        );


        // ------------------------------------------------
        // STEP 12: CALL MEMBER 1 AI SERVICE
        // ------------------------------------------------

        let aiResult = null;

        try {

            const aiResponse = await fetch(
                "http://10.51.242.80:8000/ai/analyze",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(aiRequestBody)
                }
            );


            // --------------------------------------------
            // CHECK HTTP STATUS
            // --------------------------------------------

            if (!aiResponse.ok) {

                const errorText = await aiResponse.text();

                console.error(
                    "\nAI SERVICE ERROR"
                );

                console.error(
                    "Status:",
                    aiResponse.status
                );

                console.error(
                    "Response:",
                    errorText
                );


                // Don't crash the report creation
                aiResult = {
                    error: true,
                    status: aiResponse.status,
                    message: errorText
                };

            } else {

                // ----------------------------------------
                // READ SUCCESS RESPONSE
                // ----------------------------------------

                aiResult = await aiResponse.json();

                console.log("\n========================================");
                console.log("AI RESPONSE");
                console.log("========================================");

                console.log(
                    JSON.stringify(aiResult, null, 2)
                );
            }


            // ------------------------------------------------
            // STEP 13: SAVE AI RESULT TO DATABASE
            // ------------------------------------------------

            if (
                aiResult &&
                !aiResult.error &&
                !aiResult.detail &&
                aiResult.recommendation
            ) {

                const {
                    priority,
                    recommended_team,
                    distance_km,
                    message
                } = aiResult.recommendation;

                const statusMap = {
                    "CRITICAL": "critical",
                    "HIGH": "pending",
                    "MEDIUM": "pending",
                    "LOW": "pending",
                };

                // Pull the numeric score from priority_analysis,
                // not from the top level (that field doesn't exist there).
                const priorityScore =
                    (aiResult.priority_analysis &&
                        aiResult.priority_analysis.score) || null;

                await pool.query(
                    `UPDATE reports
                     SET
                        status = ?,
                        priority_score = ?
                     WHERE id = ?`,
                    [
                        statusMap[priority] || "pending",
                        priorityScore,
                        reportId
                    ]
                );

                console.log(
                    `AI recommends: ${recommended_team} (${distance_km}km) — ${message}`
                );

                console.log(
                    `AI result saved for report ${reportId} (priority score: ${priorityScore})`
                );
            }

        } catch (aiErr) {

            // ------------------------------------------------
            // AI SERVER CONNECTION ERROR
            // ------------------------------------------------

            console.error(
                "\nCould not connect to AI service."
            );

            console.error(
                "AI Error:",
                aiErr.message
            );

            aiResult = {
                error: true,
                message: aiErr.message
            };
        }


        // ------------------------------------------------
        // STEP 14: SEND FINAL RESPONSE TO FRONTEND
        // ------------------------------------------------

        res.status(201).json({

            id: reportId,

            message: "Report created",

            ai_result: aiResult
        });


    } catch (err) {

        console.error(
            "Error creating report:",
            err
        );

        res.status(500).json({
            error: err.message
        });
    }
});


// ======================================================
// PATCH UPDATE REPORT STATUS / PRIORITY
// ======================================================

app.patch("/reports/:id", async (req, res) => {

    const { id } = req.params;

    const {
        status,
        priority_score
    } = req.body;

    try {

        const [result] = await pool.query(
            `UPDATE reports
             SET
                status = COALESCE(?, status),
                priority_score = COALESCE(?, priority_score)
             WHERE id = ?`,
            [
                status,
                priority_score,
                id
            ]
        );


        if (result.affectedRows === 0) {

            return res.status(404).json({
                error: "Report not found"
            });
        }


        res.json({
            message: "Report updated"
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });
    }
});


// ======================================================
// POST ASSIGN A TEAM TO A REPORT
// ======================================================

app.post("/reports/:id/assign", async (req, res) => {

    const { id } = req.params;

    const { team_id } = req.body;

    try {

        await pool.query(
            `UPDATE volunteers_teams
             SET
                status = 'assigned',
                assigned_report_id = ?
             WHERE id = ?`,
            [
                id,
                team_id
            ]
        );


        await pool.query(
            `UPDATE reports
             SET status = 'fulfilled'
             WHERE id = ?`,
            [id]
        );


        res.json({
            message: "Team assigned to report"
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });
    }
});


// ======================================================
// SERVER
// ======================================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        `Server running on http://localhost:${PORT} (also accessible on your network IP)`
    );

});