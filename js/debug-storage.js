// Debug script for localStorage issues
console.log('🔍 Starting localStorage debugging...');

// Check localStorage availability
function checkLocalStorageSupport() {
    try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        console.log('✅ localStorage is supported');
        return true;
    } catch (e) {
        console.error('❌ localStorage is not supported:', e);
        return false;
    }
}

// Check current storage contents
function debugStorage() {
    console.log('📊 Storage Debug Information:');
    console.log('localStorage length:', localStorage.length);
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key);
        const size = new Blob([value]).size;
        console.log(`🔑 Key: ${key}, Size: ${size} bytes`);
        
        if (key === 'forestManagementData') {
            try {
                const data = JSON.parse(value);
                console.log('📁 Forest regions:', data.forestRegions?.length || 0);
                console.log('📋 Permits:', data.permits?.length || 0);
                console.log('📄 Sample region:', data.forestRegions?.[0]);
            } catch (e) {
                console.error('❌ Failed to parse forestManagementData:', e);
            }
        }
    }
}

// Test save/load cycle
function testSaveLoadCycle() {
    console.log('🔄 Testing save/load cycle...');
    
    // Create test data
    const testData = {
        forestRegions: [
            { region_id: 999, region_name: 'Debug Test Region', area_sq_km: 1234 }
        ],
        permits: []
    };
    
    // Save test data
    try {
        localStorage.setItem('forestManagementData', JSON.stringify(testData));
        console.log('✅ Test data saved');
    } catch (e) {
        console.error('❌ Failed to save test data:', e);
        return false;
    }
    
    // Load test data
    try {
        const loaded = JSON.parse(localStorage.getItem('forestManagementData'));
        if (loaded.forestRegions[0].region_name === 'Debug Test Region') {
            console.log('✅ Test data loaded successfully');
            return true;
        } else {
            console.error('❌ Test data mismatch');
            return false;
        }
    } catch (e) {
        console.error('❌ Failed to load test data:', e);
        return false;
    }
}

// Run all debug tests
function runDebugTests() {
    console.log('🚀 Running localStorage debug tests...');
    
    const support = checkLocalStorageSupport();
    if (!support) {
        console.error('❌ localStorage not supported - cannot proceed');
        return;
    }
    
    debugStorage();
    const cycleTest = testSaveLoadCycle();
    
    console.log('📋 Debug Summary:');
    console.log('localStorage Support:', support ? '✅' : '❌');
    console.log('Save/Load Cycle:', cycleTest ? '✅' : '❌');
    
    // Check if shared data system is working
    if (window.dataManager) {
        console.log('✅ Shared data manager found');
        console.log('Current forest regions:', window.dataManager.getForestRegions().length);
        console.log('Current permits:', window.dataManager.getPermits().length);
    } else {
        console.error('❌ Shared data manager not found');
    }
}

// Auto-run debug tests
setTimeout(runDebugTests, 1000);

// Also run when page is fully loaded
window.addEventListener('load', runDebugTests);
