const express = require('express');
const Emission = require('../models/Emission');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// Get all emissions
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { plantId, startDate, endDate, limit = 10 } = req.query;

    let query = {};
    if (plantId) query.plantId = plantId;
    if (startDate || endDate) {
      query.reportDate = {};
      if (startDate) query.reportDate.$gte = new Date(startDate);
      if (endDate) query.reportDate.$lte = new Date(endDate);
    }

    const emissions = await Emission.find(query)
      .sort({ reportDate: -1 })
      .limit(parseInt(limit));

    res.json(emissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get emission by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const emission = await Emission.findById(req.params.id);
    if (!emission) return res.status(404).json({ message: 'Emission record not found' });
    res.json(emission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create emission
router.post('/', authMiddleware, async (req, res) => {
  try {
    const emission = new Emission(req.body);
    await emission.save();

    // Check if alert threshold exceeded
    if (emission.carbonEmissions.value > emission.carbonEmissions.threshold) {
      emission.carbonEmissions.isAlertTriggered = true;
      await emission.save();
    }

    res.status(201).json(emission);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update emission
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const emission = await Emission.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json(emission);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
