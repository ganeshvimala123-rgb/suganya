// centralized-auth.js - FIXED: Single source of truth for authentication
// Replace the authentication parts in api-service.js and main.js with this

class CentralizedAuthManager {
    constructor() {
        this.TOKEN_KEY = 'vimala_auth_token';
        this.USER_KEY = 'vimala_user_data';
        this.BASE_URL = 'http://127.0.0.1:5000/api';
        
        // Initialize from localStorage on startup
        this.currentToken = localStorage.getItem(this.TOKEN_KEY) || null;
        this.currentUser = null;
        
        const savedUser = localStorage.getItem(this.USER_KEY);
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                window.currentUser = this.currentUser;
            } catch (e) {
                console.warn('[AUTH] Invalid user data in localStorage');
                localStorage.removeItem(this.USER_KEY);
            }
        }
        
        console.log('[AUTH] Centralized auth manager initialized');
        console.log('[AUTH] Token exists:', !!this.currentToken);
        console.log('[AUTH] User exists:', !!this.currentUser);
    }
    
    // Token management
    setToken(token) {
        if (token) {
            this.currentToken = token;
            localStorage.setItem(this.TOKEN_KEY, token);
            window.authToken = token; // For backward compatibility
            console.log('[AUTH] Token stored successfully');
        } else {
            this.clearAuth();
        }
    }
    
    getToken() {
        // Always return the current token from memory
        return this.currentToken;
    }
    
    // User management
    setUser(user) {
        if (user) {
            this.currentUser = user;
            localStorage.setItem(this.USER_KEY, JSON.stringify(user));
            window.currentUser = user; // For backward compatibility
            console.log('[AUTH] User data stored:', user.username);
        } else {
            this.clearAuth();
        }
    }
    
    getUser() {
        return this.currentUser;
    }
    
    // Clear all authentication data
    clearAuth() {
        this.currentToken = null;
        this.currentUser = null;
        
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        
        // Clear global variables
        window.authToken = null;
        window.currentUser = null;
        
        console.log('[AUTH] All authentication data cleared');
    }
    
    // Check if user is authenticated
    isAuthenticated() {
        return !!(this.currentToken && this.currentUser);
    }
    
    // Get consistent headers for API requests
    getHeaders(contentType = 'application/json') {
        const headers = {
            'Content-Type': contentType,
            'Accept': 'application/json'
        };
        
        if (this.currentToken) {
            headers['Authorization'] = `Bearer ${this.currentToken}`;
        }
        
        return headers;
    }
    
    // Centralized API request method
    async makeRequest(endpoint, options = {}) {
        const url = endpoint.startsWith('http') ? endpoint : `${this.BASE_URL}${endpoint}`;
        
        const config = {
            method: options.method || 'GET',
            headers: this.getHeaders(),
            ...options
        };
        
        // Add body for POST/PUT requests
        if (options.data && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
            config.body = JSON.stringify(options.data);
        }
        
        console.log(`[AUTH API] ${config.method} ${endpoint}`);
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `HTTP ${response.status}`);
            }
            
            return data;
            
        } catch (error) {
            console.error(`[AUTH API] Request failed:`, error);
            
            // FIXED: Don't auto-logout on every error
            if (error.message.includes('401') || error.message.includes('Unauthorized')) {
                console.warn('[AUTH] Authentication expired');
                // Only clear auth on actual auth errors, not network errors
                if (!error.message.includes('fetch') && !error.message.includes('network')) {
                    this.clearAuth();
                }
            }
            
            throw error;
        }
    }
    
    // Authentication methods
    async login(credentials) {
        console.log('[AUTH] Attempting login for:', credentials.username);
        
        try {
            const response = await this.makeRequest('/login', {
                method: 'POST',
                data: credentials
            });
            
            if (response.success && response.token && response.user) {
                this.setToken(response.token);
                this.setUser(response.user);
                
                console.log('[AUTH] Login successful');
                return response;
            } else {
                throw new Error(response.message || 'Login failed');
            }
            
        } catch (error) {
            console.error('[AUTH] Login error:', error);
            throw error;
        }
    }
    
    async register(userData) {
        console.log('[AUTH] Attempting registration for:', userData.username);
        
        try {
            const response = await this.makeRequest('/register', {
                method: 'POST',
                data: userData
            });
            
            if (response.success && response.token && response.user) {
                this.setToken(response.token);
                this.setUser(response.user);
                
                console.log('[AUTH] Registration successful');
                return response;
            } else {
                throw new Error(response.message || 'Registration failed');
            }
            
        } catch (error) {
            console.error('[AUTH] Registration error:', error);
            throw error;
        }
    }
    
    async logout() {
        try {
            // Try to call server logout
            await this.makeRequest('/logout', { method: 'POST' });
        } catch (error) {
            console.warn('[AUTH] Server logout failed, clearing local data anyway');
        }
        
        this.clearAuth();
        return { success: true, message: 'Logged out successfully' };
    }
    
    async getProfile() {
        if (!this.currentToken) {
            throw new Error('No authentication token');
        }
        
        return await this.makeRequest('/profile');
    }
    
    async updateProfile(profileData) {
        if (!this.currentToken) {
            throw new Error('No authentication token');
        }
        
        const response = await this.makeRequest('/profile', {
            method: 'PUT',
            data: profileData
        });
        
        // Update local user data if successful
        if (response.success && response.user) {
            this.setUser(response.user);
        }
        
        return response;
    }
}

// ===============================
// FIXED API SERVICE
// ===============================

class FixedApiService {
    constructor() {
        this.auth = new CentralizedAuthManager();
    }
    
    // Delegate authentication methods
    setToken(token) { return this.auth.setToken(token); }
    getToken() { return this.auth.getToken(); }
    getCurrentToken() { return this.auth.getToken(); }
    
    async login(credentials) { return await this.auth.login(credentials); }
    async register(userData) { return await this.auth.register(userData); }
    async logout() { return await this.auth.logout(); }
    async getProfile() { return await this.auth.getProfile(); }
    async updateProfile(data) { return await this.auth.updateProfile(data); }
    
    // Fixed job methods with proper token handling
    async getJobs(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
        return await this.auth.makeRequest(endpoint);
    }
    
    async createJob(jobData) {
        return await this.auth.makeRequest('/jobs', {
            method: 'POST',
            data: jobData
        });
    }
    
    async saveJob(jobId) {
        return await this.auth.makeRequest(`/jobs/${jobId}/save`, {
            method: 'POST',
            data: {}
        });
    }
    
    async unsaveJob(jobId) {
        return await this.auth.makeRequest(`/jobs/${jobId}/unsave`, {
            method: 'DELETE'
        });
    }
    
    async getSavedJobs(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = `/saved-jobs${queryString ? '?' + queryString : ''}`;
        return await this.auth.makeRequest(endpoint);
    }
    
    async applyToJob(jobId, applicationData) {
        return await this.auth.makeRequest(`/jobs/${jobId}/apply`, {
            method: 'POST',
            data: applicationData
        });
    }
    
    // Other API methods
    async getAlumni(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            return await this.auth.makeRequest(endpoint);
        } catch (error) {
            // Return mock data if API fails
            return this.getMockAlumni();
        }
    }
    
    async getBusinesses(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            return await this.auth.makeRequest(endpoint);
        } catch (error) {
            return { success: false, businesses: [], error: error.message };
        }
    }
    
    async getEvents(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            return await this.auth.makeRequest(endpoint);
        } catch (error) {
            return { success: false, events: [], error: error.message };
        }
    }
    
    // Health check
    async testConnection() {
        return await this.auth.makeRequest('/health');
    }
    
    // Mock data methods
    getMockAlumni() {
        return {
            success: true,
            alumni: [
                {
                    id: 1,
                    full_name: "John Doe",
                    username: "johndoe",
                    position: "Software Engineer",
                    company: "Tech Corp",
                    industry: "technology",
                    batch_year: 2020,
                    location: "San Francisco, CA",
                    bio: "Passionate software engineer with 4 years of experience.",
                    linkedin: "https://linkedin.com/in/johndoe",
                    chapter: "usa-west",
                    profile_completeness: 85
                },
                {
                    id: 2,
                    full_name: "Jane Smith",
                    username: "janesmith",
                    position: "Product Manager",
                    company: "Innovation Inc",
                    industry: "technology",
                    batch_year: 2019,
                    location: "New York, NY",
                    bio: "Product manager focused on user experience.",
                    linkedin: "https://linkedin.com/in/janesmith",
                    chapter: "usa-east",
                    profile_completeness: 90
                }
            ],
            pagination: { total: 2, page: 1, pages: 1, has_next: false, has_prev: false }
        };
    }
}

// ===============================
// FIXED AUTHENTICATION FUNCTIONS
// ===============================

// Replace the auth functions in main.js and auth.js
async function fixedHandleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
        showError('login-error', 'Please fill in all fields.');
        return;
    }

    showLoading('login-btn');
    clearError('login-error');

    try {
        const response = await window.apiService.login({ username, password });
        
        if (response.success) {
            closeModal('login-modal');
            showNotification('Login successful!');
            showDashboard();
        } else {
            showError('login-error', response.message);
        }
    } catch (error) {
        console.error('[LOGIN] Error:', error);
        let errorMessage = 'Login failed. ';
        
        if (error.message.includes('connect') || error.message.includes('fetch')) {
            errorMessage += 'Cannot connect to server. Please ensure the Flask backend is running.';
        } else {
            errorMessage += error.message || 'Please check your credentials and try again.';
        }
        
        showError('login-error', errorMessage);
    } finally {
        hideLoading('login-btn', 'Login');
    }
}

async function fixedHandleRegister() {
    // Get form data
    const formData = {
        username: document.getElementById('register-username').value.trim(),
        email: document.getElementById('register-email').value.trim(),
        password: document.getElementById('register-password').value,
        confirmPassword: document.getElementById('register-confirm-password').value,
        batch: document.getElementById('register-batch').value,
        chapter: document.getElementById('register-chapter').value,
        position: document.getElementById('register-position').value.trim(),
        company: document.getElementById('register-company').value.trim(),
        industry: document.getElementById('register-industry').value
    };

    // Validate required fields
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

    showLoading('register-btn');
    clearError('register-error');

    try {
        const response = await window.apiService.register(formData);
        
        if (response.success) {
            showSuccess('register-success', 'Registration successful!');
            
            setTimeout(() => {
                closeModal('register-modal');
                showNotification('Welcome to Alumni Meet 2025!');
                showDashboard();
            }, 1500);
        } else {
            showError('register-error', response.message);
        }
    } catch (error) {
        console.error('[REGISTER] Error:', error);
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

function fixedHandleLogout() {
    console.log('[AUTH] Logging out user');
    
    window.apiService.auth.clearAuth();
    
    // Reset UI
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    
    document.querySelectorAll('[id$="-section"]').forEach(section => {
        section.classList.add('hidden');
    });
    
    showHero();
    showNotification('Logged out successfully!');
}

// ===============================
// INITIALIZATION
// ===============================

function initializeFixedAuth() {
    console.log('[INIT] Initializing fixed authentication system...');
    
    // Create the fixed API service
    window.apiService = new FixedApiService();
    
    // Override global auth functions
    window.handleLogin = fixedHandleLogin;
    window.handleRegister = fixedHandleRegister;
    window.handleLogout = fixedHandleLogout;
    
    // Check if user is already authenticated
    if (window.apiService.auth.isAuthenticated()) {
        console.log('[INIT] User already authenticated, showing dashboard');
        showDashboard();
    } else {
        console.log('[INIT] No authenticated user, showing hero');
        showHero();
    }
    
    console.log('[INIT] Fixed authentication system ready!');
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initializeFixedAuth, 100);
});

// Export for global access
window.CentralizedAuthManager = CentralizedAuthManager;
window.FixedApiService = FixedApiService;