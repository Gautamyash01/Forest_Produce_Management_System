// Shared Data Storage for Forest Management System
// This file provides centralized data management across all pages

console.log('Shared data storage loaded');

// Global data storage
window.forestManagementData = {
    forestRegions: [
        {
            region_id: 1,
            region_name: "Western Ghats Region",
            area_sq_km: 12500.00,
            forest_type: "Tropical Rainforest",
            jurisdiction_officer: "Rajesh Kumar",
            created_date: "2024-01-15"
        },
        {
            region_id: 2,
            region_name: "Himalayan Foothills",
            area_sq_km: 8750.00,
            forest_type: "Temperate Forest",
            jurisdiction_officer: "Priya Sharma",
            created_date: "2024-02-01"
        },
        {
            region_id: 3,
            region_name: "Central Highlands",
            area_sq_km: 15200.00,
            forest_type: "Mixed Deciduous",
            jurisdiction_officer: "Amit Patel",
            created_date: "2024-03-10"
        },
        {
            region_id: 4,
            region_name: "Coastal Mangrove Belt",
            area_sq_km: 6800.00,
            forest_type: "Mangrove Forest",
            jurisdiction_officer: "Sunita Reddy",
            created_date: "2024-04-15"
        },
        {
            region_id: 5,
            region_name: "Eastern Plains Forest",
            area_sq_km: 9300.00,
            forest_type: "Dry Deciduous",
            jurisdiction_officer: "Vikram Singh",
            created_date: "2024-05-20"
        }
    ],
    
    permits: [
        {
            permit_id: 1,
            permit_number: "FP/2024/0001",
            industry_name: "Timber Corporation Ltd",
            produce_name: "Teak Wood",
            permitted_quantity: 500.00,
            issued_quantity: 350.00,
            issue_date: "2024-01-15",
            expiry_date: "2025-12-31",
            status: "ACTIVE"
        },
        {
            permit_id: 2,
            permit_number: "FP/2024/0002",
            industry_name: "Timber Corporation Ltd",
            produce_name: "Rosewood",
            permitted_quantity: 200.00,
            issued_quantity: 150.00,
            issue_date: "2024-02-01",
            expiry_date: "2025-11-30",
            status: "ACTIVE"
        },
        {
            permit_id: 3,
            permit_number: "FP/2024/0003",
            industry_name: "Medicinal Plants Extractors",
            produce_name: "Amla",
            permitted_quantity: 2000.00,
            issued_quantity: 1800.00,
            issue_date: "2024-03-10",
            expiry_date: "2024-09-30",
            status: "EXPIRED"
        },
        {
            permit_id: 4,
            permit_number: "FP/2023/0001",
            industry_name: "Bamboo Products Industries",
            produce_name: "Bamboo",
            permitted_quantity: 1000.00,
            issued_quantity: 750.00,
            issue_date: "2023-12-01",
            expiry_date: "2024-08-31",
            status: "EXPIRED"
        },
        {
            permit_id: 5,
            permit_number: "FP/2024/0004",
            industry_name: "Timber Corporation Ltd",
            produce_name: "Sal Wood",
            permitted_quantity: 800.00,
            issued_quantity: 400.00,
            issue_date: "2024-04-15",
            expiry_date: "2025-10-31",
            status: "ACTIVE"
        }
    ]
};

// Data management functions
window.dataManager = {
    // Save data to localStorage
    saveToStorage: function() {
        try {
            const dataToSave = JSON.stringify(window.forestManagementData);
            localStorage.setItem('forestManagementData', dataToSave);
            
            // Also save timestamp
            localStorage.setItem('forestManagementData_timestamp', new Date().toISOString());
            
            console.log('✅ Data saved to localStorage:', dataToSave.length, 'bytes');
            console.log('📊 Forest regions:', window.forestManagementData.forestRegions.length);
            console.log('📋 Permits:', window.forestManagementData.permits.length);
            
            // Verify save was successful
            const verify = localStorage.getItem('forestManagementData');
            if (verify && verify === dataToSave) {
                console.log('✅ Save verification successful');
                return true;
            } else {
                console.error('❌ Save verification failed');
                return false;
            }
        } catch (error) {
            console.error('❌ Failed to save data to localStorage:', error);
            return false;
        }
    },
    
    // Load data from localStorage
    loadFromStorage: function() {
        try {
            const stored = localStorage.getItem('forestManagementData');
            const timestamp = localStorage.getItem('forestManagementData_timestamp');
            
            if (stored) {
                window.forestManagementData = JSON.parse(stored);
                console.log('✅ Data loaded from localStorage:', stored.length, 'bytes');
                
                if (timestamp) {
                    console.log('🕐 Last saved:', new Date(timestamp).toLocaleString());
                }
                
                console.log('📊 Forest regions loaded:', window.forestManagementData.forestRegions.length);
                console.log('📋 Permits loaded:', window.forestManagementData.permits.length);
                
                // Verify data integrity
                if (window.forestManagementData.forestRegions && window.forestManagementData.permits) {
                    console.log('✅ Data integrity check passed');
                    return true;
                } else {
                    console.error('❌ Data integrity check failed');
                    return false;
                }
            } else {
                console.log('ℹ️ No stored data found, using default data');
                return false;
            }
        } catch (error) {
            console.error('❌ Failed to load data from localStorage:', error);
            console.log('🔄 Resetting to default data');
            return false;
        }
    },
    
    // Initialize data (load from storage or use defaults)
    initializeData: function() {
        console.log('🔄 Initializing shared data storage...');
        
        // Try to load from localStorage first
        const hasStoredData = this.loadFromStorage();
        
        if (!hasStoredData) {
            // No stored data, save default data
            console.log('💾 Saving default data to localStorage');
            this.saveToStorage();
        }
        
        // Auto-save every 10 seconds (reduced from 30 for more frequent saves)
        setInterval(() => {
            const saveResult = this.saveToStorage();
            if (!saveResult) {
                console.error('⚠️ Auto-save failed, retrying...');
                setTimeout(() => this.saveToStorage(), 1000);
            }
        }, 10000);
        
        // Save data when page is about to unload
        window.addEventListener('beforeunload', () => {
            console.log('💾 Saving data before page unload...');
            this.saveToStorage();
        });
        
        // Save data when page loses focus (user switches tabs)
        window.addEventListener('blur', () => {
            console.log('💾 Saving data on page blur...');
            this.saveToStorage();
        });
        
        // Save data when page gains focus (user returns to tab)
        window.addEventListener('focus', () => {
            console.log('🔄 Refreshing data on page focus...');
            this.loadFromStorage();
        });
        
        console.log('✅ Shared data storage initialized with enhanced persistence');
    },
    
    // Get forest regions
    getForestRegions: function() {
        return window.forestManagementData.forestRegions || [];
    },
    
    // Get permits
    getPermits: function() {
        return window.forestManagementData.permits || [];
    },
    
    // Add forest region
    addForestRegion: function(region) {
        const regions = this.getForestRegions();
        const newId = Math.max(...regions.map(r => r.region_id), 0) + 1;
        
        const newRegion = {
            region_id: newId,
            region_name: region.region_name,
            area_sq_km: parseFloat(region.area_sq_km),
            forest_type: region.forest_type,
            jurisdiction_officer: region.jurisdiction_officer,
            created_date: new Date().toISOString().split('T')[0]
        };
        
        window.forestManagementData.forestRegions.push(newRegion);
        this.saveToStorage();
        return newRegion;
    },
    
    // Update forest region
    updateForestRegion: function(regionId, updates) {
        const regions = this.getForestRegions();
        const index = regions.findIndex(r => r.region_id === regionId);
        
        if (index !== -1) {
            window.forestManagementData.forestRegions[index] = {
                ...regions[index],
                ...updates
            };
            this.saveToStorage();
            return true;
        }
        return false;
    },
    
    // Delete forest region
    deleteForestRegion: function(regionId) {
        const regions = this.getForestRegions();
        const index = regions.findIndex(r => r.region_id === regionId);
        
        if (index !== -1) {
            window.forestManagementData.forestRegions.splice(index, 1);
            this.saveToStorage();
            return true;
        }
        return false;
    },
    
    // Add permit
    addPermit: function(permit) {
        const permits = this.getPermits();
        const newId = Math.max(...permits.map(p => p.permit_id), 0) + 1;
        
        const newPermit = {
            permit_id: newId,
            permit_number: permit.permit_number,
            industry_name: permit.industry_name,
            produce_name: permit.produce_name,
            permitted_quantity: parseFloat(permit.permitted_quantity),
            issued_quantity: parseFloat(permit.issued_quantity || 0),
            issue_date: permit.issue_date,
            expiry_date: permit.expiry_date,
            status: 'ACTIVE'
        };
        
        window.forestManagementData.permits.push(newPermit);
        this.saveToStorage();
        return newPermit;
    },
    
    // Update permit
    updatePermit: function(permitId, updates) {
        const permits = this.getPermits();
        const index = permits.findIndex(p => p.permit_id === permitId);
        
        if (index !== -1) {
            window.forestManagementData.permits[index] = {
                ...permits[index],
                ...updates
            };
            this.saveToStorage();
            return true;
        }
        return false;
    },
    
    // Delete permit
    deletePermit: function(permitId) {
        const permits = this.getPermits();
        const index = permits.findIndex(p => p.permit_id === permitId);
        
        if (index !== -1) {
            window.forestManagementData.permits.splice(index, 1);
            this.saveToStorage();
            return true;
        }
        return false;
    },
    
    // Update permit statuses based on current date
    updatePermitStatuses: function() {
        const permits = this.getPermits();
        const currentDate = new Date();
        
        permits.forEach(permit => {
            const expiryDate = new Date(permit.expiry_date);
            
            if (expiryDate < currentDate) {
                permit.status = 'EXPIRED';
            } else if (expiryDate <= new Date(currentDate.getTime() + 30 * 24 * 60 * 60 * 1000)) {
                permit.status = 'EXPIRING';
            } else {
                permit.status = 'ACTIVE';
            }
        });
        
        this.saveToStorage();
    },
    
    // Get dashboard statistics
    getDashboardStats: function() {
        const regions = this.getForestRegions();
        const permits = this.getPermits();
        
        // Update permit statuses first
        this.updatePermitStatuses();
        
        const activePermits = permits.filter(p => p.status === 'ACTIVE').length;
        const expiredPermits = permits.filter(p => p.status === 'EXPIRED').length;
        const expiringPermits = permits.filter(p => p.status === 'EXPIRING').length;
        
        return {
            totalRegions: regions.length,
            totalProduce: 10, // Mock data
            totalIndustries: 5, // Mock data
            activePermits: activePermits,
            permitSummary: {
                active: activePermits,
                expired: expiredPermits,
                expiring: expiringPermits
            },
            recentPermits: permits.slice(0, 5).map(p => ({
                permit_number: p.permit_number,
                industry_name: p.industry_name,
                produce_name: p.produce_name,
                status: p.status,
                expiry_date: p.expiry_date
            }))
        };
    }
};

// Initialize data storage immediately when script loads
console.log('🚀 Loading shared data storage...');

// Check if data exists and has correct structure
function validateDataStructure(data) {
    if (!data) return false;
    if (!Array.isArray(data.forestRegions)) return false;
    if (!Array.isArray(data.permits)) return false;
    if (data.forestRegions.length === 0) return false;
    if (data.permits.length === 0) return false;
    return true;
}

// Initialize data immediately (don't wait for DOM)
try {
    console.log('🔍 Checking existing data...');
    console.log('Current forestManagementData:', window.forestManagementData);
    
    // Try to load from localStorage first
    const hasStoredData = window.dataManager.loadFromStorage();
    
    if (!hasStoredData || !validateDataStructure(window.forestManagementData)) {
        console.log('⚠️ No valid stored data found, using defaults');
        // Reset to default data
        window.forestManagementData = {
            forestRegions: [
                {
                    region_id: 1,
                    region_name: "Western Ghats Region",
                    area_sq_km: 12500.00,
                    forest_type: "Tropical Rainforest",
                    jurisdiction_officer: "Rajesh Kumar",
                    created_date: "2024-01-15"
                },
                {
                    region_id: 2,
                    region_name: "Himalayan Foothills",
                    area_sq_km: 8750.00,
                    forest_type: "Temperate Forest",
                    jurisdiction_officer: "Priya Sharma",
                    created_date: "2024-02-01"
                },
                {
                    region_id: 3,
                    region_name: "Central Highlands",
                    area_sq_km: 15200.00,
                    forest_type: "Mixed Deciduous",
                    jurisdiction_officer: "Amit Patel",
                    created_date: "2024-03-10"
                },
                {
                    region_id: 4,
                    region_name: "Coastal Mangrove Belt",
                    area_sq_km: 6800.00,
                    forest_type: "Mangrove Forest",
                    jurisdiction_officer: "Sunita Reddy",
                    created_date: "2024-04-15"
                },
                {
                    region_id: 5,
                    region_name: "Eastern Plains Forest",
                    area_sq_km: 9300.00,
                    forest_type: "Dry Deciduous",
                    jurisdiction_officer: "Vikram Singh",
                    created_date: "2024-05-20"
                }
            ],
            permits: [
                {
                    permit_id: 1,
                    permit_number: "FP/2024/0001",
                    industry_name: "Timber Corporation Ltd",
                    produce_name: "Teak Wood",
                    permitted_quantity: 500.00,
                    issued_quantity: 350.00,
                    issue_date: "2024-01-15",
                    expiry_date: "2025-12-31",
                    status: "ACTIVE"
                },
                {
                    permit_id: 2,
                    permit_number: "FP/2024/0002",
                    industry_name: "Timber Corporation Ltd",
                    produce_name: "Rosewood",
                    permitted_quantity: 200.00,
                    issued_quantity: 150.00,
                    issue_date: "2024-02-01",
                    expiry_date: "2025-11-30",
                    status: "ACTIVE"
                },
                {
                    permit_id: 3,
                    permit_number: "FP/2024/0003",
                    industry_name: "Medicinal Plants Extractors",
                    produce_name: "Amla",
                    permitted_quantity: 2000.00,
                    issued_quantity: 1800.00,
                    issue_date: "2024-03-10",
                    expiry_date: "2024-09-30",
                    status: "EXPIRED"
                },
                {
                    permit_id: 4,
                    permit_number: "FP/2023/0001",
                    industry_name: "Bamboo Products Industries",
                    produce_name: "Bamboo",
                    permitted_quantity: 1000.00,
                    issued_quantity: 750.00,
                    issue_date: "2023-12-01",
                    expiry_date: "2024-08-31",
                    status: "EXPIRED"
                },
                {
                    permit_id: 5,
                    permit_number: "FP/2024/0004",
                    industry_name: "Timber Corporation Ltd",
                    produce_name: "Sal Wood",
                    permitted_quantity: 800.00,
                    issued_quantity: 400.00,
                    issue_date: "2024-04-15",
                    expiry_date: "2025-10-31",
                    status: "ACTIVE"
                }
            ]
        };
        
        console.log('📊 Default data loaded');
        console.log('📊 Forest regions:', window.forestManagementData.forestRegions.length);
        console.log('📋 Permits:', window.forestManagementData.permits.length);
        
        // Save default data to localStorage
        window.dataManager.saveToStorage();
    } else {
        console.log('✅ Valid data loaded from storage');
    }
    
    // Initialize the data manager
    window.dataManager.initializeData();
    
} catch (error) {
    console.error('❌ Error during data initialization:', error);
}

// Also initialize when DOM is ready (for safety)
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DOM loaded, verifying data storage...');
    
    // Double-check data integrity
    if (!validateDataStructure(window.forestManagementData)) {
        console.warn('⚠️ Data validation failed after DOM load, reloading...');
        window.location.reload();
    } else {
        console.log('✅ Data validation passed');
        console.log('📊 Final forest regions count:', window.forestManagementData.forestRegions.length);
        console.log('📋 Final permits count:', window.forestManagementData.permits.length);
    }
});
