const mongoose = require('mongoose');

const plantSchema = new mongoose.Schema(
  {
    plantId: {
      type: String,
      unique: true,
      required: true,
    },
    plantName: {
      type: String,
      required: true,
    },
    location: {
      city: String,
      state: String,
      country: String,
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },
    industry: {
      type: String,
      enum: ['fertilizer', 'chemicals', 'steel', 'cement', 'power', 'other'],
    },
    emissionThresholds: {
      carbonEmissions: { type: Number, default: 100 },
      fuelConsumption: { type: Number, default: 500 },
      wasteGeneration: { type: Number, default: 50 },
    },
    certifications: [String],
    managers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Plant', plantSchema);
