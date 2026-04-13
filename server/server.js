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

mongoose
  .connect("mongodb://127.0.0.1:27017/registerDB")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

const User = require("./models/User");





app.post("/register", async (req, res) => {
  
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword
    });

    await newUser.save();

    res.status(201).json({
      message: "Registered & login Successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email
      }
    });

  
});



app.post("/login", async (req, res) => {
  
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Wrong password"
      });
    }

    res.status(200).json({
      message: "Login Successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });


});



app.get("/random-question", (req, res) => {
  const filePath = path.join(__dirname, "data", "que.json");

    const rawData = fs.readFileSync(filePath);
    const questions = JSON.parse(rawData);

    const randomIndex = Math.floor(Math.random() * questions.length);
    const question = questions[randomIndex];

    res.status(200).json({ question });
});



app.get("/weather/:city", async (req, res) => {
  
    const city = req.params.city.trim();
    const API_KEY = "f50d2c02f0c2431b5e65b2cbdee823d2";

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

    res.status(200).json({
      city: response.data.name,
      temperature: response.data.main.temp,
      condition: response.data.weather[0].main
    });

  });



app.listen(5000, () => {
  console.log("Server running on port 5000");
});