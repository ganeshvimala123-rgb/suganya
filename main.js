// // main.js - FIXED: Removed problematic handleAuthError override that was causing automatic logout
// // Path: js/main.js

// window.currentUser = null;
// window.authToken = null;

// const API_BASE_URL = 'http://127.0.0.1:5000/api';

// // ===============================
// // STORAGE MANAGEMENT (In-Memory)
// // ===============================
// let inMemoryToken = null;
// let inMemoryUser = null;

// function saveTokenToMemory(token) {
//     inMemoryToken = token;
//     window.authToken = token;
//     console.log('[STORAGE] Token saved to memory');
// }

// function loadTokenFromMemory() {
//     return inMemoryToken;
// }

// function saveUserToMemory(user) {
//     inMemoryUser = user;
//     window.currentUser = user;
//     console.log('[STORAGE] User saved to memory');
// }

// function loadUserFromMemory() {
//     return inMemoryUser;
// }

// function clearStoredData() {
//     inMemoryToken = null;
//     inMemoryUser = null;
//     window.authToken = null;
//     window.currentUser = null;
//     console.log('[STORAGE] All stored data cleared');
// }

// // ===============================
// // API SERVICE CONFIGURATION
// // ===============================
// function initializeApiService() {
//     if (window.apiService) {
//         window.apiService.baseURL = API_BASE_URL;
//         console.log('[API] Service configured with base URL:', API_BASE_URL);
//     } else {
//         console.error('[API] Service not found during initialization');
//     }
// }

// // ===============================
// // ENHANCED AUTHENTICATION HANDLERS
// // ===============================
// async function enhancedHandleLogin() {
//     const username = document.getElementById('login-username').value.trim();
//     const password = document.getElementById('login-password').value;

//     if (!username || !password) {
//         showError('login-error', 'Please fill in all fields.');
//         return;
//     }

//     showLoading('login-btn');
//     clearError('login-error');

//     try {
//         console.log('[AUTH] Attempting login for:', username);
//         const response = await window.apiService.login({ username, password });
        
//         if (response.success && response.token && response.user) {
//             console.log('[AUTH] Login successful, storing session data...');
            
//             saveTokenToMemory(response.token);
//             saveUserToMemory(response.user);
//             window.apiService.setToken(response.token);
            
//             closeModal('login-modal');
//             showNotification('Login successful!');
//             showDashboard();
//         } else {
//             showError('login-error', response.message || 'Login failed');
//         }
//     } catch (error) {
//         console.error('[AUTH] Login error:', error);
//         let errorMessage = 'Login failed. ';
        
//         if (error.message.includes('connect')) {
//             errorMessage += 'Cannot connect to server. Please ensure the backend is running.';
//         } else {
//             errorMessage += error.message || 'Please check your credentials and try again.';
//         }
        
//         showError('login-error', errorMessage);
//     } finally {
//         hideLoading('login-btn', 'Login');
//     }
// }

// async function enhancedHandleRegister() {
//     const formData = {
//         username: document.getElementById('register-username').value.trim(),
//         email: document.getElementById('register-email').value.trim(),
//         password: document.getElementById('register-password').value,
//         confirmPassword: document.getElementById('register-confirm-password').value,
//         batch: document.getElementById('register-batch').value,
//         chapter: document.getElementById('register-chapter').value,
//         position: document.getElementById('register-position').value.trim(),
//         company: document.getElementById('register-company').value.trim(),
//         industry: document.getElementById('register-industry').value
//     };

//     console.log('[AUTH] Registration attempt for:', formData.username);

//     const requiredFields = ['username', 'email', 'password', 'confirmPassword', 'batch', 'position', 'company', 'industry', 'chapter'];
//     for (const field of requiredFields) {
//         if (!formData[field]) {
//             showError('register-error', 'Please fill in all fields.');
//             return;
//         }
//     }

//     if (formData.password !== formData.confirmPassword) {
//         showError('register-error', 'Passwords do not match.');
//         return;
//     }

//     if (window.validatePasswordStrength) {
//         const passwordValidation = window.validatePasswordStrength(formData.password);
//         if (passwordValidation.metCount < 5) {
//             showError('register-error', 'Password must meet all security requirements.');
//             return;
//         }
//     }

//     showLoading('register-btn');
//     clearError('register-error');

//     try {
//         const response = await window.apiService.register(formData);
        
//         if (response.success && response.token && response.user) {
//             console.log('[AUTH] Registration successful, storing session data...');
            
//             saveTokenToMemory(response.token);
//             saveUserToMemory(response.user);
//             window.apiService.setToken(response.token);
            
//             showSuccess('register-success', 'Registration successful!');
            
//             setTimeout(() => {
//                 closeModal('register-modal');
//                 showNotification('Welcome to Alumni Meet 2025!');
//                 showDashboard();
//             }, 1500);
            
//             console.log('[AUTH] Registration successful for:', response.user.username);
//         } else {
//             showError('register-error', response.message || 'Registration failed');
//         }
//     } catch (error) {
//         console.error('[AUTH] Registration error:', error);
//         let errorMessage = 'Registration failed. ';
        
//         if (error.message.includes('connect')) {
//             errorMessage += 'Cannot connect to server. Please ensure the backend is running.';
//         } else {
//             errorMessage += error.message || 'Please try again.';
//         }
        
//         showError('register-error', errorMessage);
//     } finally {
//         hideLoading('register-btn', 'Create Account');
//     }
// }

// function enhancedHandleLogout() {
//     console.log('[AUTH] Logging out user');
    
//     clearStoredData();
    
//     document.querySelectorAll('.sidebar-menu a').forEach(link => {
//         link.classList.remove('active');
//     });
    
//     const dashboardLink = document.querySelector('[onclick="showSection(\'dashboard\')"]');
//     if (dashboardLink) {
//         dashboardLink.classList.add('active');
//     }
    
//     document.querySelectorAll('[id$="-section"]').forEach(section => {
//         section.classList.add('hidden');
//     });
    
//     showHero();
//     showNotification('Logged out successfully!');
// }

// // ===============================
// // SIMPLIFIED APPLICATION INITIALIZATION
// // ===============================
// async function initializeApplication() {
//     console.log('=== Alumni Meet 2025 Starting Initialization ===');
    
//     try {
//         // Configure API service
//         initializeApiService();
        
//         // FIXED: Simple API service override - only for token storage
//         const originalSetToken = window.apiService.setToken.bind(window.apiService);
//         window.apiService.setToken = function(token) {
//             originalSetToken(token);
//             if (token) {
//                 saveTokenToMemory(token);
//             } else {
//                 clearStoredData();
//             }
//         };
        
//         // Try to restore session
//         const savedToken = loadTokenFromMemory();
//         const savedUser = loadUserFromMemory();
        
//         if (savedToken && savedUser) {
//             console.log('[INIT] Found stored session, attempting validation...');
//             window.apiService.setToken(savedToken);
            
//             try {
//                 const profileResponse = await window.apiService.getProfile();
                
//                 if (profileResponse.success) {
//                     window.currentUser = profileResponse.user;
//                     saveUserToMemory(profileResponse.user);
//                     console.log('[INIT] Session validation successful');
//                     showDashboard();
//                     return;
//                 }
//             } catch (error) {
//                 console.log('[INIT] Session validation failed:', error.message);
//                 clearStoredData();
//             }
//         }
        
//         // Show hero section
//         console.log('[INIT] Showing hero section');
//         showHero();
        
//         console.log('=== Initialization Complete ===');
        
//     } catch (error) {
//         console.error('[INIT] Critical initialization error:', error);
        
//         try {
//             showHero();
//         } catch (fallbackError) {
//             console.error('[INIT] Even fallback failed:', fallbackError);
//         }
//     }
// }

// // ===============================
// // DOM CONTENT LOADED
// // ===============================
// document.addEventListener('DOMContentLoaded', () => {
//     console.log('[DOM] DOM content loaded, starting initialization...');
    
//             setTimeout(() => {
//         if (!window.apiService) {
//             console.error('[DOM] API service not loaded');
//             return;
//         }
        
//         initializeApplication();
        
//         // Override auth functions with enhanced versions
//         window.handleLogin = enhancedHandleLogin;
//         window.handleRegister = enhancedHandleRegister;
//         window.handleLogout = enhancedHandleLogout;
        
//         console.log('[DOM] Enhanced authentication handlers installed');
//     }, 500);
// });

// // ===============================
// // EXPORTS
// // ===============================
// window.initializeApplication = initializeApplication;
// window.saveTokenToMemory = saveTokenToMemory;
// window.loadTokenFromMemory = loadTokenFromMemory;
// window.saveUserToMemory = saveUserToMemory;
// window.loadUserFromMemory = loadUserFromMemory;
// window.clearStoredData = clearStoredData;

// console.log('[MAIN] Main module loaded successfully!');


// // Fixed Token Management - Replace in main.js
// function fixedSaveTokenToMemory(token) {
//     if (token) {
//         localStorage.setItem('vimala_auth_token', token);
//         window.authToken = token;
//         console.log('[TOKEN] Token saved successfully');
//     }
// }

// function fixedLoadTokenFromMemory() {
//     const token = localStorage.getItem('vimala_auth_token');
//     if (token) {
//         window.authToken = token;
//         return token;
//     }
//     return null;
// }

// function fixedClearStoredData() {
//     localStorage.removeItem('vimala_auth_token');
//     localStorage.removeItem('vimala_user_data');
//     window.authToken = null;
//     window.currentUser = null;
//     console.log('[TOKEN] All data cleared');
// }

// // Override global functions
// window.saveTokenToMemory = fixedSaveTokenToMemory;
// window.loadTokenFromMemory = fixedLoadTokenFromMemory;
// window.clearStoredData = fixedClearStoredData;



// main.js - Fixed to Always Show Landing Page First
// Path: js/main.js

window.currentUser = null;
window.authToken = null;

const API_BASE_URL = 'http://127.0.0.1:5000/api';

// ===============================
// ENHANCED STORAGE MANAGEMENT
// ===============================
let inMemoryToken = null;
let inMemoryUser = null;

function saveTokenToMemory(token) {
    try {
        inMemoryToken = token;
        window.authToken = token;
        // Also save to localStorage for persistence
        localStorage.setItem('alumni_auth_token', token);
        console.log('[STORAGE] Token saved successfully');
    } catch (error) {
        console.error('[STORAGE] Failed to save token:', error);
    }
}

function loadTokenFromMemory() {
    try {
        // Try in-memory first, then localStorage
        let token = inMemoryToken;
        if (!token) {
            token = localStorage.getItem('alumni_auth_token');
            if (token) {
                inMemoryToken = token;
                window.authToken = token;
            }
        }
        return token;
    } catch (error) {
        console.error('[STORAGE] Failed to load token:', error);
        return null;
    }
}

function saveUserToMemory(user) {
    try {
        inMemoryUser = user;
        window.currentUser = user;
        // Also save to localStorage for persistence
        localStorage.setItem('alumni_user_data', JSON.stringify(user));
        console.log('[STORAGE] User data saved successfully');
    } catch (error) {
        console.error('[STORAGE] Failed to save user:', error);
    }
}

function loadUserFromMemory() {
    try {
        // Try in-memory first, then localStorage
        let user = inMemoryUser;
        if (!user) {
            const userData = localStorage.getItem('alumni_user_data');
            if (userData) {
                user = JSON.parse(userData);
                inMemoryUser = user;
                window.currentUser = user;
            }
        }
        return user;
    } catch (error) {
        console.error('[STORAGE] Failed to load user:', error);
        return null;
    }
}

function clearStoredData() {
    try {
        inMemoryToken = null;
        inMemoryUser = null;
        window.authToken = null;
        window.currentUser = null;
        
        // Clear localStorage as well
        localStorage.removeItem('alumni_auth_token');
        localStorage.removeItem('alumni_user_data');
        
        console.log('[STORAGE] All stored data cleared');
    } catch (error) {
        console.error('[STORAGE] Failed to clear data:', error);
    }
}

// ===============================
// API SERVICE CONFIGURATION
// ===============================
function initializeApiService() {
    if (window.apiService) {
        window.apiService.baseURL = API_BASE_URL;
        console.log('[API] Service configured with base URL:', API_BASE_URL);
        
        // Enhance API service with user validation methods
        if (!window.apiService.checkUserExists) {
            window.apiService.checkUserExists = async function(data) {
                const response = await fetch(`${this.baseURL}/check-user`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });
                return await response.json();
            };
        }
        
        if (!window.apiService.validateUser) {
            window.apiService.validateUser = async function(data) {
                const response = await fetch(`${this.baseURL}/validate-user`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });
                return await response.json();
            };
        }
        
    } else {
        console.error('[API] Service not found during initialization');
    }
}

// ===============================
// ENSURE MODALS ARE HIDDEN ON STARTUP
// ===============================
function ensureModalsHidden() {
    console.log('[INIT] Ensuring all modals are hidden');
    
    // List of all modal IDs
    const modalIds = [
        'login-modal',
        'register-modal'
    ];
    
    // Force hide all modals
    modalIds.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            console.log(`[INIT] Hidden modal: ${modalId}`);
        }
    });
}

// ===============================
// ENSURE LANDING PAGE IS SHOWN
// ===============================
function ensureLandingPageVisible() {
    console.log('[INIT] Ensuring landing page is visible');
    
    // Force show hero section
    const heroSection = document.getElementById('hero-section');
    if (heroSection) {
        heroSection.style.display = 'flex';
        console.log('[INIT] Hero section displayed');
    }
    
    // Force hide dashboard
    const dashboardContainer = document.getElementById('dashboard-container');
    if (dashboardContainer) {
        dashboardContainer.style.display = 'none';
        console.log('[INIT] Dashboard hidden');
    }
}

// ===============================
// APPLICATION INITIALIZATION - COMPLETELY FIXED
// ===============================
async function initializeApplication() {
    console.log('=== Alumni Meet 2025 Starting Initialization ===');
    
    try {
        // STEP 1: Configure API service
        initializeApiService();
        
        // STEP 2: Enhanced API service token management
        if (window.apiService) {
            const originalSetToken = window.apiService.setToken.bind(window.apiService);
            window.apiService.setToken = function(token) {
                originalSetToken(token);
                if (token) {
                    saveTokenToMemory(token);
                } else {
                    clearStoredData();
                }
            };
        }
        
        // STEP 3: FORCE HIDE ALL MODALS FIRST
        ensureModalsHidden();
        
        // STEP 4: FORCE SHOW LANDING PAGE
        ensureLandingPageVisible();
        
        console.log('[INIT] Landing page is now visible - initialization complete');
        
        // STEP 5: Background session check (but don't auto-login)
        const savedToken = loadTokenFromMemory();
        const savedUser = loadUserFromMemory();
        
        if (savedToken && savedUser) {
            console.log('[INIT] Found previous session for:', savedUser.username);
            console.log('[INIT] Session data preserved but not auto-logging in');
            
            // Optional: Validate token in background but don't show dashboard
            if (window.apiService) {
                window.apiService.setToken(savedToken);
                
                // Silent background validation
                setTimeout(async () => {
                    try {
                        const profileResponse = await window.apiService.getProfile();
                        if (profileResponse.success) {
                            console.log('[INIT] Background token validation successful');
                            window.currentUser = profileResponse.user;
                            saveUserToMemory(profileResponse.user);
                        } else {
                            console.log('[INIT] Token expired, clearing session');
                            clearStoredData();
                        }
                    } catch (error) {
                        console.log('[INIT] Background validation failed:', error.message);
                        clearStoredData();
                    }
                }, 2000);
            }
        } else {
            console.log('[INIT] No previous session found - clean start');
        }
        
        // Mark initialization as complete
        window.appInitialized = true;
        console.log('=== Initialization Complete - Landing Page Ready ===');
        
    } catch (error) {
        console.error('[INIT] Critical initialization error:', error);
        
        // Emergency fallback - force show landing page
        try {
            ensureModalsHidden();
            ensureLandingPageVisible();
            console.log('[INIT] Emergency fallback successful');
        } catch (fallbackError) {
            console.error('[INIT] Even emergency fallback failed:', fallbackError);
        }
    }
}

// ===============================
// SESSION MANAGEMENT
// ===============================
function getCurrentUserSession() {
    return {
        user: window.currentUser,
        token: window.authToken,
        isAuthenticated: !!(window.currentUser && window.authToken)
    };
}

function restoreUserSession() {
    const savedToken = loadTokenFromMemory();
    const savedUser = loadUserFromMemory();
    
    if (savedToken && savedUser) {
        console.log('[SESSION] Restoring session for:', savedUser.username);
        
        window.authToken = savedToken;
        window.currentUser = savedUser;
        
        if (window.apiService) {
            window.apiService.setToken(savedToken);
        }
        
        // Hide hero and show dashboard
        document.getElementById('hero-section').style.display = 'none';
        document.getElementById('dashboard-container').style.display = 'grid';
        
        if (window.updateUserInterface) {
            window.updateUserInterface();
        }
        
        showNotification(`Welcome back, ${savedUser.username}!`);
        return true;
    }
    
    return false;
}

// ===============================
// DOM CONTENT LOADED - FIXED
// ===============================
document.addEventListener('DOMContentLoaded', () => {
    console.log('[DOM] DOM content loaded, starting safe initialization...');
    
    // Small delay to ensure all scripts are loaded
    setTimeout(() => {
        if (!window.apiService) {
            console.warn('[DOM] API service not loaded yet, trying again...');
            
            // Try again after another delay
            setTimeout(() => {
                if (!window.apiService) {
                    console.error('[DOM] API service still not available');
                    // Force show landing page anyway
                    ensureModalsHidden();
                    ensureLandingPageVisible();
                    return;
                }
                initializeApplication();
            }, 1000);
            return;
        }
        
        // Initialize application
        initializeApplication();
        
    }, 100);
});

// ===============================
// WINDOW LOAD BACKUP - FIXED
// ===============================
window.addEventListener('load', () => {
    // Only run backup initialization if primary didn't work
    if (!window.appInitialized) {
        console.log('[WINDOW] Backup initialization triggered');
        setTimeout(() => {
            // Force show landing page as last resort
            ensureModalsHidden();
            ensureLandingPageVisible();
            
            if (window.apiService && !window.appInitialized) {
                initializeApplication();
            }
        }, 500);
    }
});

// ===============================
// AUTHENTICATION STATUS HELPERS
// ===============================
function isUserAuthenticated() {
    return !!(window.currentUser && window.authToken);
}

function requireAuthentication(callback) {
    if (isUserAuthenticated()) {
        callback();
    } else {
        showNotification('Please login to access this feature');
        if (window.showLoginModal) {
            window.showLoginModal();
        }
    }
}

function getAuthHeaders() {
    if (window.authToken) {
        return {
            'Authorization': `Bearer ${window.authToken}`,
            'Content-Type': 'application/json'
        };
    }
    return {
        'Content-Type': 'application/json'
    };
}

// ===============================
// GLOBAL EXPORTS
// ===============================
window.initializeApplication = initializeApplication;
window.saveTokenToMemory = saveTokenToMemory;
window.loadTokenFromMemory = loadTokenFromMemory;
window.saveUserToMemory = saveUserToMemory;
window.loadUserFromMemory = loadUserFromMemory;
window.clearStoredData = clearStoredData;
window.getCurrentUserSession = getCurrentUserSession;
window.restoreUserSession = restoreUserSession;
window.isUserAuthenticated = isUserAuthenticated;
window.requireAuthentication = requireAuthentication;
window.getAuthHeaders = getAuthHeaders;
window.ensureModalsHidden = ensureModalsHidden;
window.ensureLandingPageVisible = ensureLandingPageVisible;

console.log('[MAIN] Enhanced main module loaded successfully!');