const mongoose = require("mongoose");
require("dotenv").config();

// Import the model to ensure the schema is applied [cite: 10]
const Measurement = require("../models/Measurement");

// Use the URI directly from your .env file
const MONGO_URI = process.env.MONGO_URI;

async function seed() {
  try {
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is not defined in the .env file");
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected");

    // Clear existing data to avoid duplicates during testing [cite: 44]
    await Measurement.deleteMany();
    console.log("Old measurements deleted");

    // Sample data containing the required fields: timestamp, field1, field2, and field3 [cite: 12, 13, 14, 15]
    const sampleData = [
      { 
        timestamp: new Date("2025-01-01T10:00:00Z"), 
        field1: 22.5, // e.g., Temperature [cite: 13]
        field2: 45.0, // e.g., Humidity [cite: 14]
        field3: 410.0 // e.g., CO2 levels [cite: 15]
      },
      { 
        timestamp: new Date("2025-01-01T11:00:00Z"), 
        field1: 23.1, 
        field2: 44.5, 
        field3: 420.0 
      },
      { 
        timestamp: new Date("2025-01-01T12:00:00Z"), 
        field1: 21.9, 
        field2: 47.2, 
        field3: 415.0 
      },
      { 
        timestamp: new Date("2025-01-02T10:00:00Z"), 
        field1: 24.0, 
        field2: 40.1, 
        field3: 430.0 
      },
      { 
        timestamp: new Date("2025-01-03T10:00:00Z"), 
        field1: 25.2, 
        field2: 38.5, 
        field3: 440.0 
      },
      { 
        timestamp: new Date("2025-01-04T09:00:00Z"), 
        field1: 19.5, 
        field2: 50.0, 
        field3: 390.0 
      }
    ];

    await Measurement.insertMany(sampleData);
    console.log(`✅ Success: ${sampleData.length} measurements inserted!`);

    await mongoose.disconnect();
    console.log("MongoDB disconnected");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed error:", err.message);
    process.exit(1);
  }
}

seed();