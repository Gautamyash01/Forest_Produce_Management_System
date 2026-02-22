<?php
/**
 * Permits API - MySQL Version
 * Handles CRUD operations for forest permits
 */

require_once 'mysql_config.php';

// Set response headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $action = $_GET['action'] ?? '';
    
    switch ($action) {
        case 'list':
            handleListPermits();
            break;
            
        case 'recent':
            handleRecentPermits();
            break;
            
        case 'summary':
            handlePermitSummary();
            break;
            
        case 'active':
            handleActivePermits();
            break;
            
        case 'expired':
            handleExpiredPermits();
            break;
            
        case 'expiring':
            handleExpiringPermits();
            break;
            
        case 'create':
            handleCreatePermit();
            break;
            
        case 'update':
            handleUpdatePermit();
            break;
            
        case 'delete':
            handleDeletePermit();
            break;
            
        case 'view':
            handleViewPermit();
            break;
            
        default:
            sendErrorResponse('Invalid action specified');
    }
    
} catch (Exception $e) {
    error_log("Permits API Error: " . $e->getMessage());
    sendErrorResponse('An error occurred while processing your request');
}

/**
 * List all permits with details
 */
function handleListPermits() {
    $sql = "SELECT p.permit_id, p.permit_number, p.issue_date, p.expiry_date,
                   p.permitted_quantity, p.issued_quantity, p.issued_by, p.remarks,
                   i.industry_id, i.industry_name, i.registration_number,
                   pr.produce_id, pr.produce_name, pr.category, pr.unit_of_measure,
                   fr.region_id, fr.region_name,
                   CASE 
                       WHEN p.expiry_date > CURDATE() THEN 'ACTIVE'
                       ELSE 'EXPIRED'
                   END as status
            FROM permit p
            JOIN industry i ON p.industry_id = i.industry_id
            JOIN produce pr ON p.produce_id = pr.produce_id
            JOIN forest_region fr ON pr.region_id = fr.region_id
            ORDER BY p.issue_date DESC";
    
    $permits = executeQuery($sql);
    
    if ($permits === false) {
        sendErrorResponse('Failed to fetch permits');
    }
    
    sendSuccessResponse($permits, 'Permits retrieved successfully');
}

/**
 * Get recent permits (last 10)
 */
function handleRecentPermits() {
    $sql = "SELECT p.permit_id, p.permit_number, p.issue_date, p.expiry_date,
                   p.permitted_quantity, p.issued_quantity,
                   i.industry_name,
                   pr.produce_name,
                   CASE 
                       WHEN p.expiry_date > CURDATE() THEN 'ACTIVE'
                       ELSE 'EXPIRED'
                   END as status
            FROM permit p
            JOIN industry i ON p.industry_id = i.industry_id
            JOIN produce pr ON p.produce_id = pr.produce_id
            ORDER BY p.issue_date DESC
            LIMIT 10";
    
    $recent = executeQuery($sql);
    
    if ($recent === false) {
        sendErrorResponse('Failed to fetch recent permits');
    }
    
    sendSuccessResponse($recent, 'Recent permits retrieved successfully');
}

/**
 * Get permit summary statistics
 */
function handlePermitSummary() {
    $sql = "SELECT 
                   COUNT(CASE WHEN expiry_date > CURDATE() THEN 1 END) as active,
                   COUNT(CASE WHEN expiry_date <= CURDATE() THEN 1 END) as expired,
                   COUNT(CASE WHEN expiry_date > CURDATE() AND expiry_date <= CURDATE() + INTERVAL 30 DAY THEN 1 END) as expiring
            FROM permit";
    
    $result = executeSingleQuery($sql);
    
    if ($result === false) {
        sendErrorResponse('Failed to fetch permit summary');
    }
    
    sendSuccessResponse($result, 'Permit summary retrieved successfully');
}

/**
 * Get active permits
 */
function handleActivePermits() {
    $sql = "SELECT p.permit_id, p.permit_number, p.issue_date, p.expiry_date,
                   p.permitted_quantity, p.issued_quantity, p.issued_by,
                   i.industry_name, i.registration_number,
                   pr.produce_name, pr.category, pr.unit_of_measure,
                   fr.region_name,
                   (p.permitted_quantity - p.issued_quantity) as remaining_quantity
            FROM permit p
            JOIN industry i ON p.industry_id = i.industry_id
            JOIN produce pr ON p.produce_id = pr.produce_id
            JOIN forest_region fr ON pr.region_id = fr.region_id
            WHERE p.expiry_date > CURDATE()
            ORDER BY p.expiry_date";
    
    $permits = executeQuery($sql);
    
    if ($permits === false) {
        sendErrorResponse('Failed to fetch active permits');
    }
    
    sendSuccessResponse($permits, 'Active permits retrieved successfully');
}

/**
 * Get expired permits
 */
function handleExpiredPermits() {
    $sql = "SELECT p.permit_id, p.permit_number, p.issue_date, p.expiry_date,
                   p.permitted_quantity, p.issued_quantity, p.issued_by,
                   i.industry_name, i.registration_number,
                   pr.produce_name, pr.category, pr.unit_of_measure,
                   fr.region_name,
                   DATEDIFF(CURDATE(), p.expiry_date) as days_expired
            FROM permit p
            JOIN industry i ON p.industry_id = i.industry_id
            JOIN produce pr ON p.produce_id = pr.produce_id
            JOIN forest_region fr ON pr.region_id = fr.region_id
            WHERE p.expiry_date <= CURDATE()
            ORDER BY p.expiry_date DESC";
    
    $permits = executeQuery($sql);
    
    if ($permits === false) {
        sendErrorResponse('Failed to fetch expired permits');
    }
    
    sendSuccessResponse($permits, 'Expired permits retrieved successfully');
}

/**
 * Get permits expiring within 30 days
 */
function handleExpiringPermits() {
    $sql = "SELECT p.permit_id, p.permit_number, p.issue_date, p.expiry_date,
                   p.permitted_quantity, p.issued_quantity, p.issued_by,
                   i.industry_name, i.registration_number,
                   pr.produce_name, pr.category, pr.unit_of_measure,
                   fr.region_name,
                   DATEDIFF(p.expiry_date, CURDATE()) as days_remaining,
                   CASE 
                       WHEN DATEDIFF(p.expiry_date, CURDATE()) <= 7 THEN 'URGENT'
                       WHEN DATEDIFF(p.expiry_date, CURDATE()) <= 15 THEN 'HIGH PRIORITY'
                       ELSE 'NORMAL'
                   END as priority_level
            FROM permit p
            JOIN industry i ON p.industry_id = i.industry_id
            JOIN produce pr ON p.produce_id = pr.produce_id
            JOIN forest_region fr ON pr.region_id = fr.region_id
            WHERE p.expiry_date > CURDATE() AND p.expiry_date <= CURDATE() + INTERVAL 30 DAY
            ORDER BY p.expiry_date";
    
    $permits = executeQuery($sql);
    
    if ($permits === false) {
        sendErrorResponse('Failed to fetch expiring permits');
    }
    
    sendSuccessResponse($permits, 'Expiring permits retrieved successfully');
}

/**
 * Create new permit
 */
function handleCreatePermit() {
    // Get POST data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendErrorResponse('Invalid JSON data provided');
    }
    
    // Validate required fields
    $required = ['produce_id', 'industry_id', 'issue_date', 'expiry_date', 
                 'permitted_quantity', 'permit_number', 'issued_by'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            sendErrorResponse("Field '{$field}' is required");
        }
    }
    
    // Sanitize and validate input
    $produceId = intval($input['produce_id']);
    $industryId = intval($input['industry_id']);
    $issueDate = sanitizeInput($input['issue_date']);
    $expiryDate = sanitizeInput($input['expiry_date']);
    $permittedQuantity = floatval($input['permitted_quantity']);
    $issuedQuantity = floatval($input['issued_quantity'] ?? 0);
    $permitNumber = sanitizeInput($input['permit_number']);
    $issuedBy = sanitizeInput($input['issued_by']);
    $remarks = sanitizeInput($input['remarks'] ?? '');
    
    // Validate foreign keys
    if (!validateForeignKey('produce', 'produce_id', $produceId)) {
        sendErrorResponse('Invalid produce ID');
    }
    
    if (!validateForeignKey('industry', 'industry_id', $industryId)) {
        sendErrorResponse('Invalid industry ID');
    }
    
    // Validate dates
    if (!validateDate($issueDate) || !validateDate($expiryDate)) {
        sendErrorResponse('Invalid date format. Use YYYY-MM-DD');
    }
    
    $issueDateTime = new DateTime($issueDate);
    $expiryDateTime = new DateTime($expiryDate);
    
    if ($expiryDateTime <= $issueDateTime) {
        sendErrorResponse('Expiry date must be after issue date');
    }
    
    // Validate quantities
    if ($permittedQuantity <= 0) {
        sendErrorResponse('Permitted quantity must be greater than 0');
    }
    
    if ($issuedQuantity < 0 || $issuedQuantity > $permittedQuantity) {
        sendErrorResponse('Invalid issued quantity');
    }
    
    // Check if permit number already exists
    $checkSql = "SELECT COUNT(*) as count FROM permit WHERE permit_number = ?";
    $checkResult = executeSingleQuery($checkSql, [$permitNumber]);
    
    if ($checkResult && $checkResult['count'] > 0) {
        sendErrorResponse('Permit number already exists');
    }
    
    try {
        $db = Database::getInstance();
        $db->beginTransaction();
        
        // Insert new permit
        $sql = "INSERT INTO permit (produce_id, industry_id, issue_date, expiry_date,
                                   permitted_quantity, issued_quantity, permit_number, issued_by, remarks)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $params = [
            $produceId,
            $industryId,
            $issueDate,
            $expiryDate,
            $permittedQuantity,
            $issuedQuantity,
            $permitNumber,
            $issuedBy,
            $remarks
        ];
        
        $statement = $db->query($sql, $params);
        $rowsAffected = $db->getAffectedRows($statement);
        
        if ($rowsAffected > 0) {
            // Get the new permit ID
            $permitId = $db->getLastInsertId();
            
            $db->commit();
            
            // Log the event
            logEvent('PERMIT_CREATED', [
                'permit_id' => $permitId,
                'permit_number' => $permitNumber,
                'industry_id' => $industryId,
                'produce_id' => $produceId
            ]);
            
            sendSuccessResponse([
                'permit_id' => $permitId,
                'permit_number' => $permitNumber,
                'produce_id' => $produceId,
                'industry_id' => $industryId,
                'issue_date' => $issueDate,
                'expiry_date' => $expiryDate,
                'permitted_quantity' => $permittedQuantity,
                'issued_quantity' => $issuedQuantity,
                'issued_by' => $issuedBy,
                'remarks' => $remarks
            ], 'Permit created successfully');
            
        } else {
            $db->rollback();
            sendErrorResponse('Failed to create permit');
        }
        
    } catch (Exception $e) {
        $db = Database::getInstance();
        $db->rollback();
        throw $e;
    }
}

/**
 * Update existing permit
 */
function handleUpdatePermit() {
    $permitId = intval($_GET['id'] ?? 0);
    
    if ($permitId <= 0) {
        sendErrorResponse('Invalid permit ID');
    }
    
    // Get POST data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendErrorResponse('Invalid JSON data provided');
    }
    
    // Check if permit exists
    if (!validateForeignKey('permit', 'permit_id', $permitId)) {
        sendErrorResponse('Permit not found');
    }
    
    // Sanitize and validate input
    $issuedQuantity = floatval($input['issued_quantity'] ?? 0);
    $remarks = sanitizeInput($input['remarks'] ?? '');
    
    // Get current permit details
    $currentSql = "SELECT permitted_quantity, issued_quantity FROM permit WHERE permit_id = ?";
    $currentPermit = executeSingleQuery($currentSql, [$permitId]);
    
    if (!$currentPermit) {
        sendErrorResponse('Permit not found');
    }
    
    // Validate issued quantity
    if ($issuedQuantity < 0 || $issuedQuantity > $currentPermit['permitted_quantity']) {
        sendErrorResponse('Invalid issued quantity');
    }
    
    if ($issuedQuantity < $currentPermit['issued_quantity']) {
        sendErrorResponse('Cannot reduce issued quantity');
    }
    
    try {
        $db = Database::getInstance();
        $db->beginTransaction();
        
        // Update permit
        $sql = "UPDATE permit 
                SET issued_quantity = ?, remarks = ?
                WHERE permit_id = ?";
        
        $params = [
            $issuedQuantity,
            $remarks,
            $permitId
        ];
        
        $statement = $db->query($sql, $params);
        $rowsAffected = $db->getAffectedRows($statement);
        
        if ($rowsAffected > 0) {
            $db->commit();
            
            // Log the event
            logEvent('PERMIT_UPDATED', [
                'permit_id' => $permitId,
                'old_issued_quantity' => $currentPermit['issued_quantity'],
                'new_issued_quantity' => $issuedQuantity
            ]);
            
            sendSuccessResponse([
                'permit_id' => $permitId,
                'issued_quantity' => $issuedQuantity,
                'remarks' => $remarks
            ], 'Permit updated successfully');
            
        } else {
            $db->rollback();
            sendErrorResponse('No changes made to permit');
        }
        
    } catch (Exception $e) {
        $db = Database::getInstance();
        $db->rollback();
        throw $e;
    }
}

/**
 * Delete permit
 */
function handleDeletePermit() {
    $permitId = intval($_GET['id'] ?? 0);
    
    if ($permitId <= 0) {
        sendErrorResponse('Invalid permit ID');
    }
    
    // Check if permit exists
    if (!validateForeignKey('permit', 'permit_id', $permitId)) {
        sendErrorResponse('Permit not found');
    }
    
    try {
        $db = Database::getInstance();
        $db->beginTransaction();
        
        // Delete permit
        $sql = "DELETE FROM permit WHERE permit_id = ?";
        $statement = $db->query($sql, [$permitId]);
        $rowsAffected = $db->getAffectedRows($statement);
        
        if ($rowsAffected > 0) {
            $db->commit();
            
            // Log the event
            logEvent('PERMIT_DELETED', ['permit_id' => $permitId]);
            
            sendSuccessResponse(null, 'Permit deleted successfully');
            
        } else {
            $db->rollback();
            sendErrorResponse('Failed to delete permit');
        }
        
    } catch (Exception $e) {
        $db = Database::getInstance();
        $db->rollback();
        throw $e;
    }
}

/**
 * View single permit details
 */
function handleViewPermit() {
    $permitId = intval($_GET['id'] ?? 0);
    
    if ($permitId <= 0) {
        sendErrorResponse('Invalid permit ID');
    }
    
    $sql = "SELECT p.permit_id, p.permit_number, p.issue_date, p.expiry_date,
                   p.permitted_quantity, p.issued_quantity, p.issued_by, p.remarks,
                   i.industry_id, i.industry_name, i.registration_number, i.contact_person,
                   pr.produce_id, pr.produce_name, pr.category, pr.unit_of_measure,
                   fr.region_id, fr.region_name, fr.jurisdiction_officer,
                   CASE 
                       WHEN p.expiry_date > CURDATE() THEN 'ACTIVE'
                       ELSE 'EXPIRED'
                   END as status,
                   (p.permitted_quantity - p.issued_quantity) as remaining_quantity,
                   DATEDIFF(p.expiry_date, CURDATE()) as days_remaining
            FROM permit p
            JOIN industry i ON p.industry_id = i.industry_id
            JOIN produce pr ON p.produce_id = pr.produce_id
            JOIN forest_region fr ON pr.region_id = fr.region_id
            WHERE p.permit_id = ?";
    
    $permit = executeSingleQuery($sql, [$permitId]);
    
    if (!$permit) {
        sendErrorResponse('Permit not found');
    }
    
    sendSuccessResponse($permit, 'Permit retrieved successfully');
}

?>
