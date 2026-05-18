require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./database");
const Trip = require("./models/trips"); // Import the trip model

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;

// User Signup
app.post("/signup", async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword });

        await newUser.save();
        res.status(201).json({ message: "Signup successful! Please login." });
    } catch (error) {
        res.status(500).json({ message: "Error signing up." });
    }
});

// User Login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found!" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Incorrect password!" });

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
        res.json({ message: "Login successful!", token });
    } catch (error) {
        res.status(500).json({ message: "Error logging in." });
    }
});

// Trip Routes
// Add a new trip
app.post("/trips", async (req, res) => {
    const { destination, place, hotel, budget, description, image } = req.body;
    try {
        const newTrip = new Trip({
            destination,
            place,
            hotel,
            budget,
            description,
            image,
        });

        await newTrip.save();
        res.status(201).json({ message: "Trip added successfully!", trip: newTrip });
    } catch (error) {
        res.status(500).json({ message: "Error adding trip." });
    }
});

// Get all trips
app.get("/trips", async (req, res) => {
    try {
        const trips = await Trip.find();
        res.status(200).json(trips);
    } catch (error) {
        res.status(500).json({ message: "Error fetching trips." });
    }
});

mongoose
    .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    })
    .catch((error) => console.log(error));
