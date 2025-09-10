// business.js - Business listing, search, actions
// Path: js/business.js

// ===============================
// BUSINESS DATA LOADING
// ===============================

async function loadBusinesses(searchParams = {}) {
    const container = document.getElementById('business-grid');
    if (!container) return;

    container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #7f8c8d;"><div class="loading-spinner" style="margin: 0 auto 20px;"></div>Loading businesses...</div>';

    try {
        const response = await window.apiService.getBusinesses(searchParams);
        
        if (response.success && response.businesses) {
            displayBusinesses(response.businesses);
        } else {
            container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #7f8c8d;"><div style="font-size: 4rem; margin-bottom: 20px;">🏢</div><h3>No businesses found</h3><p>Try adjusting your search criteria</p></div>';
        }
    } catch (error) {
        container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #f44336;"><div style="font-size: 4rem; margin-bottom: 20px;">⚠️</div><h3>Error loading businesses</h3><p>Please check your connection and try again</p></div>';
        console.error('Error loading businesses:', error);
        showNotification('Failed to load businesses', true);
    }
}

function displayBusinesses(businesses) {
    const container = document.getElementById('business-grid');
    if (!container) return;

    if (businesses.length === 0) {
        container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #7f8c8d;"><div style="font-size: 4rem; margin-bottom: 20px;">🏢</div><h3>No businesses found</h3><p>Try adjusting your search criteria</p></div>';
        return;
    }

    container.innerHTML = businesses.map(business => `
        <div class="business-card">
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 15px; font-size: 1.2rem;">
                    ${business.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                    <div style="font-weight: 600; color: #2c3e50; font-size: 1.2rem; margin-bottom: 2px;">${business.name}</div>
                    <div style="color: #7f8c8d; font-size: 0.9rem;">${(business.industry || '').charAt(0).toUpperCase() + (business.industry || '').slice(1)}</div>
                </div>
            </div>
            <div style="margin-bottom: 15px;">
                <div style="display: flex; align-items: center; margin-bottom: 8px; color: #5a6c7d; font-size: 0.95rem;">
                    <span style="margin-right: 8px; width: 16px;">👤</span>
                    <span>${business.owner_name || 'Owner not specified'} ${business.owner_batch ? `(Batch ${business.owner_batch})` : ''}</span>
                </div>
                <div style="display: flex; align-items: center; margin-bottom: 8px; color: #5a6c7d; font-size: 0.95rem;">
                    <span style="margin-right: 8px; width: 16px;">📍</span>
                    <span>${business.location || 'Location not specified'}</span>
                </div>
                <div style="display: flex; align-items: center; margin-bottom: 8px; color: #5a6c7d; font-size: 0.95rem;">
                    <span style="margin-right: 8px; width: 16px;">🌐</span>
                    <span>${business.website || 'No website'}</span>
                </div>
            </div>
            <p style="color: #666; font-size: 0.9rem; margin: 15px 0; line-height: 1.4;">${business.description || 'No description available'}</p>
            <div style="margin-bottom: 15px;">
                <div style="font-weight: 500; color: #2c3e50; margin-bottom: 8px;">Services:</div>
                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                    ${business.services && business.services.length > 0 ? 
                        business.services.map(service => `<span style="background: #e3f2fd; color: #1976d2; padding: 5px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 500;">${service}</span>`).join('') : 
                        '<span style="color: #999; font-size: 0.9rem;">No services listed</span>'
                    }
                </div>
            </div>
            <div style="display: flex; gap: 10px;">
                <button onclick="contactBusiness(${business.id})" class="contact-btn" style="flex: 1;">Contact</button>
                <button onclick="visitBusiness('${business.website || ''}')" class="visit-btn" style="flex: 1;">Visit Website</button>
            </div>
        </div>
    `).join('');
}

// ===============================
// BUSINESS SEARCH FUNCTIONS
// ===============================

async function searchBusinesses() {
    const searchParams = {
        search: document.getElementById('business-search').value.trim(),
        industry: document.getElementById('business-industry-filter').value,
        location: document.getElementById('business-location-filter').value
    };

    Object.keys(searchParams).forEach(key => {
        if (!searchParams[key]) delete searchParams[key];
    });

    await loadBusinesses(searchParams);
}

// ===============================
// BUSINESS ACTION FUNCTIONS
// ===============================

function contactBusiness(businessId) {
    if (!window.currentUser) {
        showNotification('Please login to contact businesses', true);
        return;
    }
    showNotification('Contact request sent!');
}

function visitBusiness(website) {
    if (website && website !== 'No website' && website.trim() !== '') {
        showNotification(`Opening ${website} in new window`);
        // In a real application, this would open the website
        // window.open(website.startsWith('http') ? website : `https://${website}`, '_blank');
    } else {
        showNotification('Website not available', true);
    }
}

// Make functions globally available
window.loadBusinesses = loadBusinesses;
window.displayBusinesses = displayBusinesses;
window.searchBusinesses = searchBusinesses;
window.contactBusiness = contactBusiness;
window.visitBusiness = visitBusiness;


// Enhanced Business Directory JavaScript Functions
// Add these to your existing business.js or create a new section

// Enhanced loadBusinesses function with better UI
async function loadBusinesses(searchParams = {}) {
    const container = document.getElementById('business-grid');
    const searchInfo = document.getElementById('business-search-info');

    // Show loading state
    container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #7f8c8d;">
            <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #667eea; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
            <h3>Loading businesses...</h3>
            <p>Please wait while we fetch the latest business listings</p>
        </div>
    `;

    if (searchInfo) {
        searchInfo.textContent = 'Searching...';
    }

    try {
        const response = await window.apiService.getBusinesses(searchParams);
        
        if (response.success && response.businesses) {
            displayBusinesses(response.businesses, searchParams);
            updateBusinessStats(response.businesses, searchParams);
        } else {
            showEmptyBusinessState();
        }
    } catch (error) {
        console.error('Error loading businesses:', error);
        showBusinessErrorState();
        showNotification('Failed to load businesses. Please try again.', true);
    }
}

// Enhanced displayBusinesses function with better cards
function displayBusinesses(businesses, searchParams = {}) {
    const container = document.getElementById('business-grid');

    if (businesses.length === 0) {
        showEmptyBusinessState();
        return;
    }

    container.innerHTML = businesses.map(business => `
        <div class="business-card">
            <div class="business-header">
                <div class="business-logo">
                    ${business.name.slice(0, 2).toUpperCase()}
                </div>
                <div class="business-info">
                    <h3>${business.name}</h3>
                    <div class="industry">${business.industry || 'General Business'}</div>
                </div>
            </div>
            
            <div class="business-meta">
                <div class="meta-item">
                    <span class="meta-icon">👤</span>
                    <span>${business.owner_name || 'Owner not specified'} ${business.owner_batch ? `(Batch ${business.owner_batch})` : ''}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-icon">📍</span>
                    <span>${business.location || 'Location not specified'}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-icon">🌐</span>
                    <span>${business.website || 'No website'}</span>
                </div>
            </div>
            
            <div class="business-description">
                ${business.description || 'No description available'}
            </div>
            
            <div class="services-section">
                <div class="services-title">Services:</div>
                <div class="services-tags">
                    ${business.services && business.services.length > 0 ? 
                        business.services.slice(0, 4).map(service => `<span class="service-tag">${service}</span>`).join('') : 
                        '<span style="color: #999; font-size: 0.9rem;">No services listed</span>'
                    }
                </div>
            </div>
            
            <div class="business-actions">
                <button onclick="contactBusiness(${business.id}, '${business.name.replace(/'/g, "\\'")}')" class="action-btn contact-btn">
                    Contact
                </button>
                <button onclick="visitBusiness('${business.website || ''}')" 
                        class="action-btn visit-btn" 
                        ${!business.website || business.website === 'No website' ? 'disabled' : ''}>
                    Visit Website
                </button>
            </div>
        </div>
    `).join('');
}

function updateBusinessStats(businesses, searchParams) {
    const searchInfo = document.getElementById('business-search-info');
    const total = businesses.length;
    const hasFilters = Object.keys(searchParams).some(key => searchParams[key]);
    
    const industries = [...new Set(businesses.map(b => b.industry).filter(Boolean))];
    const locations = [...new Set(businesses.map(b => b.location?.split(',')[0]).filter(Boolean))];
    
    if (searchInfo) {
        searchInfo.innerHTML = `
            <strong>${total}</strong> ${total === 1 ? 'business' : 'businesses'} found
            ${hasFilters ? ' (filtered)' : ''}
            • ${industries.length} industries • ${locations.length} locations
        `;
    }
}

function showEmptyBusinessState() {
    const container = document.getElementById('business-grid');
    container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #7f8c8d;">
            <div style="font-size: 4rem; margin-bottom: 20px;">🏢</div>
            <h3>No businesses found</h3>
            <p>Try adjusting your search criteria or check back later for new listings</p>
        </div>
    `;
    
    const searchInfo = document.getElementById('business-search-info');
    if (searchInfo) {
        searchInfo.textContent = 'No results found';
    }
}

function showBusinessErrorState() {
    const container = document.getElementById('business-grid');
    container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #e74c3c;">
            <div style="font-size: 4rem; margin-bottom: 20px;">⚠️</div>
            <h3>Error loading businesses</h3>
            <p>Please check your connection and try again</p>
            <button onclick="loadBusinesses()" class="search-btn" style="margin-top: 15px;">Retry</button>
        </div>
    `;
}

// Enhanced search function
async function searchBusinesses() {
    const searchParams = {
        search: document.getElementById('business-search').value.trim(),
        industry: document.getElementById('business-industry-filter').value,
        location: document.getElementById('business-location-filter').value
    };

    // Remove empty parameters
    Object.keys(searchParams).forEach(key => {
        if (!searchParams[key]) delete searchParams[key];
    });

    await loadBusinesses(searchParams);
}

function clearBusinessSearch() {
    document.getElementById('business-search').value = '';
    document.getElementById('business-industry-filter').value = '';
    document.getElementById('business-location-filter').value = '';
    
    // Remove active state from quick filter buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    loadBusinesses();
}

// Quick filter function
function applyBusinessQuickFilter(filter) {
    // Remove active state from all buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active state to clicked button
    event.target.classList.add('active');
    
    let searchParams = {};
    
    switch(filter) {
        case 'tech':
            searchParams.industry = 'technology';
            document.getElementById('business-industry-filter').value = 'technology';
            break;
        case 'consulting':
            searchParams.industry = 'consulting';
            document.getElementById('business-industry-filter').value = 'consulting';
            break;
        case 'healthcare':
            searchParams.industry = 'healthcare';
            document.getElementById('business-industry-filter').value = 'healthcare';
            break;
        case 'local':
            if (window.currentUser && window.currentUser.location) {
                const userLocation = window.currentUser.location.split(',')[0].trim().toLowerCase();
                searchParams.location = userLocation;
                document.getElementById('business-location-filter').value = userLocation;
            }
            break;
        case 'recent':
            // This would need to be handled by the backend with a date filter
            searchParams.recent = 'true';
            break;
    }
    
    loadBusinesses(searchParams);
}

// Enhanced contact and visit functions
function contactBusiness(businessId, businessName) {
    if (!window.currentUser) {
        showNotification('Please login to contact businesses', true);
        showLoginModal();
        return;
    }
    
    showNotification(`Contact request sent to ${businessName}!`);
    console.log(`Contacting business ${businessId}: ${businessName}`);
    // In a real application, this would open a contact form or send an email
}

function visitBusiness(website) {
    if (website && website !== 'No website' && website.trim() !== '') {
        let url = website;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }
        showNotification(`Opening ${website} in new window`);
        window.open(url, '_blank');
    } else {
        showNotification('Website not available', true);
    }
}

// Stats and export functions (placeholder)
function loadBusinessStats() {
    showNotification('Business statistics feature coming soon!');
}

function exportBusinessList() {
    showNotification('Export feature coming soon!');
}

// Event listeners for enhanced UX
document.addEventListener('DOMContentLoaded', function() {
    const businessSearchInput = document.getElementById('business-search');
    if (businessSearchInput) {
        businessSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchBusinesses();
            }
        });
    }
    
    const industryFilter = document.getElementById('business-industry-filter');
    const locationFilter = document.getElementById('business-location-filter');
    
    if (industryFilter) {
        industryFilter.addEventListener('change', searchBusinesses);
    }
    
    if (locationFilter) {
        locationFilter.addEventListener('change', searchBusinesses);
    }
});

// Initialize businesses when section is shown
function initializeBusinessSection() {
    loadBusinesses();
}

// Make sure to call this when the business section is first shown
if (typeof window.showSectionHandlers === 'undefined') {
    window.showSectionHandlers = {};
}
window.showSectionHandlers.business = initializeBusinessSection;

    