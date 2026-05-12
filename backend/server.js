import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import aiRoutes from "./routes/ai.js";
import authRoutes from "./routes/auth.js";
import db from "./db.js";

dotenv.config();

const app = express(); // ✅ SABSE PEHLE APP BANEO

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/ai", aiRoutes);
app.use("/api", authRoutes); // ✅ ab yaha sahi hai

// Test route
app.get("/", (req, res) => {
  res.send("🚀 Backend Running");
});

// Server start
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});