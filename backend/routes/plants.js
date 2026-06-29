const express = require('express');
const Plant = require('../models/Plant');
const Emission = require('../models/Emission');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// GET all plants
router.get('/', authMiddleware, async (req, res) => {
  try {
    const plants = await Plant.find().sort({ createdAt: -1 });
    res.json(plants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single plant by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const plant = await Plant.findById(req.params.id);
    if (!plant) return res.status(404).json({ message: 'Plant not found' });
    res.json(plant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET plant stats (latest emission summary)
router.get('/:id/stats', authMiddleware, async (req, res) => {
  try {
    const plant = await Plant.findById(req.params.id);
    if (!plant) return res.status(404).json({ message: 'Plant not found' });

    const stats = await Emission.aggregate([
      { $match: { plantId: plant.plantId } },
      {
        $group: {
          _id: null,
          totalCO2: { $sum: '$carbonEmissions.value' },
          totalNOx: { $sum: '$noxEmissions.value' },
          totalSOx: { $sum: '$soxEmissions.value' },
          dataPoints: { $sum: 1 },
          lastReport: { $max: '$reportDate' },
        },
      },
    ]);

    res.json(stats[0] || { totalCO2: 0, totalNOx: 0, totalSOx: 0, dataPoints: 0, lastReport: null });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create new plant
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      plantId,
      plantName,
      location,
      industry,
      emissionThresholds,
      certifications,
    } = req.body;

    // Check for duplicate plantId
    const existing = await Plant.findOne({ plantId });
    if (existing) {
      return res.status(400).json({ message: `Plant ID "${plantId}" already exists.` });
    }

    const plant = new Plant({
      plantId,
      plantName,
      location,
      industry,
      emissionThresholds,
      certifications: certifications || [],
    });

    const saved = await plant.save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Plant ID must be unique.' });
    }
    res.status(500).json({ message: error.message });
  }
});

// PUT update plant
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const {
      plantName,
      location,
      industry,
      emissionThresholds,
      certifications,
    } = req.body;

    const updated = await Plant.findByIdAndUpdate(
      req.params.id,
      { plantName, location, industry, emissionThresholds, certifications },
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: 'Plant not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE plant
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const plant = await Plant.findByIdAndDelete(req.params.id);
    if (!plant) return res.status(404).json({ message: 'Plant not found' });
    res.json({ message: 'Plant deleted successfully', plantId: plant.plantId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
