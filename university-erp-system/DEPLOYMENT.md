# 🚀 University ERP System - Deployment Guide

This guide covers the complete deployment process for the University ERP System on various platforms.

## 📋 Prerequisites

- **Server**: Linux Ubuntu 20.04+ or Windows Server 2019+
- **Node.js**: Version 16.x or higher
- **MySQL**: Version 8.0+
- **Domain**: A registered domain name
- **SSL Certificate**: From Let's Encrypt or a trusted CA

## 🔧 Server Setup

### 1. Update System
```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 3. Install MySQL
```bash
sudo apt install mysql-server -y
sudo mysql_secure_installation
```

### 4. Install PM2 (Process Manager)
```bash
sudo npm install -g pm2
```

### 5. Install Nginx (Reverse Proxy)
```bash
sudo apt install nginx -y
```

## 📁 Application Deployment

### 1. Clone Repository
```bash
git clone <your-repository-url>
cd university-erp-system
```

### 2. Install Dependencies
```bash
npm install
npm run install-server
npm run install-client
```

### 3. Build Frontend
```bash
cd client
npm run build
cd ..
```

### 4. Set Environment Variables
```bash
cp server/.env.example server/.env
nano server/.env
```

Update with production values:
```env
NODE_ENV=production
PORT=5000
HTTPS_PORT=5443

# Database
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_secure_password
DB_NAME=university_erp
DB_PORT=3306

# JWT Secret (Generate a secure 64-character string)
JWT_SECRET=your_super_secure_jwt_secret_key_64_characters_minimum_length

# OAuth (Configure with actual credentials)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret

# Email Configuration
EMAIL_HOST=smtp.your-email-provider.com
EMAIL_PORT=587
EMAIL_USER=your_email@domain.com
EMAIL_PASS=your_email_password

# AI Configuration
OPENAI_API_KEY=your_openai_api_key

# Frontend URL
CLIENT_URL=https://your-domain.com
```

### 5. Database Setup
```bash
mysql -u root -p
```

```sql
CREATE DATABASE university_erp;
CREATE USER 'your_db_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON university_erp.* TO 'your_db_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Import the schema:
```bash
mysql -u your_db_user -p university_erp < database/schema.sql
```

## 🔐 SSL Certificate Setup

### Using Let's Encrypt (Recommended)
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

### Manual Certificate
If you have your own certificate files:
```bash
sudo mkdir -p /etc/nginx/ssl
sudo cp your-certificate.crt /etc/nginx/ssl/
sudo cp your-private-key.key /etc/nginx/ssl/
```

## ⚙️ Nginx Configuration

Create Nginx configuration:
```bash
sudo nano /etc/nginx/sites-available/university-erp
```

Add the following configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";

    # Serve static files
    location /static/ {
        alias /path/to/university-erp-system/client/build/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API routes
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_redirect off;
    }

    # Health check
    location /health {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Frontend app
    location / {
        root /path/to/university-erp-system/client/build;
        try_files $uri $uri/ /index.html;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/university-erp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 🚀 Start Application with PM2

Create PM2 ecosystem file:
```bash
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'university-erp',
    script: './server/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024'
  }]
};
```

Start the application:
```bash
mkdir logs
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

## 🔍 Monitoring & Security

### 1. Firewall Setup
```bash
sudo ufw enable
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
```

### 2. Log Rotation
```bash
sudo nano /etc/logrotate.d/university-erp
```

```
/path/to/university-erp-system/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    copytruncate
}
```

### 3. Monitoring Scripts
Create a monitoring script:
```bash
nano monitor.sh
```

```bash
#!/bin/bash
# Health check script
curl -f http://localhost:5000/health || pm2 restart university-erp
```

Add to crontab:
```bash
crontab -e
# Add: */5 * * * * /path/to/monitor.sh
```

## 🔄 Deployment Automation

### GitHub Actions (CI/CD)
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        npm install
        npm run install-server
        npm run install-client
    
    - name: Build
      run: npm run build
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.PRIVATE_KEY }}
        script: |
          cd /path/to/university-erp-system
          git pull origin main
          npm run install-server
          npm run build
          pm2 restart university-erp
```

## 📊 Performance Optimization

### 1. Database Optimization
```sql
-- Index optimization
ANALYZE TABLE users;
ANALYZE TABLE students;
ANALYZE TABLE attendance;

-- Query cache
SET GLOBAL query_cache_size = 268435456;
```

### 2. Redis Caching (Optional)
```bash
sudo apt install redis-server -y
```

Update application to use Redis for session storage and API caching.

### 3. CDN Setup
Configure CloudFlare or AWS CloudFront for static asset delivery.

## 🔒 Security Hardening

### 1. Server Security
```bash
# Disable root login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no

# Install fail2ban
sudo apt install fail2ban -y
```

### 2. Database Security
```sql
-- Remove test database
DROP DATABASE IF EXISTS test;

-- Remove anonymous users
DELETE FROM mysql.user WHERE User='';

-- Disable remote root login
DELETE FROM mysql.user WHERE User='root' AND Host NOT IN ('localhost', '127.0.0.1', '::1');
```

### 3. Application Security
- Keep all dependencies updated
- Use strong JWT secrets
- Enable rate limiting
- Implement proper CORS settings
- Use HTTPS everywhere

## 📈 Scaling Considerations

### 1. Load Balancing
Use Nginx load balancer for multiple app instances:

```nginx
upstream university_erp {
    server 127.0.0.1:5000;
    server 127.0.0.1:5001;
    server 127.0.0.1:5002;
}

server {
    location / {
        proxy_pass http://university_erp;
    }
}
```

### 2. Database Scaling
- Master-slave replication
- Read replicas for heavy queries
- Database connection pooling

### 3. Container Deployment (Docker)
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install --production

COPY . .
RUN npm run build

EXPOSE 5000
CMD ["npm", "start"]
```

## 🆘 Troubleshooting

### Common Issues:

1. **Port already in use**
   ```bash
   sudo lsof -i :5000
   sudo kill -9 <PID>
   ```

2. **Database connection failed**
   ```bash
   sudo systemctl status mysql
   sudo systemctl restart mysql
   ```

3. **SSL certificate issues**
   ```bash
   sudo certbot renew --dry-run
   ```

4. **PM2 not starting**
   ```bash
   pm2 logs university-erp
   pm2 restart university-erp
   ```

### Log Files:
- Application logs: `/path/to/university-erp-system/logs/`
- Nginx logs: `/var/log/nginx/`
- MySQL logs: `/var/log/mysql/`
- System logs: `/var/log/syslog`

## 📞 Support

For deployment support:
- Check the troubleshooting section
- Review application logs
- Contact: deployment-support@sistec.edu

---

**🎉 Congratulations! Your University ERP System is now deployed and ready to serve thousands of users.**