const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

const studySessionSchema = new mongoose.Schema(
  {
    moduleName: {
      type: String,
      required: true,
      trim: true,
    },
    hoursStudied: {
      type: Number,
      required: true,
      min: 0,
    },
    studyDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const StudySession = mongoose.model("StudySession", studySessionSchema);

app.get("/api/sessions", async (req, res) => {
  try {
    const { moduleName } = req.query;

    let query = {};
    if (moduleName) {
      query.moduleName = moduleName;
    }

    const sessions = await StudySession.find(query).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

app.post("/api/sessions", async (req, res) => {
  try {
    const { moduleName, hoursStudied, studyDate } = req.body;

    if (!moduleName || !hoursStudied || !studyDate) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newSession = new StudySession({
      moduleName,
      hoursStudied,
      studyDate,
    });

    const savedSession = await newSession.save();
    res.status(201).json(savedSession);
  } catch (error) {
    res.status(500).json({ error: "Failed to save session" });
  }
});

app.delete("/api/sessions/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedSession = await StudySession.findByIdAndDelete(id);

    if (!deletedSession) {
      return res.status(404).json({ error: "Session not found" });
    }

    res.json({ message: "Session deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete session" });
  }
});

app.get("/api/total-hours", async (req, res) => {
  try {
    const result = await StudySession.aggregate([
      {
        $group: {
          _id: null,
          totalHours: { $sum: "$hoursStudied" },
        },
      },
    ]);

    const totalHours = result.length > 0 ? result[0].totalHours : 0;
    res.json({ totalHours });
  } catch (error) {
    res.status(500).json({ error: "Failed to calculate total hours" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});