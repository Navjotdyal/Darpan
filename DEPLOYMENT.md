# DARPAN Deployment Guide

## Pre-Deployment Checklist

- [ ] All services tested locally
- [ ] Environment variables configured
- [ ] MongoDB backup created
- [ ] SSL certificates ready
- [ ] Domain/IP configured
- [ ] Firewall rules updated
- [ ] Monitoring setup
- [ ] Backup strategy in place

## Deployment Options

### 1. Docker Deployment (Recommended)

#### Prerequisites
- Docker & Docker Compose installed
- Linux server (Ubuntu 20.04+) or any Docker-compatible OS
- 2GB+ RAM, 10GB+ disk space
- Open ports: 80, 443, 5001

#### Steps

1. **Clone Repository**
```bash
git clone <repo-url> darpan
cd darpan
```

2. **Setup Environment**
```bash
cp .env.example .env
# Edit .env with production values
nano .env
```

3. **Production Environment Variables**
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/darpan
JWT_SECRET=generate-a-strong-random-key
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
```

4. **Build and Start Services**
```bash
docker-compose up -d --build
```

5. **Verify Services**
```bash
docker-compose ps
curl http://localhost:5001/api/health
```

### 2. Manual Server Deployment

#### Prerequisites
- Node.js 16+
- Python 3.8+
- MongoDB Server
- Nginx/Apache (reverse proxy)

#### Backend Deployment

1. **Install Dependencies**
```bash
cd backend
npm install --production
```

2. **Setup PM2 for Process Management**
```bash
npm install -g pm2
pm2 start server.js --name "darpan-backend"
pm2 save
pm2 startup
```

3. **Nginx Configuration**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    location /socket.io {
        proxy_pass http://localhost:5001/socket.io;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
    }
}
```

#### Frontend Deployment

1. **Build Application**
```bash
cd frontend
npm install --production
npm run build
```

2. **Serve with Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /var/www/darpan/frontend/build;
    
    location / {
        try_files $uri /index.html;
    }
}
```

#### ML Service Deployment

1. **Setup Virtual Environment**
```bash
cd ml-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

2. **Run with Supervisor**
```bash
sudo apt-get install supervisor
# Create config file
sudo nano /etc/supervisor/conf.d/darpan-ml.conf
```

Config:
```ini
[program:darpan-ml]
directory=/path/to/ml-service
command=/path/to/ml-service/venv/bin/uvicorn main:app --host 0.0.0.0 --port 5000
autostart=true
autorestart=true
```

### 3. Cloud Deployment

#### AWS Deployment

1. **EC2 Instance**
```bash
# Launch Ubuntu 20.04 instance (t3.small or larger)
# Security group: Open ports 80, 443, 22
```

2. **Install Docker**
```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

3. **Deploy**
```bash
git clone <repo-url>
cd darpan
docker-compose -f docker-compose.yml up -d
```

4. **Setup RDS for MongoDB**
```bash
# Use AWS DocumentDB or MongoDB Atlas
# Update MONGODB_URI in .env
```

#### Heroku Deployment

1. **Install Heroku CLI**
```bash
curl https://cli.heroku.com/install.sh | sh
```

2. **Create Apps**
```bash
heroku apps:create darpan-backend
heroku apps:create darpan-frontend
```

3. **Configure MongoDB**
```bash
heroku addons:create mongolab:sandbox
```

4. **Deploy Backend**
```bash
cd backend
git push heroku main
```

## SSL/TLS Setup

### Let's Encrypt with Certbot

```bash
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot certonly --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Nginx SSL Configuration

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # ... rest of config
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

## MongoDB Production Setup

### MongoDB Atlas (Cloud)

1. **Create Account**
   - Visit https://www.mongodb.com/cloud/atlas
   - Sign up and create project

2. **Create Cluster**
   - Select cloud provider (AWS/Azure/GCP)
   - Choose instance size
   - Configure backup

3. **Get Connection String**
   - Copy connection string
   - Update MONGODB_URI in .env

### Self-Hosted MongoDB

1. **Install**
```bash
sudo apt-get install mongodb-server
sudo systemctl start mongod
```

2. **Create User**
```bash
mongosh
use admin
db.createUser({
  user: "admin",
  pwd: "password",
  roles: ["root"]
})
```

3. **Enable Authentication**
```bash
sudo nano /etc/mongod.conf
# Add: security:
#        authorization: enabled
sudo systemctl restart mongod
```

## Monitoring & Logging

### Setup ELK Stack (Optional)

1. **Elasticsearch**
```bash
docker run -d -p 9200:9200 docker.elastic.co/elasticsearch/elasticsearch:8.0.0
```

2. **Kibana**
```bash
docker run -d -p 5601:5601 docker.elastic.co/kibana/kibana:8.0.0
```

3. **Logstash**
```bash
# Configure to collect logs from services
```

### Application Monitoring

```javascript
// backend/server.js - Add monitoring
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

## Performance Optimization

### 1. Database Indexing
```javascript
// Create indexes for frequently queried fields
emissionSchema.index({ plantId: 1, reportDate: -1 });
userSchema.index({ email: 1 });
```

### 2. Caching
```bash
# Install Redis
docker run -d -p 6379:6379 redis:latest

# Use in backend
const redis = require('redis');
const client = redis.createClient();
```

### 3. CDN for Frontend
- Use CloudFront (AWS) or Cloudflare
- Cache static assets

### 4. Load Balancing
```nginx
upstream backend {
    server 127.0.0.1:5001;
    server 127.0.0.1:5002; # Another instance
}

server {
    location /api {
        proxy_pass http://backend;
    }
}
```

## Backup Strategy

### Automated MongoDB Backup

```bash
#!/bin/bash
# backup.sh
BACKUP_DIR="/backups/mongodb"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mongodump \
  --uri="mongodb://admin:password@localhost:27017/darpan" \
  --out=$BACKUP_DIR/dump_$TIMESTAMP

# Keep only last 30 days
find $BACKUP_DIR -type d -mtime +30 -exec rm -rf {} \;
```

Schedule with crontab:
```bash
0 2 * * * /path/to/backup.sh
```

### Application Backup

```bash
#!/bin/bash
tar -czf darpan_backup_$(date +%Y%m%d).tar.gz \
  /path/to/darpan \
  --exclude=node_modules \
  --exclude=__pycache__
```

## Security Hardening

### 1. Firewall Rules
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### 2. SSH Security
```bash
# Disable root login
sudo sed -i 's/#PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config

# Disable password auth (use keys only)
sudo sed -i 's/#PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config

sudo systemctl restart sshd
```

### 3. Application Security
```javascript
// Add helmet for security headers
const helmet = require('helmet');
app.use(helmet());

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);
```

## Troubleshooting

### Service Won't Start
```bash
# Check logs
docker-compose logs -f backend
# or
journalctl -u darpan-backend -n 50
```

### Database Connection Issues
```bash
# Test connection
mongosh "mongodb://admin:password@localhost:27017/darpan"

# Check credentials in .env
cat .env | grep MONGODB
```

### High Memory Usage
```bash
# Check processes
docker stats
# Reduce PM2 instances or increase server RAM
```

### Slow API Response
```bash
# Check database indexes
db.emissions.getIndexes()

# Monitor queries
db.setProfilingLevel(1)
db.system.profile.find().sort({ts:-1}).limit(5).pretty()
```

## Rollback Procedure

```bash
# Keep backup of previous version
git tag v1.0.0-production
git push origin v1.0.0-production

# Rollback if needed
git checkout v1.0.0-production
docker-compose up -d --build
```

## Post-Deployment

1. **Test All Features**
   - Login/Register
   - PDF Upload
   - Dashboard Charts
   - ML Predictions
   - Report Generation

2. **Setup Monitoring**
   - Configure alerts
   - Setup logging
   - Monitor performance

3. **Document Infrastructure**
   - Server specs
   - Access procedures
   - Emergency contacts
   - Recovery procedures

4. **Schedule Maintenance**
   - Regular backups
   - Security updates
   - Performance reviews

---

For additional help, see README.md and SETUP.md
