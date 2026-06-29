const express = require('express');
const Emission = require('../models/Emission');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// GET all alerts (emissions where CO2 threshold was breached)
// Query params: plantId, days, status, limit, skip
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { plantId, days, limit = 50, skip = 0 } = req.query;

    const match = { 'carbonEmissions.isAlertTriggered': true };

    if (plantId) match.plantId = plantId;

    if (days) {
      const dateFrom = new Date();
      dateFrom.setDate(dateFrom.getDate() - parseInt(days));
      match.reportDate = { $gte: dateFrom };
    }

    const [alerts, total] = await Promise.all([
      Emission.find(match)
        .sort({ reportDate: -1 })
        .skip(parseInt(skip))
        .limit(parseInt(limit))
        .select(
          'plantId plantName reportDate carbonEmissions noxEmissions soxEmissions ' +
          'fuelConsumption energyConsumption status pdfSource createdAt'
        ),
      Emission.countDocuments(match),
    ]);

    const formatted = alerts.map((a) => {
      const co2Val = a.carbonEmissions?.value ?? 0;
      const co2Thresh = a.carbonEmissions?.threshold ?? 100;
      const excess = co2Val - co2Thresh;
      const severity =
        excess > co2Thresh * 0.5
          ? 'critical'
          : excess > co2Thresh * 0.2
          ? 'high'
          : 'medium';

      return {
        _id: a._id,
        plantId: a.plantId,
        plantName: a.plantName || a.plantId,
        reportDate: a.reportDate,
        co2Value: co2Val,
        co2Threshold: co2Thresh,
        co2Excess: excess,
        nox: a.noxEmissions?.value ?? 0,
        sox: a.soxEmissions?.value ?? 0,
        coal: a.fuelConsumption?.coal?.value ?? 0,
        electricity: a.energyConsumption?.electricity?.value ?? 0,
        severity,
        status: a.status,
        source: a.pdfSource?.fileName || null,
        createdAt: a.createdAt,
      };
    });

    res.json({ alerts: formatted, total, page: Math.floor(skip / limit) + 1 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET alert stats summary
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - parseInt(days));

    const [overall, byPlant, bySeverity, trend] = await Promise.all([
      // Overall counts
      Emission.aggregate([
        { $match: { reportDate: { $gte: dateFrom } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            triggered: { $sum: { $cond: ['$carbonEmissions.isAlertTriggered', 1, 0] } },
            avgCO2: { $avg: '$carbonEmissions.value' },
            maxCO2: { $max: '$carbonEmissions.value' },
          },
        },
      ]),

      // Alerts by plant
      Emission.aggregate([
        { $match: { 'carbonEmissions.isAlertTriggered': true, reportDate: { $gte: dateFrom } } },
        {
          $group: {
            _id: '$plantName',
            plantId: { $first: '$plantId' },
            count: { $sum: 1 },
            avgExcess: { $avg: { $subtract: ['$carbonEmissions.value', '$carbonEmissions.threshold'] } },
            maxCO2: { $max: '$carbonEmissions.value' },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, plant: '$_id', plantId: 1, count: 1, avgExcess: 1, maxCO2: 1 } },
      ]),

      // Severity breakdown
      Emission.aggregate([
        { $match: { 'carbonEmissions.isAlertTriggered': true, reportDate: { $gte: dateFrom } } },
        {
          $addFields: {
            excess: { $subtract: ['$carbonEmissions.value', '$carbonEmissions.threshold'] },
            threshPct: {
              $cond: [
                { $gt: ['$carbonEmissions.threshold', 0] },
                { $divide: [{ $subtract: ['$carbonEmissions.value', '$carbonEmissions.threshold'] }, '$carbonEmissions.threshold'] },
                0,
              ],
            },
          },
        },
        {
          $group: {
            _id: {
              $switch: {
                branches: [
                  { case: { $gt: ['$threshPct', 0.5] }, then: 'critical' },
                  { case: { $gt: ['$threshPct', 0.2] }, then: 'high' },
                ],
                default: 'medium',
              },
            },
            count: { $sum: 1 },
          },
        },
        { $project: { _id: 0, severity: '$_id', count: 1 } },
      ]),

      // Daily alert trend
      Emission.aggregate([
        { $match: { 'carbonEmissions.isAlertTriggered': true, reportDate: { $gte: dateFrom } } },
        {
          $group: {
            _id: { $dateToString: { format: '%m-%d', date: '$reportDate' } },
            count: { $sum: 1 },
            fullDate: { $first: '$reportDate' },
          },
        },
        { $sort: { fullDate: 1 } },
        { $project: { _id: 0, date: '$_id', count: 1 } },
      ]),
    ]);

    res.json({
      overall: overall[0] || { total: 0, triggered: 0, avgCO2: 0, maxCO2: 0 },
      byPlant,
      bySeverity,
      trend,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single alert detail
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const emission = await Emission.findById(req.params.id);
    if (!emission) return res.status(404).json({ message: 'Alert record not found' });
    res.json(emission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH — acknowledge / change status
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['draft', 'verified', 'published'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }
    const updated = await Emission.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Alert record not found' });
    res.json({ _id: updated._id, status: updated.status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
