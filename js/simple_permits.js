// Simplified Permits Management JavaScript - Using Shared Data

console.log('Permits script loaded');

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Permits page loaded');
    loadPermits();
    updateStatistics();
});

// Load all permits
function loadPermits() {
    try {
        showLoading();
        const permits = window.dataManager.getPermits();
        updatePermitsTable(permits);
        hideLoading();
    } catch (error) {
        console.error('Error loading permits:', error);
        showError('Failed to load permits: ' + error.message);
    }
}

// Update permits table
function updatePermitsTable(permits) {
    const tbody = document.getElementById('permits-table');
    
    if (!tbody) {
        console.error('Permits table not found');
        return;
    }
    
    if (!permits || permits.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">No permits found</td></tr>';
        return;
    }
    
    tbody.innerHTML = permits.map(permit => `
        <tr>
            <td>${permit.permit_number}</td>
            <td>${permit.industry_name}</td>
            <td>${permit.produce_name}</td>
            <td>${permit.permitted_quantity}</td>
            <td>${permit.issued_quantity}</td>
            <td>${formatDate(permit.issue_date)}</td>
            <td>${formatDate(permit.expiry_date)}</td>
            <td><span class="status-badge status-${permit.status.toLowerCase()}">${permit.status}</span></td>
            <td>
                <button onclick="viewPermit(${permit.permit_id})" class="btn btn-sm btn-info">👁️ View</button>
                <button onclick="editPermit(${permit.permit_id})" class="btn btn-sm btn-warning">✏️ Edit</button>
            </td>
        </tr>
    `).join('');
}

// Update statistics
function updateStatistics() {
    const permits = window.dataManager.getPermits();
    const totalPermits = permits.length;
    const activePermits = permits.filter(p => p.status === 'ACTIVE').length;
    const expiredPermits = permits.filter(p => p.status === 'EXPIRED').length;
    const expiringPermits = permits.filter(p => p.status === 'EXPIRING').length;
    
    // Update UI
    updateStatCard('total-permits', totalPermits);
    updateStatCard('active-permits', activePermits);
    updateStatCard('expired-permits', expiredPermits);
    updateStatCard('expiring-permits', expiringPermits);
}

// View permit details
function viewPermit(permitId) {
    const permits = window.dataManager.getPermits();
    const permit = permits.find(p => p.permit_id === permitId);
    
    if (!permit) {
        showError('Permit not found');
        return;
    }
    
    const details = `
        Permit Number: ${permit.permit_number}
        Industry: ${permit.industry_name}
        Produce: ${permit.produce_name}
        Permitted Quantity: ${permit.permitted_quantity}
        Issued Quantity: ${permit.issued_quantity}
        Issue Date: ${formatDate(permit.issue_date)}
        Expiry Date: ${formatDate(permit.expiry_date)}
        Status: ${permit.status}
        Remaining Quantity: ${permit.permitted_quantity - permit.issued_quantity}
    `;
    
    alert(details);
}

// Edit permit
function editPermit(permitId) {
    const permits = window.dataManager.getPermits();
    const permit = permits.find(p => p.permit_id === permitId);
    
    if (!permit) {
        showError('Permit not found');
        return;
    }
    
    // Create edit form dynamically
    const formHtml = `
        <div id="edit-permit-form" class="form-container" style="display: block;">
            <h3>Edit Permit - ${permit.permit_number}</h3>
            <form onsubmit="handlePermitUpdate(event, ${permitId})">
                <div class="form-row">
                    <div class="form-group">
                        <label>Permit Number</label>
                        <input type="text" class="form-control" value="${permit.permit_number}" readonly>
                    </div>
                    <div class="form-group">
                        <label>Industry</label>
                        <input type="text" class="form-control" value="${permit.industry_name}" readonly>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Produce</label>
                        <input type="text" class="form-control" value="${permit.produce_name}" readonly>
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <select id="edit-status" class="form-control">
                            <option value="ACTIVE" ${permit.status === 'ACTIVE' ? 'selected' : ''}>ACTIVE</option>
                            <option value="EXPIRED" ${permit.status === 'EXPIRED' ? 'selected' : ''}>EXPIRED</option>
                            <option value="EXPIRING" ${permit.status === 'EXPIRING' ? 'selected' : ''}>EXPIRING</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Permitted Quantity</label>
                        <input type="number" id="edit-permitted" class="form-control" value="${permit.permitted_quantity}" step="0.01" min="0">
                    </div>
                    <div class="form-group">
                        <label>Issued Quantity</label>
                        <input type="number" id="edit-issued" class="form-control" value="${permit.issued_quantity}" step="0.01" min="0">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Issue Date</label>
                        <input type="date" id="edit-issue-date" class="form-control" value="${permit.issue_date}">
                    </div>
                    <div class="form-group">
                        <label>Expiry Date</label>
                        <input type="date" id="edit-expiry-date" class="form-control" value="${permit.expiry_date}">
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-success">💾 Save Changes</button>
                    <button type="button" class="btn btn-secondary" onclick="cancelPermitEdit()">❌ Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    // Insert form after the stats section
    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
        statsSection.insertAdjacentHTML('afterend', formHtml);
        // Scroll to form
        document.getElementById('edit-permit-form').scrollIntoView({ behavior: 'smooth' });
    }
}

// Handle permit update
function handlePermitUpdate(event, permitId) {
    event.preventDefault();
    
    try {
        const status = document.getElementById('edit-status').value;
        const permittedQuantity = parseFloat(document.getElementById('edit-permitted').value);
        const issuedQuantity = parseFloat(document.getElementById('edit-issued').value);
        const issueDate = document.getElementById('edit-issue-date').value;
        const expiryDate = document.getElementById('edit-expiry-date').value;
        
        // Validation
        if (issuedQuantity > permittedQuantity) {
            showError('Issued quantity cannot exceed permitted quantity');
            return;
        }
        
        if (new Date(expiryDate) <= new Date(issueDate)) {
            showError('Expiry date must be after issue date');
            return;
        }
        
        // Update permit using shared data manager
        const updates = {
            status: status,
            permitted_quantity: permittedQuantity,
            issued_quantity: issuedQuantity,
            issue_date: issueDate,
            expiry_date: expiryDate
        };
        
        const success = window.dataManager.updatePermit(permitId, updates);
        
        if (success) {
            showSuccess('Permit updated successfully!');
            cancelPermitEdit();
            loadPermits();
            updateStatistics();
        } else {
            throw new Error('Failed to update permit');
        }
        
    } catch (error) {
        console.error('Error updating permit:', error);
        showError('Failed to update permit: ' + error.message);
    }
}

// Cancel permit edit
function cancelPermitEdit() {
    const form = document.getElementById('edit-permit-form');
    if (form) {
        form.remove();
    }
}

// Show add permit form (now functional)
function showAddPermitForm() {
    const formHtml = `
        <div id="add-permit-form" class="form-container" style="display: block;">
            <h3>Issue New Permit</h3>
            <form onsubmit="handlePermitCreate(event)">
                <div class="form-row">
                    <div class="form-group">
                        <label>Permit Number</label>
                        <input type="text" id="new-permit-number" class="form-control" placeholder="FP/2024/####" required>
                    </div>
                    <div class="form-group">
                        <label>Industry</label>
                        <select id="new-industry" class="form-control" required>
                            <option value="">Select Industry</option>
                            <option value="Timber Corporation Ltd">Timber Corporation Ltd</option>
                            <option value="Medicinal Plants Extractors">Medicinal Plants Extractors</option>
                            <option value="Bamboo Products Industries">Bamboo Products Industries</option>
                            <option value="Forest Resin Company">Forest Resin Company</option>
                            <option value="Minor Forest Produce Co">Minor Forest Produce Co</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Produce</label>
                        <select id="new-produce" class="form-control" required>
                            <option value="">Select Produce</option>
                            <option value="Teak Wood">Teak Wood</option>
                            <option value="Rosewood">Rosewood</option>
                            <option value="Sal Wood">Sal Wood</option>
                            <option value="Amla">Amla</option>
                            <option value="Bamboo">Bamboo</option>
                            <option value="Pine Resin">Pine Resin</option>
                            <option value="Mahogany">Mahogany</option>
                            <option value="Neem">Neem</option>
                            <option value="Deodar">Deodar</option>
                            <option value="Oak Wood">Oak Wood</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Permitted Quantity</label>
                        <input type="number" id="new-permitted" class="form-control" step="0.01" min="0" required>
                    </div>
                    <div class="form-group">
                        <label>Issued Quantity</label>
                        <input type="number" id="new-issued" class="form-control" step="0.01" min="0" value="0">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Issue Date</label>
                        <input type="date" id="new-issue-date" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>Expiry Date</label>
                        <input type="date" id="new-expiry-date" class="form-control" required>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-success">📝 Issue Permit</button>
                    <button type="button" class="btn btn-secondary" onclick="cancelAddPermitForm()">❌ Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    // Insert form after the stats section
    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
        statsSection.insertAdjacentHTML('afterend', formHtml);
        // Scroll to form
        document.getElementById('add-permit-form').scrollIntoView({ behavior: 'smooth' });
    }
}

// Cancel add permit form
function cancelAddPermitForm() {
    const form = document.getElementById('add-permit-form');
    if (form) {
        form.remove();
    }
}

// Handle permit creation
function handlePermitCreate(event) {
    event.preventDefault();
    
    try {
        showLoading();
        
        // Validate required fields
        const required = ['new-permit-number', 'new-industry', 'new-produce', 'new-permitted', 'new-issue-date', 'new-expiry-date'];
        for (const field of required) {
            const element = document.getElementById(field);
            if (!element || !element.value.trim()) {
                throw new Error(`Field '${field}' is required`);
            }
        }
        
        // Validate dates
        const issueDate = document.getElementById('new-issue-date').value;
        const expiryDate = document.getElementById('new-expiry-date').value;
        
        if (new Date(expiryDate) <= new Date(issueDate)) {
            throw new Error('Expiry date must be after issue date');
        }
        
        // Validate quantities
        const permittedQuantity = parseFloat(document.getElementById('new-permitted').value);
        const issuedQuantity = parseFloat(document.getElementById('new-issued').value);
        
        if (issuedQuantity > permittedQuantity) {
            throw new Error('Issued quantity cannot exceed permitted quantity');
        }
        
        // Create new permit data
        const permitData = {
            permit_number: document.getElementById('new-permit-number').value.trim(),
            industry_name: document.getElementById('new-industry').options[document.getElementById('new-industry').selectedIndex].text,
            produce_name: document.getElementById('new-produce').options[document.getElementById('new-produce').selectedIndex].text,
            permitted_quantity: permittedQuantity,
            issued_quantity: issuedQuantity,
            issue_date: issueDate,
            expiry_date: expiryDate
        };
        
        // Add permit using shared data manager
        const newPermit = window.dataManager.addPermit(permitData);
        
        showSuccess('Permit issued successfully!');
        cancelAddPermitForm();
        loadPermits();
        updateStatistics();
        
    } catch (error) {
        console.error('Error creating permit:', error);
        showError('Failed to issue permit: ' + error.message);
    } finally {
        setTimeout(hideLoading, 1000);
    }
}

// Refresh permits
function refreshPermits() {
    loadPermits();
    updateStatistics();
    showSuccess('Permits refreshed successfully!');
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

function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value.toLocaleString();
    }
}

function showLoading() {
    const tbody = document.getElementById('permits-table');
    if (tbody) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">Loading permits...</td></tr>';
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

console.log('Permits script initialized');
