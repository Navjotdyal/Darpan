# DARPAN Setup Instructions

## Prerequisites

- Node.js 16+ and npm
- Python 3.8+
- MongoDB (local or Docker)
- Git

## Quick Start with Docker

### 1. Build and Run All Services

```bash
cd darpan
docker-compose up --build
```

This will start:
- Frontend at http://localhost:3000
- Backend API at http://localhost:5001
- ML Service at http://localhost:5000
- PDF Parser at http://localhost:5002
- MongoDB at localhost:27017

### 2. Create Test User

Once the app is running, register a new user through the UI or use the API:

```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@darpan.com",
    "password": "password123",
    "fullName": "Admin User",
    "role": "admin"
  }'
```

## Manual Setup (Development)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp ../.env.example .env

# Start MongoDB (in another terminal if not using Docker)
# mongod

# Run backend
npm run dev
```

Backend API: http://localhost:5001
API Docs: http://localhost:5001/api/auth/login

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001

# Run development server
npm start
```

Frontend: http://localhost:3000

### 3. ML Service Setup

```bash
cd ml-service

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run service
python main.py
```

ML Service: http://localhost:5000

### 4. PDF Parser Setup

```bash
cd pdf-parser

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run service
python main.py
```

PDF Parser: http://localhost:5002

## Testing the Application

### 1. Register/Login

Visit http://localhost:3000 and:
- Click "Register" to create a new account
- Or use test credentials after registration

### 2. Upload a PDF

- Click "Upload Environmental Report"
- Select a PDF file
- Data will be extracted and saved

### 3. View Dashboard

- See real-time emission trends
- View plant comparison charts
- Monitor alerts and thresholds

### 4. Generate Reports

- Click "Download PDF Report"
- Click "Download Excel Report"

### 5. Test API Endpoints

```bash
# Get all emissions
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5001/api/emissions

# Get dashboard summary
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5001/api/dashboard/summary

# Train ML model
curl -X POST http://localhost:5000/train \
  -H "Content-Type: application/json" \
  -d '{"emissions": [...]}'

# Get predictions
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"features": {"fuelConsumption": 500, "energyConsumption": 2500, "wasteGenerated": 100}}'
```

## Troubleshooting

### MongoDB Connection Failed
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB (if installed locally)
mongod

# Or use Docker
docker run -d -p 27017:27017 mongo
```

### Port Already in Use
```bash
# Find and kill process on port
# Linux/Mac
lsof -i :5001
kill -9 PID

# Windows
netstat -ano | findstr :5001
taskkill /PID PID /F
```

### Dependencies Installation Failed
```bash
# Clear npm cache
npm cache clean --force

# Reinstall
rm -rf node_modules package-lock.json
npm install
```

### Python Virtual Environment Issues
```bash
# Recreate venv
python -m venv venv --clear
source venv/bin/activate
pip install -r requirements.txt
```

## Database Setup

### Initial Data

The application automatically creates MongoDB collections when services start. To add sample data:

```bash
# Connect to MongoDB
mongosh mongodb://admin:password@localhost:27017/darpan

# Create sample plant
db.plants.insertOne({
  "_id": ObjectId(),
  "plantId": "PLANT-001",
  "plantName": "Fertilizer Plant A",
  "location": {
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India"
},
  "industry": "fertilizer",
  "emissionThresholds": {
    "carbonEmissions": 100,
    "fuelConsumption": 500,
    "wasteGeneration": 50
  }
})

# Create sample user
db.users.insertOne({
  "_id": ObjectId(),
  "email": "analyst@darpan.com",
  "password": "hashed_password",
  "fullName": "Data Analyst",
  "role": "analyst",
  "isActive": true
})
```

## Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb://admin:password@localhost:27017/darpan
JWT_SECRET=your-secret-key
PORT=5001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
```

## Production Deployment

### 1. Build Docker Images
```bash
docker-compose build
```

### 2. Set Production Environment
```bash
# Update .env with production values
MONGODB_URI=your_production_mongodb_url
JWT_SECRET=your_production_secret_key
NODE_ENV=production
```

### 3. Deploy
```bash
docker-compose up -d
```

### 4. Verify Services
```bash
curl http://localhost:5001/api/health
curl http://localhost:5000/health
curl http://localhost:5002/health
```

## Support & Documentation

For more information:
- Backend API: See `/backend/routes/` files
- Frontend Components: See `/frontend/src/components/`
- ML Models: See `/ml-service/main.py`
- PDF Parser: See `/pdf-parser/main.py`

## License

MIT License 2024

---

**Happy Monitoring! 🌍**
