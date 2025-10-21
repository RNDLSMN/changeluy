# Troubleshooting Guide

This guide covers common issues and their solutions for CurrencyRatePro.

## Table of Contents

- [Common Issues](#common-issues)
- [Backend Issues](#backend-issues)
- [Frontend Issues](#frontend-issues)
- [Database Issues](#database-issues)
- [Docker Issues](#docker-issues)
- [Performance Issues](#performance-issues)
- [Security Issues](#security-issues)
- [Debugging Tools](#debugging-tools)

## Common Issues

### Application Won't Start

**Symptoms**: Application fails to start or crashes immediately

**Possible Causes**:

1. Missing environment variables
2. Port already in use
3. Database connection issues
4. Missing dependencies

**Solutions**:

```bash
# Check if ports are available
netstat -tulpn | grep :3000
netstat -tulpn | grep :3001

# Check environment variables
cat .env

# Reinstall dependencies
make clean
make install

# Check database connection
cd backend
npx prisma db push
```

### Exchange Rates Not Updating

**Symptoms**: Exchange rates are stale or not updating

**Possible Causes**:

1. External API failures
2. Cache issues
3. Network connectivity problems
4. Circuit breaker activated

**Solutions**:

```bash
# Check exchange rate status
curl http://localhost:3001/status/rates

# Manually refresh rates
make refresh

# Check cache file
ls -la data/rates-cache.json
cat data/rates-cache.json | jq .

# Test external API directly
curl "https://api.exchangerate.host/latest?base=USD&symbols=IDR"
```

### Currency Conversion Failing

**Symptoms**: Currency conversion requests fail or return errors

**Possible Causes**:

1. Invalid currency codes
2. Exchange rate service unavailable
3. Database connection issues
4. Validation errors

**Solutions**:

```bash
# Check supported currencies
curl http://localhost:3001/rates

# Test conversion endpoint
curl -X POST http://localhost:3001/convert \
  -H "Content-Type: application/json" \
  -d '{"fromCurrency":"USD","toCurrency":"IDR","amount":100}'

# Check backend logs
docker-compose logs backend
# or
tail -f backend/logs/app.log
```

## Backend Issues

### API Endpoints Not Responding

**Symptoms**: API requests return connection refused or timeout errors

**Possible Causes**:

1. Backend server not running
2. Wrong port configuration
3. Firewall blocking requests
4. Process crashed

**Solutions**:

```bash
# Check if backend is running
ps aux | grep node

# Check port binding
netstat -tulpn | grep :3001

# Restart backend
make docker-down
make docker-up

# Check backend logs
docker-compose logs -f backend
```

### Database Connection Errors

**Symptoms**: Database connection failed errors

**Possible Causes**:

1. Database not running
2. Wrong connection string
3. Database file permissions
4. Database corruption

**Solutions**:

```bash
# Check database status
docker-compose ps postgres

# Test database connection
cd backend
npx prisma db push

# Check database file permissions
ls -la data/database.db

# Reset database
make reset-db
```

### Memory Issues

**Symptoms**: Application crashes with out of memory errors

**Possible Causes**:

1. Memory leaks in code
2. Insufficient system memory
3. Large data processing
4. Inefficient queries

**Solutions**:

```bash
# Check memory usage
docker stats

# Monitor Node.js memory
node --inspect backend/dist/server.js

# Check for memory leaks
npm run test:coverage
```

## Frontend Issues

### Build Failures

**Symptoms**: Frontend build fails with errors

**Possible Causes**:

1. TypeScript errors
2. Missing dependencies
3. Environment variable issues
4. Webpack/Vite configuration problems

**Solutions**:

```bash
# Check TypeScript errors
cd frontend
npx tsc --noEmit

# Check for missing dependencies
npm ls

# Clear build cache
rm -rf node_modules/.vite
rm -rf dist

# Rebuild
npm run build
```

### UI Not Loading

**Symptoms**: Frontend page shows blank or loading errors

**Possible Causes**:

1. JavaScript errors
2. API connection issues
3. CORS problems
4. Missing static files

**Solutions**:

```bash
# Check browser console for errors
# Open DevTools (F12) and check Console tab

# Check if API is accessible
curl http://localhost:3001/health

# Check CORS configuration
curl -H "Origin: http://localhost:3000" http://localhost:3001/health

# Check static file serving
curl http://localhost:3000
```

### Styling Issues

**Symptoms**: UI elements not styled correctly

**Possible Causes**:

1. TailwindCSS not loading
2. CSS build issues
3. Class name conflicts
4. Missing stylesheets

**Solutions**:

```bash
# Check TailwindCSS configuration
cd frontend
npx tailwindcss --help

# Rebuild styles
npm run build

# Check CSS output
ls -la dist/assets/
```

## Database Issues

### Migration Failures

**Symptoms**: Database migrations fail to apply

**Possible Causes**:

1. Database schema conflicts
2. Migration file errors
3. Database permissions
4. Existing data conflicts

**Solutions**:

```bash
# Check migration status
cd backend
npx prisma migrate status

# Reset migrations
npx prisma migrate reset

# Apply migrations manually
npx prisma db push

# Check database schema
npx prisma studio
```

### Data Corruption

**Symptoms**: Data appears corrupted or missing

**Possible Causes**:

1. Database file corruption
2. Concurrent access issues
3. Transaction rollbacks
4. Hardware problems

**Solutions**:

```bash
# Check database integrity
sqlite3 data/database.db "PRAGMA integrity_check;"

# Backup current data
make backup

# Restore from backup
make restore backup-file=backup-YYYY-MM-DD.json

# Recreate database
make reset-db
make seed
```

### Performance Issues

**Symptoms**: Database queries are slow

**Possible Causes**:

1. Missing indexes
2. Large datasets
3. Inefficient queries
4. Database locks

**Solutions**:

```bash
# Check query performance
cd backend
npx prisma studio

# Add indexes
npx prisma migrate dev --name add-indexes

# Analyze query plans
sqlite3 data/database.db "EXPLAIN QUERY PLAN SELECT * FROM Transaction;"
```

## Docker Issues

### Container Won't Start

**Symptoms**: Docker containers fail to start

**Possible Causes**:

1. Port conflicts
2. Volume mount issues
3. Image build failures
4. Resource constraints

**Solutions**:

```bash
# Check container status
docker-compose ps

# Check container logs
docker-compose logs

# Rebuild images
make docker-build

# Check port conflicts
netstat -tulpn | grep :3000
netstat -tulpn | grep :3001
netstat -tulpn | grep :5432
```

### Volume Mount Issues

**Symptoms**: Data not persisting between container restarts

**Possible Causes**:

1. Volume mount paths incorrect
2. Permission issues
3. Volume not created
4. File system issues

**Solutions**:

```bash
# Check volume mounts
docker-compose config

# Check volume permissions
ls -la data/

# Recreate volumes
docker-compose down -v
docker-compose up -d
```

### Network Issues

**Symptoms**: Containers can't communicate

**Possible Causes**:

1. Network configuration issues
2. Firewall blocking
3. DNS resolution problems
4. Service discovery failures

**Solutions**:

```bash
# Check network configuration
docker network ls
docker network inspect currency-rate-pro_default

# Test container connectivity
docker-compose exec backend ping postgres
docker-compose exec frontend ping backend
```

## Performance Issues

### Slow API Responses

**Symptoms**: API requests take too long to respond

**Possible Causes**:

1. Database query performance
2. External API delays
3. Memory issues
4. CPU bottlenecks

**Solutions**:

```bash
# Monitor performance
docker stats

# Check database performance
cd backend
npx prisma studio

# Profile API requests
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:3001/rates

# Check memory usage
free -h
```

### High Memory Usage

**Symptoms**: Application uses excessive memory

**Possible Causes**:

1. Memory leaks
2. Large data processing
3. Inefficient caching
4. Too many concurrent requests

**Solutions**:

```bash
# Monitor memory usage
htop
# or
docker stats

# Check for memory leaks
node --inspect backend/dist/server.js

# Restart services
make docker-down
make docker-up
```

### Slow Frontend Loading

**Symptoms**: Frontend takes too long to load

**Possible Causes**:

1. Large bundle size
2. Network issues
3. CDN problems
4. JavaScript errors

**Solutions**:

```bash
# Check bundle size
cd frontend
npm run build
ls -la dist/assets/

# Analyze bundle
npx webpack-bundle-analyzer dist/assets/*.js

# Check network performance
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:3000
```

## Security Issues

### CORS Errors

**Symptoms**: Browser blocks requests due to CORS policy

**Possible Causes**:

1. CORS configuration incorrect
2. Origin mismatch
3. Preflight request failures
4. Credentials configuration

**Solutions**:

```bash
# Check CORS configuration
curl -H "Origin: http://localhost:3000" http://localhost:3001/health

# Update CORS settings in .env
CORS_ORIGIN=http://localhost:3000

# Restart backend
make docker-down
make docker-up
```

### Rate Limiting Issues

**Symptoms**: Requests blocked due to rate limiting

**Possible Causes**:

1. Rate limit too restrictive
2. Multiple requests from same IP
3. Misconfigured rate limiting
4. Attack attempts

**Solutions**:

```bash
# Check rate limit headers
curl -I http://localhost:3001/rates

# Adjust rate limits in .env
RATE_LIMIT_MAX=1000
RATE_LIMIT_TIME_WINDOW=60000

# Restart backend
make docker-down
make docker-up
```

## Debugging Tools

### Log Analysis

```bash
# Backend logs
docker-compose logs -f backend

# Frontend logs (browser console)
# Open DevTools (F12) and check Console tab

# Database logs
docker-compose logs -f postgres

# Nginx logs (if using)
sudo tail -f /var/log/nginx/error.log
```

### Performance Monitoring

```bash
# System resources
htop
# or
docker stats

# Network monitoring
netstat -tulpn

# Disk usage
df -h
du -sh data/
```

### Database Debugging

```bash
# Connect to database
cd backend
npx prisma studio

# Check database schema
npx prisma db pull

# Run database queries
sqlite3 data/database.db "SELECT * FROM Transaction LIMIT 10;"
```

### API Testing

```bash
# Health check
curl http://localhost:3001/health

# Exchange rates
curl http://localhost:3001/rates

# Currency conversion
curl -X POST http://localhost:3001/convert \
  -H "Content-Type: application/json" \
  -d '{"fromCurrency":"USD","toCurrency":"IDR","amount":100}'

# Transactions
curl http://localhost:3001/transactions
```

### Frontend Quality Assurance

```bash
# TypeScript check
cd frontend
npx tsc --noEmit

# Linting
npm run lint

# Testing
npm test

# Build check
npm run build
```

### Performance Profiling

```bash
# Node.js profiling
node --inspect backend/dist/server.js

# Bundle analysis
cd frontend
npx webpack-bundle-analyzer dist/assets/*.js

# Lighthouse audit (install globally)
npm install -g lighthouse
lighthouse http://localhost:3000
```

## Getting Help

If you're still experiencing issues:

1. **Check the logs** for error messages
2. **Search existing issues** in the repository
3. **Create a new issue** with:
   - Description of the problem
   - Steps to reproduce
   - Environment details
   - Error logs or screenshots
4. **Join the community** for support
5. **Check documentation** for additional resources

## Emergency Recovery

If the application is completely broken:

```bash
# Complete reset
make docker-down
make clean
make install
make docker-build
make docker-up
make seed

# Or restore from backup
make restore backup-file=latest-backup.json
```
