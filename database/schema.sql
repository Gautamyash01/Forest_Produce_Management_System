-- Forest Produce Management System Database Schema
-- MySQL Version - Converted from Oracle SQL*Plus

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS forest_management 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE forest_management;

-- Drop existing tables (for clean recreation)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS permit;
DROP TABLE IF EXISTS produce;
DROP TABLE IF EXISTS industry;
DROP TABLE IF EXISTS forest_region;
SET FOREIGN_KEY_CHECKS = 1;

-- Create Forest_Region table
CREATE TABLE forest_region (
    region_id INT AUTO_INCREMENT PRIMARY KEY,
    region_name VARCHAR(100) NOT NULL UNIQUE,
    area_sq_km DECIMAL(10,2) NOT NULL,
    forest_type ENUM('TROPICAL', 'TEMPERATE', 'CONIFEROUS', 'DECIDUOUS', 'MIXED') NOT NULL,
    jurisdiction_officer VARCHAR(100) NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_area_positive CHECK (area_sq_km > 0)
) ENGINE=InnoDB;

-- Create Industry table
CREATE TABLE industry (
    industry_id INT AUTO_INCREMENT PRIMARY KEY,
    industry_name VARCHAR(150) NOT NULL,
    registration_number VARCHAR(20) NOT NULL UNIQUE,
    contact_person VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(100) NOT NULL,
    address VARCHAR(200),
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_email_format CHECK (email LIKE '%@%.%')
) ENGINE=InnoDB;

-- Create Produce table
CREATE TABLE produce (
    produce_id INT AUTO_INCREMENT PRIMARY KEY,
    region_id INT NOT NULL,
    produce_name VARCHAR(100) NOT NULL,
    category ENUM('TIMBER', 'BAMBOO', 'MEDICINAL', 'MINOR_FOREST_PRODUCE', 'RESIN', 'OTHERS') NOT NULL,
    unit_of_measure ENUM('CUBIC_METERS', 'TONS', 'KILOGRAMS', 'QUINTALS', 'NUMBERS') NOT NULL,
    available_quantity DECIMAL(10,2) DEFAULT 0,
    minimum_extraction_limit DECIMAL(10,2) DEFAULT 0,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_produce_region FOREIGN KEY (region_id) REFERENCES forest_region(region_id) ON DELETE CASCADE,
    CONSTRAINT chk_produce_quantity_positive CHECK (available_quantity >= 0)
) ENGINE=InnoDB;

-- Create Permit table
CREATE TABLE permit (
    permit_id INT AUTO_INCREMENT PRIMARY KEY,
    produce_id INT NOT NULL,
    industry_id INT NOT NULL,
    issue_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    permitted_quantity DECIMAL(10,2) NOT NULL,
    issued_quantity DECIMAL(10,2) DEFAULT 0,
    permit_number VARCHAR(20) NOT NULL UNIQUE,
    issued_by VARCHAR(100) NOT NULL,
    remarks TEXT,
    CONSTRAINT fk_permit_produce FOREIGN KEY (produce_id) REFERENCES produce(produce_id) ON DELETE CASCADE,
    CONSTRAINT fk_permit_industry FOREIGN KEY (industry_id) REFERENCES industry(industry_id) ON DELETE CASCADE,
    CONSTRAINT chk_date_validity CHECK (expiry_date > issue_date),
    CONSTRAINT chk_permit_quantity_positive CHECK (permitted_quantity > 0),
    CONSTRAINT chk_issued_not_exceed CHECK (issued_quantity <= permitted_quantity)
) ENGINE=InnoDB;

-- Create Indexes for better performance
CREATE INDEX idx_produce_region ON produce(region_id);
CREATE INDEX idx_permit_produce ON permit(produce_id);
CREATE INDEX idx_permit_industry ON permit(industry_id);
CREATE INDEX idx_permit_dates ON permit(issue_date, expiry_date);
CREATE INDEX idx_permit_number ON permit(permit_number);

-- Create Views for common queries (MySQL syntax)
CREATE VIEW v_active_permits AS
SELECT 
    p.permit_id, 
    p.permit_number, 
    i.industry_name, 
    pr.produce_name, 
    p.permitted_quantity, 
    p.issued_quantity, 
    p.issue_date, 
    p.expiry_date,
    p.issued_by, 
    fr.region_name,
    (p.permitted_quantity - p.issued_quantity) as remaining_quantity,
    CASE 
        WHEN p.expiry_date > CURDATE() THEN 'ACTIVE'
        ELSE 'EXPIRED'
    END as status
FROM permit p
JOIN industry i ON p.industry_id = i.industry_id
JOIN produce pr ON p.produce_id = pr.produce_id
JOIN forest_region fr ON pr.region_id = fr.region_id
WHERE p.expiry_date > CURDATE();

CREATE VIEW v_expired_permits AS
SELECT 
    p.permit_id, 
    p.permit_number, 
    i.industry_name, 
    pr.produce_name, 
    p.permitted_quantity, 
    p.issued_quantity, 
    p.issue_date, 
    p.expiry_date,
    p.issued_by, 
    fr.region_name,
    (p.permitted_quantity - p.issued_quantity) as remaining_quantity,
    (CURDATE() - p.expiry_date) as days_expired
FROM permit p
JOIN industry i ON p.industry_id = i.industry_id
JOIN produce pr ON p.produce_id = pr.produce_id
JOIN forest_region fr ON pr.region_id = fr.region_id
WHERE p.expiry_date <= CURDATE();

-- Create stored procedures for common operations
DELIMITER //

-- Procedure to get permit statistics
CREATE PROCEDURE GetPermitStatistics()
BEGIN
    SELECT 
        COUNT(CASE WHEN expiry_date > CURDATE() THEN 1 END) as active,
        COUNT(CASE WHEN expiry_date <= CURDATE() THEN 1 END) as expired,
        COUNT(CASE WHEN expiry_date > CURDATE() AND expiry_date <= CURDATE() + INTERVAL 30 DAY THEN 1 END) as expiring
    FROM permit;
END //

-- Procedure to get industry-wise extraction summary
CREATE PROCEDURE GetIndustryExtractionSummary()
BEGIN
    SELECT 
        i.industry_id,
        i.industry_name,
        i.registration_number,
        pr.category,
        COUNT(p.permit_id) as total_permits,
        SUM(p.permitted_quantity) as total_permitted,
        SUM(p.issued_quantity) as total_issued,
        pr.unit_of_measure,
        ROUND((SUM(p.issued_quantity) / SUM(p.permitted_quantity)) * 100, 2) as utilization_percentage
    FROM industry i
    LEFT JOIN permit p ON i.industry_id = p.industry_id
    LEFT JOIN produce pr ON p.produce_id = pr.produce_id
    GROUP BY i.industry_id, i.industry_name, i.registration_number, pr.category, pr.unit_of_measure
    ORDER BY total_issued DESC;
END //

-- Procedure to get forest region summary
CREATE PROCEDURE GetForestRegionSummary()
BEGIN
    SELECT 
        fr.region_id,
        fr.region_name,
        fr.forest_type,
        fr.area_sq_km,
        COUNT(pr.produce_id) as produce_types_count,
        SUM(pr.available_quantity) as total_available,
        COUNT(p.permit_id) as permits_issued,
        SUM(p.issued_quantity) as total_extracted,
        pr.unit_of_measure
    FROM forest_region fr
    LEFT JOIN produce pr ON fr.region_id = pr.region_id
    LEFT JOIN permit p ON pr.produce_id = p.produce_id
    GROUP BY fr.region_id, fr.region_name, fr.forest_type, fr.area_sq_km, pr.unit_of_measure
    ORDER BY fr.region_name;
END //

DELIMITER ;

-- Display success message
SELECT 'MySQL database schema created successfully!' as status;
