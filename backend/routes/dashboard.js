const express = require('express');
const Emission = require('../models/Emission');
const Prediction = require('../models/Prediction');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// Get dashboard summary — aggregated totals filtered by days
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - parseInt(days));

    const summary = await Emission.aggregate([
      { $match: { reportDate: { $gte: dateFrom } } },
      {
        $group: {
          _id: null,
          totalCO2: { $sum: '$carbonEmissions.value' },
          totalNOx: { $sum: '$noxEmissions.value' },
          totalSOx: { $sum: '$soxEmissions.value' },
          totalElectricity: { $sum: '$energyConsumption.electricity.value' },
          totalCoal: { $sum: '$fuelConsumption.coal.value' },
          alertCount: {
            $sum: { $cond: ['$carbonEmissions.isAlertTriggered', 1, 0] },
          },
          dataPoints: { $sum: 1 },
        },
      },
    ]);

    // Return zeros if no data
    const result = summary[0] || {
      totalCO2: 0,
      totalNOx: 0,
      totalSOx: 0,
      totalElectricity: 0,
      totalCoal: 0,
      alertCount: 0,
      dataPoints: 0,
    };

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get trend data — daily grouped emissions for charts
router.get('/trends', authMiddleware, async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - parseInt(days));

    const trends = await Emission.aggregate([
      { $match: { reportDate: { $gte: dateFrom } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%m-%d', date: '$reportDate' },
          },
          co2: { $sum: '$carbonEmissions.value' },
          nox: { $sum: '$noxEmissions.value' },
          sox: { $sum: '$soxEmissions.value' },
          electricity: { $sum: '$energyConsumption.electricity.value' },
          coal: { $sum: '$fuelConsumption.coal.value' },
          fullDate: { $first: '$reportDate' },
        },
      },
      { $sort: { fullDate: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          co2: 1,
          nox: 1,
          sox: 1,
          electricity: 1,
          coal: 1,
        },
      },
    ]);

    res.json(trends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get comparison data — plant-wise CO2 breakdown
router.get('/comparison', authMiddleware, async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - parseInt(days));

    const comparison = await Emission.aggregate([
      { $match: { reportDate: { $gte: dateFrom } } },
      {
        $group: {
          _id: '$plantName',
          co2: { $sum: '$carbonEmissions.value' },
          nox: { $sum: '$noxEmissions.value' },
          sox: { $sum: '$soxEmissions.value' },
        },
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          val: '$co2',
          nox: 1,
          sox: 1,
        },
      },
      { $sort: { val: -1 } },
    ]);

    res.json(comparison);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get recent alerts
router.get('/alerts', authMiddleware, async (req, res) => {
  try {
    const alerts = await Emission.find({
      'carbonEmissions.isAlertTriggered': true,
    })
      .sort({ reportDate: -1 })
      .limit(10)
      .select('plantName carbonEmissions noxEmissions soxEmissions reportDate');

    const formatted = alerts.map((a) => ({
      unit: a.plantName,
      msg: `CO2 emissions exceeded threshold (${a.carbonEmissions.value.toFixed(2)} vs ${a.carbonEmissions.threshold.toFixed(2)})`,
      date: a.reportDate,
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
