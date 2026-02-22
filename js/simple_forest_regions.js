// Simplified Forest Regions Management JavaScript - Using Shared Data

console.log('Forest regions script loaded');

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Forest regions page loaded');
    loadForestRegions();
});

// Load all forest regions
function loadForestRegions() {
    try {
        showLoading();
        const regions = window.dataManager.getForestRegions();
        updateRegionsTable(regions);
        hideLoading();
    } catch (error) {
        console.error('Error loading forest regions:', error);
        showError('Failed to load forest regions: ' + error.message);
    }
}

// Update regions table
function updateRegionsTable(regions) {
    const tbody = document.getElementById('regions-table');
    
    if (!tbody) {
        console.error('Regions table not found');
        return;
    }
    
    if (!regions || regions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No forest regions found</td></tr>';
        return;
    }
    
    tbody.innerHTML = regions.map(region => `
        <tr>
            <td>${region.region_id}</td>
            <td>${region.region_name}</td>
            <td>${region.area_sq_km.toLocaleString()}</td>
            <td>${region.forest_type}</td>
            <td>${region.jurisdiction_officer}</td>
            <td>${formatDate(region.created_date)}</td>
            <td>
                <button onclick="editRegion(${region.region_id})" class="btn btn-sm btn-warning">✏️ Edit</button>
                <button onclick="deleteRegion(${region.region_id})" class="btn btn-sm btn-danger">🗑️ Delete</button>
            </td>
        </tr>
    `).join('');
}

// Show add region form
function showAddRegionForm() {
    // Clear the form
    document.getElementById('region_id').value = '';
    document.getElementById('region_name').value = '';
    document.getElementById('area_sq_km').value = '';
    document.getElementById('forest_type').value = '';
    document.getElementById('jurisdiction_officer').value = '';
    
    // Update form title
    document.getElementById('form-title').textContent = 'Add New Forest Region';
    
    // Show the form
    document.getElementById('region-form').style.display = 'block';
    
    // Scroll to form
    document.getElementById('region-form').scrollIntoView({ behavior: 'smooth' });
}

// Edit region
function editRegion(regionId) {
    const regions = window.dataManager.getForestRegions();
    const region = regions.find(r => r.region_id === regionId);
    
    if (!region) {
        showError('Forest region not found');
        return;
    }
    
    // Fill the form with region data
    document.getElementById('region_id').value = region.region_id;
    document.getElementById('region_name').value = region.region_name;
    document.getElementById('area_sq_km').value = region.area_sq_km;
    document.getElementById('forest_type').value = region.forest_type;
    document.getElementById('jurisdiction_officer').value = region.jurisdiction_officer;
    
    // Update form title
    document.getElementById('form-title').textContent = 'Edit Forest Region';
    
    // Show the form
    document.getElementById('region-form').style.display = 'block';
    
    // Scroll to form
    document.getElementById('region-form').scrollIntoView({ behavior: 'smooth' });
}

// Handle region submission (both add and edit)
function handleRegionSubmit(event) {
    event.preventDefault();
    
    try {
        showLoading();
        
        const regionId = document.getElementById('region_id').value;
        const regionData = {
            region_name: document.getElementById('region_name').value.trim(),
            area_sq_km: parseFloat(document.getElementById('area_sq_km').value),
            forest_type: document.getElementById('forest_type').value,
            jurisdiction_officer: document.getElementById('jurisdiction_officer').value.trim()
        };
        
        // Validation
        if (!regionData.region_name || !regionData.forest_type || !regionData.jurisdiction_officer) {
            throw new Error('All fields are required');
        }
        
        if (regionData.area_sq_km <= 0) {
            throw new Error('Area must be greater than 0');
        }
        
        let success;
        if (regionId) {
            // Update existing region
            success = window.dataManager.updateForestRegion(parseInt(regionId), regionData);
            if (success) {
                showSuccess('Forest region updated successfully!');
            } else {
                throw new Error('Failed to update forest region');
            }
        } else {
            // Add new region
            const newRegion = window.dataManager.addForestRegion(regionData);
            showSuccess('Forest region added successfully!');
        }
        
        hideRegionForm();
        loadForestRegions();
        
    } catch (error) {
        console.error('Error saving forest region:', error);
        showError('Failed to save forest region: ' + error.message);
    } finally {
        setTimeout(hideLoading, 1000);
    }
}

// Delete region
function deleteRegion(regionId) {
    if (confirm('Are you sure you want to delete this forest region?')) {
        try {
            showLoading();
            
            // Delete region using shared data manager
            const success = window.dataManager.deleteForestRegion(regionId);
            
            if (success) {
                showSuccess('Forest region deleted successfully!');
                loadForestRegions();
            } else {
                throw new Error('Failed to delete forest region');
            }
            
        } catch (error) {
            console.error('Error deleting forest region:', error);
            showError('Failed to delete forest region: ' + error.message);
        } finally {
            setTimeout(hideLoading, 1000);
        }
    }
}

// Hide region form
function hideRegionForm() {
    const form = document.getElementById('region-form');
    if (form) {
        form.remove();
    }
}

// Search regions
function searchRegions() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();
    
    try {
        const regions = window.dataManager.getForestRegions();
        
        if (!searchTerm) {
            updateRegionsTable(regions);
            return;
        }
        
        const filteredRegions = regions.filter(region => 
            region.region_name.toLowerCase().includes(searchTerm) ||
            region.forest_type.toLowerCase().includes(searchTerm) ||
            region.jurisdiction_officer.toLowerCase().includes(searchTerm)
        );
        
        updateRegionsTable(filteredRegions);
        
        if (filteredRegions.length === 0) {
            showInfo('No forest regions found matching your search criteria.');
        }
        
    } catch (error) {
        console.error('Error searching forest regions:', error);
        showError('Failed to search forest regions: ' + error.message);
    }
}

// Clear search
function clearSearch() {
    document.getElementById('search-input').value = '';
    loadForestRegions();
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showLoading() {
    const tbody = document.getElementById('regions-table');
    if (tbody) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">Loading forest regions...</td></tr>';
    }
}

function hideLoading() {
    // Loading is hidden when data is displayed
}

function showSuccess(message) {
    showAlert(message, 'success');
}

function showError(message) {
    showAlert(message, 'error');
}

function showInfo(message) {
    showAlert(message, 'info');
}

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
    const alertContainer = document.getElementById('alert-container');
    if (alertContainer) {
        alertContainer.appendChild(alert);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
}

console.log('Forest regions script initialized');
