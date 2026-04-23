# DARPAN - Digital Analysis & Reporting of Pollution

A comprehensive full-stack AI-powered web application designed for industrial environmental monitoring and pollution tracking.

## Features

✅ **PDF Data Extraction** - Upload and extract environmental data from PDF reports
✅ **Real-Time Dashboard** - Live visualization with charts and analytics
✅ **Machine Learning** - Predictive emission forecasting using Scikit-learn
✅ **Report Generation** - Download PDF and Excel reports
✅ **Authentication** - JWT-based auth with role-based access control
✅ **WebSocket Updates** - Real-time data synchronization

## Tech Stack

### Frontend
- React.js
- Recharts (charting)
- Tailwind CSS
- Socket.IO Client

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- Socket.IO
- JWT Authentication

### ML Service
- FastAPI
- Scikit-learn
- Pandas & NumPy

### PDF Processing
- FastAPI
- pdfplumber

## Project Structure

```
darpan/
├── frontend/                 (React dashboard)
├── backend/                  (Node.js API)
│   ├── models/              (MongoDB schemas)
│   ├── routes/              (API endpoints)
│   ├── middleware/          (Auth, etc)
│   └── config/              (Database config)
├── ml-service/              (FastAPI ML service)
├── pdf-parser/              (PDF extraction service)
└── docker-compose.yml       (Docker orchestration)
```

## Quick Start

### Option 1: Using Docker

```bash
cd darpan
docker-compose up --build
```

Frontend will be available at `http://localhost:3000`

### Option 2: Manual Installation

#### 1. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:5001`

#### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`

#### 3. ML Service Setup

```bash
cd ml-service
pip install -r requirements.txt
python main.py
```

ML Service runs on `http://localhost:5000`

#### 4. PDF Parser Setup

```bash
cd pdf-parser
pip install -r requirements.txt
python main.py
```

PDF Parser runs on `http://localhost:5002`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Emissions
- `GET /api/emissions` - Get all emissions
- `GET /api/emissions/:id` - Get specific emission
- `POST /api/emissions` - Create new emission record
- `PUT /api/emissions/:id` - Update emission record

### Dashboard
- `GET /api/dashboard/summary` - Get summary statistics
- `GET /api/dashboard/trends` - Get trend data
- `GET /api/dashboard/comparison` - Get plant comparison

### Upload
- `POST /api/upload/pdf` - Upload and process PDF file

## Database Schemas

### Emission
```javascript
{
  plantId: String,
  plantName: String,
  reportDate: Date,
  carbonEmissions: { value, unit, threshold, isAlertTriggered },
  fuelConsumption: { coal, naturalGas, diesel },
  energyConsumption: { electricity, renewableEnergy },
  wasteGenerated: { hazardous, nonHazardous },
  waterUsage: { freshWater, recycledWater },
  status: 'draft' | 'verified' | 'published'
}
```

### User
```javascript
{
  email: String (unique),
  password: String (hashed),
  fullName: String,
  role: 'admin' | 'analyst' | 'viewer',
  permissions: { canUploadPDF, canGenerateReports, canViewAnalytics, canManageUsers }
}
```

## Usage Example

1. **Register/Login** - Create an account and log in
2. **Upload PDF** - Upload environmental report PDF files
3. **View Dashboard** - Monitor emissions and trends in real-time
4. **Generate Reports** - Create PDF/Excel reports
5. **Predictions** - View ML-based emission forecasts

## Environment Variables

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

## Development

### Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

**ML Service:**
```bash
cd ml-service
pip install -r requirements.txt
```

**PDF Parser:**
```bash
cd pdf-parser
pip install -r requirements.txt
```

### Run in Development Mode

Each service runs on a separate terminal:

Terminal 1 - Backend:
```bash
cd backend && npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend && npm start
```

Terminal 3 - ML Service:
```bash
cd ml-service && python main.py
```

Terminal 4 - PDF Parser:
```bash
cd pdf-parser && python main.py
```

## Features in Detail

### 1. PDF Extraction
- Upload PDF environmental reports
- Automatically extract tables with emission data
- Convert to structured JSON format
- Store in MongoDB

### 2. Real-Time Dashboard
- Carbon emissions trends
- Fuel consumption analysis
- Energy consumption breakdown
- Plant comparison charts
- Alert notifications

### 3. Machine Learning
- **Train Model** - Train on historical data
- **Predict** - Single point predictions
- **Forecast** - Future month forecasts
- **Suggestions** - AI-based carbon reduction tips

### 4. Report Generation
- PDF reports with charts and summaries
- Excel reports with detailed data
- Downloadable predictions
- Customizable date ranges

### 5. Authentication & Authorization
- JWT token-based auth
- Three roles: Admin, Analyst, Viewer
- Fine-grained permissions
- Session management

## Deployment

### Production Checklist
- [ ] Update JWT_SECRET in `.env`
- [ ] Configure MongoDB with authentication
- [ ] Set NODE_ENV=production
- [ ] Enable CORS for production domain
- [ ] Set up SSL/TLS certificates
- [ ] Configure environment variables
- [ ] Run database migrations
- [ ] Test all endpoints

### Docker Production Build
```bash
docker-compose -f docker-compose.yml up -d
```

## Troubleshooting

**MongoDB Connection Error**
```bash
# Ensure MongoDB is running
mongod
# Or use Docker: docker run -d -p 27017:27017 mongo
```

**Port Already in Use**
- Change port in `.env` or docker-compose.yml
- Kill process: `lsof -i :PORT` then `kill -9 PID`

**ML Service Not Training**
- Ensure at least 10 data points
- Check features are numeric
- Review ML service logs

## Contributing

1. Create a feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT License - See LICENSE file

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**DARPAN v1.0.0** - Industrial Environmental Monitoring System
