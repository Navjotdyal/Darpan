const express = require('express');
const axios = require('axios');
const Emission = require('../models/Emission');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5000';

// Bridge to ML Service Forecast
router.get('/forecast', authMiddleware, async (req, res) => {
  try {
    const { plantId, months = 12 } = req.query;

    // Fetch historical data from DB
    let query = {};
    if (plantId) query.plantId = plantId;
    
    const historicalData = await Emission.find(query)
      .sort({ reportDate: 1 })
      .limit(100);

    // Format data for ML service with all required metrics and plant information
    const formattedData = historicalData.map(d => ({
      date: d.reportDate,
      plantId: d.plantId || 'UNKNOWN',
      plantName: d.plantName || 'Unknown Plant',
      carbonEmissions: d.carbonEmissions?.value != null ? d.carbonEmissions.value : 0,
      noxEmissions: d.noxEmissions?.value != null ? d.noxEmissions.value : 0,
      soxEmissions: d.soxEmissions?.value != null ? d.soxEmissions.value : 0,
      electricity: d.energyConsumption?.electricity?.value != null ? d.energyConsumption.electricity.value : 0
    }));

    if (formattedData.length < 2) {
      return res.status(400).json({ message: 'Need at least 2 valid historical data points for forecasting' });
    }

    // Call ML service
    const response = await axios.post(`${ML_SERVICE_URL}/forecast`, {
      plantId: plantId || 'ALL',
      months: parseInt(months),
      data: formattedData
    });

    res.json(response.data);
  } catch (error) {
    console.error('ML Forecast Error:', error.message);
    res.status(500).json({ message: 'ML Service unreachable or error occurred', detail: error.message });
  }
});

// Bridge to ML Service Suggestions
router.get('/suggestions', authMiddleware, async (req, res) => {
  try {
    const { plantId = 'DEFAULT' } = req.query;
    const response = await axios.get(`${ML_SERVICE_URL}/suggest-reduction?plant_id=${plantId}`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: 'ML Service unreachable' });
  }
});

module.exports = router;
