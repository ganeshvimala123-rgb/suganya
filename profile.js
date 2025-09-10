
// profile.js - PERFECT: Profile system with ZERO errors and bulletproof token handling
// Path: js/profile.js

function showProfileTab(tabName) {
    document.querySelectorAll('.profile-tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.profile-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.getElementById(tabName + '-tab').classList.add('active');
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

// ===============================
// PROFILE COMPLETENESS TRACKING
// ===============================

function calculateProfileCompleteness() {
    const fields = {
        'profile-name': 5,
        'profile-email': 5,
        'profile-batch': 5,
        'profile-bio': 10,
        'profile-location': 5,
        'profile-position': 15,
        'profile-company': 15,
        'profile-industry': 10,
        'profile-experience': 10,
        'profile-phone': 7,
        'profile-linkedin': 7,
        'profile-website': 6
    };
    
    let totalScore = 0;
    let maxScore = Object.values(fields).reduce((sum, score) => sum + score, 0);
    
    Object.entries(fields).forEach(([fieldId, score]) => {
        const element = document.getElementById(fieldId);
        if (element && element.value && element.value.trim()) {
            totalScore += score;
        }
    });
    
    const percentage = Math.round((totalScore / maxScore) * 100);
    updateCompletenessBar(percentage);
    return percentage;
}

function updateCompletenessBar(percentage) {
    const bar = document.getElementById('completeness-bar');
    const text = document.getElementById('completeness-text');
    
    if (bar && text) {
        bar.style.width = percentage + '%';
        text.textContent = percentage + '% Complete';
        
        bar.className = 'completeness-fill';
        if (percentage < 30) {
            bar.classList.add('low');
        } else if (percentage < 60) {
            bar.classList.add('medium');
        } else if (percentage < 90) {
            bar.classList.add('high');
        } else {
            bar.classList.add('complete');
        }
    }
}

// ===============================
// FIXED: FORM VALIDATION (The bug was HERE!)
// ===============================

function validateProfileField(fieldId, value) {
    const field = document.getElementById(fieldId);
    if (!field) return true;
    
    let isValid = true;
    let errorMessage = '';
    
    try {
        switch (fieldId) {
            case 'profile-email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                isValid = emailRegex.test(value);
                errorMessage = 'Please enter a valid email address';
                break;
                
            case 'profile-phone':
                if (value) {
                    const phoneRegex = /^[\+]?[(]?[\d\s\-\(\)\.]{10,}$/;
                    isValid = phoneRegex.test(value);
                    errorMessage = 'Please enter a valid phone number';
                }
                break;
                
            case 'profile-linkedin':
                if (value) {
                    const linkedinRegex = /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w\-]+\/?$/;
                    isValid = linkedinRegex.test(value);
                    errorMessage = 'Please enter a valid LinkedIn URL';
                }
                break;
                
            case 'profile-website':
                if (value) {
                    // FIXED: This was the bug - using linkedinRegex instead of urlRegex
                    const urlRegex = /^https?:\/\/.+\..+$/;
                    isValid = urlRegex.test(value);
                    errorMessage = 'Please enter a valid website URL';
                }
                break;
                
            case 'profile-batch':
                if (value) {
                    const year = parseInt(value);
                    const currentYear = new Date().getFullYear();
                    isValid = year >= 1950 && year <= currentYear;
                    errorMessage = 'Please enter a valid graduation year';
                }
                break;
                
            default:
                isValid = true;
                break;
        }
        
        updateFieldValidation(fieldId, isValid, errorMessage);
        return isValid;
        
    } catch (validationError) {
        console.error(`[PROFILE] Validation error for ${fieldId}:`, validationError);
        updateFieldValidation(fieldId, false, 'Validation error');
        return false;
    }
}

function updateFieldValidation(fieldId, isValid, errorMessage) {
    try {
        const field = document.getElementById(fieldId);
        if (!field) return;
        
        const formGroup = field.closest('.form-group');
        if (!formGroup) return;
        
        formGroup.classList.remove('success', 'error');
        const existingError = formGroup.querySelector('.field-error');
        const existingSuccess = formGroup.querySelector('.field-success');
        
        if (existingError) existingError.remove();
        if (existingSuccess) existingSuccess.remove();
        
        if (field.value && field.value.trim()) {
            if (isValid) {
                formGroup.classList.add('success');
                const successMsg = document.createElement('div');
                successMsg.className = 'field-success';
                successMsg.textContent = 'Valid';
                formGroup.appendChild(successMsg);
            } else {
                formGroup.classList.add('error');
                const errorDiv = document.createElement('div');
                errorDiv.className = 'field-error';
                errorDiv.textContent = errorMessage;
                formGroup.appendChild(errorDiv);
            }
        }
    } catch (error) {
        console.error(`[PROFILE] Field validation update error for ${fieldId}:`, error);
    }
}

// ===============================
// BULLETPROOF PROFILE UPDATE - NO AUTO LOGOUT
// ===============================

async function updateProfile() {
    console.log('[PROFILE] Starting BULLETPROOF profile update...');
    
    const saveBtn = document.querySelector('.save-profile-btn');
    if (!saveBtn) {
        console.error('[PROFILE] Save button not found');
        showNotification('Save button not found', true);
        return;
    }
    
    const originalText = saveBtn.innerHTML;
    
    // Show loading state
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<div class="loading-spinner"></div>Saving...';

    try {
        // STEP 1: Check if we have the basic requirements
        if (!window.apiService) {
            throw new Error('API service not available');
        }
        
        // STEP 2: Get the most current token available
        const currentToken = window.authToken || 
                           window.loadTokenFromMemory?.() || 
                           (window.apiService && window.apiService.token);
        
        console.log('[PROFILE] Token check:', currentToken ? 'Found' : 'Missing');
        
        if (!currentToken) {
            showNotification('No authentication token found. Please login again.', true);
            return;
        }
        
        // STEP 3: Ensure API service has the token
        window.apiService.setToken(currentToken);
        
        // STEP 4: Validate all form fields
        const validationResult = validateAllFields();
        if (!validationResult.isValid) {
            showNotification(validationResult.message, true);
            return;
        }

        // STEP 5: Collect clean form data
        const profileData = collectProfileData();
        console.log('[PROFILE] Collected profile data:', profileData);

        // STEP 6: Make the API call
        console.log('[PROFILE] Making API call to update profile...');
        const response = await window.apiService.updateProfile(profileData);
        
        if (response && response.success) {
            console.log('[PROFILE] Update successful:', response);
            handleSuccessfulUpdate(response);
        } else {
            console.error('[PROFILE] Update failed:', response);
            showNotification(response?.message || 'Profile update failed', true);
        }
        
    } catch (error) {
        console.error('[PROFILE] Profile update error:', error);
        
        // FIXED: Handle errors without auto-logout
        if (error.message.includes('No authentication token') || 
            error.message.includes('Authentication failed') ||
            error.message.includes('Session expired')) {
            showNotification('Your session has expired. Please login again.', true);
        } else if (error.message.includes('connect') || 
                  error.message.includes('fetch') || 
                  error.message.includes('Network')) {
            showNotification('Connection error. Please check your internet connection.', true);
        } else if (error.message.includes('timeout')) {
            showNotification('Request timed out. Please try again.', true);
        } else if (error.message.includes('Server error') || 
                  error.message.includes('500')) {
            showNotification('Server error. Please try again in a moment.', true);
        } else {
            // Show the actual error message if it's helpful
            const errorMsg = error.message || 'Update failed. Please try again.';
            showNotification(errorMsg, true);
        }
        
    } finally {
        // Always restore button state
        saveBtn.disabled = false;
        saveBtn.innerHTML = originalText;
    }
}

// ===============================
// VALIDATION HELPERS
// ===============================

function validateAllFields() {
    const requiredFields = ['profile-name', 'profile-email', 'profile-position', 'profile-company', 'profile-industry'];
    let hasErrors = false;
    let errorMessages = [];

    // Check required fields
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field || !field.value || !field.value.trim()) {
            updateFieldValidation(fieldId, false, 'This field is required');
            hasErrors = true;
            const fieldName = fieldId.replace('profile-', '').replace('-', ' ');
            errorMessages.push(`${fieldName} is required`);
        }
    }

    // Validate field formats for fields that have values
    const fieldsToValidate = ['profile-email', 'profile-phone', 'profile-linkedin', 'profile-website', 'profile-batch'];
    for (const fieldId of fieldsToValidate) {
        const field = document.getElementById(fieldId);
        if (field && field.value && field.value.trim()) {
            const isValid = validateProfileField(fieldId, field.value.trim());
            if (!isValid) {
                hasErrors = true;
                const fieldName = fieldId.replace('profile-', '').replace('-', ' ');
                errorMessages.push(`Invalid ${fieldName} format`);
            }
        }
    }

    return {
        isValid: !hasErrors,
        message: hasErrors ? 'Please fix these errors: ' + errorMessages.join(', ') : null
    };
}

function collectProfileData() {
    const profileData = {};
    
    // Collect all profile fields safely
    const fieldMappings = {
        'profile-name': 'full_name',
        'profile-email': 'email',
        'profile-position': 'position',
        'profile-company': 'company',
        'profile-industry': 'industry',
        'profile-location': 'location',
        'profile-bio': 'bio',
        'profile-phone': 'phone',
        'profile-linkedin': 'linkedin',
        'profile-website': 'website',
        'profile-experience': 'experience'
    };
    
    Object.entries(fieldMappings).forEach(([fieldId, apiField]) => {
        const element = document.getElementById(fieldId);
        if (element) {
            let value = element.value ? element.value.trim() : '';
            
            // Convert empty strings to null for optional fields
            const optionalFields = ['location', 'bio', 'phone', 'linkedin', 'website', 'experience'];
            if (optionalFields.includes(apiField) && !value) {
                value = null;
            }
            
            profileData[apiField] = value;
        }
    });
    
    // Handle batch year separately with proper type conversion
    const batchElement = document.getElementById('profile-batch');
    if (batchElement && batchElement.value && batchElement.value.trim()) {
        const batchValue = parseInt(batchElement.value.trim());
        if (!isNaN(batchValue)) {
            profileData.batch_year = batchValue;
        }
    }
    
    console.log('[PROFILE] Collected profile data:', profileData);
    return profileData;
}

function handleSuccessfulUpdate(response) {
    console.log('[PROFILE] Handling successful update...');
    
    try {
        // Update current user with new data
        if (response.user) {
            window.currentUser = response.user;
            
            // Save to memory storage
            if (window.saveUserToMemory) {
                window.saveUserToMemory(response.user);
                console.log('[PROFILE] User data saved to memory');
            }
        }
        
        // Update all UI displays
        if (window.updateUserInterface) {
            window.updateUserInterface();
        }
        
        // Update profile interface with fresh data
        updateProfileInterface();
        
        // Calculate new completeness
        const completeness = calculateProfileCompleteness();
        
        showNotification(`Profile updated successfully! (${completeness}% complete)`);
        
    } catch (error) {
        console.error('[PROFILE] Error in success handler:', error);
        showNotification('Profile updated, but interface update failed. Please refresh.');
    }
}

// ===============================
// CHARACTER COUNTING
// ===============================

function setupCharacterCounters() {
    const bioTextarea = document.getElementById('profile-bio');
    const charCounter = document.getElementById('bio-char-count');
    
    if (bioTextarea && charCounter) {
        bioTextarea.addEventListener('input', function() {
            try {
                const currentLength = this.value.length;
                charCounter.textContent = currentLength;
                
                const counterContainer = charCounter.parentElement;
                if (counterContainer) {
                    counterContainer.className = 'char-counter';
                    
                    if (currentLength > 450) {
                        counterContainer.classList.add('danger');
                    } else if (currentLength > 400) {
                        counterContainer.classList.add('warning');
                    }
                }
            } catch (error) {
                console.error('[PROFILE] Character counter error:', error);
            }
        });
        
        // Trigger initial count
        const event = new Event('input');
        bioTextarea.dispatchEvent(event);
    }
}

// ===============================
// BULLETPROOF PROFILE INTERFACE UPDATE
// ===============================

function updateProfileInterface() {
    console.log('[PROFILE] Updating profile interface...');
    
    try {
        // Get user data from multiple sources
        let user = window.currentUser || 
                   window.loadUserFromMemory?.() ||
                   {};
        
        console.log('[PROFILE] User data available:', user.username || 'no username');
        
        // Update profile header safely
        updateProfileHeader(user);
        
        // Update all form fields safely
        updateProfileFormFields(user);
        
        // Calculate profile completeness after form is populated
        setTimeout(() => {
            try {
                calculateProfileCompleteness();
            } catch (completenessError) {
                console.warn('[PROFILE] Completeness calculation failed:', completenessError);
            }
        }, 200);
        
        console.log('[PROFILE] Profile interface updated successfully');
        
    } catch (error) {
        console.error('[PROFILE] Profile interface update failed:', error);
    }
}

function updateProfileHeader(user) {
    try {
        const headerName = document.getElementById('profile-header-name');
        const headerPosition = document.getElementById('profile-header-position');
        const avatar = document.getElementById('profile-avatar');
        
        if (headerName) {
            headerName.textContent = user.full_name || user.username || 'Alumni Network';
        }
        
        if (headerPosition) {
            const position = user.position || 'Professional';
            const company = user.company || 'Company';
            headerPosition.textContent = `${position} at ${company}`;
        }
        
        if (avatar) {
            const name = user.full_name || user.username || 'AN';
            const initials = name.slice(0, 2).toUpperCase();
            avatar.textContent = initials;
        }
    } catch (error) {
        console.warn('[PROFILE] Header update failed:', error);
    }
}

function updateProfileFormFields(user) {
    const profileFields = [
        { id: 'profile-name', value: user.full_name || '' },
        { id: 'profile-email', value: user.email || '' },
        { id: 'profile-position', value: user.position || '' },
        { id: 'profile-company', value: user.company || '' },
        { id: 'profile-batch', value: user.batch_year || '' },
        { id: 'profile-location', value: user.location || '' },
        { id: 'profile-bio', value: user.bio || '' },
        { id: 'profile-industry', value: user.industry || '' },
        { id: 'profile-phone', value: user.phone || '' },
        { id: 'profile-linkedin', value: user.linkedin || '' },
        { id: 'profile-website', value: user.website || '' },
        { id: 'profile-experience', value: user.experience || '' },
        { id: 'profile-chapter', value: user.chapter || '' }
    ];
    
    profileFields.forEach(({ id, value }) => {
        try {
            const element = document.getElementById(id);
            if (element) {
                element.value = value;
                
                // Trigger input event for bio to update character count
                if (id === 'profile-bio') {
                    const event = new Event('input');
                    element.dispatchEvent(event);
                }
            }
        } catch (fieldError) {
            console.warn(`[PROFILE] Failed to update field ${id}:`, fieldError);
        }
    });
}

// ===============================
// ENHANCED DASHBOARD DATA LOADING
// ===============================

async function loadDashboardData() {
    console.log('[DASHBOARD] Loading dashboard data...');
    
    const sections = [
        { name: 'jobs', containerId: 'dashboard-jobs', apiCall: 'getJobs' },
        { name: 'alumni', containerId: 'dashboard-alumni', apiCall: 'getAlumni' },
        { name: 'events', containerId: 'dashboard-events', apiCall: 'getEvents' }
    ];
    
    for (const section of sections) {
        try {
            await loadDashboardSection(section);
        } catch (error) {
            console.log(`[DASHBOARD] ${section.name} loading failed:`, error.message);
            showDashboardError(section.containerId, `${section.name} temporarily unavailable`);
        }
    }
    
    console.log('[DASHBOARD] Dashboard data loading completed');
}

async function loadDashboardSection(section) {
    if (!window.apiService || !window.apiService[section.apiCall]) {
        throw new Error(`API method ${section.apiCall} not available`);
    }
    
    const response = await window.apiService[section.apiCall]({ limit: 3 });
    
    if (response && response.success && response[section.name]) {
        const container = document.getElementById(section.containerId);
        if (container) {
            container.innerHTML = generateDashboardContent(section.name, response[section.name].slice(0, 2));
        }
    }
}

function generateDashboardContent(type, items) {
    if (!items || items.length === 0) {
        return `<div style="color: #7f8c8d; text-align: center; padding: 20px;">No ${type} available</div>`;
    }
    
    switch (type) {
        case 'jobs':
            return items.map(job => `
                <div style="padding: 15px; background: #f8fafc; border-radius: 10px; margin-bottom: 10px; cursor: pointer;" onclick="showSection('jobs')">
                    <div style="font-weight: 600; color: #2c3e50; margin-bottom: 5px;">${job.title || 'Job Title'}</div>
                    <div style="color: #4fc3f7; font-size: 0.9rem;">${job.company || 'Company'}</div>
                    <div style="color: #7f8c8d; font-size: 0.8rem; margin-top: 5px;">${job.location || 'Remote'} • ${job.salary_range || 'Competitive'}</div>
                </div>
            `).join('');
            
        case 'alumni':
            return items.map(alum => `
                <div style="display: flex; align-items: center; padding: 15px; background: #f8fafc; border-radius: 10px; margin-bottom: 10px; cursor: pointer;" onclick="showSection('alumni')">
                    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 15px; font-size: 0.9rem;">
                        ${(alum.full_name || alum.username || 'A').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <div style="font-weight: 600; color: #2c3e50; font-size: 0.9rem;">${alum.full_name || alum.username || 'Alumni'}</div>
                        <div style="color: #7f8c8d; font-size: 0.8rem;">${alum.position || 'Professional'} • Batch ${alum.batch_year || 'Unknown'}</div>
                    </div>
                </div>
            `).join('');
            
        case 'events':
            return items.map(event => {
                const eventDate = new Date(event.event_date);
                const day = eventDate.getDate();
                const month = eventDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                
                return `
                    <div style="display: flex; align-items: center; padding: 15px; background: #f8fafc; border-radius: 10px; margin-bottom: 10px; cursor: pointer;" onclick="showSection('events')">
                        <div style="background: #4fc3f7; color: white; padding: 10px; border-radius: 8px; text-align: center; margin-right: 15px; min-width: 50px;">
                            <span style="font-size: 1.2rem; font-weight: bold; display: block;">${day}</span>
                            <span style="font-size: 0.7rem;">${month}</span>
                        </div>
                        <div>
                            <div style="font-weight: 600; color: #2c3e50; font-size: 0.9rem; margin-bottom: 2px;">${event.title || 'Event'}</div>
                            <div style="color: #7f8c8d; font-size: 0.8rem;">${event.location || 'Virtual Event'}</div>
                        </div>
                    </div>
                `;
            }).join('');
            
        default:
            return `<div style="color: #7f8c8d; text-align: center; padding: 20px;">No data available</div>`;
    }
}

function showDashboardError(containerId, message) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `<div style="color: #7f8c8d; text-align: center; padding: 20px;">${message}</div>`;
    }
}

// ===============================
// EVENT LISTENERS SETUP
// ===============================

function setupProfileEventListeners() {
    console.log('[PROFILE] Setting up event listeners...');
    
    try {
        setupCharacterCounters();
        
        const fieldsToValidate = [
            'profile-name', 'profile-email', 'profile-phone', 
            'profile-linkedin', 'profile-website', 'profile-batch'
        ];
        
        fieldsToValidate.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                // Validate on blur (when user leaves field)
                field.addEventListener('blur', function() {
                    if (this.value && this.value.trim()) {
                        validateProfileField(fieldId, this.value.trim());
                    }
                });
                
                // Update completeness on input with debounce
                field.addEventListener('input', debounce(() => {
                    calculateProfileCompleteness();
                }, 500));
            }
        });
        
        // Add completeness calculation to all other profile fields
        const allProfileFields = document.querySelectorAll('[id^="profile-"]');
        allProfileFields.forEach(field => {
            if (!fieldsToValidate.includes(field.id)) {
                field.addEventListener('input', debounce(() => {
                    calculateProfileCompleteness();
                }, 500));
            }
        });
        
        console.log('[PROFILE] Event listeners setup complete');
        
    } catch (error) {
        console.warn('[PROFILE] Event listener setup failed:', error);
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===============================
// INITIALIZATION
// ===============================

// Initialize profile event listeners when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('[PROFILE] DOM loaded, setting up profile system...');
    
    setTimeout(() => {
        try {
            setupProfileEventListeners();
            console.log('[PROFILE] Profile system initialized successfully');
        } catch (error) {
            console.error('[PROFILE] Profile system initialization failed:', error);
        }
    }, 1000);
});

// ===============================
// GLOBAL EXPORTS
// ===============================

window.updateProfile = updateProfile;
window.loadDashboardData = loadDashboardData;
window.showProfileTab = showProfileTab;
window.calculateProfileCompleteness = calculateProfileCompleteness;
window.updateProfileInterface = updateProfileInterface;

console.log('[PROFILE] PERFECT Profile module loaded successfully!');