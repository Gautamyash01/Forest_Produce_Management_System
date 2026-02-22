<?php
/**
 * Database Configuration - Forest Produce Management System
 * MySQL Database Connection using MySQLi
 */

// Database connection parameters
define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_NAME', 'forest_management');
define('DB_USERNAME', 'forest_user');
define('DB_PASSWORD', 'forest_pass123');

/**
 * Database connection class using MySQLi
 */
class Database {
    private $connection;
    private static $instance = null;
    
    /**
     * Get singleton instance
     */
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Private constructor to prevent direct instantiation
     */
    private function __construct() {
        $this->connect();
    }
    
    /**
     * Establish database connection
     */
    private function connect() {
        try {
            // Create MySQLi connection
            $this->connection = new mysqli(
                DB_HOST, 
                DB_USERNAME, 
                DB_PASSWORD, 
                DB_NAME, 
                DB_PORT
            );
            
            // Check connection
            if ($this->connection->connect_error) {
                throw new Exception("Database connection failed: " . $this->connection->connect_error);
            }
            
            // Set charset
            $this->connection->set_charset('utf8mb4');
            
            // Set SQL mode for strict behavior
            $this->connection->query("SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO'");
            
        } catch (Exception $e) {
            error_log("Database connection error: " . $e->getMessage());
            throw $e;
        }
    }
    
    /**
     * Get database connection
     */
    public function getConnection() {
        return $this->connection;
    }
    
    /**
     * Execute prepared query and return statement
     */
    public function query($sql, $params = []) {
        try {
            $statement = $this->connection->prepare($sql);
            
            if (!$statement) {
                throw new Exception("SQL prepare error: " . $this->connection->error);
            }
            
            // Bind parameters if provided
            if (!empty($params)) {
                $types = '';
                $bindParams = [];
                
                foreach ($params as $key => $value) {
                    if (is_int($value)) {
                        $types .= 'i';
                    } elseif (is_float($value)) {
                        $types .= 'd';
                    } else {
                        $types .= 's';
                    }
                    $bindParams[] = $value;
                }
                
                // Merge types and parameters for bind_param
                array_unshift($bindParams, $types);
                
                call_user_func_array([$statement, 'bind_param'], $this->refValues($bindParams));
            }
            
            // Execute statement
            $result = $statement->execute();
            
            if (!$result) {
                throw new Exception("SQL execution error: " . $statement->error);
            }
            
            return $statement;
            
        } catch (Exception $e) {
            error_log("Query error: " . $e->getMessage());
            throw $e;
        }
    }
    
    /**
     * Fetch all rows from result set
     */
    public function fetchAll($statement) {
        $result = $statement->get_result();
        if ($result === false) {
            return [];
        }
        
        $rows = [];
        while ($row = $result->fetch_assoc()) {
            // Convert column names to lowercase for consistency
            $row = array_change_key_case($row, CASE_LOWER);
            $rows[] = $row;
        }
        return $rows;
    }
    
    /**
     * Fetch single row from result set
     */
    public function fetchOne($statement) {
        $result = $statement->get_result();
        if ($result === false) {
            return null;
        }
        
        $row = $result->fetch_assoc();
        if ($row) {
            return array_change_key_case($row, CASE_LOWER);
        }
        return null;
    }
    
    /**
     * Get last inserted ID
     */
    public function getLastInsertId() {
        return $this->connection->insert_id;
    }
    
    /**
     * Begin transaction
     */
    public function beginTransaction() {
        $this->connection->autocommit(false);
        return true;
    }
    
    /**
     * Commit transaction
     */
    public function commit() {
        $result = $this->connection->commit();
        $this->connection->autocommit(true);
        return $result;
    }
    
    /**
     * Rollback transaction
     */
    public function rollback() {
        $result = $this->connection->rollback();
        $this->connection->autocommit(true);
        return $result;
    }
    
    /**
     * Escape string for SQL (use parameter binding instead)
     * @deprecated Use parameter binding with prepared statements
     */
    public function escape($string) {
        return $this->connection->real_escape_string($string);
    }
    
    /**
     * Get number of affected rows
     */
    public function getAffectedRows($statement) {
        return $statement->affected_rows;
    }
    
    /**
     * Close database connection
     */
    public function close() {
        if ($this->connection) {
            $this->connection->close();
            $this->connection = null;
        }
    }
    
    /**
     * Helper method for bind_param with references
     */
    private function refValues($arr) {
        $refs = [];
        foreach ($arr as $key => $value) {
            $refs[$key] = &$arr[$key];
        }
        return $refs;
    }
    
    /**
     * Destructor - close connection
     */
    public function __destruct() {
        $this->close();
    }
}

/**
 * Utility functions for database operations
 */

/**
 * Execute prepared query with parameters and return all results
 */
function executeQuery($sql, $params = []) {
    try {
        $db = Database::getInstance();
        $statement = $db->query($sql, $params);
        return $db->fetchAll($statement);
    } catch (Exception $e) {
        error_log("Query execution error: " . $e->getMessage());
        return false;
    }
}

/**
 * Execute prepared query with parameters and return single result
 */
function executeSingleQuery($sql, $params = []) {
    try {
        $db = Database::getInstance();
        $statement = $db->query($sql, $params);
        return $db->fetchOne($statement);
    } catch (Exception $e) {
        error_log("Single query execution error: " . $e->getMessage());
        return false;
    }
}

/**
 * Execute insert/update/delete query
 */
function executeUpdate($sql, $params = []) {
    try {
        $db = Database::getInstance();
        $statement = $db->query($sql, $params);
        return $db->getAffectedRows($statement);
    } catch (Exception $e) {
        error_log("Update execution error: " . $e->getMessage());
        return false;
    }
}

/**
 * Validate date format (YYYY-MM-DD)
 */
function validateDate($date, $format = 'Y-m-d') {
    $d = DateTime::createFromFormat($format, $date);
    return $d && $d->format($format) === $date;
}

/**
 * Sanitize input data
 */
function sanitizeInput($data) {
    if (is_array($data)) {
        return array_map('sanitizeInput', $data);
    }
    return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
}

/**
 * Send JSON response
 */
function sendJsonResponse($data, $httpCode = 200) {
    http_response_code($httpCode);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

/**
 * Send error response
 */
function sendErrorResponse($message, $httpCode = 400) {
    sendJsonResponse([
        'success' => false,
        'message' => $message
    ], $httpCode);
}

/**
 * Send success response
 */
function sendSuccessResponse($data = null, $message = 'Operation successful') {
    $response = [
        'success' => true,
        'message' => $message
    ];
    
    if ($data !== null) {
        $response['data'] = $data;
    }
    
    sendJsonResponse($response);
}

/**
 * Log system events
 */
function logEvent($event, $details = []) {
    $logEntry = [
        'timestamp' => date('Y-m-d H:i:s'),
        'event' => $event,
        'details' => $details,
        'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
    ];
    
    error_log("Forest System Event: " . json_encode($logEntry));
}

/**
 * Check if foreign key exists
 */
function validateForeignKey($table, $column, $value) {
    try {
        $sql = "SELECT COUNT(*) as count FROM {$table} WHERE {$column} = ?";
        $result = executeSingleQuery($sql, [$value]);
        return $result && $result['count'] > 0;
    } catch (Exception $e) {
        return false;
    }
}

/**
 * Get database statistics
 */
function getDatabaseStats() {
    $stats = [];
    
    // Table row counts
    $tables = ['forest_region', 'produce', 'industry', 'permit'];
    
    foreach ($tables as $table) {
        try {
            $sql = "SELECT COUNT(*) as count FROM {$table}";
            $result = executeSingleQuery($sql);
            $stats[str_replace('_', '', $table)] = $result['count'] ?? 0;
        } catch (Exception $e) {
            $stats[str_replace('_', '', $table)] = 0;
        }
    }
    
    return $stats;
}

/**
 * Execute stored procedure
 */
function executeStoredProcedure($procedureName, $params = []) {
    try {
        $db = Database::getInstance();
        
        // Build parameter placeholders
        $paramPlaceholders = empty($params) ? '' : str_repeat('?,', count($params) - 1) . '?';
        
        $sql = "CALL {$procedureName}({$paramPlaceholders})";
        $statement = $db->query($sql, $params);
        
        // Get results from stored procedure
        $results = [];
        do {
            $result = $db->fetchAll($statement);
            if (!empty($result)) {
                $results[] = $result;
            }
        } while ($db->getConnection()->more_results() && $db->getConnection()->next_result());
        
        return $results;
    } catch (Exception $e) {
        error_log("Stored procedure execution error: " . $e->getMessage());
        return false;
    }
}

// Error reporting configuration
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../logs/system.log');

// Set default timezone
date_default_timezone_set('Asia/Kolkata');

?>
