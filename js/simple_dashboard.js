// Simplified Dashboard JavaScript - Using Shared Data

console.log('Dashboard script loaded');

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Starting dashboard initialization');
    
    // Wait a moment for shared data to load
    setTimeout(() => {
        try {
            updateDashboardUI();
            showSuccess('Dashboard loaded successfully!');
        } catch (error) {
            console.error('Error updating dashboard:', error);
        }
    }, 100);
});

// Update dashboard UI with loaded data
function updateDashboardUI() {
    console.log('Updating dashboard UI...');
    
    try {
        // Get data from shared data manager
        const stats = window.dataManager.getDashboardStats();
        console.log('Dashboard stats:', stats);
        
        // Update statistics cards
        updateStatCard('total-regions', stats.totalRegions);
        updateStatCard('total-produce', stats.totalProduce);
        updateStatCard('total-industries', stats.totalIndustries);
        updateStatCard('active-permits', stats.activePermits);
        
        // Update permit summary
        updatePermitSummary(stats.permitSummary);
        
        // Update recent permits table
        updateRecentPermitsTable(stats.recentPermits);
        
        console.log('Dashboard UI updated successfully');
    } catch (error) {
        console.error('Error in updateDashboardUI:', error);
    }
}

// Update individual stat card with animation
function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value.toLocaleString();
    }
}

// Update permit summary cards
function updatePermitSummary(summary) {
    updateStatCard('active-count', summary.active);
    updateStatCard('expired-count', summary.expired);
    updateStatCard('expiring-count', summary.expiring);
}

// Update recent permits table
function updateRecentPermitsTable(recentPermits) {
    const tbody = document.getElementById('recent-permits');
    
    if (!tbody) {
        console.error('Recent permits table not found');
        return;
    }
    
    if (!recentPermits || recentPermits.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="loading">No recent permits found</td></tr>';
        return;
    }
    
    tbody.innerHTML = recentPermits.map(permit => `
        <tr>
            <td>${permit.permit_number}</td>
            <td>${permit.industry_name}</td>
            <td>${permit.produce_name}</td>
            <td><span class="status-badge status-${permit.status.toLowerCase()}">${permit.status}</span></td>
            <td>${formatDate(permit.expiry_date)}</td>
        </tr>
    `).join('');
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Show success message
function showSuccess(message) {
    showAlert(message, 'success');
}

// Show error message
function showError(message) {
    showAlert(message, 'error');
}

// Show alert message
function showAlert(message, type) {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Insert at the top of main content
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.insertBefore(alert, mainContent.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
}

// Refresh dashboard data
function refreshDashboard() {
    console.log('Refreshing dashboard...');
    // Reload the data
    updateDashboardUI();
    showSuccess('Dashboard refreshed successfully!');
}

// Export dashboard data (for reports)
function exportDashboardData() {
    const stats = window.dataManager.getDashboardStats();
    const data = {
        generated_at: new Date().toISOString(),
        database_type: 'MySQL',
        statistics: {
            total_regions: stats.totalRegions,
            total_produce: stats.totalProduce,
            total_industries: stats.totalIndustries,
            active_permits: stats.activePermits
        },
        permit_summary: stats.permitSummary,
        recent_permits: stats.recentPermits
    };
    
    // Create and download JSON file
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forest_dashboard_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Handle "Issue New Permit" button
function issueNewPermit() {
    // Navigate to permits page
    window.location.href = 'permits.html';
}

// Handle "Add Forest Region" button
function addForestRegion() {
    // Navigate to forest regions page
    window.location.href = 'forest_regions.html';
}

// Handle "Register Produce" button
function registerProduce() {
    alert('Produce registration coming soon!');
}

// Handle "Register Industry" button
function registerIndustry() {
    alert('Industry registration coming soon!');
}

console.log('Dashboard script initialized');
