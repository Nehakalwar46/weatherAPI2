const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());
app.use(cors());

/* =======================
   MONGODB CONNECTION
   (IMPORTANT: use Atlas in production)
======================= */

mongoose
  .connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/registerDB")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

const User = require("./models/User");

/* =======================
   HOME ROUTE (FIX FOR CANNOT GET /)
======================= */

app.get("/", (req, res) => {
  res.json({
    status: "API is running 🚀",
    endpoints: ["/register", "/login", "/weather/:city", "/random-question"]
  });
});

/* =======================
   REGISTER
======================= */

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword
    });

    await newUser.save();

    res.status(201).json({
      message: "Registered Successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email
      }
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", err });
  }
});

/* =======================
   LOGIN
======================= */

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    res.status(200).json({
      message: "Login Successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", err });
  }
});

/* =======================
   RANDOM QUESTION
======================= */

app.get("/random-question", (req, res) => {
  try {
    const filePath = path.join(__dirname, "data", "que.json");
    const rawData = fs.readFileSync(filePath);
    const questions = JSON.parse(rawData);

    const randomIndex = Math.floor(Math.random() * questions.length);
    const question = questions[randomIndex];

    res.json({ question });

  } catch (err) {
    res.status(500).json({ message: "Error reading questions" });
  }
});

/* =======================
   WEATHER API
======================= */

app.get("/weather/:city", async (req, res) => {
  try {
    const city = req.params.city.trim();
    const API_KEY = "YOUR_OPENWEATHER_API_KEY"; // 🔴 change this or use env variable

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city,
          appid: API_KEY,
          units: "metric"
        }
      }
    );

    res.json({
      city: response.data.name,
      temperature: response.data.main.temp,
      condition: response.data.weather[0].main
    });

  } catch (err) {
    res.status(500).json({ message: "Weather API error", err: err.message });
  }
});

/* =======================
   SERVER START
======================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});