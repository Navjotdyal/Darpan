# DARPAN Project Structure

```
darpan/
│
├── frontend/                           # React.js Dashboard
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js                 # Axios instance & API calls
│   │   ├── components/
│   │   │   ├── Dashboard.js           # Main dashboard
│   │   │   ├── PDFUpload.js           # PDF upload component
│   │   │   └── ReportGenerator.js     # Report generation
│   │   ├── pages/
│   │   │   ├── Login.js               # Login page
│   │   │   └── Register.js            # Registration page
│   │   ├── App.js                     # App routing
│   │   ├── index.js                   # Entry point
│   │   └── index.css                  # Global styles
│   ├── public/
│   │   └── index.html                 # HTML template
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── Dockerfile
│   └── .gitignore
│
├── backend/                            # Node.js + Express API
│   ├── models/
│   │   ├── Emission.js                # Emission schema
│   │   ├── Prediction.js              # Prediction schema
│   │   ├── User.js                    # User schema
│   │   └── Plant.js                   # Plant schema
│   ├── routes/
│   │   ├── auth.js                    # Auth endpoints
│   │   ├── emissions.js               # Emission endpoints
│   │   ├── dashboard.js               # Dashboard endpoints
│   │   └── upload.js                  # Upload endpoints
│   ├── middleware/
│   │   └── auth.js                    # JWT & role middleware
│   ├── config/
│   │   └── database.js                # MongoDB connection
│   ├── uploads/                       # PDF uploads folder
│   ├── server.js                      # Main server file
│   ├── package.json
│   ├── Dockerfile
│   └── .gitignore
│
├── ml-service/                        # FastAPI ML Service
│   ├── main.py                        # ML endpoints
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .gitignore
│
├── pdf-parser/                        # FastAPI PDF Parser
│   ├── main.py                        # PDF extraction
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .gitignore
│
├── shared/                            # Shared configs
│   └── schemas.json                   # Common schemas
│
├── docker-compose.yml                 # Docker orchestration
├── .env.example                       # Environment template
├── .gitignore                         # Global gitignore
├── README.md                          # Main documentation
├── SETUP.md                           # Setup instructions
├── API_TESTING.md                     # API testing guide
├── ARCHITECTURE.md                    # This file
├── start.sh                           # Linux/Mac startup script
├── start.bat                          # Windows startup script
└── DEPLOYMENT.md                      # Deployment guide

```

## Service Architecture

### Frontend (React)
- **Port**: 3000
- **Framework**: React 18.2
- **Charting**: Recharts
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **API Client**: Axios
- **Real-time**: Socket.IO Client

### Backend (Node.js)
- **Port**: 5001
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **File Upload**: Multer
- **Real-time**: Socket.IO
- **Password**: bcryptjs

### ML Service (Python)
- **Port**: 5000
- **Framework**: FastAPI
- **ML**: Scikit-learn
- **Time Series**: Random Forest
- **Data Processing**: Pandas, NumPy
- **Deployment**: Uvicorn

### PDF Parser (Python)
- **Port**: 5002
- **Framework**: FastAPI
- **PDF Processing**: pdfplumber
- **Data Processing**: Pandas

### Database
- **Type**: MongoDB
- **Port**: 27017
- **Collections**: emissions, users, plants, predictions

## Data Flow

```
User Upload PDF
    ↓
PDF Parser Service (Python)
    ↓
Extract Tables & Data
    ↓
Backend API (Node.js)
    ↓
MongoDB Storage
    ↓
Frontend Dashboard
    ↓
Real-time Charts (Socket.IO)
    ↓
ML Service Predictions
    ↓
Report Generation
```

## Authentication Flow

```
1. User Register/Login
   └─ Backend validates credentials
   └─ JWT token generated
   └─ Token stored in localStorage

2. API Request
   └─ Token sent in Authorization header
   └─ Middleware verifies JWT
   └─ Request processed if valid

3. Socket Connection
   └─ Token sent during handshake
   └─ Real-time updates via WebSocket
```

## API Response Format

### Success Response
```json
{
  "status": 200,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "status": 400,
  "message": "Error description",
  "details": "Additional info"
}
```

## Database Schema Overview

### Emissions Collection
```javascript
{
  _id: ObjectId,
  plantId: String,
  plantName: String,
  reportDate: Date,
  carbonEmissions: {
    value: Number,
    unit: String,
    threshold: Number,
    isAlertTriggered: Boolean
  },
  fuelConsumption: {
    coal: { value: Number, unit: String },
    naturalGas: { value: Number, unit: String },
    diesel: { value: Number, unit: String }
  },
  energyConsumption: {
    electricity: { value: Number, unit: String },
    renewableEnergy: { value: Number, unit: String }
  },
  wasteGenerated: {
    hazardous: { value: Number, unit: String },
    nonHazardous: { value: Number, unit: String }
  },
  waterUsage: {
    freshWater: { value: Number, unit: String },
    recycledWater: { value: Number, unit: String }
  },
  pdfSource: {
    fileName: String,
    uploadDate: Date,
    fileHash: String
  },
  status: String, // 'draft', 'verified', 'published'
  createdAt: Date,
  updatedAt: Date
}
```

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String,
  password: String, // hashed
  fullName: String,
  role: String, // 'admin', 'analyst', 'viewer'
  permissions: {
    canUploadPDF: Boolean,
    canGenerateReports: Boolean,
    canViewAnalytics: Boolean,
    canManageUsers: Boolean
  },
  plants: [ObjectId],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## Environment Configuration

### Backend (.env)
```
MONGODB_URI=mongodb://admin:password@localhost:27017/darpan
JWT_SECRET=your-secret-key-here
PORT=5001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
```

## Deployment Considerations

- **Scalability**: Use load balancer for multiple instances
- **Security**: Enable HTTPS/TLS, secure JWT secrets
- **Performance**: Cache aggregated dashboard data
- **Monitoring**: Implement logging and error tracking
- **Backup**: Regular MongoDB backups
- **CI/CD**: Automated testing and deployment

## Development Workflow

1. Create feature branch
2. Make changes in respective service
3. Test locally
4. Update API tests
5. Submit PR with documentation
6. Deploy to staging
7. Verify in production

## Common Tasks

### Add New API Endpoint
1. Create route in `/backend/routes/`
2. Add middleware for auth if needed
3. Update API client in frontend
4. Add tests in `/backend/tests/`

### Add New Database Schema
1. Create model in `/backend/models/`
2. Add indexes if needed
3. Update seed data
4. Document in README

### Update ML Model
1. Modify training logic in `/ml-service/main.py`
2. Test with sample data
3. Update prediction confidence intervals
4. Document performance metrics

### Deploy New Version
1. Update version in package.json
2. Build Docker images
3. Push to registry
4. Update docker-compose.yml
5. Deploy with `docker-compose up -d`

---

For detailed setup, see SETUP.md
For API testing, see API_TESTING.md
For deployment, see DEPLOYMENT.md
