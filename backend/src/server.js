import express from "express";
import dotenv from "dotenv";
import pool from "./db.js";

dotenv.config();

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 4000;

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "UP",
        application: "employee-management-api",
        version: "1.1.0",
        deployment: "docker-update-1",
        message: "Employee Management API is running"
    });
});
// Readiness check - verifies database connectivity
app.get("/api/ready", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "READY",
            application: "employee-management-api",
            database: "CONNECTED"
        });
    } catch (error) {
        console.error("Readiness check failed:", error.message);

        res.status(503).json({
            status: "NOT READY",
            application: "employee-management-api",
            database: "DISCONNECTED"
        });
    }
});
// Get all employees
app.get("/api/employees", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM employees ORDER BY id DESC"
        );

        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch employees" });
    }
});

// Get employee by ID
app.get("/api/employees/:id", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM employees WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch employee" });
    }
});

// Add employee
app.post("/api/employees", async (req, res) => {
    try {
        const { name, email, department, salary } = req.body;

        if (!name || !email || !department || salary === undefined) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const [result] = await pool.query(
            "INSERT INTO employees (name, email, department, salary) VALUES (?, ?, ?, ?)",
            [name, email, department, salary]
        );

        res.status(201).json({
            message: "Employee created successfully",
            employeeId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to create employee" });
    }
});

// Update employee
app.put("/api/employees/:id", async (req, res) => {
    try {
        const { name, email, department, salary } = req.body;

        if (!name || !email || !department || salary === undefined) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const [result] = await pool.query(
            "UPDATE employees SET name = ?, email = ?, department = ?, salary = ? WHERE id = ?",
            [name, email, department, salary, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json({ message: "Employee updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update employee" });
    }
});

// Delete employee
app.delete("/api/employees/:id", async (req, res) => {
    try {
        const [result] = await pool.query(
            "DELETE FROM employees WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json({ message: "Employee deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to delete employee" });
    }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
