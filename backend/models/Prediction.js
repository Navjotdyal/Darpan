const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    plantId: {
      type: String,
      required: true,
      index: true,
    },
    forecastType: {
      type: String,
      enum: ['emissions', 'fuelConsumption', 'energyConsumption'],
      required: true,
    },
    predictions: [
      {
        month: Date,
        predictedValue: Number,
        confidenceInterval: {
          lower: Number,
          upper: Number,
        },
        accuracy: Number,
      },
    ],
    modelVersion: String,
    generatedAt: { type: Date, default: Date.now },
    trainingDataPoints: Number,
    rmse: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Prediction', predictionSchema);
