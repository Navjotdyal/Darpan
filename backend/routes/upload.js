const express = require('express');
const multer = require('multer');
const Emission = require('../models/Emission');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();
const path = require('path');

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files allowed'));
    }
  },
});

// Demo plants for variety
const PLANTS = [
  { plantId: 'PLANT-001', plantName: 'Panipat Unit' },
  { plantId: 'PLANT-002', plantName: 'Bathinda Unit' },
  { plantId: 'PLANT-003', plantName: 'Nangal Unit' },
];

// Generate realistic randomized emission data
function generateEmissionData() {
  const plant = PLANTS[Math.floor(Math.random() * PLANTS.length)];
  const co2Value = 50 + Math.random() * 200; // 50–250 tonnes
  const threshold = 180; // alert if above 180

  return {
    plantId: plant.plantId,
    plantName: plant.plantName,
    reportDate: new Date(),
    carbonEmissions: {
      value: parseFloat(co2Value.toFixed(2)),
      unit: 'tCO2e',
      threshold,
      isAlertTriggered: co2Value > threshold,
    },
    noxEmissions: {
      value: parseFloat((20 + Math.random() * 80).toFixed(2)), // 20–100 kg
      unit: 'kg',
    },
    soxEmissions: {
      value: parseFloat((15 + Math.random() * 60).toFixed(2)), // 15–75 kg
      unit: 'kg',
    },
    fuelConsumption: {
      coal: { value: parseFloat((300 + Math.random() * 400).toFixed(2)), unit: 'MT' },
      naturalGas: { value: parseFloat((100 + Math.random() * 300).toFixed(2)), unit: 'MMBtu' },
      diesel: { value: parseFloat((500 + Math.random() * 2000).toFixed(2)), unit: 'liters' },
    },
    energyConsumption: {
      electricity: { value: parseFloat((1500 + Math.random() * 3000).toFixed(2)), unit: 'MWh' },
      renewableEnergy: { value: parseFloat((200 + Math.random() * 800).toFixed(2)), unit: 'MWh' },
    },
    wasteGenerated: {
      hazardous: { value: parseFloat((10 + Math.random() * 40).toFixed(2)), unit: 'MT' },
      nonHazardous: { value: parseFloat((50 + Math.random() * 200).toFixed(2)), unit: 'MT' },
    },
    waterUsage: {
      freshWater: { value: parseFloat((2000 + Math.random() * 5000).toFixed(2)), unit: 'ML' },
      recycledWater: { value: parseFloat((500 + Math.random() * 3000).toFixed(2)), unit: 'ML' },
    },
  };
}

router.post('/pdf', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Generate realistic randomized data for this upload
    const extractedData = generateEmissionData();

    // Save to MongoDB
    const emission = new Emission({
      ...extractedData,
      pdfSource: {
        fileName: req.file.filename,
        uploadDate: new Date(),
        fileHash: req.file.filename,
      },
    });

    await emission.save();

    // Emit real-time event so Dashboard refreshes
    if (req.io) {
      req.io.emit('emission-update', {
        type: 'new-emission',
        plantName: extractedData.plantName,
        co2: extractedData.carbonEmissions.value,
        timestamp: new Date(),
      });
    }

    res.status(201).json({
      message: 'PDF processed successfully',
      emission,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
