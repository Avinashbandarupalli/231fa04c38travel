// trips.js
const mongoose = require('mongoose');

// Define the schema for trip details
const tripSchema = new mongoose.Schema({
    destination: { type: String, required: true },
    place: { type: String, required: true },
    hotel: { type: String, required: true },
    budget: { type: Number, required: true },
    description: { type: String },
    image: { type: String }, // URL or path to an image
});

// Create the model
const Trip = mongoose.model('trips', tripSchema);

module.exports = Trip;
