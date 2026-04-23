# DARPAN - API Testing Guide

This guide helps you test all DARPAN API endpoints using curl or Postman.

## Base URL
```
http://localhost:5001/api
```

## Authentication

All endpoints (except /auth/register and /auth/login) require a Bearer token:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

## 1. Authentication Endpoints

### Register User
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "role": "analyst"
  }'
```

Response:
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "role": "analyst"
  }
}
```

### Login User
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## 2. Emissions Endpoints

### Get All Emissions
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:5001/api/emissions?limit=10&plantId=PLANT-001"
```

Query Parameters:
- `plantId` (optional): Filter by plant
- `startDate` (optional): Filter from date
- `endDate` (optional): Filter to date
- `limit` (optional, default: 10): Number of records

### Get Emission by ID
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5001/api/emissions/EMISSION_ID
```

### Create Emission Record
```bash
curl -X POST http://localhost:5001/api/emissions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "plantId": "PLANT-001",
    "plantName": "Fertilizer Plant A",
    "reportDate": "2024-04-21T10:00:00Z",
    "carbonEmissions": {
      "value": 85.5,
      "unit": "tCO2e",
      "threshold": 100
    },
    "fuelConsumption": {
      "coal": { "value": 450, "unit": "MT" },
      "naturalGas": { "value": 300, "unit": "MMBtu" },
      "diesel": { "value": 1500, "unit": "liters" }
    },
    "energyConsumption": {
      "electricity": { "value": 2500, "unit": "MWh" },
      "renewableEnergy": { "value": 500, "unit": "MWh" }
    },
    "wasteGenerated": {
      "hazardous": { "value": 25, "unit": "MT" },
      "nonHazardous": { "value": 150, "unit": "MT" }
    },
    "waterUsage": {
      "freshWater": { "value": 5000, "unit": "ML" },
      "recycledWater": { "value": 2000, "unit": "ML" }
    }
  }'
```

### Update Emission Record
```bash
curl -X PUT http://localhost:5001/api/emissions/EMISSION_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "carbonEmissions": {
      "value": 90.0,
      "unit": "tCO2e",
      "threshold": 100
    }
  }'
```

## 3. Dashboard Endpoints

### Get Dashboard Summary
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:5001/api/dashboard/summary?plantId=PLANT-001"
```

Response:
```json
[
  {
    "_id": "PLANT-001",
    "totalEmissions": 1250,
    "avgEmissions": 85.5,
    "maxEmissions": 95.0,
    "alertCount": 2,
    "totalFuel": 750,
    "totalEnergy": 2500,
    "dataPoints": 15
  }
]
```

### Get Trend Data
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:5001/api/dashboard/trends?plantId=PLANT-001&months=12"
```

Query Parameters:
- `plantId` (required): Plant ID
- `months` (optional, default: 12): Number of months to fetch

### Get Plant Comparison
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5001/api/dashboard/comparison
```

Response:
```json
[
  {
    "_id": "PLANT-001",
    "plantName": "Plant A",
    "avgEmissions": 85.5,
    "latestDate": "2024-04-21T00:00:00Z"
  },
  {
    "_id": "PLANT-002",
    "plantName": "Plant B",
    "avgEmissions": 92.3,
    "latestDate": "2024-04-21T00:00:00Z"
  }
]
```

## 4. Upload Endpoints

### Upload PDF File
```bash
curl -X POST http://localhost:5001/api/upload/pdf \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/report.pdf"
```

## 5. ML Service Endpoints

### Train ML Model
```bash
curl -X POST http://localhost:5000/train \
  -H "Content-Type: application/json" \
  -d '{
    "emissions": [
      {
        "fuelConsumption": 450,
        "energyConsumption": 2500,
        "wasteGenerated": 25,
        "carbonEmissions": 85.5
      },
      {
        "fuelConsumption": 460,
        "energyConsumption": 2550,
        "wasteGenerated": 26,
        "carbonEmissions": 87.2
      }
    ]
  }'
```

### Predict Emissions
```bash
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "features": {
      "fuelConsumption": 500,
      "energyConsumption": 2500,
      "wasteGenerated": 100
    }
  }'
```

Response:
```json
{
  "predicted_emissions": 88.5,
  "confidence_interval": {
    "lower": 75.225,
    "upper": 101.775
  },
  "unit": "tCO2e",
  "timestamp": "2024-04-21T10:30:00.123456"
}
```

### Forecast Future Emissions
```bash
curl -X POST http://localhost:5000/forecast \
  -H "Content-Type: application/json" \
  -d '{
    "plantId": "PLANT-001",
    "months": 12,
    "data": [
      {
        "date": "2024-01-01",
        "carbonEmissions": 80.0
      },
      {
        "date": "2024-02-01",
        "carbonEmissions": 82.5
      },
      {
        "date": "2024-03-01",
        "carbonEmissions": 85.0
      }
    ]
  }'
```

### Get Carbon Reduction Suggestions
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/suggest-reduction?plant_id=PLANT-001
```

Response:
```json
{
  "plant_id": "PLANT-001",
  "suggestions": [
    {
      "id": 1,
      "suggestion": "Switch to renewable energy sources",
      "potential_reduction": "25-30%",
      "cost_estimate": "High",
      "timeframe": "12-18 months"
    }
  ]
}
```

## 6. PDF Parser Endpoints

### Extract PDF Data
```bash
curl -X POST http://localhost:5002/extract \
  -F "file=@/path/to/report.pdf"
```

### Batch Extract Multiple PDFs
```bash
curl -X POST http://localhost:5002/batch-extract \
  -F "files=@/path/to/report1.pdf" \
  -F "files=@/path/to/report2.pdf"
```

## Testing Workflow

1. **Register/Login** to get JWT token
2. **Create Emission** records
3. **View Dashboard** summary
4. **Train ML Model** with emission data
5. **Get Predictions** for future emissions
6. **Upload PDF** and extract data
7. **Generate Reports** with your data

## Error Handling

All endpoints return error responses with status codes:

- **400**: Bad Request - Invalid input
- **401**: Unauthorized - Missing or invalid token
- **403**: Forbidden - Insufficient permissions
- **404**: Not Found - Resource doesn't exist
- **500**: Server Error - Internal server error

Example error response:
```json
{
  "message": "Invalid credentials",
  "status": 401
}
```

## Performance Tips

- Use pagination with `limit` parameter
- Filter by `plantId` for faster queries
- Cache ML model after training
- Batch PDF uploads for efficiency
- Use WebSocket for real-time updates

## WebSocket Events

Connect to WebSocket at: `ws://localhost:5001`

Events:
- `join-plant`: Join plant updates
- `data-updated`: New data received
- `alert-triggered`: Threshold exceeded

Example:
```javascript
const socket = io('http://localhost:5001');
socket.emit('join-plant', 'PLANT-001');
socket.on('data-updated', (data) => {
  console.log('New data:', data);
});
```

---

For more information, see README.md and SETUP.md
