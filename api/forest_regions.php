<?php
/**
 * Forest Regions API - MySQL Version
 * Handles CRUD operations for forest regions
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
            handleListRegions();
            break;
            
        case 'count':
            handleCountRegions();
            break;
            
        case 'create':
            handleCreateRegion();
            break;
            
        case 'update':
            handleUpdateRegion();
            break;
            
        case 'delete':
            handleDeleteRegion();
            break;
            
        case 'view':
            handleViewRegion();
            break;
            
        default:
            sendErrorResponse('Invalid action specified');
    }
    
} catch (Exception $e) {
    error_log("Forest Regions API Error: " . $e->getMessage());
    sendErrorResponse('An error occurred while processing your request');
}

/**
 * List all forest regions
 */
function handleListRegions() {
    $sql = "SELECT region_id, region_name, area_sq_km, forest_type, 
                   jurisdiction_officer, created_date
            FROM forest_region 
            ORDER BY region_name";
    
    $regions = executeQuery($sql);
    
    if ($regions === false) {
        sendErrorResponse('Failed to fetch forest regions');
    }
    
    sendSuccessResponse($regions, 'Forest regions retrieved successfully');
}

/**
 * Count forest regions
 */
function handleCountRegions() {
    $sql = "SELECT COUNT(*) as total FROM forest_region";
    $result = executeSingleQuery($sql);
    
    if ($result === false) {
        sendErrorResponse('Failed to count forest regions');
    }
    
    sendSuccessResponse(['total' => $result['total']], 'Forest regions counted successfully');
}

/**
 * Create new forest region
 */
function handleCreateRegion() {
    // Get POST data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendErrorResponse('Invalid JSON data provided');
    }
    
    // Validate required fields
    $required = ['region_name', 'area_sq_km', 'forest_type', 'jurisdiction_officer'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            sendErrorResponse("Field '{$field}' is required");
        }
    }
    
    // Sanitize input
    $regionName = sanitizeInput($input['region_name']);
    $areaSqKm = floatval($input['area_sq_km']);
    $forestType = strtoupper(sanitizeInput($input['forest_type']));
    $jurisdictionOfficer = sanitizeInput($input['jurisdiction_officer']);
    
    // Validate forest type
    $validTypes = ['TROPICAL', 'TEMPERATE', 'CONIFEROUS', 'DECIDUOUS', 'MIXED'];
    if (!in_array($forestType, $validTypes)) {
        sendErrorResponse('Invalid forest type');
    }
    
    // Validate area
    if ($areaSqKm <= 0) {
        sendErrorResponse('Area must be greater than 0');
    }
    
    // Check if region name already exists
    $checkSql = "SELECT COUNT(*) as count FROM forest_region WHERE region_name = ?";
    $checkResult = executeSingleQuery($checkSql, [$regionName]);
    
    if ($checkResult && $checkResult['count'] > 0) {
        sendErrorResponse('Region name already exists');
    }
    
    try {
        $db = Database::getInstance();
        $db->beginTransaction();
        
        // Insert new region
        $sql = "INSERT INTO forest_region (region_name, area_sq_km, forest_type, 
                                          jurisdiction_officer, created_date)
                VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)";
        
        $params = [
            $regionName,
            $areaSqKm,
            $forestType,
            $jurisdictionOfficer
        ];
        
        $statement = $db->query($sql, $params);
        $rowsAffected = $db->getAffectedRows($statement);
        
        if ($rowsAffected > 0) {
            // Get the new region ID
            $regionId = $db->getLastInsertId();
            
            $db->commit();
            
            // Log the event
            logEvent('FOREST_REGION_CREATED', [
                'region_id' => $regionId,
                'region_name' => $regionName
            ]);
            
            sendSuccessResponse([
                'region_id' => $regionId,
                'region_name' => $regionName,
                'area_sq_km' => $areaSqKm,
                'forest_type' => $forestType,
                'jurisdiction_officer' => $jurisdictionOfficer
            ], 'Forest region created successfully');
            
        } else {
            $db->rollback();
            sendErrorResponse('Failed to create forest region');
        }
        
    } catch (Exception $e) {
        $db = Database::getInstance();
        $db->rollback();
        throw $e;
    }
}

/**
 * Update existing forest region
 */
function handleUpdateRegion() {
    $regionId = intval($_GET['id'] ?? 0);
    
    if ($regionId <= 0) {
        sendErrorResponse('Invalid region ID');
    }
    
    // Get POST data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendErrorResponse('Invalid JSON data provided');
    }
    
    // Validate required fields
    $required = ['region_name', 'area_sq_km', 'forest_type', 'jurisdiction_officer'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            sendErrorResponse("Field '{$field}' is required");
        }
    }
    
    // Sanitize input
    $regionName = sanitizeInput($input['region_name']);
    $areaSqKm = floatval($input['area_sq_km']);
    $forestType = strtoupper(sanitizeInput($input['forest_type']));
    $jurisdictionOfficer = sanitizeInput($input['jurisdiction_officer']);
    
    // Validate forest type
    $validTypes = ['TROPICAL', 'TEMPERATE', 'CONIFEROUS', 'DECIDUOUS', 'MIXED'];
    if (!in_array($forestType, $validTypes)) {
        sendErrorResponse('Invalid forest type');
    }
    
    // Validate area
    if ($areaSqKm <= 0) {
        sendErrorResponse('Area must be greater than 0');
    }
    
    // Check if region exists
    if (!validateForeignKey('forest_region', 'region_id', $regionId)) {
        sendErrorResponse('Forest region not found');
    }
    
    // Check if region name conflicts with another region
    $checkSql = "SELECT COUNT(*) as count FROM forest_region 
                 WHERE region_name = ? AND region_id != ?";
    $checkResult = executeSingleQuery($checkSql, [$regionName, $regionId]);
    
    if ($checkResult && $checkResult['count'] > 0) {
        sendErrorResponse('Region name already exists');
    }
    
    try {
        $db = Database::getInstance();
        $db->beginTransaction();
        
        // Update region
        $sql = "UPDATE forest_region 
                SET region_name = ?, 
                    area_sq_km = ?, 
                    forest_type = ?, 
                    jurisdiction_officer = ?
                WHERE region_id = ?";
        
        $params = [
            $regionName,
            $areaSqKm,
            $forestType,
            $jurisdictionOfficer,
            $regionId
        ];
        
        $statement = $db->query($sql, $params);
        $rowsAffected = $db->getAffectedRows($statement);
        
        if ($rowsAffected > 0) {
            $db->commit();
            
            // Log the event
            logEvent('FOREST_REGION_UPDATED', [
                'region_id' => $regionId,
                'region_name' => $regionName
            ]);
            
            sendSuccessResponse([
                'region_id' => $regionId,
                'region_name' => $regionName,
                'area_sq_km' => $areaSqKm,
                'forest_type' => $forestType,
                'jurisdiction_officer' => $jurisdictionOfficer
            ], 'Forest region updated successfully');
            
        } else {
            $db->rollback();
            sendErrorResponse('No changes made to forest region');
        }
        
    } catch (Exception $e) {
        $db = Database::getInstance();
        $db->rollback();
        throw $e;
    }
}

/**
 * Delete forest region
 */
function handleDeleteRegion() {
    $regionId = intval($_GET['id'] ?? 0);
    
    if ($regionId <= 0) {
        sendErrorResponse('Invalid region ID');
    }
    
    // Check if region exists
    if (!validateForeignKey('forest_region', 'region_id', $regionId)) {
        sendErrorResponse('Forest region not found');
    }
    
    // Check if region has associated produce
    $checkSql = "SELECT COUNT(*) as count FROM produce WHERE region_id = ?";
    $checkResult = executeSingleQuery($checkSql, [$regionId]);
    
    if ($checkResult && $checkResult['count'] > 0) {
        sendErrorResponse('Cannot delete forest region. It has associated produce records.');
    }
    
    try {
        $db = Database::getInstance();
        $db->beginTransaction();
        
        // Delete region
        $sql = "DELETE FROM forest_region WHERE region_id = ?";
        $statement = $db->query($sql, [$regionId]);
        $rowsAffected = $db->getAffectedRows($statement);
        
        if ($rowsAffected > 0) {
            $db->commit();
            
            // Log the event
            logEvent('FOREST_REGION_DELETED', ['region_id' => $regionId]);
            
            sendSuccessResponse(null, 'Forest region deleted successfully');
            
        } else {
            $db->rollback();
            sendErrorResponse('Failed to delete forest region');
        }
        
    } catch (Exception $e) {
        $db = Database::getInstance();
        $db->rollback();
        throw $e;
    }
}

/**
 * View single forest region details
 */
function handleViewRegion() {
    $regionId = intval($_GET['id'] ?? 0);
    
    if ($regionId <= 0) {
        sendErrorResponse('Invalid region ID');
    }
    
    $sql = "SELECT region_id, region_name, area_sq_km, forest_type, 
                   jurisdiction_officer, created_date
            FROM forest_region 
            WHERE region_id = ?";
    
    $region = executeSingleQuery($sql, [$regionId]);
    
    if (!$region) {
        sendErrorResponse('Forest region not found');
    }
    
    // Get associated produce count
    $produceSql = "SELECT COUNT(*) as produce_count FROM produce WHERE region_id = ?";
    $produceResult = executeSingleQuery($produceSql, [$regionId]);
    $region['produce_count'] = $produceResult['produce_count'] ?? 0;
    
    sendSuccessResponse($region, 'Forest region retrieved successfully');
}

?>
