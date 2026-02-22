# Forest Produce Management System - MySQL Version

## Installation Guide

### Prerequisites
- MySQL 8.0 or higher
- PHP 7.4 or higher with MySQLi extension
- Apache/Nginx web server
- Modern web browser

### Database Setup

1. **Create MySQL Database and User**
   ```sql
   CREATE DATABASE forest_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'forest_user'@'localhost' IDENTIFIED BY 'forest_pass123';
   GRANT ALL PRIVILEGES ON forest_management.* TO 'forest_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

2. **Execute MySQL Schema Script**
   ```bash
   mysql -u forest_user -p forest_management < database/mysql_schema.sql
   ```

3. **Load Sample Data**
   ```bash
   mysql -u forest_user -p forest_management < database/mysql_sample_data.sql
   ```

### Web Server Configuration

1. **Enable MySQLi Extension**
   ```ini
   ; In php.ini
   extension=mysqli
   ```

2. **Configure Virtual Host**
   ```apache
   <VirtualHost *:80>
       DocumentRoot /path/to/project
       ServerName forest-management-mysql.local
       <Directory "/path/to/project">
           AllowOverride All
           Require all granted
       </Directory>
   </VirtualHost>
   ```

3. **Update Database Configuration**
   Edit `api/mysql_config.php` with your MySQL database credentials:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_PORT', '3306');
   define('DB_NAME', 'forest_management');
   define('DB_USERNAME', 'forest_user');
   define('DB_PASSWORD', 'forest_pass123');
   ```

### Directory Structure
```
windsurf-project/
├── api/
│   ├── mysql_config.php              # MySQL database configuration
│   ├── mysql_forest_regions.php      # Forest regions API (MySQL)
│   ├── mysql_permits.php            # Permits API (MySQL)
│   ├── config.php                   # Original Oracle config (kept for reference)
│   ├── forest_regions.php           # Original Oracle API (kept for reference)
│   └── permits.php                 # Original Oracle API (kept for reference)
├── css/
│   └── style.css
├── js/
│   ├── mysql_dashboard.js           # Dashboard JavaScript (MySQL)
│   ├── mysql_forest_regions.js     # Forest regions JavaScript (MySQL)
│   ├── dashboard.js                # Original Oracle version (kept for reference)
│   └── forest_regions.js          # Original Oracle version (kept for reference)
├── database/
│   ├── mysql_schema.sql            # MySQL database schema
│   ├── mysql_sample_data.sql       # MySQL sample data
│   ├── schema.sql                 # Original Oracle schema (kept for reference)
│   └── sample_data.sql            # Original Oracle data (kept for reference)
├── mysql_index.html               # Main dashboard (MySQL)
├── mysql_forest_regions.html      # Forest regions page (MySQL)
├── index.html                     # Original Oracle version (kept for reference)
├── forest_regions.html            # Original Oracle version (kept for reference)
└── README_MYSQL.md               # This documentation
```

### Access the Application
- **MySQL Version**: Open your web browser and navigate to: `http://localhost/forest-management/mysql_index.html`
- **Original Oracle Version**: `http://localhost/forest-management/index.html`

## Features

### Core Functionality
- **Forest Region Management**: Add, edit, and delete forest regions
- **Produce Registration**: Manage different types of forest produce
- **Industry Registration**: Register government-approved industries
- **Permit Issuance**: Issue and monitor extraction permits
- **Real-time Dashboard**: View system statistics and recent activities

### MySQL-Specific Features
- **InnoDB Engine**: Full ACID compliance with foreign key constraints
- **UTF8MB4 Character Set**: Complete Unicode support including emojis
- **Stored Procedures**: Optimized database operations
- **Prepared Statements**: SQL injection prevention
- **Transaction Management**: Data integrity guarantees

### Reports & Analytics
- Active permits monitoring
- Expired permits tracking
- Industry-wise extraction reports
- Forest region statistics
- Permit utilization analysis

### Security Features
- **Prepared Statements**: SQL injection prevention
- **Input Validation**: Server-side data sanitization
- **Foreign Key Constraints**: Referential integrity
- **Transaction Management**: Atomic operations
- **Event Logging**: Audit trail

## API Endpoints (MySQL Version)

### Forest Regions
- `GET api/mysql_forest_regions.php?action=list` - List all regions
- `POST api/mysql_forest_regions.php?action=create` - Create new region
- `PUT api/mysql_forest_regions.php?action=update&id={id}` - Update region
- `DELETE api/mysql_forest_regions.php?action=delete&id={id}` - Delete region

### Permits
- `GET api/mysql_permits.php?action=list` - List all permits
- `GET api/mysql_permits.php?action=active` - Get active permits
- `GET api/mysql_permits.php?action=expired` - Get expired permits
- `POST api/mysql_permits.php?action=create` - Create new permit
- `PUT api/mysql_permits.php?action=update&id={id}` - Update permit

## Database Schema (MySQL)

### Tables
1. **forest_region** - Forest region information
2. **industry** - Registered industries
3. **produce** - Forest produce types
4. **permit** - Extraction permits

### Key Differences from Oracle
- **Data Types**: `NUMBER` → `INT/DECIMAL`, `VARCHAR2` → `VARCHAR`, `DATE` → `DATE`
- **Auto Increment**: `AUTO_INCREMENT` instead of sequences
- **Enums**: MySQL `ENUM` type for fixed values
- **Functions**: `CURDATE()` instead of `SYSDATE`, `DATEDIFF()` for date differences
- **Views**: Compatible MySQL syntax
- **Stored Procedures**: MySQL delimiter syntax

### Relationships
- Forest Region → Produce (1:N) with CASCADE delete
- Industry → Permit (1:N) with CASCADE delete
- Produce → Permit (1:N) with CASCADE delete

## Migration from Oracle to MySQL

### What Was Converted
1. **Database Schema**: All DDL statements converted to MySQL syntax
2. **Sample Data**: INSERT statements updated for MySQL
3. **PHP Backend**: OCI8 → MySQLi with prepared statements
4. **JavaScript**: API endpoints updated to MySQL versions
5. **HTML Pages**: New MySQL-specific pages created

### What Remains the Same
1. **Frontend Design**: Same CSS styling and layout
2. **Business Logic**: Same validation and processing rules
3. **User Interface**: Same forms and tables
4. **Project Structure**: Same organization and file naming
5. **Functionality**: All features work identically

## Troubleshooting

### Common Issues

1. **MySQLi Connection Error**
   - Ensure MySQLi extension is installed and enabled
   - Verify MySQL server is running
   - Check database credentials in `mysql_config.php`

2. **Permission Denied**
   - Verify MySQL user has necessary privileges
   - Check database and table permissions

3. **Character Encoding Issues**
   - Ensure database uses utf8mb4 character set
   - Check MySQL connection charset setting

4. **API Not Responding**
   - Check PHP error logs
   - Verify web server configuration
   - Ensure MySQL server is accessible

### Error Logs
- Application logs: `logs/system.log`
- Web server logs: Check your web server error logs
- MySQL logs: Check MySQL error logs

## Performance Optimization

### MySQL Configuration
```sql
-- Recommended MySQL settings for this application
SET GLOBAL innodb_buffer_pool_size = 256M;
SET GLOBAL innodb_log_file_size = 64M;
SET GLOBAL query_cache_size = 32M;
SET GLOBAL max_connections = 100;
```

### Indexes
The schema includes optimized indexes for:
- Foreign key relationships
- Date-based queries
- Permit number lookups
- Region-based searches

## Support

For technical support or questions about the MySQL version of Forest Produce Management System, please refer to documentation or contact your system administrator.

## License

This project is developed for educational purposes as part of Database Management System curriculum, now supporting both Oracle and MySQL databases.
