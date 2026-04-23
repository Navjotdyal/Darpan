# DARPAN Quick Reference

## 🚀 Get Started in 5 Minutes

### With Docker (Recommended)
```bash
cd darpan
docker-compose up --build
# Open http://localhost:3000
```

### Without Docker
**Terminal 1 - Backend:**
```bash
cd backend && npm install && npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend && npm install && npm start
```

**Terminal 3 - ML Service:**
```bash
cd ml-service && pip install -r requirements.txt && python main.py
```

**Terminal 4 - PDF Parser:**
```bash
cd pdf-parser && pip install -r requirements.txt && python main.py
```

---

## 📚 Service Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend | 3000 | http://localhost:3000 |
| Backend API | 5001 | http://localhost:5001 |
| ML Service | 5000 | http://localhost:5000 |
| PDF Parser | 5002 | http://localhost:5002 |
| MongoDB | 27017 | localhost:27017 |

---

## 🔑 Default Credentials

**Admin User** (create via registration):
- Email: `admin@darpan.com`
- Password: `password123`
- Role: `admin`

**Test Plant**:
- Plant ID: `PLANT-001`
- Plant Name: `Fertilizer Plant A`

---

## 📂 File Structure Quick Reference

### Backend Routes
```
/api/auth/register          - Register user
/api/auth/login            - Login user
/api/emissions             - Get emissions
/api/emissions/:id         - Get specific emission
/api/dashboard/summary     - Dashboard stats
/api/dashboard/trends      - Trend data
/api/dashboard/comparison  - Plant comparison
/api/upload/pdf           - Upload PDF
```

### Frontend Components
```
src/pages/Login.js         - Login page
src/pages/Register.js      - Registration page
src/components/Dashboard.js       - Main dashboard
src/components/PDFUpload.js       - PDF upload
src/components/ReportGenerator.js - Report generation
src/api/api.js            - API client setup
```

### ML Service Endpoints
```
/train                - Train model
/predict              - Predict emissions
/forecast             - Forecast future values
/suggest-reduction    - Get reduction tips
```

---

## 🔧 Environment Setup

### Copy Template
```bash
cp .env.example .env
```

### Edit for Development
```bash
MONGODB_URI=mongodb://localhost:27017/darpan
JWT_SECRET=your-secret-key
PORT=5001
NODE_ENV=development
```

### Edit for Production
```bash
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/darpan
JWT_SECRET=generate-strong-random-key
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
```

---

## 💾 Database

### Connect to MongoDB
```bash
# Local MongoDB
mongosh mongodb://localhost:27017/darpan

# MongoDB Atlas
mongosh "mongodb+srv://user:pass@cluster.mongodb.net/darpan"
```

### Create Sample Data
```javascript
// Connect to MongoDB and run:
db.plants.insertOne({
  plantId: "PLANT-001",
  plantName: "Fertilizer Plant A",
  industry: "fertilizer",
  location: {
    city: "Mumbai",
    state: "Maharashtra",
    country: "India"
  }
})

db.users.insertOne({
  email: "user@darpan.com",
  fullName: "User Name",
  role: "analyst",
  isActive: true
})
```

---

## 🛠️ Common Commands

### Docker
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop all services
docker-compose down

# Rebuild images
docker-compose up -d --build
```

### Backend (Node.js)
```bash
# Install dependencies
npm install

# Development
npm run dev

# Production
npm start

# Tests
npm test
```

### Frontend (React)
```bash
# Install dependencies
npm install

# Development
npm start

# Build for production
npm run build

# Test
npm test
```

### ML Service (Python)
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate    # Windows

# Install dependencies
pip install -r requirements.txt

# Run service
python main.py

# Run tests
pytest
```

---

## 🐛 Debugging

### View Container Logs
```bash
docker-compose logs backend
docker-compose logs ml-service
docker-compose logs frontend
```

### Check Service Health
```bash
curl http://localhost:5001/api/health
curl http://localhost:5000/health
curl http://localhost:5002/health
```

### Database Connection Issues
```bash
# Test connection string
mongosh "your-connection-string"

# Check MongoDB status
systemctl status mongod
```

### Port Already in Use
```bash
# Linux/Mac
lsof -i :5001
kill -9 PID

# Windows
netstat -ano | findstr :5001
taskkill /PID PID /F
```

---

## 📊 API Testing Quick Examples

### Register User
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass123","fullName":"Test","role":"analyst"}'
```

### Login
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass123"}'
```

### Get Emissions (after login, use token)
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5001/api/emissions
```

### Create Emission
```bash
curl -X POST http://localhost:5001/api/emissions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "plantId":"PLANT-001",
    "plantName":"Plant A",
    "reportDate":"2024-04-21T00:00:00Z",
    "carbonEmissions":{"value":85.5,"unit":"tCO2e"},
    "fuelConsumption":{"coal":{"value":450}},
    "energyConsumption":{"electricity":{"value":2500}}
  }'
```

---

## 📖 Documentation Files

| File | Purpose |
|------|---------|
| README.md | Project overview & features |
| SETUP.md | Installation & setup instructions |
| API_TESTING.md | Complete API testing guide |
| ARCHITECTURE.md | System architecture & data flow |
| DEPLOYMENT.md | Production deployment guide |
| TESTING_CHECKLIST.md | Testing checklist |
| QUICK_REFERENCE.md | This file |

---

## 🎯 Development Workflow

1. **Create Branch**
   ```bash
   git checkout -b feature/feature-name
   ```

2. **Make Changes**
   - Edit files in respective service
   - Test locally
   - Update docs

3. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat: add feature description"
   ```

4. **Push & Create PR**
   ```bash
   git push origin feature/feature-name
   # Create PR on GitHub
   ```

5. **Deploy**
   ```bash
   docker-compose up -d --build
   ```

---

## 🔐 Security Checklist

- [ ] Change JWT_SECRET in production
- [ ] Use HTTPS/TLS in production
- [ ] Enable MongoDB authentication
- [ ] Configure firewall rules
- [ ] Set secure CORS headers
- [ ] Enable rate limiting
- [ ] Implement input validation
- [ ] Use environment variables for secrets
- [ ] Keep dependencies updated
- [ ] Enable logging & monitoring

---

## 📞 Troubleshooting

### "MongoDB connection refused"
```bash
# Ensure MongoDB is running
docker run -d -p 27017:27017 mongo
# Or: mongod (if installed locally)
```

### "Port already in use"
```bash
# Change port in .env or docker-compose.yml
# Or kill existing process
lsof -i :PORT && kill -9 PID
```

### "CORS error in frontend"
```bash
# Check FRONTEND_URL in backend .env
# Matches your frontend domain
FRONTEND_URL=http://localhost:3000
```

### "ML Service not responding"
```bash
# Ensure uvicorn is running
# Check ml-service logs
docker-compose logs ml-service
```

### "PDF upload fails"
```bash
# Check uploads folder exists
mkdir -p backend/uploads
# Check PDF Parser is running
curl http://localhost:5002/health
```

---

## 📊 Performance Monitoring

### Check Container Resources
```bash
docker stats
```

### View Database Stats
```bash
mongosh
db.stats()
```

### Check API Performance
```bash
# Monitor logs
docker-compose logs -f backend
```

---

## 🚀 Quick Deployment Checklist

### Local Testing
- [ ] All 4 services running
- [ ] No error logs
- [ ] Frontend loads
- [ ] Can register & login
- [ ] PDF upload works
- [ ] Dashboard displays data
- [ ] ML predictions work

### Before Production
- [ ] Update .env with production values
- [ ] Generate strong JWT_SECRET
- [ ] Setup MongoDB with auth
- [ ] Enable HTTPS
- [ ] Configure firewall
- [ ] Setup monitoring
- [ ] Create backup strategy
- [ ] Setup CI/CD

### After Deployment
- [ ] Run smoke tests
- [ ] Verify all endpoints
- [ ] Check logs for errors
- [ ] Monitor resource usage
- [ ] Test real-time updates
- [ ] Verify backups work

---

## 📱 Browser DevTools Tips

### Frontend Debugging
- **Console**: Check for JavaScript errors
- **Network**: Monitor API calls
- **Application**: Check localStorage & cookies
- **Performance**: Identify slow components

### Backend Debugging
- **Check Logs**: `docker-compose logs backend`
- **MongoDB Compass**: GUI for database inspection
- **Postman**: Test API endpoints
- **Node Inspector**: Debug Node.js code

---

## 💡 Best Practices

1. **Always use .env** for sensitive data
2. **Test locally** before pushing to production
3. **Commit frequently** with meaningful messages
4. **Document changes** in README
5. **Update dependencies** regularly
6. **Use indexes** for database performance
7. **Monitor logs** for issues
8. **Backup data** regularly
9. **Use SSL/TLS** in production
10. **Enable rate limiting** to prevent abuse

---

**Last Updated**: April 21, 2026  
**Version**: 1.0.0  
**Status**: Production Ready
