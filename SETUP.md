# Forest Management System - Local Server Setup Guide

## Prerequisites
- PHP (version 7.4 or higher)
- MySQL (version 5.7 or higher)
- Web browser (Chrome, Firefox, Safari, etc.)

## Step 1: Start MySQL Server
```bash
# On macOS (using Homebrew)
brew services start mysql

# On Ubuntu/Debian
sudo systemctl start mysql

# On Windows
# Start MySQL from Services or use XAMPP/WAMP
```

## Step 2: Create Database and User
```bash
# Log in to MySQL
mysql -u root -p

# Create database
CREATE DATABASE forest_management;

# Create user
CREATE USER 'forest_user'@'localhost' IDENTIFIED BY 'forest_pass123';

# Grant privileges
GRANT ALL PRIVILEGES ON forest_management.* TO 'forest_user'@'localhost';

# Flush privileges
FLUSH PRIVILEGES;

# Exit MySQL
EXIT;
```

## Step 3: Import Database Schema
```bash
# Navigate to project directory
cd /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project

# Import the schema
mysql -u forest_user -p forest_management < database/schema.sql
```

## Step 4: Start PHP Development Server

### Option 1: Using PHP Built-in Server (Recommended)
```bash
# Navigate to project directory
cd /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project

# Start PHP server on port 8001
php -S localhost:8001

# Or on a different port if 8001 is busy
php -S localhost:8080
```

### Option 2: Using Python HTTP Server
```bash
# Navigate to project directory
cd /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project

# Start Python server (Python 3)
python3 -m http.server 8001

# Or Python 2
python -m SimpleHTTPServer 8001
```

### Option 3: Using Node.js HTTP Server
```bash
# Install http-server globally (if not installed)
npm install -g http-server

# Navigate to project directory
cd /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project

# Start server
http-server -p 8001
```

## Step 5: Access the Application

1. Open your web browser
2. Navigate to one of these URLs:
   - `http://localhost:8001` (if using port 8001)
   - `http://localhost:8080` (if using port 8080)
   - `http://127.0.0.1:8001` (alternative URL)

## Step 6: Test the System

### Dashboard
- URL: `http://localhost:8001/index.html`
- View system statistics
- Use quick action buttons

### Forest Regions
- URL: `http://localhost:8001/forest_regions.html`
- Add, edit, delete forest regions
- Search functionality

### Permits
- URL: `http://localhost:8001/permits.html`
- View, edit, add permits
- Check permit status

## Troubleshooting

### Port Already in Use
```bash
# Find what's using the port
lsof -i :8001

# Kill the process
kill -9 <PID>

# Or use a different port
php -S localhost:8080
```

### PHP Not Found
```bash
# Check if PHP is installed
php --version

# Install PHP on macOS
brew install php

# Install PHP on Ubuntu
sudo apt-get install php php-cli

# Install PHP on Windows
# Download from php.net or use XAMPP/WAMP
```

### MySQL Connection Issues
```bash
# Check MySQL status
brew services list | grep mysql  # macOS
sudo systemctl status mysql       # Linux

# Restart MySQL
brew services restart mysql       # macOS
sudo systemctl restart mysql       # Linux
```

### File Permissions
```bash
# Make sure files are readable
chmod -R 755 /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project

# Make sure API directory is writable
chmod -R 777 /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project/api
```

## Alternative: Using XAMPP/MAMP

### XAMPP (Windows/macOS/Linux)
1. Install XAMPP from https://www.apachefriends.org/
2. Copy project to `htdocs` folder
3. Start Apache and MySQL from XAMPP control panel
4. Access at `http://localhost/windsurf-project/`

### MAMP (macOS)
1. Install MAMP from https://www.mamp.info/
2. Copy project to `htdocs` folder
3. Start MAMP
4. Access at `http://localhost:8888/windsurf-project/`

## Production Deployment

For production deployment, you would need:
1. A proper web server (Apache/Nginx)
2. PHP with necessary extensions
3. MySQL database
4. Domain name and SSL certificate
5. Proper file permissions and security

## Quick Start Commands

```bash
# One-liner to start everything (macOS with Homebrew)
brew services start mysql && cd /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project && php -S localhost:8001

# One-liner for Ubuntu/Debian
sudo systemctl start mysql && cd /Users/yashraj/Documents/DBMS/CascadeProjects/windsurf-project && php -S localhost:8001
```

## Notes

- The system uses mock JSON data for demonstration
- PHP files are included but not required for basic functionality
- All JavaScript functionality works without PHP backend
- Database schema is included for future MySQL integration
- The system is fully functional as a static web application
