const mongoose = require('mongoose');

const emissionSchema = new mongoose.Schema(
  {
    plantId: {
      type: String,
      required: true,
      index: true,
    },
    plantName: String,
    reportDate: {
      type: Date,
      required: true,
      index: true,
    },
    carbonEmissions: {
      value: Number,
      unit: { type: String, default: 'tCO2e' },
      threshold: { type: Number, default: 100 },
      isAlertTriggered: { type: Boolean, default: false },
    },
    noxEmissions: {
      value: { type: Number, default: 0 },
      unit: { type: String, default: 'kg' },
    },
    soxEmissions: {
      value: { type: Number, default: 0 },
      unit: { type: String, default: 'kg' },
    },
    fuelConsumption: {
      coal: { value: Number, unit: { type: String, default: 'MT' } },
      naturalGas: { value: Number, unit: { type: String, default: 'MMBtu' } },
      diesel: { value: Number, unit: { type: String, default: 'liters' } },
    },
    energyConsumption: {
      electricity: { value: Number, unit: { type: String, default: 'MWh' } },
      renewableEnergy: { value: Number, unit: { type: String, default: 'MWh' } },
    },
    wasteGenerated: {
      hazardous: { value: Number, unit: { type: String, default: 'MT' } },
      nonHazardous: { value: Number, unit: { type: String, default: 'MT' } },
    },
    waterUsage: {
      freshWater: { value: Number, unit: { type: String, default: 'ML' } },
      recycledWater: { value: Number, unit: { type: String, default: 'ML' } },
    },
    pdfSource: {
      fileName: String,
      uploadDate: Date,
      fileHash: String,
    },
    comments: String,
    status: { type: String, enum: ['draft', 'verified', 'published'], default: 'draft' },
  },
  { timestamps: true }
);

// Index for queries
emissionSchema.index({ plantId: 1, reportDate: -1 });

module.exports = mongoose.model('Emission', emissionSchema);
