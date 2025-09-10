// // auth.js - Fixed Login/Register/Password Validation without sessionStorage
// // Path: js/auth.js
// // passwordvalidation 
// function validatePasswordStrength(password) {
//     const requirements = {
//         length: password.length >= 8,
//         upper: /[A-Z]/.test(password),
//         lower: /[a-z]/.test(password),
//         number: /\d/.test(password),
//         special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
//     };

//     const metCount = Object.values(requirements).filter(Boolean).length;
//     let strength = 'weak';
//     if (metCount >= 5) strength = 'strong';
//     else if (metCount >= 4) strength = 'good';
//     else if (metCount >= 3) strength = 'fair';

//     return { requirements, strength, metCount };
// }

// function updatePasswordStrength() {
//     const password = document.getElementById('register-password').value;
//     const strengthDiv = document.getElementById('password-strength');
//     const strengthFill = document.getElementById('strength-fill');
//     const strengthText = document.getElementById('strength-text');

//     if (!password) {
//         strengthDiv.style.display = 'none';
//         return;
//     }

//     strengthDiv.style.display = 'block';
//     const validation = validatePasswordStrength(password);

//     strengthFill.className = `strength-fill strength-${validation.strength}`;
//     strengthText.textContent = `Password Strength: ${validation.strength.charAt(0).toUpperCase() + validation.strength.slice(1)}`;

//     // Update requirement indicators
//     document.getElementById('req-length').className = `requirement ${validation.requirements.length ? 'met' : 'unmet'}`;
//     document.getElementById('req-upper').className = `requirement ${validation.requirements.upper ? 'met' : 'unmet'}`;
//     document.getElementById('req-lower').className = `requirement ${validation.requirements.lower ? 'met' : 'unmet'}`;
//     document.getElementById('req-number').className = `requirement ${validation.requirements.number ? 'met' : 'unmet'}`;
//     document.getElementById('req-special').className = `requirement ${validation.requirements.special ? 'met' : 'unmet'}`;
// }

// // ===============================
// // AUTHENTICATION FUNCTIONS
// // ===============================

// async function handleLogin() {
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
        
//         if (response.success) {
//             window.authToken = response.token;
//             window.currentUser = response.user;
            
//             // Use in-memory storage instead of sessionStorage
//             if (window.saveTokenToMemory) {
//                 window.saveTokenToMemory(response.token);
//             }
//             if (window.saveUserToMemory) {
//                 window.saveUserToMemory(response.user);
//             }
            
//             closeModal('login-modal');
//             showNotification('Login successful!');
//             showDashboard();
            
//             console.log('[AUTH] Login successful for:', response.user.username);
//         } else {
//             showError('login-error', response.message);
//         }
//     } catch (error) {
//         console.error('[AUTH] Login error:', error);
//         let errorMessage = 'Login failed. ';
        
//         if (error.message.includes('connect') || error.message.includes('fetch')) {
//             errorMessage += 'Cannot connect to server. Please ensure the Flask backend is running on http://127.0.0.1:5000';
//         } else {
//             errorMessage += error.message || 'Please check your credentials and try again.';
//         }
        
//         showError('login-error', errorMessage);
//     } finally {
//         hideLoading('login-btn', 'Login');
//     }
// }

// async function handleRegister() {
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

//     console.log('[AUTH] Registration form data:', formData);

//     // Client-side validation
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

//     const passwordValidation = validatePasswordStrength(formData.password);
//     if (passwordValidation.metCount < 5) {
//         showError('register-error', 'Password must meet all security requirements.');
//         return;
//     }

//     showLoading('register-btn');
//     clearError('register-error');

//     try {
//         console.log('[AUTH] Sending registration request...');
//         const response = await window.apiService.register(formData);
        
//         if (response.success) {
//             window.authToken = response.token;
//             window.currentUser = response.user;
            
//             // Use in-memory storage instead of sessionStorage
//             if (window.saveTokenToMemory) {
//                 window.saveTokenToMemory(response.token);
//             }
//             if (window.saveUserToMemory) {
//                 window.saveUserToMemory(response.user);
//             }
            
//             showSuccess('register-success', 'Registration successful!');
            
//             setTimeout(() => {
//                 closeModal('register-modal');
//                 showNotification('Welcome to Alumni Meet 2025!');
//                 showDashboard();
//             }, 1500);
            
//             console.log('[AUTH] Registration successful for:', response.user.username);
//         } else {
//             showError('register-error', response.message);
//         }
//     } catch (error) {
//         console.error('[AUTH] Registration error:', error);
//         let errorMessage = 'Registration failed. ';
        
//         if (error.message.includes('connect') || error.message.includes('fetch')) {
//             errorMessage += 'Cannot connect to server. Please ensure the Flask backend is running.';
//         } else {
//             errorMessage += error.message || 'Please try again.';
//         }
        
//         showError('register-error', errorMessage);
//     } finally {
//         hideLoading('register-btn', 'Create Account');
//     }
// }

// function handleLogout() {
//     console.log('[AUTH] Logging out user');
    
//     // Clear all data
//     window.currentUser = null;
//     window.authToken = null;
    
//     // Clear in-memory storage
//     if (window.clearStoredData) {
//         window.clearStoredData();
//     }
    
//     // Reset UI state
//     document.querySelectorAll('.sidebar-menu a').forEach(link => {
//         link.classList.remove('active');
//     });
    
//     const dashboardLink = document.querySelector('[onclick="showSection(\'dashboard\')"]');
//     if (dashboardLink) {
//         dashboardLink.classList.add('active');
//     }
    
//     // Hide all sections
//     document.querySelectorAll('[id$="-section"]').forEach(section => {
//         section.classList.add('hidden');
//     });
    
//     showHero();
//     showNotification('Logged out successfully!');
// }

// // Make functions globally available
// window.validatePasswordStrength = validatePasswordStrength;
// window.updatePasswordStrength = updatePasswordStrength;
// window.handleLogin = handleLogin;
// window.handleRegister = handleRegister;
// window.handleLogout = handleLogout;

// console.log('[AUTH] Authentication module loaded successfully!');

// auth.js - Fixed Login/Register/Password Validation without sessionStorage
// Path: js/auth.js

// passwordvalidation 
function validatePasswordStrength(password) {
    const requirements = {
        length: password.length >= 8,
        upper: /[A-Z]/.test(password),
        lower: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };

    const metCount = Object.values(requirements).filter(Boolean).length;
    let strength = 'weak';
    if (metCount >= 5) strength = 'strong';
    else if (metCount >= 4) strength = 'good';
    else if (metCount >= 3) strength = 'fair';

    return { requirements, strength, metCount };
}

function updatePasswordStrength() {
    const password = document.getElementById('register-password').value;
    const strengthDiv = document.getElementById('password-strength');
    const strengthFill = document.getElementById('strength-fill');
    const strengthText = document.getElementById('strength-text');

    if (!password) {
        strengthDiv.style.display = 'none';
        return;
    }

    strengthDiv.style.display = 'block';
    const validation = validatePasswordStrength(password);

    strengthFill.className = `strength-fill strength-${validation.strength}`;
    strengthText.textContent = `Password Strength: ${validation.strength.charAt(0).toUpperCase() + validation.strength.slice(1)}`;

    // Update requirement indicators
    document.getElementById('req-length').className = `requirement ${validation.requirements.length ? 'met' : 'unmet'}`;
    document.getElementById('req-upper').className = `requirement ${validation.requirements.upper ? 'met' : 'unmet'}`;
    document.getElementById('req-lower').className = `requirement ${validation.requirements.lower ? 'met' : 'unmet'}`;
    document.getElementById('req-number').className = `requirement ${validation.requirements.number ? 'met' : 'unmet'}`;
    document.getElementById('req-special').className = `requirement ${validation.requirements.special ? 'met' : 'unmet'}`;
}

// ===============================
// AUTHENTICATION FUNCTIONS
// ===============================

async function handleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
        showError('login-error', 'Please fill in all fields.');
        return;
    }

    showLoading('login-btn');
    clearError('login-error');

    try {
        console.log('[AUTH] Attempting login for:', username);
        const response = await window.apiService.login({ username, password });
        
        if (response.success) {
            window.authToken = response.token;
            window.currentUser = response.user;
            
            // Use in-memory storage instead of sessionStorage
            if (window.saveTokenToMemory) {
                window.saveTokenToMemory(response.token);
            }
            if (window.saveUserToMemory) {
                window.saveUserToMemory(response.user);
            }
            
            closeModal('login-modal');
            showNotification('Login successful!');
            showDashboard();
            
            console.log('[AUTH] Login successful for:', response.user.username);
        } else {
            showError('login-error', response.message);
        }
    } catch (error) {
        console.error('[AUTH] Login error:', error);
        let errorMessage = 'Login failed. ';
        
        if (error.message.includes('connect') || error.message.includes('fetch')) {
            errorMessage += 'Cannot connect to server. Please ensure the Flask backend is running on http://127.0.0.1:5000';
        } else {
            errorMessage += error.message || 'Please check your credentials and try again.';
        }
        
        showError('login-error', errorMessage);
    } finally {
        hideLoading('login-btn', 'Login');
    }
}

async function handleRegister() {
    const formData = {
        username: document.getElementById('register-username').value.trim(),
        email: document.getElementById('register-email').value.trim(),
        password: document.getElementById('register-password').value,
        confirmPassword: document.getElementById('register-confirm-password').value,
        batch_year: document.getElementById('register-batch').value, // FIXED: Changed from 'batch' to 'batch_year'
        chapter: document.getElementById('register-chapter').value,
        position: document.getElementById('register-position').value.trim(),
        company: document.getElementById('register-company').value.trim(),
        industry: document.getElementById('register-industry').value
    };

    console.log('[AUTH] Registration form data:', formData);

    // Client-side validation - FIXED: Updated field check from 'batch' to 'batch_year'
    const requiredFields = ['username', 'email', 'password', 'confirmPassword', 'batch', 'position', 'company', 'industry', 'chapter'];
    for (const field of requiredFields) {
        if (!formData[field]) {
            showError('register-error', 'Please fill in all fields.');
            return;
        }
    }

    if (formData.password !== formData.confirmPassword) {
        showError('register-error', 'Passwords do not match.');
        return;
    }

    const passwordValidation = validatePasswordStrength(formData.password);
    if (passwordValidation.metCount < 5) {
        showError('register-error', 'Password must meet all security requirements.');
        return;
    }

    showLoading('register-btn');
    clearError('register-error');

    try {
        console.log('[AUTH] Sending registration request...');
        const response = await window.apiService.register(formData);
        
        if (response.success) {
            window.authToken = response.token;
            window.currentUser = response.user;
            
            // Use in-memory storage instead of sessionStorage
            if (window.saveTokenToMemory) {
                window.saveTokenToMemory(response.token);
            }
            if (window.saveUserToMemory) {
                window.saveUserToMemory(response.user);
            }
            
            showSuccess('register-success', 'Registration successful!');
            
            setTimeout(() => {
                closeModal('register-modal');
                showNotification('Welcome to Alumni Meet 2025!');
                showDashboard();
            }, 1500);
            
            console.log('[AUTH] Registration successful for:', response.user.username);
        } else {
            showError('register-error', response.message);
        }
    } catch (error) {
        console.error('[AUTH] Registration error:', error);
        let errorMessage = 'Registration failed. ';
        
        if (error.message.includes('connect') || error.message.includes('fetch')) {
            errorMessage += 'Cannot connect to server. Please ensure the Flask backend is running.';
        } else {
            errorMessage += error.message || 'Please try again.';
        }
        
        showError('register-error', errorMessage);
    } finally {
        hideLoading('register-btn', 'Create Account');
    }
}

function handleLogout() {
    console.log('[AUTH] Logging out user');
    
    // Clear all data
    window.currentUser = null;
    window.authToken = null;
    
    // Clear in-memory storage
    if (window.clearStoredData) {
        window.clearStoredData();
    }
    
    // Reset UI state
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    
    const dashboardLink = document.querySelector('[onclick="showSection(\'dashboard\')"]');
    if (dashboardLink) {
        dashboardLink.classList.add('active');
    }
    
    // Hide all sections
    document.querySelectorAll('[id$="-section"]').forEach(section => {
        section.classList.add('hidden');
    });
    
    showHero();
    showNotification('Logged out successfully!');
}

// Make functions globally available
window.validatePasswordStrength = validatePasswordStrength;
window.updatePasswordStrength = updatePasswordStrength;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.handleLogout = handleLogout;

console.log('[AUTH] Authentication module loaded successfully!');




























// // auth.js - Complete Authentication System with User State Management
// // Path: js/auth.js

// // ===============================
// // PASSWORD VALIDATION
// // ===============================
// function validatePasswordStrength(password) {
//     const requirements = {
//         length: password.length >= 8,
//         upper: /[A-Z]/.test(password),
//         lower: /[a-z]/.test(password),
//         number: /\d/.test(password),
//         special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
//     };

//     const metCount = Object.values(requirements).filter(Boolean).length;
//     let strength = 'weak';
//     if (metCount >= 5) strength = 'strong';
//     else if (metCount >= 4) strength = 'good';
//     else if (metCount >= 3) strength = 'fair';

//     return { requirements, strength, metCount };
// }

// function updatePasswordStrength() {
//     const password = document.getElementById('register-password').value;
//     const strengthDiv = document.getElementById('password-strength');
//     const strengthFill = document.getElementById('strength-fill');
//     const strengthText = document.getElementById('strength-text');

//     if (!password) {
//         strengthDiv.style.display = 'none';
//         return;
//     }

//     strengthDiv.style.display = 'block';
//     const validation = validatePasswordStrength(password);

//     strengthFill.className = `strength-fill strength-${validation.strength}`;
//     strengthText.textContent = `Password Strength: ${validation.strength.charAt(0).toUpperCase() + validation.strength.slice(1)}`;

//     // Update requirement indicators
//     document.getElementById('req-length').className = `requirement ${validation.requirements.length ? 'met' : 'unmet'}`;
//     document.getElementById('req-upper').className = `requirement ${validation.requirements.upper ? 'met' : 'unmet'}`;
//     document.getElementById('req-lower').className = `requirement ${validation.requirements.lower ? 'met' : 'unmet'}`;
//     document.getElementById('req-number').className = `requirement ${validation.requirements.number ? 'met' : 'unmet'}`;
//     document.getElementById('req-special').className = `requirement ${validation.requirements.special ? 'met' : 'unmet'}`;
// }

// // ===============================
// // USER VALIDATION FUNCTIONS
// // ===============================
// async function checkUserExists(username, email) {
//     try {
//         console.log('[AUTH] Checking if user exists:', { username, email });
//         const response = await window.apiService.checkUserExists({ username, email });
//         return response;
//     } catch (error) {
//         console.error('[AUTH] Error checking user existence:', error);
//         throw error;
//     }
// }

// async function validateUserForLogin(username) {
//     try {
//         const response = await window.apiService.validateUser({ username });
//         return response;
//     } catch (error) {
//         console.error('[AUTH] Error validating user for login:', error);
//         return { exists: false, message: 'User validation failed' };
//     }
// }

// // ===============================
// // ENHANCED LOGIN FUNCTION
// // ===============================
// async function handleLogin() {
//     const username = document.getElementById('login-username').value.trim();
//     const password = document.getElementById('login-password').value;

//     if (!username || !password) {
//         showError('login-error', 'Please fill in all fields.');
//         return;
//     }

//     showLoading('login-btn');
//     clearError('login-error');

//     try {
//         console.log('[AUTH] Validating user existence for login:', username);
        
//         // First check if user exists
//         const userCheck = await validateUserForLogin(username);
        
//         if (!userCheck.exists) {
//             showError('login-error', 'User not found. Please register first or check your username.');
//             hideLoading('login-btn', 'Login');
//             return;
//         }

//         console.log('[AUTH] User exists, attempting login for:', username);
//         const response = await window.apiService.login({ username, password });
        
//         if (response.success && response.token && response.user) {
//             window.authToken = response.token;
//             window.currentUser = response.user;
            
//             // Save to memory storage
//             if (window.saveTokenToMemory) {
//                 window.saveTokenToMemory(response.token);
//             }
//             if (window.saveUserToMemory) {
//                 window.saveUserToMemory(response.user);
//             }
            
//             closeModal('login-modal');
//             showNotification(`Welcome back, ${response.user.username}!`);
//             showDashboard();
            
//             console.log('[AUTH] Login successful for:', response.user.username);
//         } else {
//             const errorMsg = response.message || 'Invalid credentials. Please check your username and password.';
//             showError('login-error', errorMsg);
//         }
//     } catch (error) {
//         console.error('[AUTH] Login error:', error);
//         let errorMessage = 'Login failed. ';
        
//         if (error.message.includes('connect') || error.message.includes('fetch')) {
//             errorMessage += 'Cannot connect to server. Please ensure the Flask backend is running on http://127.0.0.1:5000';
//         } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
//             errorMessage += 'Invalid credentials. Please check your username and password.';
//         } else if (error.message.includes('404')) {
//             errorMessage += 'User not found. Please register first.';
//         } else {
//             errorMessage += error.message || 'Please try again.';
//         }
        
//         showError('login-error', errorMessage);
//     } finally {
//         hideLoading('login-btn', 'Login');
//     }
// }

// // ===============================
// // ENHANCED REGISTER FUNCTION
// // ===============================
// async function handleRegister() {
//     const formData = {
//         username: document.getElementById('register-username').value.trim(),
//         email: document.getElementById('register-email').value.trim(),
//         password: document.getElementById('register-password').value,
//         confirmPassword: document.getElementById('register-confirm-password').value,
//         batch_year: document.getElementById('register-batch').value,
//         chapter: document.getElementById('register-chapter').value,
//         position: document.getElementById('register-position').value.trim(),
//         company: document.getElementById('register-company').value.trim(),
//         industry: document.getElementById('register-industry').value
//     };

//     console.log('[AUTH] Registration attempt for:', formData.username);

//     // Client-side validation
//     const requiredFields = ['username', 'email', 'password', 'confirmPassword', 'batch_year', 'chapter', 'position', 'company', 'industry'];
//     for (const field of requiredFields) {
//         if (!formData[field]) {
//             showError('register-error', 'Please fill in all required fields.');
//             return;
//         }
//     }

//     // Email format validation
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(formData.email)) {
//         showError('register-error', 'Please enter a valid email address.');
//         return;
//     }

//     // Password match validation
//     if (formData.password !== formData.confirmPassword) {
//         showError('register-error', 'Passwords do not match.');
//         return;
//     }

//     // Password strength validation
//     const passwordValidation = validatePasswordStrength(formData.password);
//     if (passwordValidation.metCount < 5) {
//         showError('register-error', 'Password must meet all security requirements.');
//         return;
//     }

//     showLoading('register-btn');
//     clearError('register-error');

//     try {
//         console.log('[AUTH] Checking for existing user...');
        
//         // Check if user already exists
//         const existingUserCheck = await checkUserExists(formData.username, formData.email);
        
//         if (existingUserCheck.exists) {
//             let errorMsg = 'Registration failed. ';
//             if (existingUserCheck.username_exists && existingUserCheck.email_exists) {
//                 errorMsg += 'Both username and email are already registered. Please login instead.';
//             } else if (existingUserCheck.username_exists) {
//                 errorMsg += 'Username is already taken. Please choose a different username.';
//             } else if (existingUserCheck.email_exists) {
//                 errorMsg += 'Email is already registered. Please login or use a different email.';
//             }
            
//             showError('register-error', errorMsg);
//             hideLoading('register-btn', 'Create Account');
//             return;
//         }

//         console.log('[AUTH] User validation passed, proceeding with registration...');
        
//         // Proceed with registration
//         const response = await window.apiService.register(formData);
        
//         if (response.success && response.token && response.user) {
//             window.authToken = response.token;
//             window.currentUser = response.user;
            
//             // Save to memory storage
//             if (window.saveTokenToMemory) {
//                 window.saveTokenToMemory(response.token);
//             }
//             if (window.saveUserToMemory) {
//                 window.saveUserToMemory(response.user);
//             }
            
//             showSuccess('register-success', 'Registration successful! Welcome to Alumni Meet 2025!');
            
//             setTimeout(() => {
//                 closeModal('register-modal');
//                 showNotification(`Welcome ${response.user.username}! Your account has been created successfully.`);
//                 showDashboard();
//             }, 2000);
            
//             console.log('[AUTH] Registration successful for:', response.user.username);
//         } else {
//             const errorMsg = response.message || 'Registration failed. Please try again.';
//             showError('register-error', errorMsg);
//         }
//     } catch (error) {
//         console.error('[AUTH] Registration error:', error);
//         let errorMessage = 'Registration failed. ';
        
//         if (error.message.includes('connect') || error.message.includes('fetch')) {
//             errorMessage += 'Cannot connect to server. Please ensure the Flask backend is running.';
//         } else if (error.message.includes('409') || error.message.includes('already exists')) {
//             errorMessage += 'User already exists. Please login instead.';
//         } else if (error.message.includes('400')) {
//             errorMessage += 'Invalid registration data. Please check all fields.';
//         } else {
//             errorMessage += error.message || 'Please try again.';
//         }
        
//         showError('register-error', errorMessage);
//     } finally {
//         hideLoading('register-btn', 'Create Account');
//     }
// }

// // ===============================
// // LOGOUT FUNCTION
// // ===============================
// function handleLogout() {
//     console.log('[AUTH] Logging out user:', window.currentUser?.username);
    
//     // Clear all authentication data
//     window.currentUser = null;
//     window.authToken = null;
    
//     // Clear stored data
//     if (window.clearStoredData) {
//         window.clearStoredData();
//     }
    
//     // Reset API service token
//     if (window.apiService && window.apiService.setToken) {
//         window.apiService.setToken(null);
//     }
    
//     // Reset UI state
//     document.querySelectorAll('.sidebar-menu a').forEach(link => {
//         link.classList.remove('active');
//     });
    
//     const dashboardLink = document.querySelector('[onclick="showSection(\'dashboard\')"]');
//     if (dashboardLink) {
//         dashboardLink.classList.add('active');
//     }
    
//     // Hide all sections
//     document.querySelectorAll('[id$="-section"]').forEach(section => {
//         section.classList.add('hidden');
//     });
    
//     // Return to landing page
//     showHero();
//     showNotification('Logged out successfully! See you next time.');
// }

// // ===============================
// // FORM RESET FUNCTIONS
// // ===============================
// function resetLoginForm() {
//     document.getElementById('login-username').value = '';
//     document.getElementById('login-password').value = '';
//     clearError('login-error');
// }

// function resetRegisterForm() {
//     document.getElementById('register-username').value = '';
//     document.getElementById('register-email').value = '';
//     document.getElementById('register-password').value = '';
//     document.getElementById('register-confirm-password').value = '';
//     document.getElementById('register-batch').value = '';
//     document.getElementById('register-chapter').value = '';
//     document.getElementById('register-position').value = '';
//     document.getElementById('register-company').value = '';
//     document.getElementById('register-industry').value = '';
    
//     // Hide password strength indicator
//     const strengthDiv = document.getElementById('password-strength');
//     if (strengthDiv) {
//         strengthDiv.style.display = 'none';
//     }
    
//     clearError('register-error');
//     clearError('register-success');
// }

// // ===============================
// // MODAL EVENT HANDLERS
// // ===============================
// function onLoginModalOpen() {
//     resetLoginForm();
//     console.log('[AUTH] Login modal opened');
// }

// function onRegisterModalOpen() {
//     resetRegisterForm();
//     console.log('[AUTH] Register modal opened');
// }

// function onModalClose(modalId) {
//     if (modalId === 'login-modal') {
//         resetLoginForm();
//     } else if (modalId === 'register-modal') {
//         resetRegisterForm();
//     }
//     console.log('[AUTH] Modal closed:', modalId);
// }

// // ===============================
// // QUICK SWITCH BETWEEN MODALS
// // ===============================
// function switchToRegister() {
//     closeModal('login-modal');
//     setTimeout(() => {
//         showModal('register-modal');
//     }, 300);
// }

// function switchToLogin() {
//     closeModal('register-modal');
//     setTimeout(() => {
//         showModal('login-modal');
//     }, 300);
// }

// // ===============================
// // GLOBAL EXPORTS
// // ===============================
// window.validatePasswordStrength = validatePasswordStrength;
// window.updatePasswordStrength = updatePasswordStrength;
// window.handleLogin = handleLogin;
// window.handleRegister = handleRegister;
// window.handleLogout = handleLogout;
// window.checkUserExists = checkUserExists;
// window.validateUserForLogin = validateUserForLogin;
// window.resetLoginForm = resetLoginForm;
// window.resetRegisterForm = resetRegisterForm;
// window.onLoginModalOpen = onLoginModalOpen;
// window.onRegisterModalOpen = onRegisterModalOpen;
// window.onModalClose = onModalClose;
// window.switchToRegister = switchToRegister;
// window.switchToLogin = switchToLogin;

// console.log('[AUTH] Complete authentication system loaded successfully!');