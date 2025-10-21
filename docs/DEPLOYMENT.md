# Deployment Guide

This guide covers various deployment options for CurrencyRatePro.

## Table of Contents

- [Docker Deployment](#docker-deployment)
- [Manual Deployment](#manual-deployment)
- [Production Configuration](#production-configuration)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [SSL/HTTPS Setup](#sslhttps-setup)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

## Docker Deployment

### Prerequisites

- Docker 20.10+
- Docker Compose 2.0+

### Quick Start

1. Clone the repository:

```bash
git clone <repository-url>
cd currency-rate-pro
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your production configuration
```

3. Build and start services:

```bash
make docker-build
make docker-up
```

4. Initialize the database:

```bash
docker-compose exec backend npx prisma db push
docker-compose exec backend npm run seed
```

5. Verify deployment:

```bash
make status
```

### Services

The Docker Compose setup includes:

- **Backend API** (Port 3001)
- **Frontend** (Port 3000)
- **PostgreSQL Database** (Port 5432)
- **pgweb** (Port 8081) - Database admin interface

### Volume Mounts

- `./data:/app/data` - Persistent data storage
- `./backups:/app/backups` - Database backups
- `postgres_data:/var/lib/postgresql/data` - Database data

### Health Checks

```bash
# Check all services
docker-compose ps

# Check backend health
curl http://localhost:3001/health

# Check frontend
curl http://localhost:3000

# View logs
docker-compose logs -f
```

## Manual Deployment

### Backend Deployment

1. Install dependencies:

```bash
cd backend
npm install
```

2. Build the application:

```bash
npm run build
```

3. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Initialize the database:

```bash
npx prisma generate
npx prisma db push
```

5. Start the server:

```bash
npm start
```

### Frontend Deployment

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Build the application:

```bash
npm run build
```

4. Serve the built files:

```bash
# Using a static file server
npx serve -s dist -p 3000

# Or using nginx (see nginx configuration below)
```

## Production Configuration

### Environment Variables

#### Backend (.env)

```env
# Server Configuration
PORT=3001
HOST=0.0.0.0
NODE_ENV=production

# Database (PostgreSQL for production)
DATABASE_URL="postgresql://username:password@localhost:5432/currency_rate_pro"

# Exchange Rate Providers
PRIMARY_PROVIDER=exchangerate.host
FALLBACK_PROVIDERS=exchangerate-api.com,fawaz-mirror
EXCHANGERATE_API_KEY=your_production_api_key

# Cache Configuration
CACHE_TTL_HOURS=1
ALLOW_STALE=true
STALE_TTL_HOURS=72

# Circuit Breaker
CIRCUIT_BREAKER_FAILURE_THRESHOLD=5
CIRCUIT_BREAKER_RESET_TIMEOUT_MS=60000

# CORS (Update with your domain)
CORS_ORIGIN=https://your-domain.com

# Security
JWT_SECRET=your_jwt_secret_key
RATE_LIMIT_MAX=1000
RATE_LIMIT_TIME_WINDOW=60000
```

#### Frontend (.env)

```env
VITE_API_BASE_URL=https://api.your-domain.com
VITE_APP_TITLE=CurrencyRatePro
```

### Nginx Configuration

Create `/etc/nginx/sites-available/currency-rate-pro`:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL Configuration
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # Frontend
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API Proxy
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Rate limiting
        limit_req zone=api burst=20 nodelay;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/currency-rate-pro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Database Setup

### PostgreSQL (Production)

1. Install PostgreSQL:

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# CentOS/RHEL
sudo yum install postgresql-server postgresql-contrib
```

2. Create database and user:

```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE currency_rate_pro;
CREATE USER currency_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE currency_rate_pro TO currency_user;
\q
```

3. Update connection string in .env:

```env
DATABASE_URL="postgresql://currency_user:secure_password@localhost:5432/currency_rate_pro"
```

### SQLite (Development)

SQLite is used by default for development. The database file is created automatically at `data/database.db`.

## SSL/HTTPS Setup

### Using Let's Encrypt (Certbot)

1. Install Certbot:

```bash
sudo apt install certbot python3-certbot-nginx
```

2. Obtain certificate:

```bash
sudo certbot --nginx -d your-domain.com
```

3. Auto-renewal:

```bash
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Using Custom Certificates

1. Place your certificate files:

```bash
sudo mkdir -p /etc/ssl/currency-rate-pro
sudo cp your-certificate.crt /etc/ssl/currency-rate-pro/
sudo cp your-private.key /etc/ssl/currency-rate-pro/
```

2. Update nginx configuration with correct paths.

## Monitoring

### Health Checks

Set up monitoring for:

- Backend API health: `GET /health`
- Database connectivity
- Exchange rate service status: `GET /status/rates`

### Logging

#### Backend Logs

```bash
# Docker
docker-compose logs -f backend

# Manual deployment
tail -f logs/app.log
```

#### Nginx Logs

```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Backup Strategy

1. **Database Backups**:

```bash
# Automated backup script
#!/bin/bash
BACKUP_DIR="/app/backups"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T postgres pg_dump -U postgres currency_rate_pro > $BACKUP_DIR/backup_$DATE.sql
```

2. **Cache Backups**:

```bash
# Backup exchange rate cache
cp data/rates-cache.json backups/rates-cache-$(date +%Y%m%d_%H%M%S).json
```

3. **Automated Backup Cron Job**:

```bash
# Add to crontab
0 2 * * * /path/to/backup-script.sh
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed

```bash
# Check database status
docker-compose exec postgres pg_isready

# Check connection string
echo $DATABASE_URL

# Test connection
docker-compose exec backend npx prisma db push
```

#### 2. Exchange Rate API Failures

```bash
# Check provider status
curl http://localhost:3001/status/rates

# Refresh rates manually
docker-compose exec backend npm run refresh:rates

# Check cache
ls -la data/rates-cache.json
```

#### 3. Frontend Not Loading

```bash
# Check if frontend is built
ls -la frontend/dist/

# Check nginx configuration
sudo nginx -t

# Check nginx logs
sudo tail -f /var/log/nginx/error.log
```

#### 4. CORS Issues

- Verify `CORS_ORIGIN` in backend .env
- Check nginx proxy configuration
- Ensure frontend URL matches CORS origin

### Performance Optimization

#### 1. Database Optimization

```sql
-- Add indexes for better performance
CREATE INDEX idx_transactions_timestamp ON "Transaction"(timestamp);
CREATE INDEX idx_transactions_from_currency ON "Transaction"(fromCurrency);
CREATE INDEX idx_transactions_to_currency ON "Transaction"(toCurrency);
```

#### 2. Caching

- Enable Redis for session storage
- Use CDN for static assets
- Implement API response caching

#### 3. Load Balancing

```nginx
upstream backend {
    server localhost:3001;
    server localhost:3002;
    server localhost:3003;
}

server {
    location /api {
        proxy_pass http://backend;
    }
}
```

### Security Considerations

1. **Firewall Configuration**:

```bash
# Allow only necessary ports
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

2. **Database Security**:

- Use strong passwords
- Limit database user privileges
- Enable SSL connections

3. **API Security**:

- Implement rate limiting
- Add request validation
- Use HTTPS only
- Implement proper error handling

4. **Regular Updates**:

```bash
# Update system packages
sudo apt update && sudo apt upgrade

# Update Docker images
docker-compose pull
docker-compose up -d
```

### Maintenance

#### Daily Tasks

- Monitor system health
- Check exchange rate updates
- Review error logs

#### Weekly Tasks

- Database backups
- Performance monitoring
- Security updates

#### Monthly Tasks

- Dependency updates
- Security audit
- Performance optimization review
