

// // // // ***************************************************************************************************
// // // // ************************************************************************************************************

// // // // // // // // // // js/api-service.js - FIXED: API Service that NEVER auto-logouts user
// // // // // // // // // class ApiService {
// // // // // // // // //     constructor() {
// // // // // // // // //         this.baseURL = 'http://127.0.0.1:5000/api';
// // // // // // // // //         this.token = null;
// // // // // // // // //         console.log('[API] Initialized with base URL:', this.baseURL);
// // // // // // // // //     }

// // // // // // // // //     setToken(token) {
// // // // // // // // //         this.token = token;
// // // // // // // // //         window.authToken = token;
// // // // // // // // //         console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
// // // // // // // // //     }

// // // // // // // // //     getCurrentToken() {
// // // // // // // // //         // Get token from multiple sources
// // // // // // // // //         return this.token || window.authToken || window.loadTokenFromMemory?.();
// // // // // // // // //     }

// // // // // // // // //     getHeaders(contentType = 'application/json') {
// // // // // // // // //         const headers = {
// // // // // // // // //             'Content-Type': contentType,
// // // // // // // // //             'Accept': 'application/json'
// // // // // // // // //         };

// // // // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // // // //         if (currentToken) {
// // // // // // // // //             headers['Authorization'] = `Bearer ${currentToken}`;
// // // // // // // // //             console.log('[API] Adding authorization header');
// // // // // // // // //         }

// // // // // // // // //         return headers;
// // // // // // // // //     }

// // // // // // // // //     async makeRequest(endpoint, options = {}) {
// // // // // // // // //         const url = `${this.baseURL}${endpoint}`;
        
// // // // // // // // //         const config = {
// // // // // // // // //             method: options.method || 'GET',
// // // // // // // // //             headers: this.getHeaders(),
// // // // // // // // //             ...options
// // // // // // // // //         };

// // // // // // // // //         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
// // // // // // // // //             config.body = JSON.stringify(options.data);
// // // // // // // // //         }

// // // // // // // // //         console.log(`[API] ${config.method} ${url}`);
// // // // // // // // //         if (options.data) console.log('[API] Request data:', options.data);

// // // // // // // // //         try {
// // // // // // // // //             const response = await fetch(url, config);
            
// // // // // // // // //             // Check if response is JSON
// // // // // // // // //             const contentType = response.headers.get('content-type');
// // // // // // // // //             let data;
            
// // // // // // // // //             if (contentType && contentType.includes('application/json')) {
// // // // // // // // //                 try {
// // // // // // // // //                     data = await response.json();
// // // // // // // // //                 } catch (parseError) {
// // // // // // // // //                     console.error('[API] JSON parse error:', parseError);
// // // // // // // // //                     throw new Error('Server returned invalid response format');
// // // // // // // // //                 }
// // // // // // // // //             } else {
// // // // // // // // //                 const text = await response.text();
// // // // // // // // //                 console.error('[API] Non-JSON response:', text.substring(0, 200));
// // // // // // // // //                 throw new Error(`Server error: ${response.status}`);
// // // // // // // // //             }
            
// // // // // // // // //             console.log('[API] Response status:', response.status);
// // // // // // // // //             console.log('[API] Response data:', data);

// // // // // // // // //             // FIXED: Handle 401 WITHOUT automatic logout
// // // // // // // // //             if (response.status === 401) {
// // // // // // // // //                 console.log('[API] Received 401 - authentication issue');
                
// // // // // // // // //                 // Just throw the error - let the calling code decide what to do
// // // // // // // // //                 throw new Error(data.message || 'Authentication failed');
// // // // // // // // //             }

// // // // // // // // //             if (!response.ok) {
// // // // // // // // //                 throw new Error(data.message || `Request failed with status: ${response.status}`);
// // // // // // // // //             }

// // // // // // // // //             return data;
            
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[API] Request failed:', error);
            
// // // // // // // // //             // Network error detection
// // // // // // // // //             if (error.name === 'TypeError' && error.message.includes('fetch')) {
// // // // // // // // //                 throw new Error('Cannot connect to server. Please ensure the Flask backend is running on http://127.0.0.1:5000');
// // // // // // // // //             }
            
// // // // // // // // //             if (error.message.includes('NetworkError') || error.message.includes('CORS')) {
// // // // // // // // //                 throw new Error('Network error. Check if the Flask server is running and CORS is properly configured.');
// // // // // // // // //             }
            
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     // ===============================
// // // // // // // // //     // AUTHENTICATION ENDPOINTS
// // // // // // // // //     // ===============================

// // // // // // // // //     async login(credentials) {
// // // // // // // // //         console.log('[AUTH] Login attempt for:', credentials.username);
        
// // // // // // // // //         if (!credentials.username || !credentials.password) {
// // // // // // // // //             throw new Error('Username and password are required');
// // // // // // // // //         }

// // // // // // // // //         try {
// // // // // // // // //             const response = await this.makeRequest('/login', {
// // // // // // // // //                 method: 'POST',
// // // // // // // // //                 data: {
// // // // // // // // //                     username: credentials.username.trim(),
// // // // // // // // //                     password: credentials.password
// // // // // // // // //                 }
// // // // // // // // //             });

// // // // // // // // //             if (response.success && response.token) {
// // // // // // // // //                 this.setToken(response.token);
// // // // // // // // //                 console.log('[AUTH] Login successful');
// // // // // // // // //             }

// // // // // // // // //             return response;
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[AUTH] Login failed:', error.message);
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async register(userData) {
// // // // // // // // //         console.log('[AUTH] Registration attempt for:', userData.username);
        
// // // // // // // // //         try {
// // // // // // // // //             const requiredFields = ['username', 'email', 'password', 'batch', 'chapter', 'position', 'company', 'industry'];
// // // // // // // // //             const missingFields = requiredFields.filter(field => !userData[field]);
            
// // // // // // // // //             if (missingFields.length > 0) {
// // // // // // // // //                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
// // // // // // // // //             }

// // // // // // // // //             const response = await this.makeRequest('/register', {
// // // // // // // // //                 method: 'POST',
// // // // // // // // //                 data: userData
// // // // // // // // //             });

// // // // // // // // //             if (response.success && response.token) {
// // // // // // // // //                 this.setToken(response.token);
// // // // // // // // //                 console.log('[AUTH] Registration successful');
// // // // // // // // //             }

// // // // // // // // //             return response;
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[AUTH] Registration failed:', error.message);
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async logout() {
// // // // // // // // //         try {
// // // // // // // // //             const response = await this.makeRequest('/logout', {
// // // // // // // // //                 method: 'POST'
// // // // // // // // //             });

// // // // // // // // //             this.setToken(null);
// // // // // // // // //             return response;
// // // // // // // // //         } catch (error) {
// // // // // // // // //             this.setToken(null);
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     // ===============================
// // // // // // // // //     // PROFILE ENDPOINTS - FIXED: NO AUTO-LOGOUT
// // // // // // // // //     // ===============================

// // // // // // // // //     async getProfile() {
// // // // // // // // //         console.log('[PROFILE] Getting profile...');
        
// // // // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // // // //         if (!currentToken) {
// // // // // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // // // // //         }

// // // // // // // // //         try {
// // // // // // // // //             return await this.makeRequest('/profile');
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[PROFILE] Get profile failed:', error.message);
            
// // // // // // // // //             // FIXED: Don't clear tokens or logout automatically
// // // // // // // // //             // Just throw the error and let the calling code handle it
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async updateProfile(profileData) {
// // // // // // // // //         console.log('[PROFILE] Starting profile update...');
// // // // // // // // //         console.log('[PROFILE] Profile data to send:', profileData);
        
// // // // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // // // //         if (!currentToken) {
// // // // // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // // // // //         }

// // // // // // // // //         // Ensure this instance has the token
// // // // // // // // //         if (!this.token && currentToken) {
// // // // // // // // //             this.setToken(currentToken);
// // // // // // // // //         }

// // // // // // // // //         try {
// // // // // // // // //             const response = await this.makeRequest('/profile', {
// // // // // // // // //                 method: 'PUT',
// // // // // // // // //                 data: profileData
// // // // // // // // //             });

// // // // // // // // //             console.log('[PROFILE] Profile update successful:', response);
// // // // // // // // //             return response;
            
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[PROFILE] Profile update failed:', error.message);
            
// // // // // // // // //             // FIXED: Don't automatically logout on errors
// // // // // // // // //             // Just throw the error and let the calling code handle it appropriately
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     // ===============================
// // // // // // // // //     // DATA ENDPOINTS - SAFE
// // // // // // // // //     // ===============================

// // // // // // // // //     async getJobs(params = {}) {
// // // // // // // // //         try {
// // // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
// // // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // // //         } catch (error) {
// // // // // // // // //             // Return empty result for non-critical data if auth fails
// // // // // // // // //             if (error.message.includes('Authentication')) {
// // // // // // // // //                 console.log('[API] Jobs request failed due to auth, returning empty result');
// // // // // // // // //                 return { success: true, jobs: [] };
// // // // // // // // //             }
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async getAlumni(params = {}) {
// // // // // // // // //         try {
// // // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // // //             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
// // // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // // //         } catch (error) {
// // // // // // // // //             if (error.message.includes('Authentication')) {
// // // // // // // // //                 console.log('[API] Alumni request failed due to auth, returning empty result');
// // // // // // // // //                 return { success: true, alumni: [] };
// // // // // // // // //             }
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async getBusinesses(params = {}) {
// // // // // // // // //         try {
// // // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // // //             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
// // // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // // //         } catch (error) {
// // // // // // // // //             if (error.message.includes('Authentication')) {
// // // // // // // // //                 console.log('[API] Businesses request failed due to auth, returning empty result');
// // // // // // // // //                 return { success: true, businesses: [] };
// // // // // // // // //             }
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async getEvents(params = {}) {
// // // // // // // // //         try {
// // // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // // //             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
// // // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // // //         } catch (error) {
// // // // // // // // //             if (error.message.includes('Authentication')) {
// // // // // // // // //                 console.log('[API] Events request failed due to auth, returning empty result');
// // // // // // // // //                 return { success: true, events: [] };
// // // // // // // // //             }
// // // // // // // // //             throw error;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async healthCheck() {
// // // // // // // // //         console.log('[API] Performing health check...');
// // // // // // // // //         try {
// // // // // // // // //             // Health check doesn't need authentication
// // // // // // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // // // // // //                 method: 'GET',
// // // // // // // // //                 headers: {
// // // // // // // // //                     'Content-Type': 'application/json'
// // // // // // // // //                 }
// // // // // // // // //             });
            
// // // // // // // // //             if (!response.ok) {
// // // // // // // // //                 throw new Error(`Health check failed with status: ${response.status}`);
// // // // // // // // //             }
            
// // // // // // // // //             return await response.json();
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[API] Health check failed:', error);
// // // // // // // // //             throw new Error(error.message || 'Health check failed');
// // // // // // // // //         }
// // // // // // // // //     }
// // // // // // // // // }

// // // // // // // // // // ADD THESE METHODS TO YOUR EXISTING ApiService CLASS in api-service.js
// // // // // // // // // // Just paste these inside your existing ApiService class, before the closing brace

// // // // // // // // //     // ===============================
// // // // // // // // //     // ENHANCED JOB METHODS - ADD THESE TO YOUR EXISTING CLASS
// // // // // // // // //     // ===============================

// // // // // // // // //     async createJob(jobData) {
// // // // // // // // //         try {
// // // // // // // // //             console.log('[JOB API] Creating job:', jobData);
            
// // // // // // // // //             // Add poster information
// // // // // // // // //             if (window.currentUser) {
// // // // // // // // //                 jobData.posted_by_name = window.currentUser.full_name;
// // // // // // // // //                 jobData.posted_by_id = window.currentUser.id;
// // // // // // // // //                 jobData.posted_by_email = window.currentUser.email;
// // // // // // // // //             }
            
// // // // // // // // //             // Add timestamp
// // // // // // // // //             jobData.created_at = new Date().toISOString();
            
// // // // // // // // //             const response = await this.makeRequest('/jobs', {
// // // // // // // // //                 method: 'POST',
// // // // // // // // //                 data: jobData
// // // // // // // // //             });
            
// // // // // // // // //             console.log('[JOB API] Job created successfully:', response);
// // // // // // // // //             return response;
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[JOB API] Failed to create job:', error);
            
// // // // // // // // //             // For now, simulate success and store locally
// // // // // // // // //             const mockResponse = {
// // // // // // // // //                 success: true,
// // // // // // // // //                 message: 'Job posted successfully (stored locally)',
// // // // // // // // //                 job: { ...jobData, id: Date.now() }
// // // // // // // // //             };
            
// // // // // // // // //             // Store in localStorage for testing
// // // // // // // // //             let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // // // // // // // //             localJobs.push(mockResponse.job);
// // // // // // // // //             localStorage.setItem('localJobs', JSON.stringify(localJobs));
            
// // // // // // // // //             return mockResponse;
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async applyToJob(jobId, applicationData) {
// // // // // // // // //         try {
// // // // // // // // //             console.log('[JOB API] Applying to job:', jobId, applicationData);
            
// // // // // // // // //             const response = await this.makeRequest(`/jobs/${jobId}/apply`, {
// // // // // // // // //                 method: 'POST',
// // // // // // // // //                 data: {
// // // // // // // // //                     ...applicationData,
// // // // // // // // //                     applicant_id: window.currentUser?.id,
// // // // // // // // //                     applied_at: new Date().toISOString()
// // // // // // // // //                 }
// // // // // // // // //             });
            
// // // // // // // // //             return response;
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[JOB API] Failed to apply to job:', error);
            
// // // // // // // // //             // Simulate success for testing
// // // // // // // // //             return {
// // // // // // // // //                 success: true,
// // // // // // // // //                 message: 'Application submitted successfully'
// // // // // // // // //             };
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     async saveJob(jobId) {
// // // // // // // // //         try {
// // // // // // // // //             return await this.makeRequest(`/jobs/${jobId}/save`, {
// // // // // // // // //                 method: 'POST'
// // // // // // // // //             });
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[JOB API] Failed to save job:', error);
// // // // // // // // //             // Fallback to localStorage
// // // // // // // // //             let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // // // // // // //             if (!savedJobs.includes(jobId)) {
// // // // // // // // //                 savedJobs.push(jobId);
// // // // // // // // //                 localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
// // // // // // // // //             }
// // // // // // // // //             return { success: true, message: 'Job saved locally' };
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     // ===============================
// // // // // // // // //     // ENHANCED getJobs METHOD - REPLACE YOUR EXISTING ONE
// // // // // // // // //     // ===============================

// // // // // // // // //     async getJobs(params = {}) {
// // // // // // // // //         try {
// // // // // // // // //             // Add user location context if available
// // // // // // // // //             if (window.currentUser && window.currentUser.location && !params.location) {
// // // // // // // // //                 params.user_location = window.currentUser.location;
// // // // // // // // //             }
            
// // // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
// // // // // // // // //             console.log('[JOB API] Fetching jobs with params:', params);
// // // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // // //         } catch (error) {
// // // // // // // // //             console.error('[JOB API] Failed to fetch jobs, using mock data:', error);
// // // // // // // // //             // Return enhanced mock data
// // // // // // // // //             return this.getMockJobs(params);
// // // // // // // // //         }
// // // // // // // // //     }

// // // // // // // // //     // ===============================
// // // // // // // // //     // MOCK DATA METHOD - ADD THIS
// // // // // // // // //     // ===============================

// // // // // // // // //     getMockJobs(params = {}) {
// // // // // // // // //         // Get locally stored jobs first
// // // // // // // // //         let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
        
// // // // // // // // //         const mockJobs = [
// // // // // // // // //             {
// // // // // // // // //                 id: 1,
// // // // // // // // //                 title: "Senior Frontend Developer",
// // // // // // // // //                 company: "TechCorp Solutions",
// // // // // // // // //                 location: "Mumbai, Maharashtra",
// // // // // // // // //                 salary_range: "₹12-18 LPA",
// // // // // // // // //                 job_type: "Full-time",
// // // // // // // // //                 is_remote: true,
// // // // // // // // //                 description: "We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building user-friendly web applications using React, JavaScript, and modern web technologies.",
// // // // // // // // //                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
// // // // // // // // //                 created_at: "2024-12-01T10:00:00Z",
// // // // // // // // //                 posted_by_name: "Rahul Sharma",
// // // // // // // // //                 posted_by: 101
// // // // // // // // //             },
// // // // // // // // //             {
// // // // // // // // //                 id: 2,
// // // // // // // // //                 title: "Data Scientist",
// // // // // // // // //                 company: "Analytics Hub",
// // // // // // // // //                 location: "Bangalore, Karnataka",
// // // // // // // // //                 salary_range: "₹15-25 LPA",
// // // // // // // // //                 job_type: "Full-time",
// // // // // // // // //                 is_remote: false,
// // // // // // // // //                 description: "Join our data science team to work on cutting-edge machine learning projects. You'll analyze large datasets and build predictive models to drive business decisions.",
// // // // // // // // //                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
// // // // // // // // //                 created_at: "2024-11-28T14:30:00Z",
// // // // // // // // //                 posted_by_name: "Priya Patel",
// // // // // // // // //                 posted_by: 102
// // // // // // // // //             },
// // // // // // // // //             {
// // // // // // // // //                 id: 3,
// // // // // // // // //                 title: "Marketing Manager",
// // // // // // // // //                 company: "Brand Builders",
// // // // // // // // //                 location: "Delhi, Delhi",
// // // // // // // // //                 salary_range: "₹8-12 LPA",
// // // // // // // // //                 job_type: "Full-time",
// // // // // // // // //                 is_remote: false,
// // // // // // // // //                 description: "Lead our marketing initiatives and develop comprehensive marketing strategies. Perfect opportunity for someone with 3-5 years of marketing experience.",
// // // // // // // // //                 skills: ["Digital Marketing", "Content Strategy", "SEO", "Social Media", "Analytics"],
// // // // // // // // //                 created_at: "2024-11-25T09:15:00Z",
// // // // // // // // //                 posted_by_name: null,
// // // // // // // // //                 posted_by: null
// // // // // // // // //             },
// // // // // // // // //             {
// // // // // // // // //                 id: 4,
// // // // // // // // //                 title: "Freelance Web Developer",
// // // // // // // // //                 company: "Ramnad Tech Services",
// // // // // // // // //                 location: "Ramnad, Tamil Nadu",
// // // // // // // // //                 salary_range: "₹500-1500/day",
// // // // // // // // //                 job_type: "Freelance",
// // // // // // // // //                 is_remote: true,
// // // // // // // // //                 description: "Looking for a local freelance developer to help with client projects. Must be available for occasional in-person meetings in Ramnad area.",
// // // // // // // // //                 skills: ["PHP", "WordPress", "JavaScript", "HTML", "CSS"],
// // // // // // // // //                 created_at: "2024-11-30T16:45:00Z",
// // // // // // // // //                 posted_by_name: "Murugan K",
// // // // // // // // //                 posted_by: 103
// // // // // // // // //             },
// // // // // // // // //             ...localJobs  // Add user-posted jobs
// // // // // // // // //         ];

// // // // // // // // //         // Filter based on search parameters
// // // // // // // // //         let filteredJobs = mockJobs;

// // // // // // // // //         if (params.search) {
// // // // // // // // //             const searchTerm = params.search.toLowerCase();
// // // // // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // // // // //                 job.title.toLowerCase().includes(searchTerm) ||
// // // // // // // // //                 job.company.toLowerCase().includes(searchTerm) ||
// // // // // // // // //                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
// // // // // // // // //             );
// // // // // // // // //         }

// // // // // // // // //         if (params.location && params.location !== '') {
// // // // // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // // // // //                 job.location.toLowerCase().includes(params.location.toLowerCase())
// // // // // // // // //             );
// // // // // // // // //         }

// // // // // // // // //         if (params.remote === 'true') {
// // // // // // // // //             filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // // // // // // //         }

// // // // // // // // //         if (params.alumni_only === 'true') {
// // // // // // // // //             filteredJobs = filteredJobs.filter(job => job.posted_by_name);
// // // // // // // // //         }

// // // // // // // // //         // Filter by user's location preference
// // // // // // // // //         if (params.user_location) {
// // // // // // // // //             const userLocationLower = params.user_location.toLowerCase();
// // // // // // // // //             // Prioritize local jobs but don't exclude others
// // // // // // // // //             filteredJobs.sort((a, b) => {
// // // // // // // // //                 const aLocal = a.location.toLowerCase().includes(userLocationLower);
// // // // // // // // //                 const bLocal = b.location.toLowerCase().includes(userLocationLower);
// // // // // // // // //                 if (aLocal && !bLocal) return -1;
// // // // // // // // //                 if (!aLocal && bLocal) return 1;
// // // // // // // // //                 return 0;
// // // // // // // // //             });
// // // // // // // // //         }

// // // // // // // // //         return {
// // // // // // // // //             success: true,
// // // // // // // // //             jobs: filteredJobs,
// // // // // // // // //             total: filteredJobs.length
// // // // // // // // //         };
// // // // // // // // //     }



// // // // // // // // // // Create and expose global instance
// // // // // // // // // console.log('[API] Creating global API service instance...');
// // // // // // // // // window.apiService = new ApiService();

// // // // // // // // // console.log('[API] FIXED API Service Module Loaded Successfully!');


// // // // // // // // // js/api-service.js - FIXED: API Service that NEVER auto-logouts user
// // // // // // // // class ApiService {
// // // // // // // //     constructor() {
// // // // // // // //         this.baseURL = 'http://127.0.0.1:5000/api';
// // // // // // // //         this.token = null;
// // // // // // // //         console.log('[API] Initialized with base URL:', this.baseURL);
// // // // // // // //     }

// // // // // // // //     setToken(token) {
// // // // // // // //         this.token = token;
// // // // // // // //         window.authToken = token;
// // // // // // // //         console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
// // // // // // // //     }

// // // // // // // //     getCurrentToken() {
// // // // // // // //         // Get token from multiple sources
// // // // // // // //         return this.token || window.authToken || window.loadTokenFromMemory?.();
// // // // // // // //     }

// // // // // // // //     getHeaders(contentType = 'application/json') {
// // // // // // // //         const headers = {
// // // // // // // //             'Content-Type': contentType,
// // // // // // // //             'Accept': 'application/json'
// // // // // // // //         };

// // // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // // //         if (currentToken) {
// // // // // // // //             headers['Authorization'] = `Bearer ${currentToken}`;
// // // // // // // //             console.log('[API] Adding authorization header');
// // // // // // // //         }

// // // // // // // //         return headers;
// // // // // // // //     }

// // // // // // // //     async makeRequest(endpoint, options = {}) {
// // // // // // // //         const url = `${this.baseURL}${endpoint}`;
        
// // // // // // // //         const config = {
// // // // // // // //             method: options.method || 'GET',
// // // // // // // //             headers: this.getHeaders(),
// // // // // // // //             ...options
// // // // // // // //         };

// // // // // // // //         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
// // // // // // // //             config.body = JSON.stringify(options.data);
// // // // // // // //         }

// // // // // // // //         console.log(`[API] ${config.method} ${url}`);
// // // // // // // //         if (options.data) console.log('[API] Request data:', options.data);

// // // // // // // //         try {
// // // // // // // //             const response = await fetch(url, config);
            
// // // // // // // //             // Check if response is JSON
// // // // // // // //             const contentType = response.headers.get('content-type');
// // // // // // // //             let data;
            
// // // // // // // //             if (contentType && contentType.includes('application/json')) {
// // // // // // // //                 try {
// // // // // // // //                     data = await response.json();
// // // // // // // //                 } catch (parseError) {
// // // // // // // //                     console.error('[API] JSON parse error:', parseError);
// // // // // // // //                     throw new Error('Server returned invalid response format');
// // // // // // // //                 }
// // // // // // // //             } else {
// // // // // // // //                 const text = await response.text();
// // // // // // // //                 console.error('[API] Non-JSON response:', text.substring(0, 200));
// // // // // // // //                 throw new Error(`Server error: ${response.status}`);
// // // // // // // //             }
            
// // // // // // // //             console.log('[API] Response status:', response.status);
// // // // // // // //             console.log('[API] Response data:', data);

// // // // // // // //             // FIXED: Handle 401 WITHOUT automatic logout
// // // // // // // //             if (response.status === 401) {
// // // // // // // //                 console.log('[API] Received 401 - authentication issue');
                
// // // // // // // //                 // Just throw the error - let the calling code decide what to do
// // // // // // // //                 throw new Error(data.message || 'Authentication failed');
// // // // // // // //             }

// // // // // // // //             if (!response.ok) {
// // // // // // // //                 throw new Error(data.message || `Request failed with status: ${response.status}`);
// // // // // // // //             }

// // // // // // // //             return data;
            
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[API] Request failed:', error);
            
// // // // // // // //             // Network error detection
// // // // // // // //             if (error.name === 'TypeError' && error.message.includes('fetch')) {
// // // // // // // //                 throw new Error('Cannot connect to server. Please ensure the Flask backend is running on http://127.0.0.1:5000');
// // // // // // // //             }
            
// // // // // // // //             if (error.message.includes('NetworkError') || error.message.includes('CORS')) {
// // // // // // // //                 throw new Error('Network error. Check if the Flask server is running and CORS is properly configured.');
// // // // // // // //             }
            
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     // ===============================
// // // // // // // //     // AUTHENTICATION ENDPOINTS
// // // // // // // //     // ===============================

// // // // // // // //     async login(credentials) {
// // // // // // // //         console.log('[AUTH] Login attempt for:', credentials.username);
        
// // // // // // // //         if (!credentials.username || !credentials.password) {
// // // // // // // //             throw new Error('Username and password are required');
// // // // // // // //         }

// // // // // // // //         try {
// // // // // // // //             const response = await this.makeRequest('/login', {
// // // // // // // //                 method: 'POST',
// // // // // // // //                 data: {
// // // // // // // //                     username: credentials.username.trim(),
// // // // // // // //                     password: credentials.password
// // // // // // // //                 }
// // // // // // // //             });

// // // // // // // //             if (response.success && response.token) {
// // // // // // // //                 this.setToken(response.token);
// // // // // // // //                 console.log('[AUTH] Login successful');
// // // // // // // //             }

// // // // // // // //             return response;
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[AUTH] Login failed:', error.message);
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async register(userData) {
// // // // // // // //         console.log('[AUTH] Registration attempt for:', userData.username);
        
// // // // // // // //         try {
// // // // // // // //             const requiredFields = ['username', 'email', 'password', 'batch', 'chapter', 'position', 'company', 'industry'];
// // // // // // // //             const missingFields = requiredFields.filter(field => !userData[field]);
            
// // // // // // // //             if (missingFields.length > 0) {
// // // // // // // //                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
// // // // // // // //             }

// // // // // // // //             const response = await this.makeRequest('/register', {
// // // // // // // //                 method: 'POST',
// // // // // // // //                 data: userData
// // // // // // // //             });

// // // // // // // //             if (response.success && response.token) {
// // // // // // // //                 this.setToken(response.token);
// // // // // // // //                 console.log('[AUTH] Registration successful');
// // // // // // // //             }

// // // // // // // //             return response;
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[AUTH] Registration failed:', error.message);
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async logout() {
// // // // // // // //         try {
// // // // // // // //             const response = await this.makeRequest('/logout', {
// // // // // // // //                 method: 'POST'
// // // // // // // //             });

// // // // // // // //             this.setToken(null);
// // // // // // // //             return response;
// // // // // // // //         } catch (error) {
// // // // // // // //             this.setToken(null);
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     // ===============================
// // // // // // // //     // PROFILE ENDPOINTS - FIXED: NO AUTO-LOGOUT
// // // // // // // //     // ===============================

// // // // // // // //     async getProfile() {
// // // // // // // //         console.log('[PROFILE] Getting profile...');
        
// // // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // // //         if (!currentToken) {
// // // // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // // // //         }

// // // // // // // //         try {
// // // // // // // //             return await this.makeRequest('/profile');
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[PROFILE] Get profile failed:', error.message);
            
// // // // // // // //             // FIXED: Don't clear tokens or logout automatically
// // // // // // // //             // Just throw the error and let the calling code handle it
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async updateProfile(profileData) {
// // // // // // // //         console.log('[PROFILE] Starting profile update...');
// // // // // // // //         console.log('[PROFILE] Profile data to send:', profileData);
        
// // // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // // //         if (!currentToken) {
// // // // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // // // //         }

// // // // // // // //         // Ensure this instance has the token
// // // // // // // //         if (!this.token && currentToken) {
// // // // // // // //             this.setToken(currentToken);
// // // // // // // //         }

// // // // // // // //         try {
// // // // // // // //             const response = await this.makeRequest('/profile', {
// // // // // // // //                 method: 'PUT',
// // // // // // // //                 data: profileData
// // // // // // // //             });

// // // // // // // //             console.log('[PROFILE] Profile update successful:', response);
// // // // // // // //             return response;
            
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[PROFILE] Profile update failed:', error.message);
            
// // // // // // // //             // FIXED: Don't automatically logout on errors
// // // // // // // //             // Just throw the error and let the calling code handle it appropriately
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     // ===============================
// // // // // // // //     // DATA ENDPOINTS - SAFE
// // // // // // // //     // ===============================

// // // // // // // //     async getJobs(params = {}) {
// // // // // // // //         try {
// // // // // // // //             // Add user location context if available
// // // // // // // //             if (window.currentUser && window.currentUser.location && !params.location) {
// // // // // // // //                 params.user_location = window.currentUser.location;
// // // // // // // //             }
            
// // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
// // // // // // // //             console.log('[JOB API] Fetching jobs with params:', params);
// // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[JOB API] Failed to fetch jobs, using mock data:', error);
// // // // // // // //             // Return enhanced mock data
// // // // // // // //             return this.getMockJobs(params);
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async getAlumni(params = {}) {
// // // // // // // //         try {
// // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // //             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
// // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // //         } catch (error) {
// // // // // // // //             if (error.message.includes('Authentication')) {
// // // // // // // //                 console.log('[API] Alumni request failed due to auth, returning empty result');
// // // // // // // //                 return { success: true, alumni: [] };
// // // // // // // //             }
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async getBusinesses(params = {}) {
// // // // // // // //         try {
// // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // //             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
// // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // //         } catch (error) {
// // // // // // // //             if (error.message.includes('Authentication')) {
// // // // // // // //                 console.log('[API] Businesses request failed due to auth, returning empty result');
// // // // // // // //                 return { success: true, businesses: [] };
// // // // // // // //             }
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async getEvents(params = {}) {
// // // // // // // //         try {
// // // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // // //             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
// // // // // // // //             return await this.makeRequest(endpoint);
// // // // // // // //         } catch (error) {
// // // // // // // //             if (error.message.includes('Authentication')) {
// // // // // // // //                 console.log('[API] Events request failed due to auth, returning empty result');
// // // // // // // //                 return { success: true, events: [] };
// // // // // // // //             }
// // // // // // // //             throw error;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async healthCheck() {
// // // // // // // //         console.log('[API] Performing health check...');
// // // // // // // //         try {
// // // // // // // //             // Health check doesn't need authentication
// // // // // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // // // // //                 method: 'GET',
// // // // // // // //                 headers: {
// // // // // // // //                     'Content-Type': 'application/json'
// // // // // // // //                 }
// // // // // // // //             });
            
// // // // // // // //             if (!response.ok) {
// // // // // // // //                 throw new Error(`Health check failed with status: ${response.status}`);
// // // // // // // //             }
            
// // // // // // // //             return await response.json();
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[API] Health check failed:', error);
// // // // // // // //             throw new Error(error.message || 'Health check failed');
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     // ===============================
// // // // // // // //     // ENHANCED JOB METHODS
// // // // // // // //     // ===============================

// // // // // // // //     async createJob(jobData) {
// // // // // // // //         try {
// // // // // // // //             console.log('[JOB API] Creating job:', jobData);
            
// // // // // // // //             // Add poster information
// // // // // // // //             if (window.currentUser) {
// // // // // // // //                 jobData.posted_by_name = window.currentUser.full_name;
// // // // // // // //                 jobData.posted_by_id = window.currentUser.id;
// // // // // // // //                 jobData.posted_by_email = window.currentUser.email;
// // // // // // // //             }
            
// // // // // // // //             // Add timestamp
// // // // // // // //             jobData.created_at = new Date().toISOString();
            
// // // // // // // //             const response = await this.makeRequest('/jobs', {
// // // // // // // //                 method: 'POST',
// // // // // // // //                 data: jobData
// // // // // // // //             });
            
// // // // // // // //             console.log('[JOB API] Job created successfully:', response);
// // // // // // // //             return response;
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[JOB API] Failed to create job:', error);
            
// // // // // // // //             // For now, simulate success and store locally
// // // // // // // //             const mockResponse = {
// // // // // // // //                 success: true,
// // // // // // // //                 message: 'Job posted successfully (stored locally)',
// // // // // // // //                 job: { ...jobData, id: Date.now() }
// // // // // // // //             };
            
// // // // // // // //             // Store in localStorage for testing
// // // // // // // //             let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // // // // // // //             localJobs.push(mockResponse.job);
// // // // // // // //             localStorage.setItem('localJobs', JSON.stringify(localJobs));
            
// // // // // // // //             return mockResponse;
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async applyToJob(jobId, applicationData) {
// // // // // // // //         try {
// // // // // // // //             console.log('[JOB API] Applying to job:', jobId, applicationData);
            
// // // // // // // //             const response = await this.makeRequest(`/jobs/${jobId}/apply`, {
// // // // // // // //                 method: 'POST',
// // // // // // // //                 data: {
// // // // // // // //                     ...applicationData,
// // // // // // // //                     applicant_id: window.currentUser?.id,
// // // // // // // //                     applied_at: new Date().toISOString()
// // // // // // // //                 }
// // // // // // // //             });
            
// // // // // // // //             return response;
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[JOB API] Failed to apply to job:', error);
            
// // // // // // // //             // Simulate success for testing
// // // // // // // //             return {
// // // // // // // //                 success: true,
// // // // // // // //                 message: 'Application submitted successfully'
// // // // // // // //             };
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     async saveJob(jobId) {
// // // // // // // //         try {
// // // // // // // //             return await this.makeRequest(`/jobs/${jobId}/save`, {
// // // // // // // //                 method: 'POST'
// // // // // // // //             });
// // // // // // // //         } catch (error) {
// // // // // // // //             console.error('[JOB API] Failed to save job:', error);
// // // // // // // //             // Fallback to localStorage
// // // // // // // //             let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // // // // // //             if (!savedJobs.includes(jobId)) {
// // // // // // // //                 savedJobs.push(jobId);
// // // // // // // //                 localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
// // // // // // // //             }
// // // // // // // //             return { success: true, message: 'Job saved locally' };
// // // // // // // //         }
// // // // // // // //     }

// // // // // // // //     // ===============================
// // // // // // // //     // MOCK DATA METHOD
// // // // // // // //     // ===============================

// // // // // // // //     getMockJobs(params = {}) {
// // // // // // // //         // Get locally stored jobs first
// // // // // // // //         let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
        
// // // // // // // //         const mockJobs = [
// // // // // // // //             {
// // // // // // // //                 id: 1,
// // // // // // // //                 title: "Senior Frontend Developer",
// // // // // // // //                 company: "TechCorp Solutions",
// // // // // // // //                 location: "Mumbai, Maharashtra",
// // // // // // // //                 salary_range: "₹12-18 LPA",
// // // // // // // //                 job_type: "Full-time",
// // // // // // // //                 is_remote: true,
// // // // // // // //                 description: "We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building user-friendly web applications using React, JavaScript, and modern web technologies.",
// // // // // // // //                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
// // // // // // // //                 created_at: "2024-12-01T10:00:00Z",
// // // // // // // //                 posted_by_name: "Rahul Sharma",
// // // // // // // //                 posted_by: 101
// // // // // // // //             },
// // // // // // // //             {
// // // // // // // //                 id: 2,
// // // // // // // //                 title: "Data Scientist",
// // // // // // // //                 company: "Analytics Hub",
// // // // // // // //                 location: "Bangalore, Karnataka",
// // // // // // // //                 salary_range: "₹15-25 LPA",
// // // // // // // //                 job_type: "Full-time",
// // // // // // // //                 is_remote: false,
// // // // // // // //                 description: "Join our data science team to work on cutting-edge machine learning projects. You'll analyze large datasets and build predictive models to drive business decisions.",
// // // // // // // //                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
// // // // // // // //                 created_at: "2024-11-28T14:30:00Z",
// // // // // // // //                 posted_by_name: "Priya Patel",
// // // // // // // //                 posted_by: 102
// // // // // // // //             },
// // // // // // // //             {
// // // // // // // //                 id: 3,
// // // // // // // //                 title: "Marketing Manager",
// // // // // // // //                 company: "Brand Builders",
// // // // // // // //                 location: "Delhi, Delhi",
// // // // // // // //                 salary_range: "₹8-12 LPA",
// // // // // // // //                 job_type: "Full-time",
// // // // // // // //                 is_remote: false,
// // // // // // // //                 description: "Lead our marketing initiatives and develop comprehensive marketing strategies. Perfect opportunity for someone with 3-5 years of marketing experience.",
// // // // // // // //                 skills: ["Digital Marketing", "Content Strategy", "SEO", "Social Media", "Analytics"],
// // // // // // // //                 created_at: "2024-11-25T09:15:00Z",
// // // // // // // //                 posted_by_name: null,
// // // // // // // //                 posted_by: null
// // // // // // // //             },
// // // // // // // //             {
// // // // // // // //                 id: 4,
// // // // // // // //                 title: "Freelance Web Developer",
// // // // // // // //                 company: "Ramnad Tech Services",
// // // // // // // //                 location: "Ramnad, Tamil Nadu",
// // // // // // // //                 salary_range: "₹500-1500/day",
// // // // // // // //                 job_type: "Freelance",
// // // // // // // //                 is_remote: true,
// // // // // // // //                 description: "Looking for a local freelance developer to help with client projects. Must be available for occasional in-person meetings in Ramnad area.",
// // // // // // // //                 skills: ["PHP", "WordPress", "JavaScript", "HTML", "CSS"],
// // // // // // // //                 created_at: "2024-11-30T16:45:00Z",
// // // // // // // //                 posted_by_name: "Murugan K",
// // // // // // // //                 posted_by: 103
// // // // // // // //             },
// // // // // // // //             ...localJobs  // Add user-posted jobs
// // // // // // // //         ];

// // // // // // // //         // Filter based on search parameters
// // // // // // // //         let filteredJobs = mockJobs;

// // // // // // // //         if (params.search) {
// // // // // // // //             const searchTerm = params.search.toLowerCase();
// // // // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // // // //                 job.title.toLowerCase().includes(searchTerm) ||
// // // // // // // //                 job.company.toLowerCase().includes(searchTerm) ||
// // // // // // // //                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
// // // // // // // //             );
// // // // // // // //         }

// // // // // // // //         if (params.location && params.location !== '') {
// // // // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // // // //                 job.location.toLowerCase().includes(params.location.toLowerCase())
// // // // // // // //             );
// // // // // // // //         }

// // // // // // // //         if (params.remote === 'true') {
// // // // // // // //             filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // // // // // //         }

// // // // // // // //         if (params.alumni_only === 'true') {
// // // // // // // //             filteredJobs = filteredJobs.filter(job => job.posted_by_name);
// // // // // // // //         }

// // // // // // // //         // Filter by user's location preference
// // // // // // // //         if (params.user_location) {
// // // // // // // //             const userLocationLower = params.user_location.toLowerCase();
// // // // // // // //             // Prioritize local jobs but don't exclude others
// // // // // // // //             filteredJobs.sort((a, b) => {
// // // // // // // //                 const aLocal = a.location.toLowerCase().includes(userLocationLower);
// // // // // // // //                 const bLocal = b.location.toLowerCase().includes(userLocationLower);
// // // // // // // //                 if (aLocal && !bLocal) return -1;
// // // // // // // //                 if (!aLocal && bLocal) return 1;
// // // // // // // //                 return 0;
// // // // // // // //             });
// // // // // // // //         }

// // // // // // // //         return {
// // // // // // // //             success: true,
// // // // // // // //             jobs: filteredJobs,
// // // // // // // //             total: filteredJobs.length
// // // // // // // //         };
// // // // // // // //     }
// // // // // // // // }

// // // // // // // // // Create and expose global instance
// // // // // // // // console.log('[API] Creating global API service instance...');
// // // // // // // // window.apiService = new ApiService();

// // // // // // // // console.log('[API] FIXED API Service Module Loaded Successfully!');




// // // // // // // // js/api-service.js - Enhanced API Service with Better Error Handling and Debugging
// // // // // // // class ApiService {
// // // // // // //     constructor() {
// // // // // // //         this.baseURL = 'http://127.0.0.1:5000/api';
// // // // // // //         this.token = null;
// // // // // // //         this.isServerOnline = null;
// // // // // // //         console.log('[API] Initialized with base URL:', this.baseURL);
        
// // // // // // //         // Test server connection on initialization
// // // // // // //         this.testConnection();
// // // // // // //     }

// // // // // // //     async testConnection() {
// // // // // // //         try {
// // // // // // //             console.log('[API] Testing server connection...');
// // // // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // // // //                 method: 'GET',
// // // // // // //                 headers: { 'Content-Type': 'application/json' },
// // // // // // //                 timeout: 5000
// // // // // // //             });
            
// // // // // // //             this.isServerOnline = response.ok;
// // // // // // //             console.log('[API] Server status:', this.isServerOnline ? 'ONLINE' : 'OFFLINE');
            
// // // // // // //             if (this.isServerOnline) {
// // // // // // //                 const data = await response.json();
// // // // // // //                 console.log('[API] Server health check:', data);
// // // // // // //             }
// // // // // // //         } catch (error) {
// // // // // // //             this.isServerOnline = false;
// // // // // // //             console.error('[API] Server connection failed:', error.message);
// // // // // // //         }
// // // // // // //     }

// // // // // // //     setToken(token) {
// // // // // // //         this.token = token;
// // // // // // //         window.authToken = token;
// // // // // // //         console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
// // // // // // //     }

// // // // // // //     getCurrentToken() {
// // // // // // //         return this.token || window.authToken || window.loadTokenFromMemory?.();
// // // // // // //     }

// // // // // // //     getHeaders(contentType = 'application/json') {
// // // // // // //         const headers = {
// // // // // // //             'Content-Type': contentType,
// // // // // // //             'Accept': 'application/json',
// // // // // // //             'Cache-Control': 'no-cache'
// // // // // // //         };

// // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // //         if (currentToken) {
// // // // // // //             headers['Authorization'] = `Bearer ${currentToken}`;
// // // // // // //         }

// // // // // // //         return headers;
// // // // // // //     }

// // // // // // //     async makeRequest(endpoint, options = {}) {
// // // // // // //         const url = `${this.baseURL}${endpoint}`;
        
// // // // // // //         // Enhanced request configuration
// // // // // // //         const config = {
// // // // // // //             method: options.method || 'GET',
// // // // // // //             headers: this.getHeaders(),
// // // // // // //             credentials: 'omit', // Don't send credentials for CORS issues
// // // // // // //             ...options
// // // // // // //         };

// // // // // // //         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
// // // // // // //             config.body = JSON.stringify(options.data);
// // // // // // //         }

// // // // // // //         console.log(`[API] ${config.method} ${url}`);
// // // // // // //         if (options.data) console.log('[API] Request data:', options.data);

// // // // // // //         try {
// // // // // // //             // Add timeout to requests
// // // // // // //             const controller = new AbortController();
// // // // // // //             const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
            
// // // // // // //             config.signal = controller.signal;

// // // // // // //             const response = await fetch(url, config);
// // // // // // //             clearTimeout(timeoutId);
            
// // // // // // //             console.log(`[API] Response status: ${response.status} ${response.statusText}`);
// // // // // // //             console.log('[API] Response headers:', Object.fromEntries(response.headers));

// // // // // // //             // Handle different response types
// // // // // // //             const contentType = response.headers.get('content-type') || '';
// // // // // // //             let data;

// // // // // // //             if (contentType.includes('application/json')) {
// // // // // // //                 try {
// // // // // // //                     const text = await response.text();
// // // // // // //                     console.log('[API] Raw response:', text.substring(0, 500));
// // // // // // //                     data = text ? JSON.parse(text) : {};
// // // // // // //                 } catch (parseError) {
// // // // // // //                     console.error('[API] JSON parse error:', parseError);
// // // // // // //                     console.error('[API] Response was not valid JSON');
// // // // // // //                     throw new Error('Server returned invalid JSON response');
// // // // // // //                 }
// // // // // // //             } else if (contentType.includes('text/html')) {
// // // // // // //                 const htmlText = await response.text();
// // // // // // //                 console.error('[API] Received HTML response (likely an error page):', htmlText.substring(0, 200));
                
// // // // // // //                 // Check if it's a Flask error page
// // // // // // //                 if (htmlText.includes('Internal Server Error') || htmlText.includes('500')) {
// // // // // // //                     throw new Error('Internal server error (500). Check Flask server logs.');
// // // // // // //                 } else if (htmlText.includes('Not Found') || htmlText.includes('404')) {
// // // // // // //                     throw new Error(`Endpoint not found: ${endpoint}`);
// // // // // // //                 } else {
// // // // // // //                     throw new Error('Server returned HTML instead of JSON. Check server configuration.');
// // // // // // //                 }
// // // // // // //             } else {
// // // // // // //                 const text = await response.text();
// // // // // // //                 console.error('[API] Unexpected content type:', contentType, 'Response:', text.substring(0, 200));
// // // // // // //                 throw new Error(`Unexpected response type: ${contentType}`);
// // // // // // //             }

// // // // // // //             console.log('[API] Parsed response data:', data);

// // // // // // //             // Handle HTTP error statuses
// // // // // // //             if (!response.ok) {
// // // // // // //                 const errorMessage = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
// // // // // // //                 console.error('[API] HTTP Error:', errorMessage);
                
// // // // // // //                 if (response.status === 401) {
// // // // // // //                     throw new Error(`Authentication failed: ${errorMessage}`);
// // // // // // //                 } else if (response.status === 403) {
// // // // // // //                     throw new Error(`Access forbidden: ${errorMessage}`);
// // // // // // //                 } else if (response.status === 404) {
// // // // // // //                     throw new Error(`Not found: ${errorMessage}`);
// // // // // // //                 } else if (response.status === 500) {
// // // // // // //                     throw new Error(`Server error: ${errorMessage}`);
// // // // // // //                 } else {
// // // // // // //                     throw new Error(errorMessage);
// // // // // // //                 }
// // // // // // //             }

// // // // // // //             return data;
            
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[API] Request failed:', error);
            
// // // // // // //             // Enhanced error handling
// // // // // // //             if (error.name === 'AbortError') {
// // // // // // //                 throw new Error('Request timed out. Server may be slow or unresponsive.');
// // // // // // //             }
            
// // // // // // //             if (error.name === 'TypeError') {
// // // // // // //                 if (error.message.includes('Failed to fetch') || error.message.includes('fetch')) {
// // // // // // //                     throw new Error('Cannot connect to server. Please check:\n1. Flask server is running on http://127.0.0.1:5000\n2. No firewall blocking the connection\n3. CORS is properly configured');
// // // // // // //                 }
// // // // // // //             }
            
// // // // // // //             if (error.message.includes('NetworkError') || error.message.includes('CORS')) {
// // // // // // //                 throw new Error('Network/CORS error. Ensure Flask server is running with proper CORS configuration.');
// // // // // // //             }
            
// // // // // // //             throw error;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     // ===============================
// // // // // // //     // AUTHENTICATION ENDPOINTS
// // // // // // //     // ===============================

// // // // // // //     async login(credentials) {
// // // // // // //         console.log('[AUTH] Login attempt for:', credentials.username);
        
// // // // // // //         if (!credentials.username || !credentials.password) {
// // // // // // //             throw new Error('Username and password are required');
// // // // // // //         }

// // // // // // //         // Check server connection first
// // // // // // //         if (this.isServerOnline === false) {
// // // // // // //             await this.testConnection();
// // // // // // //             if (!this.isServerOnline) {
// // // // // // //                 throw new Error('Cannot connect to server. Please ensure Flask backend is running.');
// // // // // // //             }
// // // // // // //         }

// // // // // // //         try {
// // // // // // //             const response = await this.makeRequest('/login', {
// // // // // // //                 method: 'POST',
// // // // // // //                 data: {
// // // // // // //                     username: credentials.username.trim(),
// // // // // // //                     password: credentials.password
// // // // // // //                 }
// // // // // // //             });

// // // // // // //             if (response.success && response.token) {
// // // // // // //                 this.setToken(response.token);
// // // // // // //                 console.log('[AUTH] Login successful');
// // // // // // //             }

// // // // // // //             return response;
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[AUTH] Login failed:', error.message);
// // // // // // //             throw error;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     async register(userData) {
// // // // // // //         console.log('[AUTH] Registration attempt for:', userData.username);
        
// // // // // // //         try {
// // // // // // //             const requiredFields = ['username', 'email', 'password', 'batch', 'chapter', 'position', 'company', 'industry'];
// // // // // // //             const missingFields = requiredFields.filter(field => !userData[field]);
            
// // // // // // //             if (missingFields.length > 0) {
// // // // // // //                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
// // // // // // //             }

// // // // // // //             const response = await this.makeRequest('/register', {
// // // // // // //                 method: 'POST',
// // // // // // //                 data: userData
// // // // // // //             });

// // // // // // //             if (response.success && response.token) {
// // // // // // //                 this.setToken(response.token);
// // // // // // //                 console.log('[AUTH] Registration successful');
// // // // // // //             }

// // // // // // //             return response;
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[AUTH] Registration failed:', error.message);
// // // // // // //             throw error;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     async logout() {
// // // // // // //         try {
// // // // // // //             const response = await this.makeRequest('/logout', {
// // // // // // //                 method: 'POST'
// // // // // // //             });

// // // // // // //             this.setToken(null);
// // // // // // //             return response;
// // // // // // //         } catch (error) {
// // // // // // //             this.setToken(null);
// // // // // // //             throw error;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     // ===============================
// // // // // // //     // PROFILE ENDPOINTS
// // // // // // //     // ===============================

// // // // // // //     async getProfile() {
// // // // // // //         console.log('[PROFILE] Getting profile...');
        
// // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // //         if (!currentToken) {
// // // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // // //         }

// // // // // // //         try {
// // // // // // //             return await this.makeRequest('/profile');
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[PROFILE] Get profile failed:', error.message);
// // // // // // //             throw error;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     async updateProfile(profileData) {
// // // // // // //         console.log('[PROFILE] Starting profile update...');
// // // // // // //         console.log('[PROFILE] Profile data to send:', profileData);
        
// // // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // // //         if (!currentToken) {
// // // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // // //         }

// // // // // // //         if (!this.token && currentToken) {
// // // // // // //             this.setToken(currentToken);
// // // // // // //         }

// // // // // // //         try {
// // // // // // //             const response = await this.makeRequest('/profile', {
// // // // // // //                 method: 'PUT',
// // // // // // //                 data: profileData
// // // // // // //             });

// // // // // // //             console.log('[PROFILE] Profile update successful:', response);
// // // // // // //             return response;
            
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[PROFILE] Profile update failed:', error.message);
// // // // // // //             throw error;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     // ===============================
// // // // // // //     // DATA ENDPOINTS WITH FALLBACKS
// // // // // // //     // ===============================

// // // // // // //     async getJobs(params = {}) {
// // // // // // //         try {
// // // // // // //             // Add user location context if available
// // // // // // //             if (window.currentUser && window.currentUser.location && !params.location) {
// // // // // // //                 params.user_location = window.currentUser.location;
// // // // // // //             }
            
// // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
// // // // // // //             console.log('[JOB API] Fetching jobs with params:', params);
// // // // // // //             const response = await this.makeRequest(endpoint);
            
// // // // // // //             if (response.success) {
// // // // // // //                 console.log(`[JOB API] Successfully fetched ${response.jobs?.length || 0} jobs`);
// // // // // // //             }
            
// // // // // // //             return response;
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[JOB API] Failed to fetch jobs, using mock data:', error);
// // // // // // //             return this.getMockJobs(params);
// // // // // // //         }
// // // // // // //     }

// // // // // // //     async getAlumni(params = {}) {
// // // // // // //         try {
// // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // //             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            
// // // // // // //             console.log('[ALUMNI API] Fetching alumni with params:', params);
// // // // // // //             const response = await this.makeRequest(endpoint);
            
// // // // // // //             if (response.success) {
// // // // // // //                 console.log(`[ALUMNI API] Successfully fetched ${response.alumni?.length || 0} alumni`);
// // // // // // //             }
            
// // // // // // //             return response;
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[ALUMNI API] Failed to fetch alumni:', error);
// // // // // // //             return { 
// // // // // // //                 success: false, 
// // // // // // //                 alumni: [], 
// // // // // // //                 error: error.message,
// // // // // // //                 message: 'Failed to load alumni data. Please try again or check server connection.' 
// // // // // // //             };
// // // // // // //         }
// // // // // // //     }

// // // // // // //     async getBusinesses(params = {}) {
// // // // // // //         try {
// // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // //             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            
// // // // // // //             console.log('[BUSINESS API] Fetching businesses with params:', params);
// // // // // // //             return await this.makeRequest(endpoint);
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[BUSINESS API] Failed to fetch businesses:', error);
// // // // // // //             return { 
// // // // // // //                 success: false, 
// // // // // // //                 businesses: [], 
// // // // // // //                 error: error.message,
// // // // // // //                 message: 'Failed to load business data. Please try again or check server connection.' 
// // // // // // //             };
// // // // // // //         }
// // // // // // //     }

// // // // // // //     async getEvents(params = {}) {
// // // // // // //         try {
// // // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // // //             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            
// // // // // // //             console.log('[EVENTS API] Fetching events with params:', params);
// // // // // // //             return await this.makeRequest(endpoint);
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[EVENTS API] Failed to fetch events:', error);
// // // // // // //             return { 
// // // // // // //                 success: false, 
// // // // // // //                 events: [], 
// // // // // // //                 error: error.message,
// // // // // // //                 message: 'Failed to load event data. Please try again or check server connection.' 
// // // // // // //             };
// // // // // // //         }
// // // // // // //     }

// // // // // // //     async healthCheck() {
// // // // // // //         console.log('[API] Performing health check...');
// // // // // // //         try {
// // // // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // // // //                 method: 'GET',
// // // // // // //                 headers: {
// // // // // // //                     'Content-Type': 'application/json'
// // // // // // //                 }
// // // // // // //             });
            
// // // // // // //             if (!response.ok) {
// // // // // // //                 throw new Error(`Health check failed with status: ${response.status}`);
// // // // // // //             }
            
// // // // // // //             const data = await response.json();
// // // // // // //             this.isServerOnline = true;
// // // // // // //             return data;
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[API] Health check failed:', error);
// // // // // // //             this.isServerOnline = false;
// // // // // // //             throw new Error(error.message || 'Health check failed');
// // // // // // //         }
// // // // // // //     }

// // // // // // //     // ===============================
// // // // // // //     // ENHANCED JOB METHODS
// // // // // // //     // ===============================

// // // // // // //     async createJob(jobData) {
// // // // // // //         try {
// // // // // // //             console.log('[JOB API] Creating job:', jobData);
            
// // // // // // //             if (window.currentUser) {
// // // // // // //                 jobData.posted_by_name = window.currentUser.full_name;
// // // // // // //                 jobData.posted_by_id = window.currentUser.id;
// // // // // // //                 jobData.posted_by_email = window.currentUser.email;
// // // // // // //             }
            
// // // // // // //             jobData.created_at = new Date().toISOString();
            
// // // // // // //             const response = await this.makeRequest('/jobs', {
// // // // // // //                 method: 'POST',
// // // // // // //                 data: jobData
// // // // // // //             });
            
// // // // // // //             console.log('[JOB API] Job created successfully:', response);
// // // // // // //             return response;
// // // // // // //         } catch (error) {
// // // // // // //             console.error('[JOB API] Failed to create job:', error);
            
// // // // // // //             // Fallback to localStorage
// // // // // // //             const mockResponse = {
// // // // // // //                 success: true,
// // // // // // //                 message: 'Job posted successfully (stored locally - server unavailable)',
// // // // // // //                 job: { ...jobData, id: Date.now() }
// // // // // // //             };
            
// // // // // // //             let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // // // // // //             localJobs.push(mockResponse.job);
// // // // // // //             localStorage.setItem('localJobs', JSON.stringify(localJobs));
            
// // // // // // //             return mockResponse;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     getMockJobs(params = {}) {
// // // // // // //         let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
        
// // // // // // //         const mockJobs = [
// // // // // // //             {
// // // // // // //                 id: 1,
// // // // // // //                 title: "Senior Frontend Developer",
// // // // // // //                 company: "TechCorp Solutions",
// // // // // // //                 location: "Mumbai, Maharashtra",
// // // // // // //                 salary_range: "₹12-18 LPA",
// // // // // // //                 job_type: "Full-time",
// // // // // // //                 is_remote: true,
// // // // // // //                 description: "We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building user-friendly web applications using React, JavaScript, and modern web technologies.",
// // // // // // //                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
// // // // // // //                 created_at: "2024-12-01T10:00:00Z",
// // // // // // //                 posted_by_name: "Rahul Sharma",
// // // // // // //                 posted_by: 101
// // // // // // //             },
// // // // // // //             {
// // // // // // //                 id: 2,
// // // // // // //                 title: "Data Scientist",
// // // // // // //                 company: "Analytics Hub",
// // // // // // //                 location: "Bangalore, Karnataka",
// // // // // // //                 salary_range: "₹15-25 LPA",
// // // // // // //                 job_type: "Full-time",
// // // // // // //                 is_remote: false,
// // // // // // //                 description: "Join our data science team to work on cutting-edge machine learning projects. You'll analyze large datasets and build predictive models to drive business decisions.",
// // // // // // //                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
// // // // // // //                 created_at: "2024-11-28T14:30:00Z",
// // // // // // //                 posted_by_name: "Priya Patel",
// // // // // // //                 posted_by: 102
// // // // // // //             },
// // // // // // //             {
// // // // // // //                 id: 4,
// // // // // // //                 title: "Freelance Web Developer",
// // // // // // //                 company: "Ramnad Tech Services",
// // // // // // //                 location: "Ramnad, Tamil Nadu",
// // // // // // //                 salary_range: "₹500-1500/day",
// // // // // // //                 job_type: "Freelance",
// // // // // // //                 is_remote: true,
// // // // // // //                 description: "Looking for a local freelance developer to help with client projects. Must be available for occasional in-person meetings in Ramnad area.",
// // // // // // //                 skills: ["PHP", "WordPress", "JavaScript", "HTML", "CSS"],
// // // // // // //                 created_at: "2024-11-30T16:45:00Z",
// // // // // // //                 posted_by_name: "Murugan K",
// // // // // // //                 posted_by: 103
// // // // // // //             },
// // // // // // //             ...localJobs
// // // // // // //         ];

// // // // // // //         // Apply filters
// // // // // // //         let filteredJobs = mockJobs;

// // // // // // //         if (params.search) {
// // // // // // //             const searchTerm = params.search.toLowerCase();
// // // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // // //                 job.title.toLowerCase().includes(searchTerm) ||
// // // // // // //                 job.company.toLowerCase().includes(searchTerm) ||
// // // // // // //                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
// // // // // // //             );
// // // // // // //         }

// // // // // // //         if (params.location && params.location !== '') {
// // // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // // //                 job.location.toLowerCase().includes(params.location.toLowerCase())
// // // // // // //             );
// // // // // // //         }

// // // // // // //         if (params.remote === 'true') {
// // // // // // //             filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // // // // //         }

// // // // // // //         if (params.alumni_only === 'true') {
// // // // // // //             filteredJobs = filteredJobs.filter(job => job.posted_by_name);
// // // // // // //         }

// // // // // // //         return {
// // // // // // //             success: true,
// // // // // // //             jobs: filteredJobs,
// // // // // // //             total: filteredJobs.length,
// // // // // // //             message: 'Using mock data (server unavailable)'
// // // // // // //         };
// // // // // // //     }
// // // // // // // }

// // // // // // // // Create and expose global instance
// // // // // // // console.log('[API] Creating enhanced API service instance...');
// // // // // // // window.apiService = new ApiService();

// // // // // // // // Add diagnostic function
// // // // // // // window.diagnoseApiConnection = async function() {
// // // // // // //     console.log('=== API CONNECTION DIAGNOSIS ===');
    
// // // // // // //     try {
// // // // // // //         console.log('1. Testing health check...');
// // // // // // //         const health = await window.apiService.healthCheck();
// // // // // // //         console.log('✓ Server is responding:', health);
        
// // // // // // //         console.log('2. Testing jobs endpoint...');
// // // // // // //         const jobs = await window.apiService.getJobs({ limit: 1 });
// // // // // // //         console.log('✓ Jobs endpoint working:', jobs.success);
        
// // // // // // //         console.log('3. Checking current user token...');
// // // // // // //         const token = window.apiService.getCurrentToken();
// // // // // // //         console.log('Token status:', token ? 'Present' : 'Not found');
        
// // // // // // //         if (token) {
// // // // // // //             console.log('4. Testing authenticated endpoint...');
// // // // // // //             try {
// // // // // // //                 const profile = await window.apiService.getProfile();
// // // // // // //                 console.log('✓ Authentication working:', profile.success);
// // // // // // //             } catch (authError) {
// // // // // // //                 console.log('⚠ Authentication issue:', authError.message);
// // // // // // //             }
// // // // // // //         }
        
// // // // // // //         console.log('=== DIAGNOSIS COMPLETE ===');
// // // // // // //         console.log('If you see errors above, check:');
// // // // // // //         console.log('- Flask server is running on http://127.0.0.1:5000');
// // // // // // //         console.log('- Database is connected and initialized');
// // // // // // //         console.log('- CORS is properly configured');
// // // // // // //         console.log('- No firewall blocking port 5000');
        
// // // // // // //     } catch (error) {
// // // // // // //         console.error('=== DIAGNOSIS FAILED ===');
// // // // // // //         console.error('Primary issue:', error.message);
// // // // // // //         console.log('Troubleshooting steps:');
// // // // // // //         console.log('1. Start Flask server: python app.py');
// // // // // // //         console.log('2. Check database: python database_setup.py');
// // // // // // //         console.log('3. Verify server logs for errors');
// // // // // // //         console.log('4. Test direct API access: http://127.0.0.1:5000/api/health');
// // // // // // //     }
// // // // // // // };

// // // // // // // console.log('[API] Enhanced API Service loaded! Run diagnoseApiConnection() to test.');

// // // // // // // js/api-service.js - Enhanced API Service with Better Error Handling and Debugging
// // // // // // class ApiService {
// // // // // //     constructor() {
// // // // // //         this.baseURL = 'http://127.0.0.1:5000/api';
// // // // // //         this.token = null;
// // // // // //         this.isServerOnline = null;
// // // // // //         console.log('[API] Initialized with base URL:', this.baseURL);
        
// // // // // //         // Test server connection on initialization
// // // // // //         this.testConnection();
// // // // // //     }

// // // // // //     async testConnection() {
// // // // // //         try {
// // // // // //             console.log('[API] Testing server connection...');
// // // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // // //                 method: 'GET',
// // // // // //                 headers: { 'Content-Type': 'application/json' },
// // // // // //                 timeout: 5000
// // // // // //             });
            
// // // // // //             this.isServerOnline = response.ok;
// // // // // //             console.log('[API] Server status:', this.isServerOnline ? 'ONLINE' : 'OFFLINE');
            
// // // // // //             if (this.isServerOnline) {
// // // // // //                 const data = await response.json();
// // // // // //                 console.log('[API] Server health check:', data);
// // // // // //             }
// // // // // //         } catch (error) {
// // // // // //             this.isServerOnline = false;
// // // // // //             console.error('[API] Server connection failed:', error.message);
// // // // // //         }
// // // // // //     }

// // // // // //     setToken(token) {
// // // // // //         this.token = token;
// // // // // //         window.authToken = token;
// // // // // //         console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
// // // // // //     }

// // // // // //     getCurrentToken() {
// // // // // //         return this.token || window.authToken || window.loadTokenFromMemory?.();
// // // // // //     }

// // // // // //     getHeaders(contentType = 'application/json') {
// // // // // //         const headers = {
// // // // // //             'Content-Type': contentType,
// // // // // //             'Accept': 'application/json',
// // // // // //             'Cache-Control': 'no-cache'
// // // // // //         };

// // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // //         if (currentToken) {
// // // // // //             headers['Authorization'] = `Bearer ${currentToken}`;
// // // // // //         }

// // // // // //         return headers;
// // // // // //     }

// // // // // //     async makeRequest(endpoint, options = {}) {
// // // // // //         const url = `${this.baseURL}${endpoint}`;
        
// // // // // //         // Enhanced request configuration
// // // // // //         const config = {
// // // // // //             method: options.method || 'GET',
// // // // // //             headers: this.getHeaders(),
// // // // // //             credentials: 'omit', // Don't send credentials for CORS issues
// // // // // //             ...options
// // // // // //         };

// // // // // //         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
// // // // // //             config.body = JSON.stringify(options.data);
// // // // // //         }

// // // // // //         console.log(`[API] ${config.method} ${url}`);
// // // // // //         if (options.data) console.log('[API] Request data:', options.data);

// // // // // //         try {
// // // // // //             // Add timeout to requests
// // // // // //             const controller = new AbortController();
// // // // // //             const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
            
// // // // // //             config.signal = controller.signal;

// // // // // //             const response = await fetch(url, config);
// // // // // //             clearTimeout(timeoutId);
            
// // // // // //             console.log(`[API] Response status: ${response.status} ${response.statusText}`);
// // // // // //             console.log('[API] Response headers:', Object.fromEntries(response.headers));

// // // // // //             // Handle different response types
// // // // // //             const contentType = response.headers.get('content-type') || '';
// // // // // //             let data;

// // // // // //             if (contentType.includes('application/json')) {
// // // // // //                 try {
// // // // // //                     const text = await response.text();
// // // // // //                     console.log('[API] Raw response:', text.substring(0, 500));
// // // // // //                     data = text ? JSON.parse(text) : {};
// // // // // //                 } catch (parseError) {
// // // // // //                     console.error('[API] JSON parse error:', parseError);
// // // // // //                     console.error('[API] Response was not valid JSON');
// // // // // //                     throw new Error('Server returned invalid JSON response');
// // // // // //                 }
// // // // // //             } else if (contentType.includes('text/html')) {
// // // // // //                 const htmlText = await response.text();
// // // // // //                 console.error('[API] Received HTML response (likely an error page):', htmlText.substring(0, 200));
                
// // // // // //                 // Check if it's a Flask error page
// // // // // //                 if (htmlText.includes('Internal Server Error') || htmlText.includes('500')) {
// // // // // //                     throw new Error('Internal server error (500). Check Flask server logs.');
// // // // // //                 } else if (htmlText.includes('Not Found') || htmlText.includes('404')) {
// // // // // //                     throw new Error(`Endpoint not found: ${endpoint}`);
// // // // // //                 } else {
// // // // // //                     throw new Error('Server returned HTML instead of JSON. Check server configuration.');
// // // // // //                 }
// // // // // //             } else {
// // // // // //                 const text = await response.text();
// // // // // //                 console.error('[API] Unexpected content type:', contentType, 'Response:', text.substring(0, 200));
// // // // // //                 throw new Error(`Unexpected response type: ${contentType}`);
// // // // // //             }

// // // // // //             console.log('[API] Parsed response data:', data);

// // // // // //             // Handle HTTP error statuses
// // // // // //             if (!response.ok) {
// // // // // //                 const errorMessage = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
// // // // // //                 console.error('[API] HTTP Error:', errorMessage);
                
// // // // // //                 if (response.status === 401) {
// // // // // //                     throw new Error(`Authentication failed: ${errorMessage}`);
// // // // // //                 } else if (response.status === 403) {
// // // // // //                     throw new Error(`Access forbidden: ${errorMessage}`);
// // // // // //                 } else if (response.status === 404) {
// // // // // //                     throw new Error(`Not found: ${errorMessage}`);
// // // // // //                 } else if (response.status === 500) {
// // // // // //                     throw new Error(`Server error: ${errorMessage}`);
// // // // // //                 } else {
// // // // // //                     throw new Error(errorMessage);
// // // // // //                 }
// // // // // //             }

// // // // // //             return data;
            
// // // // // //         } catch (error) {
// // // // // //             console.error('[API] Request failed:', error);
            
// // // // // //             // Enhanced error handling
// // // // // //             if (error.name === 'AbortError') {
// // // // // //                 throw new Error('Request timed out. Server may be slow or unresponsive.');
// // // // // //             }
            
// // // // // //             if (error.name === 'TypeError') {
// // // // // //                 if (error.message.includes('Failed to fetch') || error.message.includes('fetch')) {
// // // // // //                     throw new Error('Cannot connect to server. Please check:\n1. Flask server is running on http://127.0.0.1:5000\n2. No firewall blocking the connection\n3. CORS is properly configured');
// // // // // //                 }
// // // // // //             }
            
// // // // // //             if (error.message.includes('NetworkError') || error.message.includes('CORS')) {
// // // // // //                 throw new Error('Network/CORS error. Ensure Flask server is running with proper CORS configuration.');
// // // // // //             }
            
// // // // // //             throw error;
// // // // // //         }
// // // // // //     }

// // // // // //     // ===============================
// // // // // //     // AUTHENTICATION ENDPOINTS
// // // // // //     // ===============================

// // // // // //     async login(credentials) {
// // // // // //         console.log('[AUTH] Login attempt for:', credentials.username);
        
// // // // // //         if (!credentials.username || !credentials.password) {
// // // // // //             throw new Error('Username and password are required');
// // // // // //         }

// // // // // //         // Check server connection first
// // // // // //         if (this.isServerOnline === false) {
// // // // // //             await this.testConnection();
// // // // // //             if (!this.isServerOnline) {
// // // // // //                 throw new Error('Cannot connect to server. Please ensure Flask backend is running.');
// // // // // //             }
// // // // // //         }

// // // // // //         try {
// // // // // //             const response = await this.makeRequest('/login', {
// // // // // //                 method: 'POST',
// // // // // //                 data: {
// // // // // //                     username: credentials.username.trim(),
// // // // // //                     password: credentials.password
// // // // // //                 }
// // // // // //             });

// // // // // //             if (response.success && response.token) {
// // // // // //                 this.setToken(response.token);
// // // // // //                 console.log('[AUTH] Login successful');
// // // // // //             }

// // // // // //             return response;
// // // // // //         } catch (error) {
// // // // // //             console.error('[AUTH] Login failed:', error.message);
// // // // // //             throw error;
// // // // // //         }
// // // // // //     }

// // // // // //     async register(userData) {
// // // // // //         console.log('[AUTH] Registration attempt for:', userData.username);
        
// // // // // //         try {
// // // // // //             const requiredFields = ['username', 'email', 'password', 'batch', 'chapter', 'position', 'company', 'industry'];
// // // // // //             const missingFields = requiredFields.filter(field => !userData[field]);
            
// // // // // //             if (missingFields.length > 0) {
// // // // // //                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
// // // // // //             }

// // // // // //             const response = await this.makeRequest('/register', {
// // // // // //                 method: 'POST',
// // // // // //                 data: userData
// // // // // //             });

// // // // // //             if (response.success && response.token) {
// // // // // //                 this.setToken(response.token);
// // // // // //                 console.log('[AUTH] Registration successful');
// // // // // //             }

// // // // // //             return response;
// // // // // //         } catch (error) {
// // // // // //             console.error('[AUTH] Registration failed:', error.message);
// // // // // //             throw error;
// // // // // //         }
// // // // // //     }

// // // // // //     async logout() {
// // // // // //         try {
// // // // // //             const response = await this.makeRequest('/logout', {
// // // // // //                 method: 'POST'
// // // // // //             });

// // // // // //             this.setToken(null);
// // // // // //             return response;
// // // // // //         } catch (error) {
// // // // // //             this.setToken(null);
// // // // // //             throw error;
// // // // // //         }
// // // // // //     }

// // // // // //     // ===============================
// // // // // //     // PROFILE ENDPOINTS
// // // // // //     // ===============================

// // // // // //     async getProfile() {
// // // // // //         console.log('[PROFILE] Getting profile...');
        
// // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // //         if (!currentToken) {
// // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // //         }

// // // // // //         try {
// // // // // //             return await this.makeRequest('/profile');
// // // // // //         } catch (error) {
// // // // // //             console.error('[PROFILE] Get profile failed:', error.message);
// // // // // //             throw error;
// // // // // //         }
// // // // // //     }

// // // // // //     async updateProfile(profileData) {
// // // // // //         console.log('[PROFILE] Starting profile update...');
// // // // // //         console.log('[PROFILE] Profile data to send:', profileData);
        
// // // // // //         const currentToken = this.getCurrentToken();
        
// // // // // //         if (!currentToken) {
// // // // // //             throw new Error('No authentication token available. Please login first.');
// // // // // //         }

// // // // // //         if (!this.token && currentToken) {
// // // // // //             this.setToken(currentToken);
// // // // // //         }

// // // // // //         try {
// // // // // //             const response = await this.makeRequest('/profile', {
// // // // // //                 method: 'PUT',
// // // // // //                 data: profileData
// // // // // //             });

// // // // // //             console.log('[PROFILE] Profile update successful:', response);
// // // // // //             return response;
            
// // // // // //         } catch (error) {
// // // // // //             console.error('[PROFILE] Profile update failed:', error.message);
// // // // // //             throw error;
// // // // // //         }
// // // // // //     }

// // // // // //     // ===============================
// // // // // //     // DATA ENDPOINTS WITH FALLBACKS
// // // // // //     // ===============================

// // // // // //     async getJobs(params = {}) {
// // // // // //         try {
// // // // // //             // Add user location context if available
// // // // // //             if (window.currentUser && window.currentUser.location && !params.location) {
// // // // // //                 params.user_location = window.currentUser.location;
// // // // // //             }
            
// // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
// // // // // //             console.log('[JOB API] Fetching jobs with params:', params);
// // // // // //             const response = await this.makeRequest(endpoint);
            
// // // // // //             if (response.success) {
// // // // // //                 console.log(`[JOB API] Successfully fetched ${response.jobs?.length || 0} jobs`);
// // // // // //             }
            
// // // // // //             return response;
// // // // // //         } catch (error) {
// // // // // //             console.error('[JOB API] Failed to fetch jobs, using mock data:', error);
// // // // // //             return this.getMockJobs(params);
// // // // // //         }
// // // // // //     }

// // // // // //     async getAlumni(params = {}) {
// // // // // //         try {
// // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // //             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            
// // // // // //             console.log('[ALUMNI API] Fetching alumni with params:', params);
// // // // // //             const response = await this.makeRequest(endpoint);
            
// // // // // //             if (response.success) {
// // // // // //                 console.log(`[ALUMNI API] Successfully fetched ${response.alumni?.length || 0} alumni`);
// // // // // //             }
            
// // // // // //             return response;
// // // // // //         } catch (error) {
// // // // // //             console.error('[ALUMNI API] Failed to fetch alumni:', error);
// // // // // //             return { 
// // // // // //                 success: false, 
// // // // // //                 alumni: [], 
// // // // // //                 error: error.message,
// // // // // //                 message: 'Failed to load alumni data. Please try again or check server connection.' 
// // // // // //             };
// // // // // //         }
// // // // // //     }

// // // // // //     async getBusinesses(params = {}) {
// // // // // //         try {
// // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // //             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            
// // // // // //             console.log('[BUSINESS API] Fetching businesses with params:', params);
// // // // // //             return await this.makeRequest(endpoint);
// // // // // //         } catch (error) {
// // // // // //             console.error('[BUSINESS API] Failed to fetch businesses:', error);
// // // // // //             return { 
// // // // // //                 success: false, 
// // // // // //                 businesses: [], 
// // // // // //                 error: error.message,
// // // // // //                 message: 'Failed to load business data. Please try again or check server connection.' 
// // // // // //             };
// // // // // //         }
// // // // // //     }

// // // // // //     async getEvents(params = {}) {
// // // // // //         try {
// // // // // //             const queryString = new URLSearchParams(params).toString();
// // // // // //             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            
// // // // // //             console.log('[EVENTS API] Fetching events with params:', params);
// // // // // //             return await this.makeRequest(endpoint);
// // // // // //         } catch (error) {
// // // // // //             console.error('[EVENTS API] Failed to fetch events:', error);
// // // // // //             return { 
// // // // // //                 success: false, 
// // // // // //                 events: [], 
// // // // // //                 error: error.message,
// // // // // //                 message: 'Failed to load event data. Please try again or check server connection.' 
// // // // // //             };
// // // // // //         }
// // // // // //     }

// // // // // //     async healthCheck() {
// // // // // //         console.log('[API] Performing health check...');
// // // // // //         try {
// // // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // // //                 method: 'GET',
// // // // // //                 headers: {
// // // // // //                     'Content-Type': 'application/json'
// // // // // //                 }
// // // // // //             });
            
// // // // // //             if (!response.ok) {
// // // // // //                 throw new Error(`Health check failed with status: ${response.status}`);
// // // // // //             }
            
// // // // // //             const data = await response.json();
// // // // // //             this.isServerOnline = true;
// // // // // //             return data;
// // // // // //         } catch (error) {
// // // // // //             console.error('[API] Health check failed:', error);
// // // // // //             this.isServerOnline = false;
// // // // // //             throw new Error(error.message || 'Health check failed');
// // // // // //         }
// // // // // //     }

// // // // // //     // ===============================
// // // // // //     // ENHANCED JOB METHODS
// // // // // //     // ===============================

// // // // // //     async createJob(jobData) {
// // // // // //         try {
// // // // // //             console.log('[JOB API] Creating job:', jobData);
            
// // // // // //             if (window.currentUser) {
// // // // // //                 jobData.posted_by_name = window.currentUser.full_name;
// // // // // //                 jobData.posted_by_id = window.currentUser.id;
// // // // // //                 jobData.posted_by_email = window.currentUser.email;
// // // // // //             }
            
// // // // // //             jobData.created_at = new Date().toISOString();
            
// // // // // //             const response = await this.makeRequest('/jobs', {
// // // // // //                 method: 'POST',
// // // // // //                 data: jobData
// // // // // //             });
            
// // // // // //             console.log('[JOB API] Job created successfully:', response);
// // // // // //             return response;
// // // // // //         } catch (error) {
// // // // // //             console.error('[JOB API] Failed to create job:', error);
            
// // // // // //             // Fallback to localStorage
// // // // // //             const mockResponse = {
// // // // // //                 success: true,
// // // // // //                 message: 'Job posted successfully (stored locally - server unavailable)',
// // // // // //                 job: { ...jobData, id: Date.now() }
// // // // // //             };
            
// // // // // //             let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // // // // //             localJobs.push(mockResponse.job);
// // // // // //             localStorage.setItem('localJobs', JSON.stringify(localJobs));
            
// // // // // //             return mockResponse;
// // // // // //         }
// // // // // //     }

// // // // // //     getMockJobs(params = {}) {
// // // // // //         let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
        
// // // // // //         const mockJobs = [
// // // // // //             {
// // // // // //                 id: 1,
// // // // // //                 title: "Senior Frontend Developer",
// // // // // //                 company: "TechCorp Solutions",
// // // // // //                 location: "Mumbai, Maharashtra",
// // // // // //                 salary_range: "₹12-18 LPA",
// // // // // //                 job_type: "Full-time",
// // // // // //                 is_remote: true,
// // // // // //                 description: "We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building user-friendly web applications using React, JavaScript, and modern web technologies.",
// // // // // //                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
// // // // // //                 created_at: "2024-12-01T10:00:00Z",
// // // // // //                 posted_by_name: "Rahul Sharma",
// // // // // //                 posted_by: 101
// // // // // //             },
// // // // // //             {
// // // // // //                 id: 2,
// // // // // //                 title: "Data Scientist",
// // // // // //                 company: "Analytics Hub",
// // // // // //                 location: "Bangalore, Karnataka",
// // // // // //                 salary_range: "₹15-25 LPA",
// // // // // //                 job_type: "Full-time",
// // // // // //                 is_remote: false,
// // // // // //                 description: "Join our data science team to work on cutting-edge machine learning projects. You'll analyze large datasets and build predictive models to drive business decisions.",
// // // // // //                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
// // // // // //                 created_at: "2024-11-28T14:30:00Z",
// // // // // //                 posted_by_name: "Priya Patel",
// // // // // //                 posted_by: 102
// // // // // //             },
// // // // // //             {
// // // // // //                 id: 4,
// // // // // //                 title: "Freelance Web Developer",
// // // // // //                 company: "Ramnad Tech Services",
// // // // // //                 location: "Ramnad, Tamil Nadu",
// // // // // //                 salary_range: "₹500-1500/day",
// // // // // //                 job_type: "Freelance",
// // // // // //                 is_remote: true,
// // // // // //                 description: "Looking for a local freelance developer to help with client projects. Must be available for occasional in-person meetings in Ramnad area.",
// // // // // //                 skills: ["PHP", "WordPress", "JavaScript", "HTML", "CSS"],
// // // // // //                 created_at: "2024-11-30T16:45:00Z",
// // // // // //                 posted_by_name: "Murugan K",
// // // // // //                 posted_by: 103
// // // // // //             },
// // // // // //             ...localJobs
// // // // // //         ];

// // // // // //         // Apply filters
// // // // // //         let filteredJobs = mockJobs;

// // // // // //         if (params.search) {
// // // // // //             const searchTerm = params.search.toLowerCase();
// // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // //                 job.title.toLowerCase().includes(searchTerm) ||
// // // // // //                 job.company.toLowerCase().includes(searchTerm) ||
// // // // // //                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
// // // // // //             );
// // // // // //         }

// // // // // //         if (params.location && params.location !== '') {
// // // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // // //                 job.location.toLowerCase().includes(params.location.toLowerCase())
// // // // // //             );
// // // // // //         }

// // // // // //         if (params.remote === 'true') {
// // // // // //             filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // // // //         }

// // // // // //         if (params.alumni_only === 'true') {
// // // // // //             filteredJobs = filteredJobs.filter(job => job.posted_by_name);
// // // // // //         }

// // // // // //         return {
// // // // // //             success: true,
// // // // // //             jobs: filteredJobs,
// // // // // //             total: filteredJobs.length,
// // // // // //             message: 'Using mock data (server unavailable)'
// // // // // //         };
// // // // // //     }
// // // // // // }

// // // // // // // Create and expose global instance
// // // // // // console.log('[API] Creating enhanced API service instance...');
// // // // // // window.apiService = new ApiService();

// // // // // // // Add diagnostic function
// // // // // // window.diagnoseApiConnection = async function() {
// // // // // //     console.log('=== API CONNECTION DIAGNOSIS ===');
    
// // // // // //     try {
// // // // // //         console.log('1. Testing health check...');
// // // // // //         const health = await window.apiService.healthCheck();
// // // // // //         console.log('✓ Server is responding:', health);
        
// // // // // //         console.log('2. Testing jobs endpoint...');
// // // // // //         const jobs = await window.apiService.getJobs({ limit: 1 });
// // // // // //         console.log('✓ Jobs endpoint working:', jobs.success);
        
// // // // // //         console.log('3. Checking current user token...');
// // // // // //         const token = window.apiService.getCurrentToken();
// // // // // //         console.log('Token status:', token ? 'Present' : 'Not found');
        
// // // // // //         if (token) {
// // // // // //             console.log('4. Testing authenticated endpoint...');
// // // // // //             try {
// // // // // //                 const profile = await window.apiService.getProfile();
// // // // // //                 console.log('✓ Authentication working:', profile.success);
// // // // // //             } catch (authError) {
// // // // // //                 console.log('⚠ Authentication issue:', authError.message);
// // // // // //             }
// // // // // //         }
        
// // // // // //         console.log('=== DIAGNOSIS COMPLETE ===');
// // // // // //         console.log('If you see errors above, check:');
// // // // // //         console.log('- Flask server is running on http://127.0.0.1:5000');
// // // // // //         console.log('- Database is connected and initialized');
// // // // // //         console.log('- CORS is properly configured');
// // // // // //         console.log('- No firewall blocking port 5000');
        
// // // // // //     } catch (error) {
// // // // // //         console.error('=== DIAGNOSIS FAILED ===');
// // // // // //         console.error('Primary issue:', error.message);
// // // // // //         console.log('Troubleshooting steps:');
// // // // // //         console.log('1. Start Flask server: python app.py');
// // // // // //         console.log('2. Check database: python database_setup.py');
// // // // // //         console.log('3. Verify server logs for errors');
// // // // // //         console.log('4. Test direct API access: http://127.0.0.1:5000/api/health');
// // // // // //     }
// // // // // // };

// // // // // // console.log('[API] Enhanced API Service loaded! Run diagnoseApiConnection() to test.');

// // // // // // js/api-service.js - Fixed API Service with Better Error Handling
// // // // // class ApiService {
// // // // //     constructor() {
// // // // //         this.baseURL = 'http://127.0.0.1:5000/api';
// // // // //         this.token = null;
// // // // //         this.isServerOnline = null;
// // // // //         console.log('[API] Initialized with base URL:', this.baseURL);
        
// // // // //         // Test server connection on initialization
// // // // //         this.testConnection();
// // // // //     }

// // // // //     async testConnection() {
// // // // //         try {
// // // // //             console.log('[API] Testing server connection...');
// // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // //                 method: 'GET',
// // // // //                 headers: { 'Content-Type': 'application/json' },
// // // // //                 timeout: 5000
// // // // //             });
            
// // // // //             this.isServerOnline = response.ok;
// // // // //             console.log('[API] Server status:', this.isServerOnline ? 'ONLINE' : 'OFFLINE');
            
// // // // //             if (this.isServerOnline) {
// // // // //                 const data = await response.json();
// // // // //                 console.log('[API] Server health check:', data);
// // // // //             }
// // // // //         } catch (error) {
// // // // //             this.isServerOnline = false;
// // // // //             console.error('[API] Server connection failed:', error.message);
// // // // //         }
// // // // //     }

// // // // //     setToken(token) {
// // // // //         this.token = token;
// // // // //         window.authToken = token;
// // // // //         console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
// // // // //     }

// // // // //     getCurrentToken() {
// // // // //         return this.token || window.authToken || window.loadTokenFromMemory?.();
// // // // //     }

// // // // //     getHeaders(contentType = 'application/json') {
// // // // //         const headers = {
// // // // //             'Content-Type': contentType,
// // // // //             'Accept': 'application/json',
// // // // //             'Cache-Control': 'no-cache'
// // // // //         };

// // // // //         const currentToken = this.getCurrentToken();
        
// // // // //         if (currentToken) {
// // // // //             headers['Authorization'] = `Bearer ${currentToken}`;
// // // // //         }

// // // // //         return headers;
// // // // //     }

// // // // //     async makeRequest(endpoint, options = {}) {
// // // // //         const url = `${this.baseURL}${endpoint}`;
        
// // // // //         // Enhanced request configuration
// // // // //         const config = {
// // // // //             method: options.method || 'GET',
// // // // //             headers: this.getHeaders(),
// // // // //             credentials: 'omit',
// // // // //             ...options
// // // // //         };

// // // // //         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
// // // // //             config.body = JSON.stringify(options.data);
// // // // //         }

// // // // //         console.log(`[API] ${config.method} ${url}`);
// // // // //         if (options.data) console.log('[API] Request data:', options.data);

// // // // //         try {
// // // // //             const controller = new AbortController();
// // // // //             const timeoutId = setTimeout(() => controller.abort(), 30000);
            
// // // // //             config.signal = controller.signal;

// // // // //             const response = await fetch(url, config);
// // // // //             clearTimeout(timeoutId);
            
// // // // //             console.log(`[API] Response status: ${response.status} ${response.statusText}`);

// // // // //             const contentType = response.headers.get('content-type') || '';
// // // // //             let data;

// // // // //             if (contentType.includes('application/json')) {
// // // // //                 try {
// // // // //                     const text = await response.text();
// // // // //                     console.log('[API] Raw response:', text.substring(0, 500));
// // // // //                     data = text ? JSON.parse(text) : {};
// // // // //                 } catch (parseError) {
// // // // //                     console.error('[API] JSON parse error:', parseError);
// // // // //                     throw new Error('Server returned invalid JSON response');
// // // // //                 }
// // // // //             } else if (contentType.includes('text/html')) {
// // // // //                 const htmlText = await response.text();
// // // // //                 console.error('[API] Received HTML response:', htmlText.substring(0, 200));
// // // // //                 throw new Error('Server returned HTML instead of JSON. Check server configuration.');
// // // // //             } else {
// // // // //                 const text = await response.text();
// // // // //                 console.error('[API] Unexpected content type:', contentType, 'Response:', text.substring(0, 200));
// // // // //                 throw new Error(`Unexpected response type: ${contentType}`);
// // // // //             }

// // // // //             console.log('[API] Parsed response data:', data);

// // // // //             if (!response.ok) {
// // // // //                 const errorMessage = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
// // // // //                 console.error('[API] HTTP Error:', errorMessage);
// // // // //                 throw new Error(errorMessage);
// // // // //             }

// // // // //             return data;
            
// // // // //         } catch (error) {
// // // // //             console.error('[API] Request failed:', error);
            
// // // // //             if (error.name === 'AbortError') {
// // // // //                 throw new Error('Request timed out. Server may be slow or unresponsive.');
// // // // //             }
            
// // // // //             if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
// // // // //                 throw new Error('Cannot connect to server. Please ensure Flask backend is running on http://127.0.0.1:5000');
// // // // //             }
            
// // // // //             throw error;
// // // // //         }
// // // // //     }

// // // // //     // ===============================
// // // // //     // AUTHENTICATION ENDPOINTS
// // // // //     // ===============================

// // // // //     async login(credentials) {
// // // // //         console.log('[AUTH] Login attempt for:', credentials.username);
        
// // // // //         if (!credentials.username || !credentials.password) {
// // // // //             throw new Error('Username and password are required');
// // // // //         }

// // // // //         if (this.isServerOnline === false) {
// // // // //             await this.testConnection();
// // // // //             if (!this.isServerOnline) {
// // // // //                 throw new Error('Cannot connect to server. Please ensure Flask backend is running.');
// // // // //             }
// // // // //         }

// // // // //         try {
// // // // //             const response = await this.makeRequest('/login', {
// // // // //                 method: 'POST',
// // // // //                 data: {
// // // // //                     username: credentials.username.trim(),
// // // // //                     password: credentials.password
// // // // //                 }
// // // // //             });

// // // // //             if (response.success && response.token) {
// // // // //                 this.setToken(response.token);
// // // // //                 console.log('[AUTH] Login successful');
// // // // //             }

// // // // //             return response;
// // // // //         } catch (error) {
// // // // //             console.error('[AUTH] Login failed:', error.message);
// // // // //             throw error;
// // // // //         }
// // // // //     }

// // // // //     async register(userData) {
// // // // //         console.log('[AUTH] Registration attempt for:', userData.username);
        
// // // // //         try {
// // // // //             const requiredFields = ['username', 'email', 'password', 'batch', 'chapter', 'position', 'company', 'industry'];
// // // // //             const missingFields = requiredFields.filter(field => !userData[field]);
            
// // // // //             if (missingFields.length > 0) {
// // // // //                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
// // // // //             }

// // // // //             const response = await this.makeRequest('/register', {
// // // // //                 method: 'POST',
// // // // //                 data: userData
// // // // //             });

// // // // //             if (response.success && response.token) {
// // // // //                 this.setToken(response.token);
// // // // //                 console.log('[AUTH] Registration successful');
// // // // //             }

// // // // //             return response;
// // // // //         } catch (error) {
// // // // //             console.error('[AUTH] Registration failed:', error.message);
// // // // //             throw error;
// // // // //         }
// // // // //     }

// // // // //     async logout() {
// // // // //         try {
// // // // //             const response = await this.makeRequest('/logout', {
// // // // //                 method: 'POST'
// // // // //             });

// // // // //             this.setToken(null);
// // // // //             return response;
// // // // //         } catch (error) {
// // // // //             this.setToken(null);
// // // // //             throw error;
// // // // //         }
// // // // //     }

// // // // //     // ===============================
// // // // //     // PROFILE ENDPOINTS
// // // // //     // ===============================

// // // // //     async getProfile() {
// // // // //         console.log('[PROFILE] Getting profile...');
        
// // // // //         const currentToken = this.getCurrentToken();
        
// // // // //         if (!currentToken) {
// // // // //             throw new Error('No authentication token available. Please login first.');
// // // // //         }

// // // // //         try {
// // // // //             return await this.makeRequest('/profile');
// // // // //         } catch (error) {
// // // // //             console.error('[PROFILE] Get profile failed:', error.message);
// // // // //             throw error;
// // // // //         }
// // // // //     }

// // // // //     async updateProfile(profileData) {
// // // // //         console.log('[PROFILE] Starting profile update...');
// // // // //         console.log('[PROFILE] Profile data to send:', profileData);
        
// // // // //         const currentToken = this.getCurrentToken();
        
// // // // //         if (!currentToken) {
// // // // //             throw new Error('No authentication token available. Please login first.');
// // // // //         }

// // // // //         if (!this.token && currentToken) {
// // // // //             this.setToken(currentToken);
// // // // //         }

// // // // //         try {
// // // // //             const response = await this.makeRequest('/profile', {
// // // // //                 method: 'PUT',
// // // // //                 data: profileData
// // // // //             });

// // // // //             console.log('[PROFILE] Profile update successful:', response);
// // // // //             return response;
            
// // // // //         } catch (error) {
// // // // //             console.error('[PROFILE] Profile update failed:', error.message);
// // // // //             throw error;
// // // // //         }
// // // // //     }

// // // // //     // ===============================
// // // // //     // JOB ENDPOINTS WITH FALLBACKS
// // // // //     // ===============================

// // // // //     async getJobs(params = {}) {
// // // // //         try {
// // // // //             // Add user location context if available
// // // // //             if (window.currentUser && window.currentUser.location && !params.location) {
// // // // //                 params.user_location = window.currentUser.location;
// // // // //             }
            
// // // // //             const queryString = new URLSearchParams(params).toString();
// // // // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
// // // // //             console.log('[JOB API] Fetching jobs with params:', params);
// // // // //             const response = await this.makeRequest(endpoint);
            
// // // // //             if (response.success) {
// // // // //                 console.log(`[JOB API] Successfully fetched ${response.jobs?.length || 0} jobs`);
// // // // //                 return response;
// // // // //             } else {
// // // // //                 console.warn('[JOB API] Server returned success=false, using mock data');
// // // // //                 return this.getMockJobs(params);
// // // // //             }
            
// // // // //         } catch (error) {
// // // // //             console.error('[JOB API] Failed to fetch jobs, using mock data:', error);
// // // // //             return this.getMockJobs(params);
// // // // //         }
// // // // //     }

// // // // //     // ===============================
// // // // //     // ENHANCED JOB METHODS
// // // // //     // ===============================

// // // // //     async createJob(jobData) {
// // // // //         try {
// // // // //             console.log('[JOB API] Creating job:', jobData);
            
// // // // //             if (window.currentUser) {
// // // // //                 jobData.posted_by_name = window.currentUser.full_name;
// // // // //                 jobData.posted_by_id = window.currentUser.id;
// // // // //                 jobData.posted_by_email = window.currentUser.email;
// // // // //             }
            
// // // // //             jobData.created_at = new Date().toISOString();
            
// // // // //             const response = await this.makeRequest('/jobs', {
// // // // //                 method: 'POST',
// // // // //                 data: jobData
// // // // //             });
            
// // // // //             console.log('[JOB API] Job created successfully:', response);
// // // // //             return response;
// // // // //         } catch (error) {
// // // // //             console.error('[JOB API] Failed to create job:', error);
            
// // // // //             // Fallback to localStorage
// // // // //             const mockResponse = {
// // // // //                 success: true,
// // // // //                 message: 'Job posted successfully (stored locally - server unavailable)',
// // // // //                 job: { ...jobData, id: Date.now() }
// // // // //             };
            
// // // // //             let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // // // //             localJobs.push(mockResponse.job);
// // // // //             localStorage.setItem('localJobs', JSON.stringify(localJobs));
            
// // // // //             return mockResponse;
// // // // //         }
// // // // //     }

// // // // //     // ===============================
// // // // //     // MISSING JOB ACTION METHODS
// // // // //     // ===============================

// // // // //     async applyToJob(jobId, applicationData) {
// // // // //         try {
// // // // //             console.log('[JOB API] Applying to job:', jobId);
            
// // // // //             const response = await this.makeRequest(`/jobs/${jobId}/apply`, {
// // // // //                 method: 'POST',
// // // // //                 data: applicationData
// // // // //             });
            
// // // // //             return response;
// // // // //         } catch (error) {
// // // // //             console.error('[JOB API] Job application failed:', error);
            
// // // // //             // Fallback - store locally
// // // // //             const applications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
// // // // //             applications.push({
// // // // //                 jobId,
// // // // //                 ...applicationData,
// // // // //                 appliedAt: new Date().toISOString(),
// // // // //                 status: 'applied'
// // // // //             });
// // // // //             localStorage.setItem('jobApplications', JSON.stringify(applications));
            
// // // // //             return {
// // // // //                 success: true,
// // // // //                 message: 'Application submitted successfully (stored locally - server unavailable)'
// // // // //             };
// // // // //         }
// // // // //     }

// // // // //     async saveJob(jobId) {
// // // // //         try {
// // // // //             console.log('[JOB API] Saving job:', jobId);
            
// // // // //             const response = await this.makeRequest(`/jobs/${jobId}/save`, {
// // // // //                 method: 'POST'
// // // // //             });
            
// // // // //             return response;
// // // // //         } catch (error) {
// // // // //             console.error('[JOB API] Save job failed:', error);
            
// // // // //             // Fallback - store locally
// // // // //             let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // // //             if (!savedJobs.includes(jobId)) {
// // // // //                 savedJobs.push(jobId);
// // // // //                 localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
// // // // //             }
            
// // // // //             return {
// // // // //                 success: true,
// // // // //                 message: 'Job saved successfully (stored locally - server unavailable)'
// // // // //             };
// // // // //         }
// // // // //     }

// // // // //     // ===============================
// // // // //     // IMPROVED MOCK DATA
// // // // //     // ===============================

// // // // //     getMockJobs(params = {}) {
// // // // //         let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
        
// // // // //         const mockJobs = [
// // // // //             {
// // // // //                 id: 1,
// // // // //                 title: "Senior Frontend Developer",
// // // // //                 company: "TechCorp Solutions",
// // // // //                 location: "Mumbai, Maharashtra",
// // // // //                 salary_range: "₹12-18 LPA",
// // // // //                 job_type: "Full-time",
// // // // //                 is_remote: true,
// // // // //                 description: "We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building user-friendly web applications using React, JavaScript, and modern web technologies.",
// // // // //                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
// // // // //                 created_at: "2024-12-01T10:00:00Z",
// // // // //                 posted_by_name: "Rahul Sharma",
// // // // //                 posted_by: 101
// // // // //             },
// // // // //             {
// // // // //                 id: 2,
// // // // //                 title: "Data Scientist",
// // // // //                 company: "Analytics Hub",
// // // // //                 location: "Bangalore, Karnataka",
// // // // //                 salary_range: "₹15-25 LPA",
// // // // //                 job_type: "Full-time",
// // // // //                 is_remote: false,
// // // // //                 description: "Join our data science team to work on cutting-edge machine learning projects. You'll analyze large datasets and build predictive models to drive business decisions.",
// // // // //                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
// // // // //                 created_at: "2024-11-28T14:30:00Z",
// // // // //                 posted_by_name: "Priya Patel",
// // // // //                 posted_by: 102
// // // // //             },
// // // // //             {
// // // // //                 id: 3,
// // // // //                 title: "Digital Marketing Manager",
// // // // //                 company: "Creative Minds Agency",
// // // // //                 location: "Chennai, Tamil Nadu",
// // // // //                 salary_range: "₹8-12 LPA",
// // // // //                 job_type: "Full-time",
// // // // //                 is_remote: true,
// // // // //                 description: "Lead our digital marketing initiatives and drive brand awareness through innovative campaigns across multiple channels.",
// // // // //                 skills: ["SEO", "Social Media", "Google Ads", "Analytics", "Content Marketing"],
// // // // //                 created_at: "2024-11-25T09:15:00Z",
// // // // //                 posted_by_name: "Arjun Kumar",
// // // // //                 posted_by: 103
// // // // //             },
// // // // //             {
// // // // //                 id: 4,
// // // // //                 title: "Freelance Web Developer",
// // // // //                 company: "Ramnad Tech Services",
// // // // //                 location: "Ramnad, Tamil Nadu",
// // // // //                 salary_range: "₹500-1500/day",
// // // // //                 job_type: "Freelance",
// // // // //                 is_remote: true,
// // // // //                 description: "Looking for a local freelance developer to help with client projects. Must be available for occasional in-person meetings in Ramnad area.",
// // // // //                 skills: ["PHP", "WordPress", "JavaScript", "HTML", "CSS"],
// // // // //                 created_at: "2024-11-30T16:45:00Z",
// // // // //                 posted_by_name: "Murugan K",
// // // // //                 posted_by: 104
// // // // //             },
// // // // //             {
// // // // //                 id: 5,
// // // // //                 title: "Product Manager",
// // // // //                 company: "Innovation Labs",
// // // // //                 location: "Madurai, Tamil Nadu",
// // // // //                 salary_range: "₹20-30 LPA",
// // // // //                 job_type: "Full-time",
// // // // //                 is_remote: false,
// // // // //                 description: "Drive product strategy and roadmap for our next-generation SaaS platform. Work closely with engineering and design teams.",
// // // // //                 skills: ["Product Strategy", "Agile", "Analytics", "User Research", "Roadmapping"],
// // // // //                 created_at: "2024-11-20T11:30:00Z",
// // // // //                 posted_by_name: "Lakshmi Menon",
// // // // //                 posted_by: 105
// // // // //             },
// // // // //             ...localJobs
// // // // //         ];

// // // // //         // Apply filters
// // // // //         let filteredJobs = mockJobs;

// // // // //         if (params.search) {
// // // // //             const searchTerm = params.search.toLowerCase();
// // // // //             filteredJobs = filteredJobs.filter(job => 
// // // // //                 job.title.toLowerCase().includes(searchTerm) ||
// // // // //                 job.company.toLowerCase().includes(searchTerm) ||
// // // // //                 job.description.toLowerCase().includes(searchTerm) ||
// // // // //                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
// // // // //             );
// // // // //         }

// // // // //         if (params.location && params.location !== '') {
// // // // //             if (params.location === 'remote') {
// // // // //                 filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // // //             } else {
// // // // //                 filteredJobs = filteredJobs.filter(job => 
// // // // //                     job.location.toLowerCase().includes(params.location.toLowerCase())
// // // // //                 );
// // // // //             }
// // // // //         }

// // // // //         if (params.remote === 'true') {
// // // // //             filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // // //         }

// // // // //         if (params.alumni_only === 'true') {
// // // // //             filteredJobs = filteredJobs.filter(job => job.posted_by_name);
// // // // //         }

// // // // //         return {
// // // // //             success: true,
// // // // //             jobs: filteredJobs,
// // // // //             total: filteredJobs.length,
// // // // //             message: 'Jobs loaded successfully (using mock data - server may be unavailable)',
// // // // //             pagination: {
// // // // //                 total: filteredJobs.length,
// // // // //                 page: 1,
// // // // //                 pages: 1,
// // // // //                 has_next: false,
// // // // //                 has_prev: false
// // // // //             }
// // // // //         };
// // // // //     }

// // // // //     // ===============================
// // // // //     // OTHER DATA ENDPOINTS
// // // // //     // ===============================

// // // // //     async getAlumni(params = {}) {
// // // // //         try {
// // // // //             const queryString = new URLSearchParams(params).toString();
// // // // //             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            
// // // // //             console.log('[ALUMNI API] Fetching alumni with params:', params);
// // // // //             const response = await this.makeRequest(endpoint);
            
// // // // //             if (response.success) {
// // // // //                 console.log(`[ALUMNI API] Successfully fetched ${response.alumni?.length || 0} alumni`);
// // // // //             }
            
// // // // //             return response;
// // // // //         } catch (error) {
// // // // //             console.error('[ALUMNI API] Failed to fetch alumni:', error);
// // // // //             return { 
// // // // //                 success: false, 
// // // // //                 alumni: [], 
// // // // //                 error: error.message,
// // // // //                 message: 'Failed to load alumni data. Please try again or check server connection.' 
// // // // //             };
// // // // //         }
// // // // //     }

// // // // //     async getBusinesses(params = {}) {
// // // // //         try {
// // // // //             const queryString = new URLSearchParams(params).toString();
// // // // //             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            
// // // // //             console.log('[BUSINESS API] Fetching businesses with params:', params);
// // // // //             return await this.makeRequest(endpoint);
// // // // //         } catch (error) {
// // // // //             console.error('[BUSINESS API] Failed to fetch businesses:', error);
// // // // //             return { 
// // // // //                 success: false, 
// // // // //                 businesses: [], 
// // // // //                 error: error.message,
// // // // //                 message: 'Failed to load business data. Please try again or check server connection.' 
// // // // //             };
// // // // //         }
// // // // //     }

// // // // //     async getEvents(params = {}) {
// // // // //         try {
// // // // //             const queryString = new URLSearchParams(params).toString();
// // // // //             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            
// // // // //             console.log('[EVENTS API] Fetching events with params:', params);
// // // // //             return await this.makeRequest(endpoint);
// // // // //         } catch (error) {
// // // // //             console.error('[EVENTS API] Failed to fetch events:', error);
// // // // //             return { 
// // // // //                 success: false, 
// // // // //                 events: [], 
// // // // //                 error: error.message,
// // // // //                 message: 'Failed to load event data. Please try again or check server connection.' 
// // // // //             };
// // // // //         }
// // // // //     }

// // // // //     async healthCheck() {
// // // // //         console.log('[API] Performing health check...');
// // // // //         try {
// // // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // // //                 method: 'GET',
// // // // //                 headers: {
// // // // //                     'Content-Type': 'application/json'
// // // // //                 }
// // // // //             });
            
// // // // //             if (!response.ok) {
// // // // //                 throw new Error(`Health check failed with status: ${response.status}`);
// // // // //             }
            
// // // // //             const data = await response.json();
// // // // //             this.isServerOnline = true;
// // // // //             return data;
// // // // //         } catch (error) {
// // // // //             console.error('[API] Health check failed:', error);
// // // // //             this.isServerOnline = false;
// // // // //             throw new Error(error.message || 'Health check failed');
// // // // //         }
// // // // //     }
// // // // // }

// // // // // // Create and expose global instance
// // // // // console.log('[API] Creating enhanced API service instance...');
// // // // // window.apiService = new ApiService();

// // // // // // Add diagnostic function
// // // // // window.diagnoseApiConnection = async function() {
// // // // //     console.log('=== API CONNECTION DIAGNOSIS ===');
    
// // // // //     try {
// // // // //         console.log('1. Testing health check...');
// // // // //         const health = await window.apiService.healthCheck();
// // // // //         console.log('✓ Server is responding:', health);
        
// // // // //         console.log('2. Testing jobs endpoint...');
// // // // //         const jobs = await window.apiService.getJobs({ limit: 1 });
// // // // //         console.log('✓ Jobs endpoint result:', jobs.success ? 'SUCCESS' : 'FALLBACK TO MOCK DATA');
        
// // // // //         console.log('3. Checking current user token...');
// // // // //         const token = window.apiService.getCurrentToken();
// // // // //         console.log('Token status:', token ? 'Present' : 'Not found');
        
// // // // //         if (token) {
// // // // //             console.log('4. Testing authenticated endpoint...');
// // // // //             try {
// // // // //                 const profile = await window.apiService.getProfile();
// // // // //                 console.log('✓ Authentication working:', profile.success);
// // // // //             } catch (authError) {
// // // // //                 console.log('⚠ Authentication issue:', authError.message);
// // // // //             }
// // // // //         }
        
// // // // //         console.log('=== DIAGNOSIS COMPLETE ===');
        
// // // // //     } catch (error) {
// // // // //         console.error('=== DIAGNOSIS FAILED ===');
// // // // //         console.error('Primary issue:', error.message);
// // // // //         console.log('Troubleshooting steps:');
// // // // //         console.log('1. Start Flask server: python app.py');
// // // // //         console.log('2. Check if server is running on: http://127.0.0.1:5000');
// // // // //         console.log('3. Verify server logs for errors');
// // // // //         console.log('4. Test direct API access: http://127.0.0.1:5000/api/health');
// // // // //     }
// // // // // };

// // // // // console.log('[API] Enhanced API Service loaded! Run diagnoseApiConnection() to test.');



// // // // // js/api-service.js - Fixed API Service with Proper Error Handling
// // // // class ApiService {
// // // //     constructor() {
// // // //         // FIXED: Use consistent localhost address
// // // //         this.baseURL = 'http://127.0.0.1:5000/api';
// // // //         this.token = null;
// // // //         this.isServerOnline = null;
// // // //         this.connectionRetries = 0;
// // // //         this.maxRetries = 3;
        
// // // //         console.log('[API] Initialized with base URL:', this.baseURL);
        
// // // //         // Test server connection on initialization
// // // //         this.initializeConnection();
// // // //     }

// // // //     async initializeConnection() {
// // // //         try {
// // // //             console.log('[API] Testing initial server connection...');
// // // //             await this.testConnection();
// // // //         } catch (error) {
// // // //             console.error('[API] Initial connection failed:', error.message);
// // // //             this.showConnectionHelp();
// // // //         }
// // // //     }

// // // //     async testConnection() {
// // // //         try {
// // // //             console.log('[API] Testing server connection...');
            
// // // //             const controller = new AbortController();
// // // //             const timeoutId = setTimeout(() => controller.abort(), 5000);
            
// // // //             const response = await fetch(`${this.baseURL}/health`, {
// // // //                 method: 'GET',
// // // //                 headers: { 
// // // //                     'Content-Type': 'application/json',
// // // //                     'Accept': 'application/json'
// // // //                 },
// // // //                 signal: controller.signal
// // // //             });
            
// // // //             clearTimeout(timeoutId);
            
// // // //             if (response.ok) {
// // // //                 const data = await response.json();
// // // //                 this.isServerOnline = true;
// // // //                 this.connectionRetries = 0;
// // // //                 console.log('[API] ✅ Server is ONLINE:', data);
// // // //                 return data;
// // // //             } else {
// // // //                 throw new Error(`Server responded with status: ${response.status}`);
// // // //             }
            
// // // //         } catch (error) {
// // // //             this.isServerOnline = false;
// // // //             console.error('[API] ❌ Server connection failed:', error.message);
// // // //             throw error;
// // // //         }
// // // //     }

// // // //     showConnectionHelp() {
// // // //         console.error('=' .repeat(60));
// // // //         console.error('🚨 BACKEND CONNECTION FAILED');
// // // //         console.error('=' .repeat(60));
// // // //         console.error('💡 TROUBLESHOOTING STEPS:');
// // // //         console.error('1. Start your Flask server:');
// // // //         console.error('   cd /path/to/your/project');
// // // //         console.error('   python app.py');
// // // //         console.error('');
// // // //         console.error('2. Verify server is running:');
// // // //         console.error('   Open: http://127.0.0.1:5000/api/health');
// // // //         console.error('');
// // // //         console.error('3. Check if PostgreSQL is running:');
// // // //         console.error('   Make sure your database "vimala_db" exists');
// // // //         console.error('');
// // // //         console.error('4. Check server logs for errors');
// // // //         console.error('=' .repeat(60));
// // // //     }

// // // //     setToken(token) {
// // // //         this.token = token;
// // // //         if (typeof window !== 'undefined') {
// // // //             window.authToken = token;
// // // //         }
// // // //         console.log('[API] Token set:', token ? '✅ Token stored' : '❌ Token cleared');
// // // //     }

// // // //     getCurrentToken() {
// // // //         return this.token || 
// // // //                (typeof window !== 'undefined' && window.authToken) || 
// // // //                (typeof window !== 'undefined' && window.loadTokenFromMemory?.());
// // // //     }

// // // //     getHeaders(contentType = 'application/json') {
// // // //         const headers = {
// // // //             'Content-Type': contentType,
// // // //             'Accept': 'application/json',
// // // //             'Cache-Control': 'no-cache'
// // // //         };

// // // //         const currentToken = this.getCurrentToken();
        
// // // //         if (currentToken) {
// // // //             headers['Authorization'] = `Bearer ${currentToken}`;
// // // //         }

// // // //         return headers;
// // // //     }

// // // //     async makeRequest(endpoint, options = {}) {
// // // //         const url = `${this.baseURL}${endpoint}`;
        
// // // //         // Enhanced request configuration
// // // //         const config = {
// // // //             method: options.method || 'GET',
// // // //             headers: this.getHeaders(),
// // // //             ...options
// // // //         };

// // // //         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
// // // //             config.body = JSON.stringify(options.data);
// // // //         }

// // // //         console.log(`[API] ${config.method} ${url}`);
// // // //         if (options.data) console.log('[API] Request data:', options.data);

// // // //         try {
// // // //             const controller = new AbortController();
// // // //             const timeoutId = setTimeout(() => controller.abort(), 30000);
            
// // // //             config.signal = controller.signal;

// // // //             const response = await fetch(url, config);
// // // //             clearTimeout(timeoutId);
            
// // // //             console.log(`[API] Response status: ${response.status} ${response.statusText}`);

// // // //             const contentType = response.headers.get('content-type') || '';
// // // //             let data;

// // // //             if (contentType.includes('application/json')) {
// // // //                 try {
// // // //                     const text = await response.text();
// // // //                     console.log('[API] Raw response:', text.substring(0, 500));
// // // //                     data = text ? JSON.parse(text) : {};
// // // //                 } catch (parseError) {
// // // //                     console.error('[API] JSON parse error:', parseError);
// // // //                     throw new Error('Server returned invalid JSON response');
// // // //                 }
// // // //             } else if (contentType.includes('text/html')) {
// // // //                 const htmlText = await response.text();
// // // //                 console.error('[API] Received HTML response (possible server error):', htmlText.substring(0, 200));
// // // //                 throw new Error('Server returned HTML instead of JSON. Check server logs.');
// // // //             } else {
// // // //                 const text = await response.text();
// // // //                 console.error('[API] Unexpected content type:', contentType, 'Response:', text.substring(0, 200));
// // // //                 throw new Error(`Unexpected response type: ${contentType}`);
// // // //             }

// // // //             console.log('[API] Parsed response data:', data);

// // // //             if (!response.ok) {
// // // //                 const errorMessage = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
// // // //                 console.error('[API] HTTP Error:', errorMessage);
// // // //                 throw new Error(errorMessage);
// // // //             }

// // // //             // Reset connection retry counter on success
// // // //             this.connectionRetries = 0;
// // // //             this.isServerOnline = true;

// // // //             return data;
            
// // // //         } catch (error) {
// // // //             console.error('[API] Request failed:', error);
            
// // // //             if (error.name === 'AbortError') {
// // // //                 throw new Error('Request timed out. Server may be slow or unresponsive.');
// // // //             }
            
// // // //             if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
// // // //                 this.isServerOnline = false;
// // // //                 this.connectionRetries++;
                
// // // //                 if (this.connectionRetries <= this.maxRetries) {
// // // //                     console.log(`[API] Connection failed, retry ${this.connectionRetries}/${this.maxRetries}...`);
// // // //                     await new Promise(resolve => setTimeout(resolve, 1000 * this.connectionRetries));
// // // //                     return this.makeRequest(endpoint, options);
// // // //                 } else {
// // // //                     this.showConnectionHelp();
// // // //                     throw new Error('Cannot connect to server. Please ensure Flask backend is running on http://127.0.0.1:5000');
// // // //                 }
// // // //             }
            
// // // //             throw error;
// // // //         }
// // // //     }

// // // //     // ===============================
// // // //     // AUTHENTICATION ENDPOINTS
// // // //     // ===============================

// // // //     async login(credentials) {
// // // //         console.log('[AUTH] Login attempt for:', credentials.username);
        
// // // //         if (!credentials.username || !credentials.password) {
// // // //             throw new Error('Username and password are required');
// // // //         }

// // // //         // Test connection before login
// // // //         if (this.isServerOnline === false) {
// // // //             console.log('[AUTH] Testing connection before login...');
// // // //             try {
// // // //                 await this.testConnection();
// // // //             } catch (error) {
// // // //                 throw new Error('Cannot connect to server. Please ensure Flask backend is running.');
// // // //             }
// // // //         }

// // // //         try {
// // // //             const response = await this.makeRequest('/login', {
// // // //                 method: 'POST',
// // // //                 data: {
// // // //                     username: credentials.username.trim(),
// // // //                     password: credentials.password
// // // //                 }
// // // //             });

// // // //             if (response.success && response.token) {
// // // //                 this.setToken(response.token);
// // // //                 console.log('[AUTH] ✅ Login successful');
// // // //             }

// // // //             return response;
// // // //         } catch (error) {
// // // //             console.error('[AUTH] ❌ Login failed:', error.message);
// // // //             throw error;
// // // //         }
// // // //     }

// // // //     async register(userData) {
// // // //         console.log('[AUTH] Registration attempt for:', userData.username);
        
// // // //         try {
// // // //             const requiredFields = ['username', 'email', 'password', 'full_name', 'batch_year', 'chapter', 'position', 'company', 'industry'];
// // // //             const missingFields = requiredFields.filter(field => !userData[field]);
            
// // // //             if (missingFields.length > 0) {
// // // //                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
// // // //             }

// // // //             // Test connection before registration
// // // //             if (this.isServerOnline === false) {
// // // //                 await this.testConnection();
// // // //             }

// // // //             const response = await this.makeRequest('/register', {
// // // //                 method: 'POST',
// // // //                 data: userData
// // // //             });

// // // //             if (response.success && response.token) {
// // // //                 this.setToken(response.token);
// // // //                 console.log('[AUTH] ✅ Registration successful');
// // // //             }

// // // //             return response;
// // // //         } catch (error) {
// // // //             console.error('[AUTH] ❌ Registration failed:', error.message);
// // // //             throw error;
// // // //         }
// // // //     }

// // // //     async logout() {
// // // //         try {
// // // //             // Don't fail if server is down during logout
// // // //             try {
// // // //                 await this.makeRequest('/logout', {
// // // //                     method: 'POST'
// // // //                 });
// // // //             } catch (error) {
// // // //                 console.warn('[AUTH] Server logout failed, clearing local token anyway');
// // // //             }
            
// // // //             this.setToken(null);
// // // //             return { success: true, message: 'Logged out successfully' };
// // // //         } catch (error) {
// // // //             this.setToken(null);
// // // //             throw error;
// // // //         }
// // // //     }

// // // //     // ===============================
// // // //     // PROFILE ENDPOINTS
// // // //     // ===============================

// // // //     async getProfile() {
// // // //         console.log('[PROFILE] Getting profile...');
        
// // // //         const currentToken = this.getCurrentToken();
        
// // // //         if (!currentToken) {
// // // //             throw new Error('No authentication token available. Please login first.');
// // // //         }

// // // //         try {
// // // //             return await this.makeRequest('/profile');
// // // //         } catch (error) {
// // // //             console.error('[PROFILE] Get profile failed:', error.message);
// // // //             throw error;
// // // //         }
// // // //     }

// // // //     async updateProfile(profileData) {
// // // //         console.log('[PROFILE] Starting profile update...');
// // // //         console.log('[PROFILE] Profile data to send:', profileData);
        
// // // //         const currentToken = this.getCurrentToken();
        
// // // //         if (!currentToken) {
// // // //             throw new Error('No authentication token available. Please login first.');
// // // //         }

// // // //         try {
// // // //             const response = await this.makeRequest('/profile', {
// // // //                 method: 'PUT',
// // // //                 data: profileData
// // // //             });

// // // //             console.log('[PROFILE] ✅ Profile update successful:', response);
// // // //             return response;
            
// // // //         } catch (error) {
// // // //             console.error('[PROFILE] ❌ Profile update failed:', error.message);
// // // //             throw error;
// // // //         }
// // // //     }

// // // //     // ===============================
// // // //     // JOB ENDPOINTS WITH FALLBACKS
// // // //     // ===============================

// // // //     async getJobs(params = {}) {
// // // //         try {
// // // //             // Add user location context if available
// // // //             if (typeof window !== 'undefined' && window.currentUser && window.currentUser.location && !params.location) {
// // // //                 params.user_location = window.currentUser.location;
// // // //             }
            
// // // //             const queryString = new URLSearchParams(params).toString();
// // // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
// // // //             console.log('[JOB API] Fetching jobs with params:', params);
// // // //             const response = await this.makeRequest(endpoint);
            
// // // //             if (response.success) {
// // // //                 console.log(`[JOB API] ✅ Successfully fetched ${response.jobs?.length || 0} jobs`);
// // // //                 return response;
// // // //             } else {
// // // //                 console.warn('[JOB API] Server returned success=false, using mock data');
// // // //                 return this.getMockJobs(params);
// // // //             }
            
// // // //         } catch (error) {
// // // //             console.error('[JOB API] ❌ Failed to fetch jobs, using mock data:', error);
// // // //             return this.getMockJobs(params);
// // // //         }
// // // //     }

// // // //     async createJob(jobData) {
// // // //         try {
// // // //             console.log('[JOB API] Creating job:', jobData);
            
// // // //             if (typeof window !== 'undefined' && window.currentUser) {
// // // //                 jobData.posted_by_name = window.currentUser.full_name;
// // // //                 jobData.posted_by_id = window.currentUser.id;
// // // //                 jobData.posted_by_email = window.currentUser.email;
// // // //             }
            
// // // //             const response = await this.makeRequest('/jobs', {
// // // //                 method: 'POST',
// // // //                 data: jobData
// // // //             });
            
// // // //             console.log('[JOB API] ✅ Job created successfully:', response);
// // // //             return response;
// // // //         } catch (error) {
// // // //             console.error('[JOB API] ❌ Failed to create job:', error);
            
// // // //             // Fallback to localStorage
// // // //             const mockResponse = {
// // // //                 success: true,
// // // //                 message: 'Job posted successfully (stored locally - server unavailable)',
// // // //                 job: { ...jobData, id: Date.now() }
// // // //             };
            
// // // //             if (typeof window !== 'undefined' && window.localStorage) {
// // // //                 let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // // //                 localJobs.push(mockResponse.job);
// // // //                 localStorage.setItem('localJobs', JSON.stringify(localJobs));
// // // //             }
            
// // // //             return mockResponse;
// // // //         }
// // // //     }

// // // //     async saveJob(jobId) {
// // // //         try {
// // // //             console.log('[JOB API] Saving job:', jobId);
            
// // // //             const response = await this.makeRequest(`/jobs/${jobId}/save`, {
// // // //                 method: 'POST'
// // // //             });
            
// // // //             return response;
// // // //         } catch (error) {
// // // //             console.error('[JOB API] Save job failed:', error);
            
// // // //             // Fallback - store locally
// // // //             if (typeof window !== 'undefined' && window.localStorage) {
// // // //                 let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // //                 if (!savedJobs.includes(jobId)) {
// // // //                     savedJobs.push(jobId);
// // // //                     localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
// // // //                 }
// // // //             }
            
// // // //             return {
// // // //                 success: true,
// // // //                 message: 'Job saved successfully (stored locally - server unavailable)'
// // // //             };
// // // //         }
// // // //     }

// // // //     async applyToJob(jobId, applicationData) {
// // // //         try {
// // // //             console.log('[JOB API] Applying to job:', jobId);
            
// // // //             const response = await this.makeRequest(`/jobs/${jobId}/apply`, {
// // // //                 method: 'POST',
// // // //                 data: applicationData
// // // //             });
            
// // // //             return response;
// // // //         } catch (error) {
// // // //             console.error('[JOB API] Job application failed:', error);
            
// // // //             // Fallback - store locally
// // // //             if (typeof window !== 'undefined' && window.localStorage) {
// // // //                 const applications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
// // // //                 applications.push({
// // // //                     jobId,
// // // //                     ...applicationData,
// // // //                     appliedAt: new Date().toISOString(),
// // // //                     status: 'applied'
// // // //                 });
// // // //                 localStorage.setItem('jobApplications', JSON.stringify(applications));
// // // //             }
            
// // // //             return {
// // // //                 success: true,
// // // //                 message: 'Application submitted successfully (stored locally - server unavailable)'
// // // //             };
// // // //         }
// // // //     }

// // // //     // ===============================
// // // //     // MOCK DATA FOR OFFLINE TESTING
// // // //     // ===============================

// // // //     getMockJobs(params = {}) {
// // // //         let localJobs = [];
        
// // // //         if (typeof window !== 'undefined' && window.localStorage) {
// // // //             localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // // //         }
        
// // // //         const mockJobs = [
// // // //             {
// // // //                 id: 1,
// // // //                 title: "Senior Frontend Developer",
// // // //                 company: "TechCorp Solutions",
// // // //                 location: "Mumbai, Maharashtra",
// // // //                 salary_range: "₹12-18 LPA",
// // // //                 job_type: "Full-time",
// // // //                 is_remote: true,
// // // //                 description: "We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building user-friendly web applications using React, JavaScript, and modern web technologies.",
// // // //                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
// // // //                 created_at: "2024-12-01T10:00:00Z",
// // // //                 posted_by_name: "Rahul Sharma",
// // // //                 posted_by: 101,
// // // //                 is_saved: false,
// // // //                 view_count: 15
// // // //             },
// // // //             {
// // // //                 id: 2,
// // // //                 title: "Data Scientist",
// // // //                 company: "Analytics Hub",
// // // //                 location: "Bangalore, Karnataka",
// // // //                 salary_range: "₹15-25 LPA",
// // // //                 job_type: "Full-time",
// // // //                 is_remote: false,
// // // //                 description: "Join our data science team to work on cutting-edge machine learning projects. You'll analyze large datasets and build predictive models to drive business decisions.",
// // // //                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
// // // //                 created_at: "2024-11-28T14:30:00Z",
// // // //                 posted_by_name: "Priya Patel",
// // // //                 posted_by: 102,
// // // //                 is_saved: false,
// // // //                 view_count: 23
// // // //             },
// // // //             {
// // // //                 id: 3,
// // // //                 title: "Digital Marketing Manager",
// // // //                 company: "Creative Minds Agency",
// // // //                 location: "Chennai, Tamil Nadu",
// // // //                 salary_range: "₹8-12 LPA",
// // // //                 job_type: "Full-time",
// // // //                 is_remote: true,
// // // //                 description: "Lead our digital marketing initiatives and drive brand awareness through innovative campaigns across multiple channels.",
// // // //                 skills: ["SEO", "Social Media", "Google Ads", "Analytics", "Content Marketing"],
// // // //                 created_at: "2024-11-25T09:15:00Z",
// // // //                 posted_by_name: "Arjun Kumar",
// // // //                 posted_by: 103,
// // // //                 is_saved: false,
// // // //                 view_count: 18
// // // //             },
// // // //             {
// // // //                 id: 4,
// // // //                 title: "Software Engineer",
// // // //                 company: "Ramnad Tech Services",
// // // //                 location: "Ramnad, Tamil Nadu",
// // // //                 salary_range: "₹6-10 LPA",
// // // //                 job_type: "Full-time",
// // // //                 is_remote: true,
// // // //                 description: "Looking for a talented software engineer to help develop innovative solutions for local businesses. Experience with web development and mobile apps preferred.",
// // // //                 skills: ["PHP", "WordPress", "JavaScript", "HTML", "CSS", "React Native"],
// // // //                 created_at: "2024-11-30T16:45:00Z",
// // // //                 posted_by_name: "Murugan K",
// // // //                 posted_by: 104,
// // // //                 is_saved: false,
// // // //                 view_count: 12
// // // //             },
// // // //             {
// // // //                 id: 5,
// // // //                 title: "Product Manager",
// // // //                 company: "Innovation Labs",
// // // //                 location: "Madurai, Tamil Nadu",
// // // //                 salary_range: "₹20-30 LPA",
// // // //                 job_type: "Full-time",
// // // //                 is_remote: false,
// // // //                 description: "Drive product strategy and roadmap for our next-generation SaaS platform. Work closely with engineering and design teams.",
// // // //                 skills: ["Product Strategy", "Agile", "Analytics", "User Research", "Roadmapping"],
// // // //                 created_at: "2024-11-20T11:30:00Z",
// // // //                 posted_by_name: "Lakshmi Menon",
// // // //                 posted_by: 105,
// // // //                 is_saved: false,
// // // //                 view_count: 27
// // // //             },
// // // //             ...localJobs
// // // //         ];

// // // //         // Apply filters
// // // //         let filteredJobs = mockJobs;

// // // //         if (params.search) {
// // // //             const searchTerm = params.search.toLowerCase();
// // // //             filteredJobs = filteredJobs.filter(job => 
// // // //                 job.title.toLowerCase().includes(searchTerm) ||
// // // //                 job.company.toLowerCase().includes(searchTerm) ||
// // // //                 job.description.toLowerCase().includes(searchTerm) ||
// // // //                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
// // // //             );
// // // //         }

// // // //         if (params.location && params.location !== '') {
// // // //             if (params.location === 'remote') {
// // // //                 filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // //             } else {
// // // //                 filteredJobs = filteredJobs.filter(job => 
// // // //                     job.location.toLowerCase().includes(params.location.toLowerCase())
// // // //                 );
// // // //             }
// // // //         }

// // // //         if (params.remote === 'true') {
// // // //             filteredJobs = filteredJobs.filter(job => job.is_remote);
// // // //         }

// // // //         if (params.alumni_only === 'true') {
// // // //             filteredJobs = filteredJobs.filter(job => job.posted_by_name);
// // // //         }

// // // //         return {
// // // //             success: true,
// // // //             jobs: filteredJobs,
// // // //             total: filteredJobs.length,
// // // //             message: 'Using offline data - server unavailable',
// // // //             pagination: {
// // // //                 total: filteredJobs.length,
// // // //                 page: 1,
// // // //                 pages: 1,
// // // //                 has_next: false,
// // // //                 has_prev: false
// // // //             },
// // // //             statistics: {
// // // //                 total_matching: filteredJobs.length,
// // // //                 local_jobs: filteredJobs.filter(j => j.location && j.location.includes('Tamil Nadu')).length,
// // // //                 alumni_jobs: filteredJobs.filter(j => j.posted_by_name).length,
// // // //                 remote_jobs: filteredJobs.filter(j => j.is_remote).length,
// // // //                 saved_jobs: 0
// // // //             }
// // // //         };
// // // //     }

// // // //     // ===============================
// // // //     // DIAGNOSTIC FUNCTIONS
// // // //     // ===============================

// // // //     async healthCheck() {
// // // //         console.log('[API] Performing health check...');
// // // //         try {
// // // //             const response = await this.testConnection();
// // // //             return response;
// // // //         } catch (error) {
// // // //             console.error('[API] Health check failed:', error);
// // // //             this.isServerOnline = false;
// // // //             throw new Error(error.message || 'Health check failed');
// // // //         }
// // // //     }

// // // //     // ===============================
// // // //     // OTHER DATA ENDPOINTS
// // // //     // ===============================

// // // //     async getAlumni(params = {}) {
// // // //         try {
// // // //             const queryString = new URLSearchParams(params).toString();
// // // //             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            
// // // //             console.log('[ALUMNI API] Fetching alumni with params:', params);
// // // //             const response = await this.makeRequest(endpoint);
            
// // // //             if (response.success) {
// // // //                 console.log(`[ALUMNI API] Successfully fetched ${response.alumni?.length || 0} alumni`);
// // // //             }
            
// // // //             return response;
// // // //         } catch (error) {
// // // //             console.error('[ALUMNI API] Failed to fetch alumni:', error);
// // // //             return { 
// // // //                 success: false, 
// // // //                 alumni: [], 
// // // //                 error: error.message,
// // // //                 message: 'Failed to load alumni data. Please check server connection.' 
// // // //             };
// // // //         }
// // // //     }

// // // //     async getBusinesses(params = {}) {
// // // //         try {
// // // //             const queryString = new URLSearchParams(params).toString();
// // // //             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            
// // // //             console.log('[BUSINESS API] Fetching businesses with params:', params);
// // // //             return await this.makeRequest(endpoint);
// // // //         } catch (error) {
// // // //             console.error('[BUSINESS API] Failed to fetch businesses:', error);
// // // //             return { 
// // // //                 success: false, 
// // // //                 businesses: [], 
// // // //                 error: error.message,
// // // //                 message: 'Failed to load business data. Please check server connection.' 
// // // //             };
// // // //         }
// // // //     }

// // // //     async getEvents(params = {}) {
// // // //         try {
// // // //             const queryString = new URLSearchParams(params).toString();
// // // //             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            
// // // //             console.log('[EVENTS API] Fetching events with params:', params);
// // // //             return await this.makeRequest(endpoint);
// // // //         } catch (error) {
// // // //             console.error('[EVENTS API] Failed to fetch events:', error);
// // // //             return { 
// // // //                 success: false, 
// // // //                 events: [], 
// // // //                 error: error.message,
// // // //                 message: 'Failed to load event data. Please check server connection.' 
// // // //             };
// // // //         }
// // // //     }
// // // // }

// // // // // ===============================
// // // // // GLOBAL INSTANCE AND DIAGNOSTICS
// // // // // ===============================

// // // // // Create and expose global instance
// // // // console.log('[API] Creating enhanced API service instance...');
// // // // if (typeof window !== 'undefined') {
// // // //     window.apiService = new ApiService();

// // // //     // Add diagnostic function
// // // //     window.diagnoseApiConnection = async function() {
// // // //         console.log('=== API CONNECTION DIAGNOSIS ===');
        
// // // //         try {
// // // //             console.log('1. Testing health check...');
// // // //             const health = await window.apiService.healthCheck();
// // // //             console.log('✓ Server is responding:', health);
            
// // // //             console.log('2. Testing jobs endpoint...');
// // // //             const jobs = await window.apiService.getJobs({ limit: 1 });
// // // //             console.log('✓ Jobs endpoint result:', jobs.success ? 'SUCCESS' : 'FALLBACK TO MOCK DATA');
            
// // // //             console.log('3. Checking current user token...');
// // // //             const token = window.apiService.getCurrentToken();
// // // //             console.log('Token status:', token ? 'Present' : 'Not found');
            
// // // //             if (token) {
// // // //                 console.log('4. Testing authenticated endpoint...');
// // // //                 try {
// // // //                     const profile = await window.apiService.getProfile();
// // // //                     console.log('✓ Authentication working:', profile.success);
// // // //                 } catch (authError) {
// // // //                     console.log('⚠ Authentication issue:', authError.message);
// // // //                 }
// // // //             }
            
// // // //             console.log('=== DIAGNOSIS COMPLETE ===');
            
// // // //         } catch (error) {
// // // //             console.error('=== DIAGNOSIS FAILED ===');
// // // //             console.error('Primary issue:', error.message);
// // // //             console.log('Troubleshooting steps:');
// // // //             console.log('1. Start Flask server: python app.py');
// // // //             console.log('2. Check if server is running on: http://127.0.0.1:5000');
// // // //             console.log('3. Verify server logs for errors');
// // // //             console.log('4. Test direct API access: http://127.0.0.1:5000/api/health');
// // // //             console.log('5. Check PostgreSQL database connection');
// // // //         }
// // // //     };

// // // //     // Add connection status checker
// // // //     window.checkServerStatus = async function() {
// // // //         try {
// // // //             const response = await fetch('http://127.0.0.1:5000/api/health');
// // // //             if (response.ok) {
// // // //                 const data = await response.json();
// // // //                 console.log('✅ Server Status: ONLINE', data);
// // // //                 return true;
// // // //             } else {
// // // //                 console.log('❌ Server Status: ERROR', response.status);
// // // //                 return false;
// // // //             }
// // // //         } catch (error) {
// // // //             console.log('❌ Server Status: OFFLINE', error.message);
// // // //             return false;
// // // //         }
// // // //     };

// // // //     console.log('[API] Enhanced API Service loaded!');
// // // //     console.log('📊 Available diagnostics:');
// // // //     console.log('  - diagnoseApiConnection()');
// // // //     console.log('  - checkServerStatus()');
// // // // }

// // // // // Export for Node.js environments
// // // // if (typeof module !== 'undefined' && module.exports) {
// // // //     module.exports = ApiService;
// // // // }

// // // // // Updated API Service methods for Save Jobs functionality
// // // // // Add these methods to your existing ApiService class

// // // // // ===============================
// // // // // SAVE JOBS FUNCTIONALITY
// // // // // ===============================

// // // // async saveJob(jobId, notes = null) {
// // // //     try {
// // // //         console.log('[JOB API] Saving job:', jobId);
        
// // // //         const currentToken = this.getCurrentToken();
// // // //         if (!currentToken) {
// // // //             throw new Error('Please login to save jobs');
// // // //         }
        
// // // //         const requestData = notes ? { notes } : {};
        
// // // //         const response = await this.makeRequest(`/jobs/${jobId}/save`, {
// // // //             method: 'POST',
// // // //             data: requestData
// // // //         });
        
// // // //         if (response.success) {
// // // //             console.log('[JOB API] ✅ Job saved successfully');
            
// // // //             // Update local cache if we're maintaining one
// // // //             this.updateLocalSavedJobsCache(jobId, true);
// // // //         }
        
// // // //         return response;
        
// // // //     } catch (error) {
// // // //         console.error('[JOB API] ❌ Save job failed:', error.message);
        
// // // //         // Fallback - store locally if server is unavailable
// // // //         if (error.message.includes('connect') || error.message.includes('fetch')) {
// // // //             console.log('[JOB API] Using fallback local storage for save job');
            
// // // //             if (typeof window !== 'undefined' && window.localStorage) {
// // // //                 let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // //                 if (!savedJobs.includes(parseInt(jobId))) {
// // // //                     savedJobs.push(parseInt(jobId));
// // // //                     localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
                    
// // // //                     // Also store notes if provided
// // // //                     if (notes) {
// // // //                         let savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
// // // //                         savedJobNotes[jobId] = notes;
// // // //                         localStorage.setItem('savedJobNotes', JSON.stringify(savedJobNotes));
// // // //                     }
// // // //                 }
// // // //             }
            
// // // //             return {
// // // //                 success: true,
// // // //                 message: 'Job saved successfully (offline mode)',
// // // //                 offline: true
// // // //             };
// // // //         }
        
// // // //         throw error;
// // // //     }
// // // // }

// // // // async unsaveJob(jobId) {
// // // //     try {
// // // //         console.log('[JOB API] Unsaving job:', jobId);
        
// // // //         const currentToken = this.getCurrentToken();
// // // //         if (!currentToken) {
// // // //             throw new Error('Please login to manage saved jobs');
// // // //         }
        
// // // //         const response = await this.makeRequest(`/jobs/${jobId}/unsave`, {
// // // //             method: 'DELETE'
// // // //         });
        
// // // //         if (response.success) {
// // // //             console.log('[JOB API] ✅ Job unsaved successfully');
            
// // // //             // Update local cache
// // // //             this.updateLocalSavedJobsCache(jobId, false);
// // // //         }
        
// // // //         return response;
        
// // // //     } catch (error) {
// // // //         console.error('[JOB API] ❌ Unsave job failed:', error.message);
        
// // // //         // Fallback - remove from local storage
// // // //         if (error.message.includes('connect') || error.message.includes('fetch')) {
// // // //             console.log('[JOB API] Using fallback local storage for unsave job');
            
// // // //             if (typeof window !== 'undefined' && window.localStorage) {
// // // //                 let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // //                 savedJobs = savedJobs.filter(id => id !== parseInt(jobId));
// // // //                 localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
                
// // // //                 // Remove notes too
// // // //                 let savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
// // // //                 delete savedJobNotes[jobId];
// // // //                 localStorage.setItem('savedJobNotes', JSON.stringify(savedJobNotes));
// // // //             }
            
// // // //             return {
// // // //                 success: true,
// // // //                 message: 'Job removed from saved jobs (offline mode)',
// // // //                 offline: true
// // // //             };
// // // //         }
        
// // // //         throw error;
// // // //     }
// // // // }

// // // // async getSavedJobs(params = {}) {
// // // //     try {
// // // //         console.log('[JOB API] Fetching saved jobs with params:', params);
        
// // // //         const currentToken = this.getCurrentToken();
// // // //         if (!currentToken) {
// // // //             throw new Error('Please login to view saved jobs');
// // // //         }
        
// // // //         const queryString = new URLSearchParams(params).toString();
// // // //         const endpoint = `/saved-jobs${queryString ? '?' + queryString : ''}`;
        
// // // //         const response = await this.makeRequest(endpoint);
        
// // // //         if (response.success) {
// // // //             console.log(`[JOB API] ✅ Successfully fetched ${response.saved_jobs?.length || 0} saved jobs`);
// // // //         }
        
// // // //         return response;
        
// // // //     } catch (error) {
// // // //         console.error('[JOB API] ❌ Failed to fetch saved jobs:', error.message);
        
// // // //         // Fallback to local storage
// // // //         return this.getMockSavedJobs(params);
// // // //     }
// // // // }

// // // // async updateSavedJobNotes(savedJobId, notes) {
// // // //     try {
// // // //         console.log('[JOB API] Updating saved job notes:', savedJobId);
        
// // // //         const currentToken = this.getCurrentToken();
// // // //         if (!currentToken) {
// // // //             throw new Error('Please login to update job notes');
// // // //         }
        
// // // //         const response = await this.makeRequest(`/saved-jobs/${savedJobId}/notes`, {
// // // //             method: 'PUT',
// // // //             data: { notes }
// // // //         });
        
// // // //         return response;
        
// // // //     } catch (error) {
// // // //         console.error('[JOB API] ❌ Failed to update job notes:', error.message);
// // // //         throw error;
// // // //     }
// // // // }

// // // // // ===============================
// // // // // ENHANCED JOBS ENDPOINT
// // // // // ===============================

// // // // async getJobs(params = {}) {
// // // //     try {
// // // //         // Add user location context if available
// // // //         if (typeof window !== 'undefined' && window.currentUser && window.currentUser.location && !params.location) {
// // // //             params.user_location = window.currentUser.location;
// // // //         }
        
// // // //         const queryString = new URLSearchParams(params).toString();
// // // //         const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
        
// // // //         console.log('[JOB API] Fetching jobs with params:', params);
// // // //         const response = await this.makeRequest(endpoint);
        
// // // //         if (response.success) {
// // // //             console.log(`[JOB API] ✅ Successfully fetched ${response.jobs?.length || 0} jobs`);
            
// // // //             // Ensure all jobs have the is_saved property
// // // //             if (response.jobs) {
// // // //                 response.jobs = response.jobs.map(job => {
// // // //                     if (job.is_saved === undefined) {
// // // //                         job.is_saved = this.isJobSavedLocally(job.id);
// // // //                     }
// // // //                     return job;
// // // //                 });
// // // //             }
            
// // // //             return response;
// // // //         } else {
// // // //             console.warn('[JOB API] Server returned success=false, using mock data');
// // // //             return this.getMockJobs(params);
// // // //         }
        
// // // //     } catch (error) {
// // // //         console.error('[JOB API] ❌ Failed to fetch jobs, using mock data:', error);
// // // //         return this.getMockJobs(params);
// // // //     }
// // // // }

// // // // // ===============================
// // // // // HELPER METHODS
// // // // // ===============================

// // // // updateLocalSavedJobsCache(jobId, isSaved) {
// // // //     /**
// // // //      * Update local cache of saved jobs for better UX
// // // //      */
// // // //     if (typeof window !== 'undefined' && window.localStorage) {
// // // //         try {
// // // //             let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // //             const jobIdInt = parseInt(jobId);
            
// // // //             if (isSaved) {
// // // //                 if (!savedJobs.includes(jobIdInt)) {
// // // //                     savedJobs.push(jobIdInt);
// // // //                 }
// // // //             } else {
// // // //                 savedJobs = savedJobs.filter(id => id !== jobIdInt);
// // // //             }
            
// // // //             localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
// // // //             console.log(`[CACHE] Updated local saved jobs cache: Job ${jobId} ${isSaved ? 'added' : 'removed'}`);
            
// // // //         } catch (error) {
// // // //             console.warn('[CACHE] Failed to update local saved jobs cache:', error);
// // // //         }
// // // //     }
// // // // }

// // // // isJobSavedLocally(jobId) {
// // // //     /**
// // // //      * Check if job is saved in local storage (fallback)
// // // //      */
// // // //     if (typeof window !== 'undefined' && window.localStorage) {
// // // //         try {
// // // //             const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // //             return savedJobs.includes(parseInt(jobId));
// // // //         } catch (error) {
// // // //             console.warn('[CACHE] Failed to check local saved jobs:', error);
// // // //             return false;
// // // //         }
// // // //     }
// // // //     return false;
// // // // }

// // // // getMockSavedJobs(params = {}) {
// // // //     /**
// // // //      * Fallback mock saved jobs when server is unavailable
// // // //      */
// // // //     console.log('[JOB API] Using mock saved jobs data');
    
// // // //     let savedJobIds = [];
// // // //     let savedJobNotes = {};
    
// // // //     // Get from localStorage
// // // //     if (typeof window !== 'undefined' && window.localStorage) {
// // // //         savedJobIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // // //         savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
// // // //     }
    
// // // //     // Get all mock jobs and filter for saved ones
// // // //     const allMockJobs = this.getMockJobs().jobs;
    
// // // //     const savedJobs = allMockJobs
// // // //         .filter(job => savedJobIds.includes(job.id))
// // // //         .map(job => ({
// // // //             id: Date.now() + Math.random(), // Generate saved job ID
// // // //             user_id: 1,
// // // //             job_id: job.id,
// // // //             saved_at: new Date().toISOString(),
// // // //             notes: savedJobNotes[job.id] || null,
// // // //             job: {
// // // //                 ...job,
// // // //                 is_saved: true
// // // //             }
// // // //         }));
    
// // // //     // Apply search filter if provided
// // // //     let filteredSavedJobs = savedJobs;
// // // //     if (params.search) {
// // // //         const searchTerm = params.search.toLowerCase();
// // // //         filteredSavedJobs = savedJobs.filter(savedJob => 
// // // //             savedJob.job.title.toLowerCase().includes(searchTerm) ||
// // // //             savedJob.job.company.toLowerCase().includes(searchTerm) ||
// // // //             savedJob.job.location.toLowerCase().includes(searchTerm)
// // // //         );
// // // //     }
    
// // // //     return {
// // // //         success: true,
// // // //         saved_jobs: filteredSavedJobs,
// // // //         message: 'Using offline saved jobs data - server unavailable',
// // // //         pagination: {
// // // //             total: filteredSavedJobs.length,
// // // //             page: 1,
// // // //             pages: 1,
// // // //             has_next: false,
// // // //             has_prev: false
// // // //         },
// // // //         search: params.search || null
// // // //     };
// // // // }

// // // // // ===============================
// // // // // ENHANCED JOB TOGGLE FUNCTIONALITY
// // // // // ===============================

// // // // async toggleJobSave(jobId, currentSaveStatus) {
// // // //     /**
// // // //      * Universal method to toggle job save status
// // // //      */
// // // //     try {
// // // //         let response;
        
// // // //         if (currentSaveStatus) {
// // // //             // Currently saved, so unsave it
// // // //             response = await this.unsaveJob(jobId);
// // // //         } else {
// // // //             // Not saved, so save it
// // // //             response = await this.saveJob(jobId);
// // // //         }
        
// // // //         return {
// // // //             ...response,
// // // //             newSaveStatus: !currentSaveStatus
// // // //         };
        
// // // //     } catch (error) {
// // // //         console.error('[JOB API] Toggle save failed:', error);
// // // //         throw error;
// // // //     }
// // // // }

// // // // // ===============================
// // // // // BATCH OPERATIONS
// // // // // ===============================

// // // // async saveMultipleJobs(jobIds) {
// // // //     /**
// // // //      * Save multiple jobs at once
// // // //      */
// // // //     const results = [];
    
// // // //     for (const jobId of jobIds) {
// // // //         try {
// // // //             const result = await this.saveJob(jobId);
// // // //             results.push({ jobId, success: true, result });
// // // //         } catch (error) {
// // // //             results.push({ jobId, success: false, error: error.message });
// // // //         }
// // // //     }
    
// // // //     return results;
// // // // }

// // // // async unsaveMultipleJobs(jobIds) {
// // // //     /**
// // // //      * Unsave multiple jobs at once
// // // //      */
// // // //     const results = [];
    
// // // //     for (const jobId of jobIds) {
// // // //         try {
// // // //             const result = await this.unsaveJob(jobId);
// // // //             results.push({ jobId, success: true, result });
// // // //         } catch (error) {
// // // //             results.push({ jobId, success: false, error: error.message });
// // // //         }
// // // //     }
    
// // // //     return results;
// // // // }

// // // // // ===============================
// // // // // SAVED JOBS ANALYTICS
// // // // // ===============================

// // // // async getSavedJobsStats() {
// // // //     /**
// // // //      * Get statistics about saved jobs
// // // //      */
// // // //     try {
// // // //         const savedJobs = await this.getSavedJobs();
        
// // // //         if (!savedJobs.success) {
// // // //             return { success: false, message: 'Failed to load saved jobs stats' };
// // // //         }
        
// // // //         const jobs = savedJobs.saved_jobs || [];
        
// // // //         const stats = {
// // // //             total_saved: jobs.length,
// // // //             by_location: {},
// // // //             by_company: {},
// // // //             by_job_type: {},
// // // //             recent_saves: jobs.filter(job => {
// // // //                 const savedDate = new Date(job.saved_at);
// // // //                 const weekAgo = new Date();
// // // //                 weekAgo.setDate(weekAgo.getDate() - 7);
// // // //                 return savedDate > weekAgo;
// // // //             }).length,
// // // //             with_notes: jobs.filter(job => job.notes && job.notes.trim()).length
// // // //         };
        
// // // //         // Calculate location distribution
// // // //         jobs.forEach(job => {
// // // //             if (job.job && job.job.location) {
// // // //                 const location = job.job.location;
// // // //                 stats.by_location[location] = (stats.by_location[location] || 0) + 1;
// // // //             }
// // // //         });
        
// // // //         // Calculate company distribution
// // // //         jobs.forEach(job => {
// // // //             if (job.job && job.job.company) {
// // // //                 const company = job.job.company;
// // // //                 stats.by_company[company] = (stats.by_company[company] || 0) + 1;
// // // //             }
// // // //         });
        
// // // //         // Calculate job type distribution
// // // //         jobs.forEach(job => {
// // // //             if (job.job && job.job.job_type) {
// // // //                 const jobType = job.job.job_type;
// // // //                 stats.by_job_type[jobType] = (stats.by_job_type[jobType] || 0) + 1;
// // // //             }
// // // //         });
        
// // // //         return {
// // // //             success: true,
// // // //             stats
// // // //         };
        
// // // //     } catch (error) {
// // // //         console.error('[JOB API] Failed to get saved jobs stats:', error);
// // // //         return {
// // // //             success: false,
// // // //             message: 'Failed to load saved jobs statistics'
// // // //         };
// // // //     }
// // // // }

// // // // // ===============================
// // // // // IMPROVED ERROR HANDLING
// // // // // ===============================

// // // // handleSaveJobError(error, jobId, action = 'save') {
// // // //     /**
// // // //      * Centralized error handling for save job operations
// // // //      */
// // // //     console.error(`[JOB API] ${action} job error:`, error);
    
// // // //     // Network errors
// // // //     if (error.message.includes('connect') || error.message.includes('fetch')) {
// // // //         return {
// // // //             type: 'network',
// // // //             message: 'Connection failed. Your changes have been saved locally and will sync when connection is restored.',
// // // //             canRetry: true
// // // //         };
// // // //     }
    
// // // //     // Authentication errors
// // // //     if (error.message.includes('login') || error.message.includes('token') || error.message.includes('401')) {
// // // //         return {
// // // //             type: 'auth',
// // // //             message: 'Please login to save jobs.',
// // // //             canRetry: false,
// // // //             requiresLogin: true
// // // //         };
// // // //     }
    
// // // //     // Already saved error
// // // //     if (error.message.includes('already saved')) {
// // // //         return {
// // // //             type: 'duplicate',
// // // //             message: 'This job is already in your saved jobs.',
// // // //             canRetry: false
// // // //         };
// // // //     }
    
// // // //     // Job not found error
// // // //     if (error.message.includes('not found')) {
// // // //         return {
// // // //             type: 'not_found',
// // // //             message: 'This job is no longer available.',
// // // //             canRetry: false
// // // //         };
// // // //     }
    
// // // //     // Generic error
// // // //     return {
// // // //         type: 'generic',
// // // //         message: `Failed to ${action} job. Please try again.`,
// // // //         canRetry: true
// // // //     };
// // // // }
// // // // js/api-service.js - Complete Fixed API Service
// // // class ApiService {
// // //     constructor() {
// // //         this.baseURL = 'http://127.0.0.1:5000/api';
// // //         this.token = null;
// // //         this.isServerOnline = null;
// // //         this.connectionRetries = 0;
// // //         this.maxRetries = 3;
        
// // //         console.log('[API] Initialized with base URL:', this.baseURL);
// // //         this.initializeConnection();
// // //     }

// // //     async initializeConnection() {
// // //         try {
// // //             console.log('[API] Testing initial server connection...');
// // //             await this.testConnection();
// // //         } catch (error) {
// // //             console.error('[API] Initial connection failed:', error.message);
// // //             this.showConnectionHelp();
// // //         }
// // //     }

// // //     async testConnection() {
// // //         try {
// // //             console.log('[API] Testing server connection...');
            
// // //             const controller = new AbortController();
// // //             const timeoutId = setTimeout(() => controller.abort(), 5000);
            
// // //             const response = await fetch(`${this.baseURL}/health`, {
// // //                 method: 'GET',
// // //                 headers: { 
// // //                     'Content-Type': 'application/json',
// // //                     'Accept': 'application/json'
// // //                 },
// // //                 signal: controller.signal
// // //             });
            
// // //             clearTimeout(timeoutId);
            
// // //             if (response.ok) {
// // //                 const data = await response.json();
// // //                 this.isServerOnline = true;
// // //                 this.connectionRetries = 0;
// // //                 console.log('[API] Server is ONLINE:', data);
// // //                 return data;
// // //             } else {
// // //                 throw new Error(`Server responded with status: ${response.status}`);
// // //             }
            
// // //         } catch (error) {
// // //             this.isServerOnline = false;
// // //             console.error('[API] Server connection failed:', error.message);
// // //             throw error;
// // //         }
// // //     }

// // //     showConnectionHelp() {
// // //         console.error('='.repeat(60));
// // //         console.error('BACKEND CONNECTION FAILED');
// // //         console.error('='.repeat(60));
// // //         console.error('TROUBLESHOOTING STEPS:');
// // //         console.error('1. Start your Flask server: python app.py');
// // //         console.error('2. Verify server: http://127.0.0.1:5000/api/health');
// // //         console.error('3. Check PostgreSQL is running');
// // //         console.error('4. Ensure database "vimala_db" exists');
// // //         console.error('='.repeat(60));
// // //     }

// // //     setToken(token) {
// // //         this.token = token;
// // //         if (typeof window !== 'undefined') {
// // //             window.authToken = token;
// // //         }
// // //         console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
// // //     }

// // //     getCurrentToken() {
// // //         return this.token || 
// // //                (typeof window !== 'undefined' && window.authToken) || 
// // //                (typeof window !== 'undefined' && window.loadTokenFromMemory?.());
// // //     }

// // //     getHeaders(contentType = 'application/json') {
// // //         const headers = {
// // //             'Content-Type': contentType,
// // //             'Accept': 'application/json',
// // //             'Cache-Control': 'no-cache'
// // //         };

// // //         const currentToken = this.getCurrentToken();
// // //         if (currentToken) {
// // //             headers['Authorization'] = `Bearer ${currentToken}`;
// // //         }

// // //         return headers;
// // //     }

// // //     async makeRequest(endpoint, options = {}) {
// // //         const url = `${this.baseURL}${endpoint}`;
        
// // //         const config = {
// // //             method: options.method || 'GET',
// // //             headers: this.getHeaders(),
// // //             ...options
// // //         };

// // //         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
// // //             config.body = JSON.stringify(options.data);
// // //         }

// // //         console.log(`[API] ${config.method} ${url}`);
// // //         if (options.data) console.log('[API] Request data:', options.data);

// // //         try {
// // //             const controller = new AbortController();
// // //             const timeoutId = setTimeout(() => controller.abort(), 30000);
// // //             config.signal = controller.signal;

// // //             const response = await fetch(url, config);
// // //             clearTimeout(timeoutId);
            
// // //             console.log(`[API] Response status: ${response.status} ${response.statusText}`);

// // //             const contentType = response.headers.get('content-type') || '';
// // //             let data;

// // //             if (contentType.includes('application/json')) {
// // //                 try {
// // //                     const text = await response.text();
// // //                     console.log('[API] Raw response:', text.substring(0, 500));
// // //                     data = text ? JSON.parse(text) : {};
// // //                 } catch (parseError) {
// // //                     console.error('[API] JSON parse error:', parseError);
// // //                     throw new Error('Server returned invalid JSON response');
// // //                 }
// // //             } else if (contentType.includes('text/html')) {
// // //                 const htmlText = await response.text();
// // //                 console.error('[API] Received HTML response:', htmlText.substring(0, 200));
// // //                 throw new Error('Server returned HTML instead of JSON. Check server logs.');
// // //             } else {
// // //                 const text = await response.text();
// // //                 console.error('[API] Unexpected content type:', contentType);
// // //                 throw new Error(`Unexpected response type: ${contentType}`);
// // //             }

// // //             console.log('[API] Parsed response data:', data);

// // //             if (!response.ok) {
// // //                 const errorMessage = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
// // //                 console.error('[API] HTTP Error:', errorMessage);
// // //                 throw new Error(errorMessage);
// // //             }

// // //             this.connectionRetries = 0;
// // //             this.isServerOnline = true;
// // //             return data;
            
// // //         } catch (error) {
// // //             console.error('[API] Request failed:', error);
            
// // //             if (error.name === 'AbortError') {
// // //                 throw new Error('Request timed out. Server may be slow or unresponsive.');
// // //             }
            
// // //             if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
// // //                 this.isServerOnline = false;
// // //                 this.connectionRetries++;
                
// // //                 if (this.connectionRetries <= this.maxRetries) {
// // //                     console.log(`[API] Connection failed, retry ${this.connectionRetries}/${this.maxRetries}...`);
// // //                     await new Promise(resolve => setTimeout(resolve, 1000 * this.connectionRetries));
// // //                     return this.makeRequest(endpoint, options);
// // //                 } else {
// // //                     this.showConnectionHelp();
// // //                     throw new Error('Cannot connect to server. Please ensure Flask backend is running on http://127.0.0.1:5000');
// // //                 }
// // //             }
            
// // //             throw error;
// // //         }
// // //     }

// // //     // ===============================
// // //     // AUTHENTICATION ENDPOINTS
// // //     // ===============================

// // //     async login(credentials) {
// // //         console.log('[AUTH] Login attempt for:', credentials.username);
        
// // //         if (!credentials.username || !credentials.password) {
// // //             throw new Error('Username and password are required');
// // //         }

// // //         if (this.isServerOnline === false) {
// // //             console.log('[AUTH] Testing connection before login...');
// // //             try {
// // //                 await this.testConnection();
// // //             } catch (error) {
// // //                 throw new Error('Cannot connect to server. Please ensure Flask backend is running.');
// // //             }
// // //         }

// // //         try {
// // //             const response = await this.makeRequest('/login', {
// // //                 method: 'POST',
// // //                 data: {
// // //                     username: credentials.username.trim(),
// // //                     password: credentials.password
// // //                 }
// // //             });

// // //             if (response.success && response.token) {
// // //                 this.setToken(response.token);
// // //                 console.log('[AUTH] Login successful');
// // //             }

// // //             return response;
// // //         } catch (error) {
// // //             console.error('[AUTH] Login failed:', error.message);
// // //             throw error;
// // //         }
// // //     }

// // //     async register(userData) {
// // //         console.log('[AUTH] Registration attempt for:', userData.username);
        
// // //         try {
// // //             const requiredFields = ['username', 'email', 'password', 'full_name', 'batch_year', 'chapter', 'position', 'company', 'industry'];
// // //             const missingFields = requiredFields.filter(field => !userData[field]);
            
// // //             if (missingFields.length > 0) {
// // //                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
// // //             }

// // //             if (this.isServerOnline === false) {
// // //                 await this.testConnection();
// // //             }

// // //             const response = await this.makeRequest('/register', {
// // //                 method: 'POST',
// // //                 data: userData
// // //             });

// // //             if (response.success && response.token) {
// // //                 this.setToken(response.token);
// // //                 console.log('[AUTH] Registration successful');
// // //             }

// // //             return response;
// // //         } catch (error) {
// // //             console.error('[AUTH] Registration failed:', error.message);
// // //             throw error;
// // //         }
// // //     }

// // //     async logout() {
// // //         try {
// // //             try {
// // //                 await this.makeRequest('/logout', {
// // //                     method: 'POST'
// // //                 });
// // //             } catch (error) {
// // //                 console.warn('[AUTH] Server logout failed, clearing local token anyway');
// // //             }
            
// // //             this.setToken(null);
// // //             return { success: true, message: 'Logged out successfully' };
// // //         } catch (error) {
// // //             this.setToken(null);
// // //             throw error;
// // //         }
// // //     }

// // //     // ===============================
// // //     // PROFILE ENDPOINTS
// // //     // ===============================

// // //     async getProfile() {
// // //         console.log('[PROFILE] Getting profile...');
        
// // //         const currentToken = this.getCurrentToken();
// // //         if (!currentToken) {
// // //             throw new Error('No authentication token available. Please login first.');
// // //         }

// // //         try {
// // //             return await this.makeRequest('/profile');
// // //         } catch (error) {
// // //             console.error('[PROFILE] Get profile failed:', error.message);
// // //             throw error;
// // //         }
// // //     }

// // //     async updateProfile(profileData) {
// // //         console.log('[PROFILE] Starting profile update...');
// // //         console.log('[PROFILE] Profile data to send:', profileData);
        
// // //         const currentToken = this.getCurrentToken();
// // //         if (!currentToken) {
// // //             throw new Error('No authentication token available. Please login first.');
// // //         }

// // //         try {
// // //             const response = await this.makeRequest('/profile', {
// // //                 method: 'PUT',
// // //                 data: profileData
// // //             });

// // //             console.log('[PROFILE] Profile update successful:', response);
// // //             return response;
            
// // //         } catch (error) {
// // //             console.error('[PROFILE] Profile update failed:', error.message);
// // //             throw error;
// // //         }
// // //     }

// // //     // ===============================
// // //     // JOB ENDPOINTS
// // //     // ===============================

// // //     async getJobs(params = {}) {
// // //         try {
// // //             if (typeof window !== 'undefined' && window.currentUser && window.currentUser.location && !params.location) {
// // //                 params.user_location = window.currentUser.location;
// // //             }
            
// // //             const queryString = new URLSearchParams(params).toString();
// // //             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
// // //             console.log('[JOB API] Fetching jobs with params:', params);
// // //             const response = await this.makeRequest(endpoint);
            
// // //             if (response.success) {
// // //                 console.log(`[JOB API] Successfully fetched ${response.jobs?.length || 0} jobs`);
// // //                 return response;
// // //             } else {
// // //                 console.warn('[JOB API] Server returned success=false, using mock data');
// // //                 return this.getMockJobs(params);
// // //             }
            
// // //         } catch (error) {
// // //             console.error('[JOB API] Failed to fetch jobs, using mock data:', error);
// // //             return this.getMockJobs(params);
// // //         }
// // //     }

// // //     async createJob(jobData) {
// // //         try {
// // //             console.log('[JOB API] Creating job:', jobData);
            
// // //             if (typeof window !== 'undefined' && window.currentUser) {
// // //                 jobData.posted_by_name = window.currentUser.full_name;
// // //                 jobData.posted_by_id = window.currentUser.id;
// // //                 jobData.posted_by_email = window.currentUser.email;
// // //             }
            
// // //             const response = await this.makeRequest('/jobs', {
// // //                 method: 'POST',
// // //                 data: jobData
// // //             });
            
// // //             console.log('[JOB API] Job created successfully:', response);
// // //             return response;
// // //         } catch (error) {
// // //             console.error('[JOB API] Failed to create job:', error);
            
// // //             const mockResponse = {
// // //                 success: true,
// // //                 message: 'Job posted successfully (stored locally - server unavailable)',
// // //                 job: { ...jobData, id: Date.now() }
// // //             };
            
// // //             if (typeof window !== 'undefined' && window.localStorage) {
// // //                 let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // //                 localJobs.push(mockResponse.job);
// // //                 localStorage.setItem('localJobs', JSON.stringify(localJobs));
// // //             }
            
// // //             return mockResponse;
// // //         }
// // //     }

// // //     async getJobDetails(jobId) {
// // //         try {
// // //             console.log('[JOB API] Fetching job details for:', jobId);
// // //             return await this.makeRequest(`/jobs/${jobId}`);
// // //         } catch (error) {
// // //             console.error('[JOB API] Failed to get job details:', error);
// // //             throw error;
// // //         }
// // //     }

// // //     // ===============================
// // //     // SAVED JOBS ENDPOINTS
// // //     // ===============================

// // //     async saveJob(jobId, notes = null) {
// // //         try {
// // //             console.log('[JOB API] Saving job:', jobId);
            
// // //             const currentToken = this.getCurrentToken();
// // //             if (!currentToken) {
// // //                 throw new Error('Please login to save jobs');
// // //             }
            
// // //             const requestData = notes ? { notes } : {};
            
// // //             const response = await this.makeRequest(`/jobs/${jobId}/save`, {
// // //                 method: 'POST',
// // //                 data: requestData
// // //             });
            
// // //             if (response.success) {
// // //                 console.log('[JOB API] Job saved successfully');
// // //                 this.updateLocalSavedJobsCache(jobId, true);
// // //             }
            
// // //             return response;
            
// // //         } catch (error) {
// // //             console.error('[JOB API] Save job failed:', error.message);
            
// // //             if (error.message.includes('connect') || error.message.includes('fetch')) {
// // //                 console.log('[JOB API] Using fallback local storage for save job');
                
// // //                 if (typeof window !== 'undefined' && window.localStorage) {
// // //                     let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // //                     if (!savedJobs.includes(parseInt(jobId))) {
// // //                         savedJobs.push(parseInt(jobId));
// // //                         localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
                        
// // //                         if (notes) {
// // //                             let savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
// // //                             savedJobNotes[jobId] = notes;
// // //                             localStorage.setItem('savedJobNotes', JSON.stringify(savedJobNotes));
// // //                         }
// // //                     }
// // //                 }
                
// // //                 return {
// // //                     success: true,
// // //                     message: 'Job saved successfully (offline mode)',
// // //                     offline: true
// // //                 };
// // //             }
            
// // //             throw error;
// // //         }
// // //     }

// // //     async unsaveJob(jobId) {
// // //         try {
// // //             console.log('[JOB API] Unsaving job:', jobId);
            
// // //             const currentToken = this.getCurrentToken();
// // //             if (!currentToken) {
// // //                 throw new Error('Please login to manage saved jobs');
// // //             }
            
// // //             const response = await this.makeRequest(`/jobs/${jobId}/unsave`, {
// // //                 method: 'DELETE'
// // //             });
            
// // //             if (response.success) {
// // //                 console.log('[JOB API] Job unsaved successfully');
// // //                 this.updateLocalSavedJobsCache(jobId, false);
// // //             }
            
// // //             return response;
            
// // //         } catch (error) {
// // //             console.error('[JOB API] Unsave job failed:', error.message);
            
// // //             if (error.message.includes('connect') || error.message.includes('fetch')) {
// // //                 console.log('[JOB API] Using fallback local storage for unsave job');
                
// // //                 if (typeof window !== 'undefined' && window.localStorage) {
// // //                     let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // //                     savedJobs = savedJobs.filter(id => id !== parseInt(jobId));
// // //                     localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
                    
// // //                     let savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
// // //                     delete savedJobNotes[jobId];
// // //                     localStorage.setItem('savedJobNotes', JSON.stringify(savedJobNotes));
// // //                 }
                
// // //                 return {
// // //                     success: true,
// // //                     message: 'Job removed from saved jobs (offline mode)',
// // //                     offline: true
// // //                 };
// // //             }
            
// // //             throw error;
// // //         }
// // //     }

// // //     async getSavedJobs(params = {}) {
// // //         try {
// // //             console.log('[JOB API] Fetching saved jobs with params:', params);
            
// // //             const currentToken = this.getCurrentToken();
// // //             if (!currentToken) {
// // //                 throw new Error('Please login to view saved jobs');
// // //             }
            
// // //             const queryString = new URLSearchParams(params).toString();
// // //             const endpoint = `/saved-jobs${queryString ? '?' + queryString : ''}`;
            
// // //             const response = await this.makeRequest(endpoint);
            
// // //             if (response.success) {
// // //                 console.log(`[JOB API] Successfully fetched ${response.saved_jobs?.length || 0} saved jobs`);
// // //             }
            
// // //             return response;
            
// // //         } catch (error) {
// // //             console.error('[JOB API] Failed to fetch saved jobs:', error.message);
// // //             return this.getMockSavedJobs(params);
// // //         }
// // //     }

// // //     async updateSavedJobNotes(savedJobId, notes) {
// // //         try {
// // //             console.log('[JOB API] Updating saved job notes:', savedJobId);
            
// // //             const currentToken = this.getCurrentToken();
// // //             if (!currentToken) {
// // //                 throw new Error('Please login to update job notes');
// // //             }
            
// // //             const response = await this.makeRequest(`/saved-jobs/${savedJobId}/notes`, {
// // //                 method: 'PUT',
// // //                 data: { notes }
// // //             });
            
// // //             return response;
            
// // //         } catch (error) {
// // //             console.error('[JOB API] Failed to update job notes:', error.message);
// // //             throw error;
// // //         }
// // //     }

// // //     async toggleJobSave(jobId, currentSaveStatus) {
// // //         try {
// // //             let response;
            
// // //             if (currentSaveStatus) {
// // //                 response = await this.unsaveJob(jobId);
// // //             } else {
// // //                 response = await this.saveJob(jobId);
// // //             }
            
// // //             return {
// // //                 ...response,
// // //                 newSaveStatus: !currentSaveStatus
// // //             };
            
// // //         } catch (error) {
// // //             console.error('[JOB API] Toggle save failed:', error);
// // //             throw error;
// // //         }
// // //     }

// // //     // ===============================
// // //     // JOB APPLICATION ENDPOINTS
// // //     // ===============================

// // //     async applyToJob(jobId, applicationData) {
// // //         try {
// // //             console.log('[JOB API] Applying to job:', jobId);
            
// // //             const response = await this.makeRequest(`/jobs/${jobId}/apply`, {
// // //                 method: 'POST',
// // //                 data: applicationData
// // //             });
            
// // //             return response;
// // //         } catch (error) {
// // //             console.error('[JOB API] Job application failed:', error);
            
// // //             if (typeof window !== 'undefined' && window.localStorage) {
// // //                 const applications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
// // //                 applications.push({
// // //                     jobId,
// // //                     ...applicationData,
// // //                     appliedAt: new Date().toISOString(),
// // //                     status: 'applied'
// // //                 });
// // //                 localStorage.setItem('jobApplications', JSON.stringify(applications));
// // //             }
            
// // //             return {
// // //                 success: true,
// // //                 message: 'Application submitted successfully (stored locally - server unavailable)'
// // //             };
// // //         }
// // //     }

// // //     // ===============================
// // //     // OTHER DATA ENDPOINTS
// // //     // ===============================

// // //     async getAlumni(params = {}) {
// // //         try {
// // //             const queryString = new URLSearchParams(params).toString();
// // //             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            
// // //             console.log('[ALUMNI API] Fetching alumni with params:', params);
// // //             const response = await this.makeRequest(endpoint);
            
// // //             if (response.success) {
// // //                 console.log(`[ALUMNI API] Successfully fetched ${response.alumni?.length || 0} alumni`);
// // //             }
            
// // //             return response;
// // //         } catch (error) {
// // //             console.error('[ALUMNI API] Failed to fetch alumni:', error);
// // //             return { 
// // //                 success: false, 
// // //                 alumni: [], 
// // //                 error: error.message,
// // //                 message: 'Failed to load alumni data. Please check server connection.' 
// // //             };
// // //         }
// // //     }

// // //     async getBusinesses(params = {}) {
// // //         try {
// // //             const queryString = new URLSearchParams(params).toString();
// // //             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            
// // //             console.log('[BUSINESS API] Fetching businesses with params:', params);
// // //             return await this.makeRequest(endpoint);
// // //         } catch (error) {
// // //             console.error('[BUSINESS API] Failed to fetch businesses:', error);
// // //             return { 
// // //                 success: false, 
// // //                 businesses: [], 
// // //                 error: error.message,
// // //                 message: 'Failed to load business data. Please check server connection.' 
// // //             };
// // //         }
// // //     }

// // //     async getEvents(params = {}) {
// // //         try {
// // //             const queryString = new URLSearchParams(params).toString();
// // //             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            
// // //             console.log('[EVENTS API] Fetching events with params:', params);
// // //             return await this.makeRequest(endpoint);
// // //         } catch (error) {
// // //             console.error('[EVENTS API] Failed to fetch events:', error);
// // //             return { 
// // //                 success: false, 
// // //                 events: [], 
// // //                 error: error.message,
// // //                 message: 'Failed to load event data. Please check server connection.' 
// // //             };
// // //         }
// // //     }

// // //     // ===============================
// // //     // UTILITY METHODS
// // //     // ===============================

// // //     updateLocalSavedJobsCache(jobId, isSaved) {
// // //         if (typeof window !== 'undefined' && window.localStorage) {
// // //             try {
// // //                 let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // //                 const jobIdInt = parseInt(jobId);
                
// // //                 if (isSaved) {
// // //                     if (!savedJobs.includes(jobIdInt)) {
// // //                         savedJobs.push(jobIdInt);
// // //                     }
// // //                 } else {
// // //                     savedJobs = savedJobs.filter(id => id !== jobIdInt);
// // //                 }
                
// // //                 localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
// // //                 console.log(`[CACHE] Updated local saved jobs cache: Job ${jobId} ${isSaved ? 'added' : 'removed'}`);
                
// // //             } catch (error) {
// // //                 console.warn('[CACHE] Failed to update local saved jobs cache:', error);
// // //             }
// // //         }
// // //     }

// // //     isJobSavedLocally(jobId) {
// // //         if (typeof window !== 'undefined' && window.localStorage) {
// // //             try {
// // //                 const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // //                 return savedJobs.includes(parseInt(jobId));
// // //             } catch (error) {
// // //                 console.warn('[CACHE] Failed to check local saved jobs:', error);
// // //                 return false;
// // //             }
// // //         }
// // //         return false;
// // //     }

// // //     // ===============================
// // //     // MOCK DATA FOR OFFLINE TESTING
// // //     // ===============================

// // //     getMockJobs(params = {}) {
// // //         let localJobs = [];
        
// // //         if (typeof window !== 'undefined' && window.localStorage) {
// // //             localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
// // //         }
        
// // //         const mockJobs = [
// // //             {
// // //                 id: 1,
// // //                 title: "Senior Frontend Developer",
// // //                 company: "TechCorp Solutions",
// // //                 location: "Mumbai, Maharashtra",
// // //                 salary_range: "₹12-18 LPA",
// // //                 job_type: "Full-time",
// // //                 is_remote: true,
// // //                 description: "We are looking for an experienced Frontend Developer to join our dynamic team.",
// // //                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
// // //                 created_at: "2024-12-01T10:00:00Z",
// // //                 posted_by_name: "Rahul Sharma",
// // //                 posted_by: 101,
// // //                 is_saved: false,
// // //                 view_count: 15
// // //             },
// // //             {
// // //                 id: 2,
// // //                 title: "Data Scientist",
// // //                 company: "Analytics Hub",
// // //                 location: "Bangalore, Karnataka",
// // //                 salary_range: "₹15-25 LPA",
// // //                 job_type: "Full-time",
// // //                 is_remote: false,
// // //                 description: "Join our data science team to work on cutting-edge machine learning projects.",
// // //                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
// // //                 created_at: "2024-11-28T14:30:00Z",
// // //                 posted_by_name: "Priya Patel",
// // //                 posted_by: 102,
// // //                 is_saved: false,
// // //                 view_count: 23
// // //             },
// // //             {
// // //                 id: 3,
// // //                 title: "Digital Marketing Manager",
// // //                 company: "Creative Minds Agency",
// // //                 location: "Chennai, Tamil Nadu",
// // //                 salary_range: "₹8-12 LPA",
// // //                 job_type: "Full-time",
// // //                 is_remote: true,
// // //                 description: "Lead our digital marketing initiatives and drive brand awareness.",
// // //                 skills: ["SEO", "Social Media", "Google Ads", "Analytics", "Content Marketing"],
// // //                 created_at: "2024-11-25T09:15:00Z",
// // //                 posted_by_name: "Arjun Kumar",
// // //                 posted_by: 103,
// // //                 is_saved: false,
// // //                 view_count: 18
// // //             },
// // //             ...localJobs
// // //         ];

// // //         let filteredJobs = mockJobs;

// // //         if (params.search) {
// // //             const searchTerm = params.search.toLowerCase();
// // //             filteredJobs = filteredJobs.filter(job => 
// // //                 job.title.toLowerCase().includes(searchTerm) ||
// // //                 job.company.toLowerCase().includes(searchTerm) ||
// // //                 job.description.toLowerCase().includes(searchTerm) ||
// // //                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
// // //             );
// // //         }

// // //         if (params.location && params.location !== '') {
// // //             if (params.location === 'remote') {
// // //                 filteredJobs = filteredJobs.filter(job => job.is_remote);
// // //             } else {
// // //                 filteredJobs = filteredJobs.filter(job => 
// // //                     job.location.toLowerCase().includes(params.location.toLowerCase())
// // //                 );
// // //             }
// // //         }

// // //         return {
// // //             success: true,
// // //             jobs: filteredJobs,
// // //             total: filteredJobs.length,
// // //             message: 'Using offline data - server unavailable',
// // //             pagination: {
// // //                 total: filteredJobs.length,
// // //                 page: 1,
// // //                 pages: 1,
// // //                 has_next: false,
// // //                 has_prev: false
// // //             },
// // //             statistics: {
// // //                 total_matching: filteredJobs.length,
// // //                 local_jobs: filteredJobs.filter(j => j.location && j.location.includes('Tamil Nadu')).length,
// // //                 alumni_jobs: filteredJobs.filter(j => j.posted_by_name).length,
// // //                 remote_jobs: filteredJobs.filter(j => j.is_remote).length,
// // //                 saved_jobs: 0
// // //             }
// // //         };
// // //     }

// // //     getMockSavedJobs(params = {}) {
// // //         console.log('[JOB API] Using mock saved jobs data');
        
// // //         let savedJobIds = [];
// // //         let savedJobNotes = {};
        
// // //         if (typeof window !== 'undefined' && window.localStorage) {
// // //             savedJobIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
// // //             savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
// // //         }
        
// // //         const allMockJobs = this.getMockJobs().jobs;
        
// // //         const savedJobs = allMockJobs
// // //             .filter(job => savedJobIds.includes(job.id))
// // //             .map(job => ({
// // //                 id: Date.now() + Math.random(),
// // //                 user_id: 1,
// // //                 job_id: job.id,
// // //                 saved_at: new Date().toISOString(),
// // //                 notes: savedJobNotes[job.id] || null,
// // //                 job: {
// // //                     ...job,
// // //                     is_saved: true
// // //                 }
// // //             }));
        
// // //         let filteredSavedJobs = savedJobs;
// // //         if (params.search) {
// // //             const searchTerm = params.search.toLowerCase();
// // //             filteredSavedJobs = savedJobs.filter(savedJob => 
// // //                 savedJob.job.title.toLowerCase().includes(searchTerm) ||
// // //                 savedJob.job.company.toLowerCase().includes(searchTerm) ||
// // //                 savedJob.job.location.toLowerCase().includes(searchTerm)
// // //             );
// // //         }
        
// // //         return {
// // //             success: true,
// // //             saved_jobs: filteredSavedJobs,
// // //             message: 'Using offline saved jobs data - server unavailable',
// // //             pagination: {
// // //                 total: filteredSavedJobs.length,
// // //                 page: 1,
// // //                 pages: 1,
// // //                 has_next: false,
// // //                 has_prev: false
// // //             },
// // //             search: params.search || null
// // //         };
// // //     }

// // //     // ===============================
// // //     // DIAGNOSTIC FUNCTIONS
// // //     // ===============================

// // //     async healthCheck() {
// // //         console.log('[API] Performing health check...');
// // //         try {
// // //             const response = await this.testConnection();
// // //             return response;
// // //         } catch (error) {
// // //             console.error('[API] Health check failed:', error);
// // //             this.isServerOnline = false;
// // //             throw new Error(error.message || 'Health check failed');
// // //         }
// // //     }
// // // }

// // // // ===============================
// // // // GLOBAL INSTANCE AND DIAGNOSTICS
// // // // ===============================

// // // console.log('[API] Creating enhanced API service instance...');
// // // if (typeof window !== 'undefined') {
// // //     window.apiService = new ApiService();

// // //     window.diagnoseApiConnection = async function() {
// // //         console.log('=== API CONNECTION DIAGNOSIS ===');
        
// // //         try {
// // //             console.log('1. Testing health check...');
// // //             const health = await window.apiService.healthCheck();
// // //             console.log('✓ Server is responding:', health);
            
// // //             console.log('2. Testing jobs endpoint...');
// // //             const jobs = await window.apiService.getJobs({ limit: 1 });
// // //             console.log('✓ Jobs endpoint result:', jobs.success ? 'SUCCESS' : 'FALLBACK TO MOCK DATA');
            
// // //             console.log('3. Checking current user token...');
// // //             const token = window.apiService.getCurrentToken();
// // //             console.log('Token status:', token ? 'Present' : 'Not found');
            
// // //             if (token) {
// // //                 console.log('4. Testing authenticated endpoint...');
// // //                 try {
// // //                     const profile = await window.apiService.getProfile();
// // //                     console.log('✓ Authentication working:', profile.success);
// // //                 } catch (authError) {
// // //                     console.log('⚠ Authentication issue:', authError.message);
// // //                 }
// // //             }
            
// // //             console.log('=== DIAGNOSIS COMPLETE ===');
            
// // //         } catch (error) {
// // //             console.error('=== DIAGNOSIS FAILED ===');
// // //             console.error('Primary issue:', error.message);
// // //             console.log('Troubleshooting steps:');
// // //             console.log('1. Start Flask server: python app.py');
// // //             console.log('2. Check if server is running on: http://127.0.0.1:5000');
// // //             console.log('3. Verify server logs for errors');
// // //             console.log('4. Test direct API access: http://127.0.0.1:5000/api/health');
// // //             console.log('5. Check PostgreSQL database connection');
// // //         }
// // //     };

// // //     window.checkServerStatus = async function() {
// // //         try {
// // //             const response = await fetch('http://127.0.0.1:5000/api/health');
// // //             if (response.ok) {
// // //                 const data = await response.json();
// // //                 console.log('✅ Server Status: ONLINE', data);
// // //                 return true;
// // //             } else {
// // //                 console.log('❌ Server Status: ERROR', response.status);
// // //                 return false;
// // //             }
// // //         } catch (error) {
// // //             console.log('❌ Server Status: OFFLINE', error.message);
// // //             return false;
// // //         }
// // //     };

// // //     console.log('[API] Enhanced API Service loaded!');
// // //     console.log('📊 Available diagnostics:');
// // //     console.log('  - diagnoseApiConnection()');
// // //     console.log('  - checkServerStatus()');
// // // }

// // // // Export for Node.js environments
// // // if (typeof module !== 'undefined' && module.exports) {
// // //     module.exports = ApiService;
// // // }
// // // api-service.js - Comprehensive API Service for Vimala Job Portal
// // // This service handles all API communications with the Flask backend

// // class ApiService {
// //   constructor() {
// //     this.baseURL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000/api';
// //     this.token = localStorage.getItem('authToken');
    
// //     // Request interceptor setup
// //     this.setupInterceptors();
// //   }

// //   // ===============================
// //   // UTILITY METHODS
// //   // ===============================

// //   setupInterceptors() {
// //     // Set up default headers and error handling
// //     this.defaultHeaders = {
// //       'Content-Type': 'application/json',
// //       'Accept': 'application/json'
// //     };

// //     if (this.token) {
// //       this.defaultHeaders['Authorization'] = `Bearer ${this.token}`;
// //     }
// //   }

// //   setAuthToken(token) {
// //     this.token = token;
// //     if (token) {
// //       localStorage.setItem('authToken', token);
// //       this.defaultHeaders['Authorization'] = `Bearer ${token}`;
// //     } else {
// //       localStorage.removeItem('authToken');
// //       delete this.defaultHeaders['Authorization'];
// //     }
// //   }

// //   getAuthToken() {
// //     return this.token || localStorage.getItem('authToken');
// //   }

// //   clearAuthToken() {
// //     this.token = null;
// //     localStorage.removeItem('authToken');
// //     delete this.defaultHeaders['Authorization'];
// //   }

// //   async makeRequest(endpoint, options = {}) {
// //     const url = `${this.baseURL}${endpoint}`;
    
// //     const config = {
// //       headers: { ...this.defaultHeaders, ...options.headers },
// //       ...options
// //     };

// //     try {
// //       const response = await fetch(url, config);
// //       const data = await response.json();

// //       // Handle token expiration
// //       if (response.status === 401 && data.error_code === 'TOKEN_EXPIRED') {
// //         this.clearAuthToken();
// //         window.dispatchEvent(new CustomEvent('auth:expired'));
// //         throw new Error('Your session has expired. Please login again.');
// //       }

// //       if (!response.ok) {
// //         throw new Error(data.message || `HTTP error! status: ${response.status}`);
// //       }

// //       return data;
// //     } catch (error) {
// //       console.error(`API Error (${endpoint}):`, error);
// //       throw error;
// //     }
// //   }

// //   // GET request helper
// //   async get(endpoint, params = {}) {
// //     const queryString = new URLSearchParams(params).toString();
// //     const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    
// //     return this.makeRequest(url, {
// //       method: 'GET'
// //     });
// //   }

// //   // POST request helper
// //   async post(endpoint, data = {}) {
// //     return this.makeRequest(endpoint, {
// //       method: 'POST',
// //       body: JSON.stringify(data)
// //     });
// //   }

// //   // PUT request helper
// //   async put(endpoint, data = {}) {
// //     return this.makeRequest(endpoint, {
// //       method: 'PUT',
// //       body: JSON.stringify(data)
// //     });
// //   }

// //   // DELETE request helper
// //   async delete(endpoint) {
// //     return this.makeRequest(endpoint, {
// //       method: 'DELETE'
// //     });
// //   }

// //   // ===============================
// //   // HEALTH CHECK
// //   // ===============================

// //   async healthCheck() {
// //     try {
// //       return await this.get('/health');
// //     } catch (error) {
// //       console.error('Health check failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // AUTHENTICATION ENDPOINTS
// //   // ===============================

// //   async register(userData) {
// //     try {
// //       const response = await this.post('/register', userData);
      
// //       if (response.success && response.token) {
// //         this.setAuthToken(response.token);
// //       }
      
// //       return response;
// //     } catch (error) {
// //       console.error('Registration failed:', error);
// //       throw error;
// //     }
// //   }

// //   async login(credentials) {
// //     try {
// //       const response = await this.post('/login', credentials);
      
// //       if (response.success && response.token) {
// //         this.setAuthToken(response.token);
// //       }
      
// //       return response;
// //     } catch (error) {
// //       console.error('Login failed:', error);
// //       throw error;
// //     }
// //   }

// //   async logout() {
// //     try {
// //       const response = await this.post('/logout');
// //       this.clearAuthToken();
// //       return response;
// //     } catch (error) {
// //       console.error('Logout failed:', error);
// //       this.clearAuthToken(); // Clear token even if request fails
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // PROFILE MANAGEMENT
// //   // ===============================

// //   async getProfile() {
// //     try {
// //       return await this.get('/profile');
// //     } catch (error) {
// //       console.error('Get profile failed:', error);
// //       throw error;
// //     }
// //   }

// //   async updateProfile(profileData) {
// //     try {
// //       return await this.put('/profile', profileData);
// //     } catch (error) {
// //       console.error('Update profile failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // ALUMNI NETWORK
// //   // ===============================

// //   async getAlumni(params = {}) {
// //     try {
// //       const defaultParams = {
// //         page: 1,
// //         limit: 12,
// //         ...params
// //       };
// //       return await this.get('/alumni', defaultParams);
// //     } catch (error) {
// //       console.error('Get alumni failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getAlumniProfile(alumniId) {
// //     try {
// //       return await this.get(`/alumni/${alumniId}`);
// //     } catch (error) {
// //       console.error('Get alumni profile failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getAlumniStats() {
// //     try {
// //       return await this.get('/alumni/stats');
// //     } catch (error) {
// //       console.error('Get alumni stats failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getAlumniSuggestions(params = {}) {
// //     try {
// //       return await this.get('/alumni/suggestions', params);
// //     } catch (error) {
// //       console.error('Get alumni suggestions failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // JOB PORTAL
// //   // ===============================

// //   async getJobs(params = {}) {
// //     try {
// //       const defaultParams = {
// //         page: 1,
// //         limit: 12,
// //         ...params
// //       };
// //       return await this.get('/jobs', defaultParams);
// //     } catch (error) {
// //       console.error('Get jobs failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getJobDetails(jobId) {
// //     try {
// //       return await this.get(`/jobs/${jobId}`);
// //     } catch (error) {
// //       console.error('Get job details failed:', error);
// //       throw error;
// //     }
// //   }

// //   async createJob(jobData) {
// //     try {
// //       return await this.post('/jobs', jobData);
// //     } catch (error) {
// //       console.error('Create job failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getJobSuggestions(params = {}) {
// //     try {
// //       return await this.get('/jobs/suggestions', params);
// //     } catch (error) {
// //       console.error('Get job suggestions failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // SAVED JOBS
// //   // ===============================

// //   async saveJob(jobId, notes = '') {
// //     try {
// //       return await this.post(`/jobs/${jobId}/save`, { notes });
// //     } catch (error) {
// //       console.error('Save job failed:', error);
// //       throw error;
// //     }
// //   }

// //   async unsaveJob(jobId) {
// //     try {
// //       return await this.delete(`/jobs/${jobId}/unsave`);
// //     } catch (error) {
// //       console.error('Unsave job failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getSavedJobs(params = {}) {
// //     try {
// //       const defaultParams = {
// //         page: 1,
// //         limit: 12,
// //         ...params
// //       };
// //       return await this.get('/saved-jobs', defaultParams);
// //     } catch (error) {
// //       console.error('Get saved jobs failed:', error);
// //       throw error;
// //     }
// //   }

// //   async updateSavedJobNotes(savedJobId, notes) {
// //     try {
// //       return await this.put(`/saved-jobs/${savedJobId}/notes`, { notes });
// //     } catch (error) {
// //       console.error('Update saved job notes failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // NETWORKING & CONNECTIONS
// //   // ===============================

// //   async sendConnectionRequest(recipientId, message = '') {
// //     try {
// //       return await this.post('/connections/send', {
// //         recipient_id: recipientId,
// //         message
// //       });
// //     } catch (error) {
// //       console.error('Send connection request failed:', error);
// //       throw error;
// //     }
// //   }

// //   async respondToConnectionRequest(connectionId, action) {
// //     try {
// //       return await this.post('/connections/respond', {
// //         connection_id: connectionId,
// //         action
// //       });
// //     } catch (error) {
// //       console.error('Respond to connection request failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getConnections(params = {}) {
// //     try {
// //       const defaultParams = {
// //         type: 'accepted',
// //         page: 1,
// //         limit: 20,
// //         ...params
// //       };
// //       return await this.get('/connections', defaultParams);
// //     } catch (error) {
// //       console.error('Get connections failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getConnectionStatus(userId) {
// //     try {
// //       return await this.get(`/connections/${userId}/status`);
// //     } catch (error) {
// //       console.error('Get connection status failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getConnectionStats() {
// //     try {
// //       return await this.get('/connections/stats');
// //     } catch (error) {
// //       console.error('Get connection stats failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // MESSAGING
// //   // ===============================

// //   async getConversations(params = {}) {
// //     try {
// //       const defaultParams = {
// //         page: 1,
// //         limit: 20,
// //         ...params
// //       };
// //       return await this.get('/messages/conversations', defaultParams);
// //     } catch (error) {
// //       console.error('Get conversations failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getConversationMessages(userId, params = {}) {
// //     try {
// //       const defaultParams = {
// //         page: 1,
// //         limit: 50,
// //         ...params
// //       };
// //       return await this.get(`/messages/${userId}`, defaultParams);
// //     } catch (error) {
// //       console.error('Get conversation messages failed:', error);
// //       throw error;
// //     }
// //   }

// //   async sendMessage(recipientId, content) {
// //     try {
// //       return await this.post('/messages/send', {
// //         recipient_id: recipientId,
// //         content
// //       });
// //     } catch (error) {
// //       console.error('Send message failed:', error);
// //       throw error;
// //     }
// //   }

// //   async getUnreadMessageCount() {
// //     try {
// //       return await this.get('/messages/unread-count');
// //     } catch (error) {
// //       console.error('Get unread message count failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // BUSINESS DIRECTORY
// //   // ===============================

// //   async getBusinesses(params = {}) {
// //     try {
// //       const defaultParams = {
// //         page: 1,
// //         limit: 10,
// //         ...params
// //       };
// //       return await this.get('/businesses', defaultParams);
// //     } catch (error) {
// //       console.error('Get businesses failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // EVENTS
// //   // ===============================

// //   async getEvents(params = {}) {
// //     try {
// //       const defaultParams = {
// //         page: 1,
// //         limit: 10,
// //         ...params
// //       };
// //       return await this.get('/events', defaultParams);
// //     } catch (error) {
// //       console.error('Get events failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // DASHBOARD & STATISTICS
// //   // ===============================

// //   async getDashboardStats() {
// //     try {
// //       return await this.get('/dashboard/stats');
// //     } catch (error) {
// //       console.error('Get dashboard stats failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // DEBUG ENDPOINTS (Remove in production)
// //   // ===============================

// //   async debugUsers() {
// //     try {
// //       return await this.get('/debug/users');
// //     } catch (error) {
// //       console.error('Debug users failed:', error);
// //       throw error;
// //     }
// //   }

// //   async debugCreateToken(userId) {
// //     try {
// //       return await this.get(`/debug/token/${userId}`);
// //     } catch (error) {
// //       console.error('Debug create token failed:', error);
// //       throw error;
// //     }
// //   }

// //   // ===============================
// //   // HELPER METHODS
// //   // ===============================

// //   // Check if user is authenticated
// //   isAuthenticated() {
// //     return !!this.getAuthToken();
// //   }

// //   // Get current user info from token (if JWT contains user info)
// //   getCurrentUser() {
// //     const token = this.getAuthToken();
// //     if (!token) return null;

// //     try {
// //       // If using JWT, decode the token to get user info
// //       const payload = JSON.parse(atob(token.split('.')[1]));
// //       return {
// //         id: payload.sub,
// //         username: payload.username
// //       };
// //     } catch (error) {
// //       console.error('Error decoding token:', error);
// //       return null;
// //     }
// //   }

// //   // Format API errors for display
// //   formatError(error) {
// //     if (typeof error === 'string') {
// //       return error;
// //     }
    
// //     if (error.message) {
// //       return error.message;
// //     }
    
// //     return 'An unexpected error occurred. Please try again.';
// //   }

// //   // Build query parameters for filtering/searching
// //   buildQueryParams(filters = {}) {
// //     const params = {};
    
// //     Object.keys(filters).forEach(key => {
// //       const value = filters[key];
// //       if (value !== null && value !== undefined && value !== '') {
// //         params[key] = value;
// //       }
// //     });
    
// //     return params;
// //   }

// //   // Handle file uploads (if needed for future features)
// //   async uploadFile(endpoint, file, additionalData = {}) {
// //     try {
// //       const formData = new FormData();
// //       formData.append('file', file);
      
// //       Object.keys(additionalData).forEach(key => {
// //         formData.append(key, additionalData[key]);
// //       });

// //       const headers = { ...this.defaultHeaders };
// //       delete headers['Content-Type']; // Let browser set content-type for FormData

// //       return await this.makeRequest(endpoint, {
// //         method: 'POST',
// //         body: formData,
// //         headers
// //       });
// //     } catch (error) {
// //       console.error('File upload failed:', error);
// //       throw error;
// //     }
// //   }

// //   // Batch operations helper
// //   async batchRequest(requests) {
// //     try {
// //       const promises = requests.map(({ method, endpoint, data }) => {
// //         switch (method.toLowerCase()) {
// //           case 'get':
// //             return this.get(endpoint, data);
// //           case 'post':
// //             return this.post(endpoint, data);
// //           case 'put':
// //             return this.put(endpoint, data);
// //           case 'delete':
// //             return this.delete(endpoint);
// //           default:
// //             throw new Error(`Unsupported method: ${method}`);
// //         }
// //       });

// //       return await Promise.allSettled(promises);
// //     } catch (error) {
// //       console.error('Batch request failed:', error);
// //       throw error;
// //     }
// //   }

// //   // Cache management for performance
// //   cache = new Map();
// //   cacheExpiry = new Map();

// //   async getCached(key, fetcher, ttlMinutes = 5) {
// //     const now = Date.now();
// //     const expiry = this.cacheExpiry.get(key);

// //     if (this.cache.has(key) && expiry && now < expiry) {
// //       return this.cache.get(key);
// //     }

// //     try {
// //       const data = await fetcher();
// //       this.cache.set(key, data);
// //       this.cacheExpiry.set(key, now + (ttlMinutes * 60 * 1000));
// //       return data;
// //     } catch (error) {
// //       // If cache exists but expired, return stale data on error
// //       if (this.cache.has(key)) {
// //         console.warn('Using stale cache data due to error:', error);
// //         return this.cache.get(key);
// //       }
// //       throw error;
// //     }
// //   }

// //   clearCache(pattern = null) {
// //     if (pattern) {
// //       // Clear cache entries matching pattern
// //       for (const key of this.cache.keys()) {
// //         if (key.includes(pattern)) {
// //           this.cache.delete(key);
// //           this.cacheExpiry.delete(key);
// //         }
// //       }
// //     } else {
// //       // Clear all cache
// //       this.cache.clear();
// //       this.cacheExpiry.clear();
// //     }
// //   }

// //   // Retry mechanism for failed requests
// //   async withRetry(operation, maxRetries = 3, delay = 1000) {
// //     let lastError;
    
// //     for (let i = 0; i <= maxRetries; i++) {
// //       try {
// //         return await operation();
// //       } catch (error) {
// //         lastError = error;
        
// //         if (i < maxRetries && !error.message.includes('401')) {
// //           console.warn(`Request failed, retrying (${i + 1}/${maxRetries})...`);
// //           await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
// //         }
// //       }
// //     }
    
// //     throw lastError;
// //   }

// //   // Network status monitoring
// //   isOnline() {
// //     return navigator.onLine;
// //   }

// //   onNetworkChange(callback) {
// //     const handleOnline = () => callback(true);
// //     const handleOffline = () => callback(false);
    
// //     window.addEventListener('online', handleOnline);
// //     window.addEventListener('offline', handleOffline);
    
// //     // Return cleanup function
// //     return () => {
// //       window.removeEventListener('online', handleOnline);
// //       window.removeEventListener('offline', handleOffline);
// //     };
// //   }
// // }

// // // Create singleton instance
// // const apiService = new ApiService();

// // // Export both the class and instance
// // export default apiService;
// // export { ApiService };

// // // Event listeners for authentication state changes
// // window.addEventListener('storage', (e) => {
// //   if (e.key === 'authToken') {
// //     if (e.newValue) {
// //       apiService.setAuthToken(e.newValue);
// //     } else {
// //       apiService.clearAuthToken();
// //     }
// //   }
// // });

// // // Export specific method groups for easier imports
// // export const authApi = {
// //   register: (data) => apiService.register(data),
// //   login: (credentials) => apiService.login(credentials),
// //   logout: () => apiService.logout(),
// //   isAuthenticated: () => apiService.isAuthenticated(),
// //   getCurrentUser: () => apiService.getCurrentUser()
// // };

// // export const profileApi = {
// //   get: () => apiService.getProfile(),
// //   update: (data) => apiService.updateProfile(data)
// // };

// // export const alumniApi = {
// //   getAll: (params) => apiService.getAlumni(params),
// //   getById: (id) => apiService.getAlumniProfile(id),
// //   getStats: () => apiService.getAlumniStats(),
// //   getSuggestions: (params) => apiService.getAlumniSuggestions(params)
// // };

// // export const jobApi = {
// //   getAll: (params) => apiService.getJobs(params),
// //   getById: (id) => apiService.getJobDetails(id),
// //   create: (data) => apiService.createJob(data),
// //   save: (id, notes) => apiService.saveJob(id, notes),
// //   unsave: (id) => apiService.unsaveJob(id),
// //   getSaved: (params) => apiService.getSavedJobs(params),
// //   updateNotes: (id, notes) => apiService.updateSavedJobNotes(id, notes),
// //   getSuggestions: (params) => apiService.getJobSuggestions(params)
// // };

// // export const networkApi = {
// //   sendConnectionRequest: (userId, message) => apiService.sendConnectionRequest(userId, message),
// //   respondToConnection: (id, action) => apiService.respondToConnectionRequest(id, action),
// //   getConnections: (params) => apiService.getConnections(params),
// //   getConnectionStatus: (userId) => apiService.getConnectionStatus(userId),
// //   getStats: () => apiService.getConnectionStats()
// // };

// // export const messageApi = {
// //   getConversations: (params) => apiService.getConversations(params),
// //   getMessages: (userId, params) => apiService.getConversationMessages(userId, params),
// //   send: (userId, content) => apiService.sendMessage(userId, content),
// //   getUnreadCount: () => apiService.getUnreadMessageCount()
// // };

// // export const businessApi = {
// //   getAll: (params) => apiService.getBusinesses(params)
// // };

// // export const eventApi = {
// //   getAll: (params) => apiService.getEvents(params)
// // };

// // export const dashboardApi = {
// //   getStats: () => apiService.getDashboardStats()
// // };









// // js/api-service.js - Complete Fixed API Service
// class ApiService {
//     constructor() {
//         this.baseURL = 'http://127.0.0.1:5000/api';
//         this.token = null;
//         this.isServerOnline = null;
//         this.connectionRetries = 0;
//         this.maxRetries = 3;
        
//         console.log('[API] Initialized with base URL:', this.baseURL);
//         this.initializeConnection();
//     }

//     async initializeConnection() {
//         try {
//             console.log('[API] Testing initial server connection...');
//             await this.testConnection();
//         } catch (error) {
//             console.error('[API] Initial connection failed:', error.message);
//             this.showConnectionHelp();
//         }
//     }

//     async testConnection() {
//         try {
//             console.log('[API] Testing server connection...');
            
//             const controller = new AbortController();
//             const timeoutId = setTimeout(() => controller.abort(), 5000);
            
//             const response = await fetch(`${this.baseURL}/health`, {
//                 method: 'GET',
//                 headers: { 
//                     'Content-Type': 'application/json',
//                     'Accept': 'application/json'
//                 },
//                 signal: controller.signal
//             });
            
//             clearTimeout(timeoutId);
            
//             if (response.ok) {
//                 const data = await response.json();
//                 this.isServerOnline = true;
//                 this.connectionRetries = 0;
//                 console.log('[API] Server is ONLINE:', data);
//                 return data;
//             } else {
//                 throw new Error(`Server responded with status: ${response.status}`);
//             }
            
//         } catch (error) {
//             this.isServerOnline = false;
//             console.error('[API] Server connection failed:', error.message);
//             throw error;
//         }
//     }

//     showConnectionHelp() {
//         console.error('='.repeat(60));
//         console.error('BACKEND CONNECTION FAILED');
//         console.error('='.repeat(60));
//         console.error('TROUBLESHOOTING STEPS:');
//         console.error('1. Start your Flask server: python app.py');
//         console.error('2. Verify server: http://127.0.0.1:5000/api/health');
//         console.error('3. Check PostgreSQL is running');
//         console.error('4. Ensure database "vimala_db" exists');
//         console.error('='.repeat(60));
//     }

//     setToken(token) {
//         this.token = token;
//         if (typeof window !== 'undefined') {
//             window.authToken = token;
//         }
//         console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
//     }

//     getCurrentToken() {
//         return this.token || 
//                (typeof window !== 'undefined' && window.authToken) || 
//                (typeof window !== 'undefined' && window.loadTokenFromMemory?.());
//     }

//     getHeaders(contentType = 'application/json') {
//         const headers = {
//             'Content-Type': contentType,
//             'Accept': 'application/json',
//             'Cache-Control': 'no-cache'
//         };

//         const currentToken = this.getCurrentToken();
//         if (currentToken) {
//             headers['Authorization'] = `Bearer ${currentToken}`;
//         }

//         return headers;
//     }

//     async makeRequest(endpoint, options = {}) {
//         const url = `${this.baseURL}${endpoint}`;
        
//         const config = {
//             method: options.method || 'GET',
//             headers: this.getHeaders(),
//             ...options
//         };

//         if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
//             config.body = JSON.stringify(options.data);
//         }

//         console.log(`[API] ${config.method} ${url}`);
//         if (options.data) console.log('[API] Request data:', options.data);

//         try {
//             const controller = new AbortController();
//             const timeoutId = setTimeout(() => controller.abort(), 30000);
//             config.signal = controller.signal;

//             const response = await fetch(url, config);
//             clearTimeout(timeoutId);
            
//             console.log(`[API] Response status: ${response.status} ${response.statusText}`);

//             const contentType = response.headers.get('content-type') || '';
//             let data;

//             if (contentType.includes('application/json')) {
//                 try {
//                     const text = await response.text();
//                     console.log('[API] Raw response:', text.substring(0, 500));
//                     data = text ? JSON.parse(text) : {};
//                 } catch (parseError) {
//                     console.error('[API] JSON parse error:', parseError);
//                     throw new Error('Server returned invalid JSON response');
//                 }
//             } else if (contentType.includes('text/html')) {
//                 const htmlText = await response.text();
//                 console.error('[API] Received HTML response:', htmlText.substring(0, 200));
//                 throw new Error('Server returned HTML instead of JSON. Check server logs.');
//             } else {
//                 const text = await response.text();
//                 console.error('[API] Unexpected content type:', contentType);
//                 throw new Error(`Unexpected response type: ${contentType}`);
//             }

//             console.log('[API] Parsed response data:', data);

//             if (!response.ok) {
//                 const errorMessage = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
//                 console.error('[API] HTTP Error:', errorMessage);
//                 throw new Error(errorMessage);
//             }

//             this.connectionRetries = 0;
//             this.isServerOnline = true;
//             return data;
            
//         } catch (error) {
//             console.error('[API] Request failed:', error);
            
//             if (error.name === 'AbortError') {
//                 throw new Error('Request timed out. Server may be slow or unresponsive.');
//             }
            
//             if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
//                 this.isServerOnline = false;
//                 this.connectionRetries++;
                
//                 if (this.connectionRetries <= this.maxRetries) {
//                     console.log(`[API] Connection failed, retry ${this.connectionRetries}/${this.maxRetries}...`);
//                     await new Promise(resolve => setTimeout(resolve, 1000 * this.connectionRetries));
//                     return this.makeRequest(endpoint, options);
//                 } else {
//                     this.showConnectionHelp();
//                     throw new Error('Cannot connect to server. Please ensure Flask backend is running on http://127.0.0.1:5000');
//                 }
//             }
            
//             throw error;
//         }
//     }

//     // ===============================
//     // AUTHENTICATION ENDPOINTS
//     // ===============================

//     async login(credentials) {
//         console.log('[AUTH] Login attempt for:', credentials.username);
        
//         if (!credentials.username || !credentials.password) {
//             throw new Error('Username and password are required');
//         }

//         if (this.isServerOnline === false) {
//             console.log('[AUTH] Testing connection before login...');
//             try {
//                 await this.testConnection();
//             } catch (error) {
//                 throw new Error('Cannot connect to server. Please ensure Flask backend is running.');
//             }
//         }

//         try {
//             const response = await this.makeRequest('/login', {
//                 method: 'POST',
//                 data: {
//                     username: credentials.username.trim(),
//                     password: credentials.password
//                 }
//             });

//             if (response.success && response.token) {
//                 this.setToken(response.token);
//                 console.log('[AUTH] Login successful');
//             }

//             return response;
//         } catch (error) {
//             console.error('[AUTH] Login failed:', error.message);
//             throw error;
//         }
//     }

//     async register(userData) {
//         console.log('[AUTH] Registration attempt for:', userData.username);
        
//         try {
//             const requiredFields = ['username', 'email', 'password', 'full_name', 'batch_year', 'chapter', 'position', 'company', 'industry'];
//             const missingFields = requiredFields.filter(field => !userData[field]);
            
//             if (missingFields.length > 0) {
//                 throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
//             }

//             if (this.isServerOnline === false) {
//                 await this.testConnection();
//             }

//             const response = await this.makeRequest('/register', {
//                 method: 'POST',
//                 data: userData
//             });

//             if (response.success && response.token) {
//                 this.setToken(response.token);
//                 console.log('[AUTH] Registration successful');
//             }

//             return response;
//         } catch (error) {
//             console.error('[AUTH] Registration failed:', error.message);
//             throw error;
//         }
//     }

//     async logout() {
//         try {
//             try {
//                 await this.makeRequest('/logout', {
//                     method: 'POST'
//                 });
//             } catch (error) {
//                 console.warn('[AUTH] Server logout failed, clearing local token anyway');
//             }
            
//             this.setToken(null);
//             return { success: true, message: 'Logged out successfully' };
//         } catch (error) {
//             this.setToken(null);
//             throw error;
//         }
//     }

//     // ===============================
//     // PROFILE ENDPOINTS
//     // ===============================

//     async getProfile() {
//         console.log('[PROFILE] Getting profile...');
        
//         const currentToken = this.getCurrentToken();
//         if (!currentToken) {
//             throw new Error('No authentication token available. Please login first.');
//         }

//         try {
//             return await this.makeRequest('/profile');
//         } catch (error) {
//             console.error('[PROFILE] Get profile failed:', error.message);
//             throw error;
//         }
//     }

//     async updateProfile(profileData) {
//         console.log('[PROFILE] Starting profile update...');
//         console.log('[PROFILE] Profile data to send:', profileData);
        
//         const currentToken = this.getCurrentToken();
//         if (!currentToken) {
//             throw new Error('No authentication token available. Please login first.');
//         }

//         try {
//             const response = await this.makeRequest('/profile', {
//                 method: 'PUT',
//                 data: profileData
//             });

//             console.log('[PROFILE] Profile update successful:', response);
//             return response;
            
//         } catch (error) {
//             console.error('[PROFILE] Profile update failed:', error.message);
//             throw error;
//         }
//     }

//     // ===============================
//     // JOB ENDPOINTS
//     // ===============================

//     async getJobs(params = {}) {
//         try {
//             if (typeof window !== 'undefined' && window.currentUser && window.currentUser.location && !params.location) {
//                 params.user_location = window.currentUser.location;
//             }
            
//             const queryString = new URLSearchParams(params).toString();
//             const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            
//             console.log('[JOB API] Fetching jobs with params:', params);
//             const response = await this.makeRequest(endpoint);
            
//             if (response.success) {
//                 console.log(`[JOB API] Successfully fetched ${response.jobs?.length || 0} jobs`);
//                 return response;
//             } else {
//                 console.warn('[JOB API] Server returned success=false, using mock data');
//                 return this.getMockJobs(params);
//             }
            
//         } catch (error) {
//             console.error('[JOB API] Failed to fetch jobs, using mock data:', error);
//             return this.getMockJobs(params);
//         }
//     }

//     async createJob(jobData) {
//         try {
//             console.log('[JOB API] Creating job:', jobData);
            
//             if (typeof window !== 'undefined' && window.currentUser) {
//                 jobData.posted_by_name = window.currentUser.full_name;
//                 jobData.posted_by_id = window.currentUser.id;
//                 jobData.posted_by_email = window.currentUser.email;
//             }
            
//             const response = await this.makeRequest('/jobs', {
//                 method: 'POST',
//                 data: jobData
//             });
            
//             console.log('[JOB API] Job created successfully:', response);
//             return response;
//         } catch (error) {
//             console.error('[JOB API] Failed to create job:', error);
            
//             const mockResponse = {
//                 success: true,
//                 message: 'Job posted successfully (stored locally - server unavailable)',
//                 job: { ...jobData, id: Date.now() }
//             };
            
//             if (typeof window !== 'undefined' && window.localStorage) {
//                 let localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
//                 localJobs.push(mockResponse.job);
//                 localStorage.setItem('localJobs', JSON.stringify(localJobs));
//             }
            
//             return mockResponse;
//         }
//     }

//     async getJobDetails(jobId) {
//         try {
//             console.log('[JOB API] Fetching job details for:', jobId);
//             return await this.makeRequest(`/jobs/${jobId}`);
//         } catch (error) {
//             console.error('[JOB API] Failed to get job details:', error);
//             throw error;
//         }
//     }

//     // ===============================
//     // SAVED JOBS ENDPOINTS
//     // ===============================

//     async saveJob(jobId, notes = null) {
//         try {
//             console.log('[JOB API] Saving job:', jobId);
            
//             const currentToken = this.getCurrentToken();
//             if (!currentToken) {
//                 throw new Error('Please login to save jobs');
//             }
            
//             const requestData = notes ? { notes } : {};
            
//             const response = await this.makeRequest(`/jobs/${jobId}/save`, {
//                 method: 'POST',
//                 data: requestData
//             });
            
//             if (response.success) {
//                 console.log('[JOB API] Job saved successfully');
//                 this.updateLocalSavedJobsCache(jobId, true);
//             }
            
//             return response;
            
//         } catch (error) {
//             console.error('[JOB API] Save job failed:', error.message);
            
//             if (error.message.includes('connect') || error.message.includes('fetch')) {
//                 console.log('[JOB API] Using fallback local storage for save job');
                
//                 if (typeof window !== 'undefined' && window.localStorage) {
//                     let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
//                     if (!savedJobs.includes(parseInt(jobId))) {
//                         savedJobs.push(parseInt(jobId));
//                         localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
                        
//                         if (notes) {
//                             let savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
//                             savedJobNotes[jobId] = notes;
//                             localStorage.setItem('savedJobNotes', JSON.stringify(savedJobNotes));
//                         }
//                     }
//                 }
                
//                 return {
//                     success: true,
//                     message: 'Job saved successfully (offline mode)',
//                     offline: true
//                 };
//             }
            
//             throw error;
//         }
//     }

//     async unsaveJob(jobId) {
//         try {
//             console.log('[JOB API] Unsaving job:', jobId);
            
//             const currentToken = this.getCurrentToken();
//             if (!currentToken) {
//                 throw new Error('Please login to manage saved jobs');
//             }
            
//             const response = await this.makeRequest(`/jobs/${jobId}/unsave`, {
//                 method: 'DELETE'
//             });
            
//             if (response.success) {
//                 console.log('[JOB API] Job unsaved successfully');
//                 this.updateLocalSavedJobsCache(jobId, false);
//             }
            
//             return response;
            
//         } catch (error) {
//             console.error('[JOB API] Unsave job failed:', error.message);
            
//             if (error.message.includes('connect') || error.message.includes('fetch')) {
//                 console.log('[JOB API] Using fallback local storage for unsave job');
                
//                 if (typeof window !== 'undefined' && window.localStorage) {
//                     let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
//                     savedJobs = savedJobs.filter(id => id !== parseInt(jobId));
//                     localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
                    
//                     let savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
//                     delete savedJobNotes[jobId];
//                     localStorage.setItem('savedJobNotes', JSON.stringify(savedJobNotes));
//                 }
                
//                 return {
//                     success: true,
//                     message: 'Job removed from saved jobs (offline mode)',
//                     offline: true
//                 };
//             }
            
//             throw error;
//         }
//     }

//     async getSavedJobs(params = {}) {
//         try {
//             console.log('[JOB API] Fetching saved jobs with params:', params);
            
//             const currentToken = this.getCurrentToken();
//             if (!currentToken) {
//                 throw new Error('Please login to view saved jobs');
//             }
            
//             const queryString = new URLSearchParams(params).toString();
//             const endpoint = `/saved-jobs${queryString ? '?' + queryString : ''}`;
            
//             const response = await this.makeRequest(endpoint);
            
//             if (response.success) {
//                 console.log(`[JOB API] Successfully fetched ${response.saved_jobs?.length || 0} saved jobs`);
//             }
            
//             return response;
            
//         } catch (error) {
//             console.error('[JOB API] Failed to fetch saved jobs:', error.message);
//             return this.getMockSavedJobs(params);
//         }
//     }

//     async updateSavedJobNotes(savedJobId, notes) {
//         try {
//             console.log('[JOB API] Updating saved job notes:', savedJobId);
            
//             const currentToken = this.getCurrentToken();
//             if (!currentToken) {
//                 throw new Error('Please login to update job notes');
//             }
            
//             const response = await this.makeRequest(`/saved-jobs/${savedJobId}/notes`, {
//                 method: 'PUT',
//                 data: { notes }
//             });
            
//             return response;
            
//         } catch (error) {
//             console.error('[JOB API] Failed to update job notes:', error.message);
//             throw error;
//         }
//     }

//     async toggleJobSave(jobId, currentSaveStatus) {
//         try {
//             let response;
            
//             if (currentSaveStatus) {
//                 response = await this.unsaveJob(jobId);
//             } else {
//                 response = await this.saveJob(jobId);
//             }
            
//             return {
//                 ...response,
//                 newSaveStatus: !currentSaveStatus
//             };
            
//         } catch (error) {
//             console.error('[JOB API] Toggle save failed:', error);
//             throw error;
//         }
//     }

//     // ===============================
//     // JOB APPLICATION ENDPOINTS
//     // ===============================

//     async applyToJob(jobId, applicationData) {
//         try {
//             console.log('[JOB API] Applying to job:', jobId);
            
//             const response = await this.makeRequest(`/jobs/${jobId}/apply`, {
//                 method: 'POST',
//                 data: applicationData
//             });
            
//             return response;
//         } catch (error) {
//             console.error('[JOB API] Job application failed:', error);
            
//             if (typeof window !== 'undefined' && window.localStorage) {
//                 const applications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
//                 applications.push({
//                     jobId,
//                     ...applicationData,
//                     appliedAt: new Date().toISOString(),
//                     status: 'applied'
//                 });
//                 localStorage.setItem('jobApplications', JSON.stringify(applications));
//             }
            
//             return {
//                 success: true,
//                 message: 'Application submitted successfully (stored locally - server unavailable)'
//             };
//         }
//     }

//     // ===============================
//     // OTHER DATA ENDPOINTS
//     // ===============================

//     async getAlumni(params = {}) {
//         try {
//             const queryString = new URLSearchParams(params).toString();
//             const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            
//             console.log('[ALUMNI API] Fetching alumni with params:', params);
//             const response = await this.makeRequest(endpoint);
            
//             if (response.success) {
//                 console.log(`[ALUMNI API] Successfully fetched ${response.alumni?.length || 0} alumni`);
//             }
            
//             return response;
//         } catch (error) {
//             console.error('[ALUMNI API] Failed to fetch alumni:', error);
//             return { 
//                 success: false, 
//                 alumni: [], 
//                 error: error.message,
//                 message: 'Failed to load alumni data. Please check server connection.' 
//             };
//         }
//     }

//     async getBusinesses(params = {}) {
//         try {
//             const queryString = new URLSearchParams(params).toString();
//             const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            
//             console.log('[BUSINESS API] Fetching businesses with params:', params);
//             return await this.makeRequest(endpoint);
//         } catch (error) {
//             console.error('[BUSINESS API] Failed to fetch businesses:', error);
//             return { 
//                 success: false, 
//                 businesses: [], 
//                 error: error.message,
//                 message: 'Failed to load business data. Please check server connection.' 
//             };
//         }
//     }

//     async getEvents(params = {}) {
//         try {
//             const queryString = new URLSearchParams(params).toString();
//             const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            
//             console.log('[EVENTS API] Fetching events with params:', params);
//             return await this.makeRequest(endpoint);
//         } catch (error) {
//             console.error('[EVENTS API] Failed to fetch events:', error);
//             return { 
//                 success: false, 
//                 events: [], 
//                 error: error.message,
//                 message: 'Failed to load event data. Please check server connection.' 
//             };
//         }
//     }

//     // ===============================
//     // UTILITY METHODS
//     // ===============================

//     updateLocalSavedJobsCache(jobId, isSaved) {
//         if (typeof window !== 'undefined' && window.localStorage) {
//             try {
//                 let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
//                 const jobIdInt = parseInt(jobId);
                
//                 if (isSaved) {
//                     if (!savedJobs.includes(jobIdInt)) {
//                         savedJobs.push(jobIdInt);
//                     }
//                 } else {
//                     savedJobs = savedJobs.filter(id => id !== jobIdInt);
//                 }
                
//                 localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
//                 console.log(`[CACHE] Updated local saved jobs cache: Job ${jobId} ${isSaved ? 'added' : 'removed'}`);
                
//             } catch (error) {
//                 console.warn('[CACHE] Failed to update local saved jobs cache:', error);
//             }
//         }
//     }

//     isJobSavedLocally(jobId) {
//         if (typeof window !== 'undefined' && window.localStorage) {
//             try {
//                 const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
//                 return savedJobs.includes(parseInt(jobId));
//             } catch (error) {
//                 console.warn('[CACHE] Failed to check local saved jobs:', error);
//                 return false;
//             }
//         }
//         return false;
//     }

//     // ===============================
//     // MOCK DATA FOR OFFLINE TESTING
//     // ===============================

//     getMockJobs(params = {}) {
//         let localJobs = [];
        
//         if (typeof window !== 'undefined' && window.localStorage) {
//             localJobs = JSON.parse(localStorage.getItem('localJobs') || '[]');
//         }
        
//         const mockJobs = [
//             {
//                 id: 1,
//                 title: "Senior Frontend Developer",
//                 company: "TechCorp Solutions",
//                 location: "Mumbai, Maharashtra",
//                 salary_range: "₹12-18 LPA",
//                 job_type: "Full-time",
//                 is_remote: true,
//                 description: "We are looking for an experienced Frontend Developer to join our dynamic team.",
//                 skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
//                 created_at: "2024-12-01T10:00:00Z",
//                 posted_by_name: "Rahul Sharma",
//                 posted_by: 101,
//                 is_saved: false,
//                 view_count: 15
//             },
//             {
//                 id: 2,
//                 title: "Data Scientist",
//                 company: "Analytics Hub",
//                 location: "Bangalore, Karnataka",
//                 salary_range: "₹15-25 LPA",
//                 job_type: "Full-time",
//                 is_remote: false,
//                 description: "Join our data science team to work on cutting-edge machine learning projects.",
//                 skills: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
//                 created_at: "2024-11-28T14:30:00Z",
//                 posted_by_name: "Priya Patel",
//                 posted_by: 102,
//                 is_saved: false,
//                 view_count: 23
//             },
//             {
//                 id: 3,
//                 title: "Digital Marketing Manager",
//                 company: "Creative Minds Agency",
//                 location: "Chennai, Tamil Nadu",
//                 salary_range: "₹8-12 LPA",
//                 job_type: "Full-time",
//                 is_remote: true,
//                 description: "Lead our digital marketing initiatives and drive brand awareness.",
//                 skills: ["SEO", "Social Media", "Google Ads", "Analytics", "Content Marketing"],
//                 created_at: "2024-11-25T09:15:00Z",
//                 posted_by_name: "Arjun Kumar",
//                 posted_by: 103,
//                 is_saved: false,
//                 view_count: 18
//             },
//             ...localJobs
//         ];

//         let filteredJobs = mockJobs;

//         if (params.search) {
//             const searchTerm = params.search.toLowerCase();
//             filteredJobs = filteredJobs.filter(job => 
//                 job.title.toLowerCase().includes(searchTerm) ||
//                 job.company.toLowerCase().includes(searchTerm) ||
//                 job.description.toLowerCase().includes(searchTerm) ||
//                 (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchTerm)))
//             );
//         }

//         if (params.location && params.location !== '') {
//             if (params.location === 'remote') {
//                 filteredJobs = filteredJobs.filter(job => job.is_remote);
//             } else {
//                 filteredJobs = filteredJobs.filter(job => 
//                     job.location.toLowerCase().includes(params.location.toLowerCase())
//                 );
//             }
//         }

//         return {
//             success: true,
//             jobs: filteredJobs,
//             total: filteredJobs.length,
//             message: 'Using offline data - server unavailable',
//             pagination: {
//                 total: filteredJobs.length,
//                 page: 1,
//                 pages: 1,
//                 has_next: false,
//                 has_prev: false
//             },
//             statistics: {
//                 total_matching: filteredJobs.length,
//                 local_jobs: filteredJobs.filter(j => j.location && j.location.includes('Tamil Nadu')).length,
//                 alumni_jobs: filteredJobs.filter(j => j.posted_by_name).length,
//                 remote_jobs: filteredJobs.filter(j => j.is_remote).length,
//                 saved_jobs: 0
//             }
//         };
//     }

//     getMockSavedJobs(params = {}) {
//         console.log('[JOB API] Using mock saved jobs data');
        
//         let savedJobIds = [];
//         let savedJobNotes = {};
        
//         if (typeof window !== 'undefined' && window.localStorage) {
//             savedJobIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
//             savedJobNotes = JSON.parse(localStorage.getItem('savedJobNotes') || '{}');
//         }
        
//         const allMockJobs = this.getMockJobs().jobs;
        
//         const savedJobs = allMockJobs
//             .filter(job => savedJobIds.includes(job.id))
//             .map(job => ({
//                 id: Date.now() + Math.random(),
//                 user_id: 1,
//                 job_id: job.id,
//                 saved_at: new Date().toISOString(),
//                 notes: savedJobNotes[job.id] || null,
//                 job: {
//                     ...job,
//                     is_saved: true
//                 }
//             }));
        
//         let filteredSavedJobs = savedJobs;
//         if (params.search) {
//             const searchTerm = params.search.toLowerCase();
//             filteredSavedJobs = savedJobs.filter(savedJob => 
//                 savedJob.job.title.toLowerCase().includes(searchTerm) ||
//                 savedJob.job.company.toLowerCase().includes(searchTerm) ||
//                 savedJob.job.location.toLowerCase().includes(searchTerm)
//             );
//         }
        
//         return {
//             success: true,
//             saved_jobs: filteredSavedJobs,
//             message: 'Using offline saved jobs data - server unavailable',
//             pagination: {
//                 total: filteredSavedJobs.length,
//                 page: 1,
//                 pages: 1,
//                 has_next: false,
//                 has_prev: false
//             },
//             search: params.search || null
//         };
//     }

//     // ===============================
//     // DIAGNOSTIC FUNCTIONS
//     // ===============================

//     async healthCheck() {
//         console.log('[API] Performing health check...');
//         try {
//             const response = await this.testConnection();
//             return response;
//         } catch (error) {
//             console.error('[API] Health check failed:', error);
//             this.isServerOnline = false;
//             throw new Error(error.message || 'Health check failed');
//         }
//     }
// }

// // ===============================
// // GLOBAL INSTANCE AND DIAGNOSTICS
// // ===============================

// console.log('[API] Creating enhanced API service instance...');
// if (typeof window !== 'undefined') {
//     window.apiService = new ApiService();

//     window.diagnoseApiConnection = async function() {
//         console.log('=== API CONNECTION DIAGNOSIS ===');
        
//         try {
//             console.log('1. Testing health check...');
//             const health = await window.apiService.healthCheck();
//             console.log('✓ Server is responding:', health);
            
//             console.log('2. Testing jobs endpoint...');
//             const jobs = await window.apiService.getJobs({ limit: 1 });
//             console.log('✓ Jobs endpoint result:', jobs.success ? 'SUCCESS' : 'FALLBACK TO MOCK DATA');
            
//             console.log('3. Checking current user token...');
//             const token = window.apiService.getCurrentToken();
//             console.log('Token status:', token ? 'Present' : 'Not found');
            
//             if (token) {
//                 console.log('4. Testing authenticated endpoint...');
//                 try {
//                     const profile = await window.apiService.getProfile();
//                     console.log('✓ Authentication working:', profile.success);
//                 } catch (authError) {
//                     console.log('⚠ Authentication issue:', authError.message);
//                 }
//             }
            
//             console.log('=== DIAGNOSIS COMPLETE ===');
            
//         } catch (error) {
//             console.error('=== DIAGNOSIS FAILED ===');
//             console.error('Primary issue:', error.message);
//             console.log('Troubleshooting steps:');
//             console.log('1. Start Flask server: python app.py');
//             console.log('2. Check if server is running on: http://127.0.0.1:5000');
//             console.log('3. Verify server logs for errors');
//             console.log('4. Test direct API access: http://127.0.0.1:5000/api/health');
//             console.log('5. Check PostgreSQL database connection');
//         }
//     };

//     window.checkServerStatus = async function() {
//         try {
//             const response = await fetch('http://127.0.0.1:5000/api/health');
//             if (response.ok) {
//                 const data = await response.json();
//                 console.log('✅ Server Status: ONLINE', data);
//                 return true;
//             } else {
//                 console.log('❌ Server Status: ERROR', response.status);
//                 return false;
//             }
//         } catch (error) {
//             console.log('❌ Server Status: OFFLINE', error.message);
//             return false;
//         }
//     };

//     console.log('[API] Enhanced API Service loaded!');
//     console.log('📊 Available diagnostics:');
//     console.log('  - diagnoseApiConnection()');
//     console.log('  - checkServerStatus()');
// }

// // Export for Node.js environments
// if (typeof module !== 'undefined' && module.exports) {
//     module.exports = ApiService;
// }



// js/api-service.js - Complete Error-Free API Service
class ApiService {
    constructor() {
        this.baseURL = 'http://127.0.0.1:5000/api';
        this.token = null;
        console.log('[API] Initialized with base URL:', this.baseURL);
    }

    setToken(token) {
        this.token = token;
        window.authToken = token;
        console.log('[API] Token set:', token ? 'Token stored' : 'Token cleared');
    }

    getCurrentToken() {
        // Get token from multiple sources
        return this.token || window.authToken || (window.loadTokenFromMemory && window.loadTokenFromMemory());
    }

    getHeaders(contentType = 'application/json') {
        const headers = {
            'Content-Type': contentType,
            'Accept': 'application/json'
        };

        const currentToken = this.getCurrentToken();
        
        if (currentToken) {
            headers['Authorization'] = `Bearer ${currentToken}`;
            console.log('[API] Adding authorization header');
        }

        return headers;
    }

    async makeRequest(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        const config = {
            method: options.method || 'GET',
            headers: this.getHeaders(),
            ...options
        };

        if (options.data && (config.method === 'POST' || config.method === 'PUT')) {
            config.body = JSON.stringify(options.data);
        }

        console.log(`[API] ${config.method} ${url}`);
        if (options.data) console.log('[API] Request data:', options.data);

        try {
            const response = await fetch(url, config);
            
            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            let data;
            
            if (contentType && contentType.includes('application/json')) {
                try {
                    data = await response.json();
                } catch (parseError) {
                    console.error('[API] JSON parse error:', parseError);
                    throw new Error('Server returned invalid response format');
                }
            } else {
                const text = await response.text();
                console.error('[API] Non-JSON response:', text.substring(0, 200));
                throw new Error(`Server error: ${response.status}`);
            }
            
            console.log('[API] Response status:', response.status);
            console.log('[API] Response data:', data);

            // Handle 401 WITHOUT automatic logout
            if (response.status === 401) {
                console.log('[API] Received 401 - authentication issue');
                throw new Error(data.message || 'Authentication failed');
            }

            if (!response.ok) {
                throw new Error(data.message || `Request failed with status: ${response.status}`);
            }

            return data;
            
        } catch (error) {
            console.error('[API] Request failed:', error);
            
            // Network error detection
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Cannot connect to server. Please ensure the Flask backend is running on http://127.0.0.1:5000');
            }
            
            if (error.message.includes('NetworkError') || error.message.includes('CORS')) {
                throw new Error('Network error. Check if the Flask server is running and CORS is properly configured.');
            }
            
            throw error;
        }
    }

    // Authentication Methods
    async login(credentials) {
        console.log('[AUTH] Login attempt for:', credentials.username);
        
        if (!credentials.username || !credentials.password) {
            throw new Error('Username and password are required');
        }

        try {
            const response = await this.makeRequest('/login', {
                method: 'POST',
                data: {
                    username: credentials.username.trim(),
                    password: credentials.password
                }
            });

            if (response.success && response.token) {
                this.setToken(response.token);
                console.log('[AUTH] Login successful');
            }

            return response;
        } catch (error) {
            console.error('[AUTH] Login failed:', error.message);
            throw error;
        }
    }

    async register(userData) {
        console.log('[AUTH] Registration attempt for:', userData.username);
        
        try {
            const requiredFields = ['username', 'email', 'password', 'batch', 'chapter', 'position', 'company', 'industry'];
            const missingFields = requiredFields.filter(field => !userData[field]);
            
            if (missingFields.length > 0) {
                throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
            }

            const response = await this.makeRequest('/register', {
                method: 'POST',
                data: userData
            });

            if (response.success && response.token) {
                this.setToken(response.token);
                console.log('[AUTH] Registration successful');
            }

            return response;
        } catch (error) {
            console.error('[AUTH] Registration failed:', error.message);
            throw error;
        }
    }

    async logout() {
        try {
            const response = await this.makeRequest('/logout', {
                method: 'POST'
            });

            this.setToken(null);
            return response;
        } catch (error) {
            this.setToken(null);
            throw error;
        }
    }

    // Profile Methods
    async getProfile() {
        console.log('[PROFILE] Getting profile...');
        
        const currentToken = this.getCurrentToken();
        
        if (!currentToken) {
            throw new Error('No authentication token available. Please login first.');
        }

        try {
            return await this.makeRequest('/profile');
        } catch (error) {
            console.error('[PROFILE] Get profile failed:', error.message);
            throw error;
        }
    }

    async updateProfile(profileData) {
        console.log('[PROFILE] Starting profile update...');
        console.log('[PROFILE] Profile data to send:', profileData);
        
        const currentToken = this.getCurrentToken();
        
        if (!currentToken) {
            throw new Error('No authentication token available. Please login first.');
        }

        // Ensure this instance has the token
        if (!this.token && currentToken) {
            this.setToken(currentToken);
        }

        try {
            const response = await this.makeRequest('/profile', {
                method: 'PUT',
                data: profileData
            });

            console.log('[PROFILE] Profile update successful:', response);
            return response;
            
        } catch (error) {
            console.error('[PROFILE] Profile update failed:', error.message);
            throw error;
        }
    }

    // Data Retrieval Methods
    async getJobs(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const endpoint = `/jobs${queryString ? '?' + queryString : ''}`;
            return await this.makeRequest(endpoint);
        } catch (error) {
            if (error.message.includes('Authentication')) {
                console.log('[API] Jobs request failed due to auth, returning empty result');
                return { success: true, jobs: [], total: 0 };
            }
            throw error;
        }
    }

    async getAlumni(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const endpoint = `/alumni${queryString ? '?' + queryString : ''}`;
            return await this.makeRequest(endpoint);
        } catch (error) {
            if (error.message.includes('Authentication')) {
                console.log('[API] Alumni request failed due to auth, returning empty result');
                return { success: true, alumni: [], total: 0 };
            }
            throw error;
        }
    }

    async getBusinesses(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const endpoint = `/businesses${queryString ? '?' + queryString : ''}`;
            return await this.makeRequest(endpoint);
        } catch (error) {
            if (error.message.includes('Authentication')) {
                console.log('[API] Businesses request failed due to auth, returning empty result');
                return { success: true, businesses: [], total: 0 };
            }
            throw error;
        }
    }

    async getEvents(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const endpoint = `/events${queryString ? '?' + queryString : ''}`;
            return await this.makeRequest(endpoint);
        } catch (error) {
            if (error.message.includes('Authentication')) {
                console.log('[API] Events request failed due to auth, returning empty result');
                return { success: true, events: [], total: 0 };
            }
            throw error;
        }
    }

    // Health Check
    async healthCheck() {
        console.log('[API] Performing health check...');
        try {
            const response = await fetch(`${this.baseURL}/health`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`Health check failed with status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('[API] Health check failed:', error);
            throw new Error(error.message || 'Health check failed');
        }
    }

    // Utility method to check if user is authenticated
    isAuthenticated() {
        return !!this.getCurrentToken();
    }

    // Clear all authentication data
    clearAuth() {
        this.token = null;
        window.authToken = null;
        if (window.clearStoredData) {
            window.clearStoredData();
        }
    }
}

// Create and expose global instance
console.log('[API] Creating global API service instance...');
window.apiService = new ApiService();
console.log('[API] API Service loaded successfully!');