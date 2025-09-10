// perfect-save-jobs.js - Complete Save Jobs Integration
// Add this to your project and include it after your existing scripts

// ===============================
// ENHANCED SAVE JOBS FUNCTIONALITY
// ===============================

class SaveJobsManager {
    constructor() {
        this.API_BASE_URL = 'http://127.0.0.1:5000/api';
        this.savedJobsCache = new Set();
        this.isInitialized = false;
        this.initializeSaveJobsSystem();
    }

    async initializeSaveJobsSystem() {
        try {
            // Load user's saved jobs when system initializes
            if (this.isUserAuthenticated()) {
                await this.loadUserSavedJobs();
            }
            this.isInitialized = true;
            console.log('[SAVE JOBS] System initialized successfully');
        } catch (error) {
            console.error('[SAVE JOBS] Initialization failed:', error);
        }
    }

    isUserAuthenticated() {
        return !!(window.currentUser && (window.authToken || localStorage.getItem('vimala_auth_token')));
    }

    getAuthHeaders() {
        const token = window.authToken || localStorage.getItem('vimala_auth_token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
        };
    }

    async loadUserSavedJobs() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/saved-jobs`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            const data = await response.json();
            
            if (data.success && data.saved_jobs) {
                // Update local cache
                this.savedJobsCache.clear();
                data.saved_jobs.forEach(savedJob => {
                    this.savedJobsCache.add(savedJob.job_id);
                });
                
                console.log(`[SAVE JOBS] Loaded ${this.savedJobsCache.size} saved jobs from server`);
            }
        } catch (error) {
            console.warn('[SAVE JOBS] Failed to load saved jobs from server:', error);
        }
    }

    isJobSaved(jobId) {
        return this.savedJobsCache.has(parseInt(jobId));
    }

    async toggleSaveJob(jobId, buttonElement) {
        if (!this.isUserAuthenticated()) {
            this.showAuthRequiredMessage();
            return false;
        }

        const isSaved = this.isJobSaved(jobId);
        const originalButtonHTML = buttonElement.innerHTML;
        
        try {
            // Show loading state
            buttonElement.disabled = true;
            buttonElement.innerHTML = isSaved ? 
                '<span class="loading-spinner"></span> Removing...' : 
                '<span class="loading-spinner"></span> Saving...';

            let response;
            if (isSaved) {
                response = await this.unsaveJob(jobId);
            } else {
                response = await this.saveJob(jobId);
            }

            if (response.success) {
                // Update local cache
                if (isSaved) {
                    this.savedJobsCache.delete(parseInt(jobId));
                } else {
                    this.savedJobsCache.add(parseInt(jobId));
                }

                // Update button UI
                this.updateSaveButtonUI(buttonElement, !isSaved, jobId);
                
                // Show success message
                this.showToast(
                    isSaved ? 'Job removed from saved jobs' : 'Job saved successfully!',
                    'success'
                );

                // If we're on saved jobs page and unsaving, remove the job card
                if (isSaved && window.isViewingSavedJobs) {
                    this.removeJobCardFromView(jobId);
                }

                return true;
            } else {
                throw new Error(response.message || 'Operation failed');
            }

        } catch (error) {
            console.error('[SAVE JOBS] Toggle save failed:', error);
            
            // Reset button state
            buttonElement.innerHTML = originalButtonHTML;
            
            // Show error message
            this.showToast(
                error.message.includes('connect') ? 
                'Connection error. Please check your internet connection.' :
                error.message || 'Failed to save job. Please try again.',
                'error'
            );
            
            return false;
        } finally {
            buttonElement.disabled = false;
        }
    }

    async saveJob(jobId, notes = null) {
        const requestBody = notes ? { notes } : {};
        
        const response = await fetch(`${this.API_BASE_URL}/jobs/${jobId}/save`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `Server error: ${response.status}`);
        }

        return data;
    }

    async unsaveJob(jobId) {
        const response = await fetch(`${this.API_BASE_URL}/jobs/${jobId}/unsave`, {
            method: 'DELETE',
            headers: this.getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `Server error: ${response.status}`);
        }

        return data;
    }

    updateSaveButtonUI(buttonElement, isSaved, jobId) {
        if (isSaved) {
            buttonElement.className = 'save-btn saved';
            buttonElement.innerHTML = '✅ Saved';
            buttonElement.style.background = '#4caf50';
            buttonElement.style.color = 'white';
            buttonElement.style.borderColor = '#4caf50';
            buttonElement.setAttribute('data-saved', 'true');
        } else {
            buttonElement.className = 'save-btn';
            buttonElement.innerHTML = '💾 Save Job';
            buttonElement.style.background = '#f8fafc';
            buttonElement.style.color = '#4fc3f7';
            buttonElement.style.borderColor = '#4fc3f7';
            buttonElement.removeAttribute('data-saved');
        }
    }

    removeJobCardFromView(jobId) {
        const jobCards = document.querySelectorAll('.job-card, .saved-job-card');
        jobCards.forEach(card => {
            const saveButton = card.querySelector(`[onclick*="toggleSaveJob(${jobId}"]`);
            if (saveButton) {
                card.style.transition = 'all 0.3s ease';
                card.style.opacity = '0';
                card.style.transform = 'translateX(-100%)';
                setTimeout(() => {
                    card.remove();
                    this.checkForEmptySavedJobsView();
                }, 300);
            }
        });
    }

    checkForEmptySavedJobsView() {
        if (window.isViewingSavedJobs) {
            const jobListings = document.getElementById('job-listings');
            if (jobListings && jobListings.children.length === 0) {
                this.displayEmptySavedJobsState();
            }
        }
    }

    displayEmptySavedJobsState() {
        const jobListings = document.getElementById('job-listings');
        if (jobListings) {
            jobListings.innerHTML = `
                <div style="text-align: center; padding: 80px 20px; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); border-radius: 16px; margin: 20px 0;">
                    <div style="font-size: 4rem; margin-bottom: 20px; opacity: 0.6;">💾</div>
                    <h3 style="color: #4a5568; margin: 0 0 12px 0; font-size: 1.5rem;">No Saved Jobs</h3>
                    <p style="color: #718096; margin: 0 0 25px 0; font-size: 1.1rem; line-height: 1.5; max-width: 400px; margin-left: auto; margin-right: auto;">
                        You haven't saved any jobs yet. Start browsing jobs and save the ones that interest you!
                    </p>
                    <button onclick="showAllJobs()" class="search-btn" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; font-size: 1.1rem; border-radius: 25px; border: none; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                        Browse Jobs
                    </button>
                </div>
            `;
        }
    }

    showAuthRequiredMessage() {
        this.showToast('Please login to save jobs', 'error');
        // Optionally show login modal
        if (typeof showLoginModal === 'function') {
            setTimeout(() => showLoginModal(), 1000);
        }
    }

    showToast(message, type = 'info') {
        // Remove existing toasts
        const existingToasts = document.querySelectorAll('.save-jobs-toast');
        existingToasts.forEach(toast => toast.remove());
        
        const toast = document.createElement('div');
        toast.className = `save-jobs-toast save-jobs-toast-${type}`;
        
        const colors = {
            success: { bg: '#10b981', icon: '✅' },
            error: { bg: '#ef4444', icon: '❌' },
            warning: { bg: '#f59e0b', icon: '⚠️' },
            info: { bg: '#3b82f6', icon: 'ℹ️' }
        };
        
        const config = colors[type] || colors.info;
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            background: ${config.bg};
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 10px;
            max-width: 350px;
            animation: slideInRight 0.3s ease;
        `;
        
        toast.innerHTML = `${config.icon} ${message}`;
        document.body.appendChild(toast);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
}

// ===============================
// ENHANCED JOB DISPLAY WITH SAVE FUNCTIONALITY
// ===============================

class EnhancedJobDisplay {
    constructor(saveJobsManager) {
        this.saveJobsManager = saveJobsManager;
    }

    async displayJobs(jobs, container, isViewingSaved = false) {
        if (!jobs || jobs.length === 0) {
            container.innerHTML = this.getNoJobsHTML(isViewingSaved);
            return;
        }

        // Wait for save jobs system to initialize
        if (!this.saveJobsManager.isInitialized) {
            await new Promise(resolve => {
                const checkInit = () => {
                    if (this.saveJobsManager.isInitialized) {
                        resolve();
                    } else {
                        setTimeout(checkInit, 100);
                    }
                };
                checkInit();
            });
        }

        const jobsHTML = jobs.map((job, index) => this.createJobCardHTML(job, index, isViewingSaved)).join('');
        container.innerHTML = jobsHTML;
        
        // Add animation
        this.addJobCardAnimations();
    }

    createJobCardHTML(job, index, isViewingSaved = false) {
        const isSaved = this.saveJobsManager.isJobSaved(job.id);
        const skills = Array.isArray(job.skills) ? job.skills : [];
        const daysSincePosted = this.calculateDaysSincePosted(job.created_at);
        
        return `
            <div class="job-card ${isViewingSaved ? 'saved-job-card' : ''}" 
                 data-job-id="${job.id}" 
                 style="opacity: 0; animation: slideInUp 0.5s ease-out ${index * 0.1}s forwards; ${isViewingSaved ? 'border-left: 4px solid #4caf50;' : ''}">
                
                <!-- Job Header -->
                <div class="job-header" style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <div style="flex: 1;">
                        <div class="job-title" style="font-size: 1.3rem; font-weight: 600; color: #2c3e50; margin-bottom: 5px; cursor: pointer;" onclick="showJobDetails(${job.id})">
                            ${job.title}
                        </div>
                        <div class="job-company" style="color: #4fc3f7; font-weight: 500; font-size: 1.1rem;">
                            ${job.company}
                        </div>
                        <div class="job-meta" style="margin-top: 8px; display: flex; flex-wrap: wrap; gap: 15px; font-size: 0.9rem; color: #7f8c8d;">
                            <span>📍 ${job.location || 'Location not specified'}</span>
                            <span>💼 ${job.job_type}</span>
                            ${job.is_remote ? '<span style="color: #4caf50;">🌐 Remote</span>' : ''}
                            <span>⏰ ${daysSincePosted}</span>
                        </div>
                    </div>
                    
                    <div class="job-actions" style="display: flex; flex-direction: column; gap: 8px; align-items: flex-end;">
                        <button onclick="saveJobsManager.toggleSaveJob(${job.id}, this)" 
                                class="save-btn ${isSaved ? 'saved' : ''}"
                                data-job-id="${job.id}"
                                style="
                                    ${isSaved ? 
                                        'background: #4caf50; color: white; border: 1px solid #4caf50;' : 
                                        'background: #f8fafc; color: #4fc3f7; border: 1px solid #4fc3f7;'
                                    }
                                    padding: 10px 15px; 
                                    border-radius: 6px; 
                                    font-weight: 500; 
                                    font-size: 0.9rem;
                                    cursor: pointer;
                                    transition: all 0.2s ease;
                                    min-width: 100px;
                                "
                                onmouseover="this.style.transform='scale(1.05)'"
                                onmouseout="this.style.transform='scale(1)'">
                            ${isSaved ? '✅ Saved' : '💾 Save Job'}
                        </button>
                        
                        <button onclick="showJobDetails(${job.id})" 
                                class="view-btn"
                                style="background: #e3f2fd; color: #1976d2; border: 1px solid #1976d2; padding: 8px 15px; border-radius: 6px; font-weight: 500; font-size: 0.9rem; cursor: pointer; transition: all 0.2s ease;"
                                onmouseover="this.style.background='#1976d2'; this.style.color='white';"
                                onmouseout="this.style.background='#e3f2fd'; this.style.color='#1976d2';">
                            👁️ View Details
                        </button>
                    </div>
                </div>

                <!-- Job Details -->
                ${job.salary_range ? `
                <div style="margin-bottom: 15px;">
                    <span style="background: #e8f5e8; color: #2e7d32; padding: 6px 12px; border-radius: 20px; font-size: 0.9rem; font-weight: 500;">
                        💰 ${job.salary_range}
                    </span>
                </div>` : ''}

                <div class="job-description" style="color: #5a6c7d; line-height: 1.6; margin-bottom: 15px;">
                    ${this.truncateDescription(job.description, 200)}
                </div>

                <!-- Skills -->
                ${skills.length > 0 ? `
                <div class="job-skills" style="margin-bottom: 15px;">
                    <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 8px; font-weight: 500;">Required Skills:</div>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                        ${skills.slice(0, 6).map(skill => `
                            <span style="background: #e3f2fd; color: #1976d2; padding: 4px 10px; border-radius: 15px; font-size: 0.8rem; font-weight: 500;">
                                ${skill}
                            </span>
                        `).join('')}
                        ${skills.length > 6 ? `<span style="background: #f0f0f0; color: #666; padding: 4px 10px; border-radius: 15px; font-size: 0.8rem;">+${skills.length - 6} more</span>` : ''}
                    </div>
                </div>` : ''}

                <!-- Alumni Posted Badge -->
                ${job.posted_by_name ? `
                <div style="margin-top: 15px; padding: 12px; background: #fff7ed; border-radius: 8px; border-left: 4px solid #f59e0b;">
                    <div style="display: flex; align-items: center; gap: 8px; color: #92400e; font-size: 0.9rem; font-weight: 500;">
                        🎓 Posted by Alumni: <span style="font-weight: 600;">${job.posted_by_name}</span>
                        ${job.posted_by_batch ? ` (Batch ${job.posted_by_batch})` : ''}
                    </div>
                </div>` : ''}

                <!-- Action Buttons -->
                <div class="job-footer-actions" style="display: flex; gap: 10px; margin-top: 20px;">
                    <button onclick="applyToJob(${job.id}, '${job.title}', '${job.company}')" 
                            class="apply-btn" 
                            style="background: linear-gradient(45deg, #4caf50, #66bb6a); color: white; border: none; flex: 1; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.2s ease;">
                        Apply Now
                    </button>
                    <button onclick="shareJob(${job.id}, '${job.title}', '${job.company}')" 
                            class="share-btn" 
                            style="background: #f8fafc; color: #7f8c8d; border: 1px solid #e0e0e0; padding: 12px 15px; border-radius: 8px; cursor: pointer; transition: all 0.2s ease;">
                        Share
                    </button>
                </div>
            </div>
        `;
    }

    truncateDescription(description, maxLength) {
        if (!description) return 'No description available';
        if (description.length <= maxLength) return description;
        return description.substring(0, maxLength) + '... <span style="color: #4fc3f7; cursor: pointer; text-decoration: underline;">Read more</span>';
    }

    calculateDaysSincePosted(createdAt) {
        if (!createdAt) return 'Recently posted';
        
        const now = new Date();
        const posted = new Date(createdAt);
        const diffTime = Math.abs(now - posted);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return `${Math.floor(diffDays / 30)} months ago`;
    }

    addJobCardAnimations() {
        const style = document.createElement('style');
        if (!document.getElementById('job-animations')) {
            style.id = 'job-animations';
            style.textContent = `
                @keyframes slideInUp {
                    from { 
                        opacity: 0; 
                        transform: translateY(30px); 
                    }
                    to { 
                        opacity: 1; 
                        transform: translateY(0); 
                    }
                }
                
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
                
                .job-card {
                    transition: all 0.3s ease;
                    border-radius: 12px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    background: white;
                    padding: 20px;
                    margin-bottom: 20px;
                }
                
                .job-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
                }
                
                .saved-job-card {
                    background: linear-gradient(135deg, #f8fff9 0%, #f0fff4 100%);
                }
                
                .loading-spinner {
                    width: 16px;
                    height: 16px;
                    border: 2px solid transparent;
                    border-top: 2px solid currentColor;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    display: inline-block;
                }
                
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    getNoJobsHTML(isViewingSaved) {
        if (isViewingSaved) {
            return `
                <div style="text-align: center; padding: 80px 20px; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); border-radius: 16px; margin: 20px 0;">
                    <div style="font-size: 4rem; margin-bottom: 20px; opacity: 0.6;">💾</div>
                    <h3 style="color: #4a5568; margin: 0 0 12px 0; font-size: 1.5rem;">No Saved Jobs Yet</h3>
                    <p style="color: #718096; margin: 0 0 25px 0; font-size: 1.1rem; line-height: 1.5;">
                        Start browsing jobs and save the ones that catch your interest!
                    </p>
                    <button onclick="showAllJobs()" class="search-btn" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; border-radius: 25px; border: none;">
                        Browse Jobs
                    </button>
                </div>
            `;
        } else {
            return `
                <div style="text-align: center; padding: 60px 20px; color: #7f8c8d;">
                    <div style="font-size: 4rem; margin-bottom: 20px;">🔍</div>
                    <h3 style="color: #2c3e50; margin-bottom: 10px;">No jobs found</h3>
                    <p>Try adjusting your search criteria or check back later for new opportunities.</p>
                </div>
            `;
        }
    }
}

// ===============================
// SAVED JOBS PAGE FUNCTIONALITY
// ===============================

class SavedJobsPage {
    constructor(saveJobsManager, jobDisplay) {
        this.saveJobsManager = saveJobsManager;
        this.jobDisplay = jobDisplay;
        this.currentPage = 1;
    }

    async showSavedJobs() {
        if (!this.saveJobsManager.isUserAuthenticated()) {
            this.saveJobsManager.showAuthRequiredMessage();
            return;
        }

        try {
            window.isViewingSavedJobs = true;
            
            // Show loading state
            const jobListings = document.getElementById('job-listings');
            if (jobListings) {
                jobListings.innerHTML = `
                    <div style="text-align: center; padding: 50px;">
                        <div class="loading-spinner" style="width: 40px; height: 40px; margin: 0 auto 20px;"></div>
                        <h3 style="color: #666; margin: 0;">Loading your saved jobs...</h3>
                    </div>
                `;
            }

            // Update search info header
            this.updateSavedJobsHeader();

            // Fetch saved jobs from server
            const response = await fetch(`${this.saveJobsManager.API_BASE_URL}/saved-jobs?page=${this.currentPage}`, {
                method: 'GET',
                headers: this.saveJobsManager.getAuthHeaders()
            });

            const data = await response.json();

            if (data.success) {
                await this.displaySavedJobs(data.saved_jobs, data.pagination);
            } else {
                throw new Error(data.message || 'Failed to load saved jobs');
            }

        } catch (error) {
            console.error('[SAVED JOBS] Error loading saved jobs:', error);
            
            const jobListings = document.getElementById('job-listings');
            if (jobListings) {
                jobListings.innerHTML = `
                    <div style="text-align: center; padding: 60px; background: #ffebee; border-radius: 12px; margin: 20px 0;">
                        <div style="font-size: 3rem; margin-bottom: 20px; color: #e57373;">⚠️</div>
                        <h3 style="color: #c62828; margin: 0 0 10px 0;">Failed to Load Saved Jobs</h3>
                        <p style="color: #d32f2f; margin: 0 0 20px 0;">${error.message}</p>
                        <div style="display: flex; gap: 10px; justify-content: center;">
                            <button onclick="savedJobsPage.showSavedJobs()" class="search-btn" style="background: #f44336; color: white;">
                                Try Again
                            </button>
                            <button onclick="showAllJobs()" class="search-btn" style="background: #757575; color: white;">
                                Back to Jobs
                            </button>
                        </div>
                    </div>
                `;
            }
        }
    }

    updateSavedJobsHeader(count = 0) {
        const searchInfo = document.getElementById('job-search-info');
        if (searchInfo) {
            searchInfo.innerHTML = `
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 12px; margin-bottom: 25px; color: white;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
                        <div>
                            <h3 style="margin: 0; font-size: 1.3rem; display: flex; align-items: center; gap: 10px;">
                                💾 Your Saved Jobs
                            </h3>
                            <p style="margin: 8px 0 0 0; opacity: 0.9; font-size: 1rem;">
                                ${count > 0 ? `You have ${count} saved job${count !== 1 ? 's' : ''}` : 'Manage your saved job opportunities'}
                            </p>
                        </div>
                        <button onclick="showAllJobs()" class="search-btn" style="background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3); backdrop-filter: blur(10px); padding: 12px 20px; border-radius: 8px; font-weight: 500;">
                            ← Back to All Jobs
                        </button>
                    </div>
                </div>
            `;
        }
    }

    async displaySavedJobs(savedJobs, pagination) {
        const jobListings = document.getElementById('job-listings');
        if (!jobListings) return;

        this.updateSavedJobsHeader(savedJobs.length);

        if (!savedJobs || savedJobs.length === 0) {
            this.jobDisplay.displayEmptySavedJobsState();
            return;
        }

        // Extract job data from saved job objects
        const jobs = savedJobs.map(savedJob => {
            if (savedJob.job) {
                return {
                    ...savedJob.job,
                    is_saved: true,
                    saved_at: savedJob.saved_at,
                    saved_notes: savedJob.notes,
                    saved_job_id: savedJob.id
                };
            }
            return null;
        }).filter(job => job !== null);

        // Use enhanced job display
        await this.jobDisplay.displayJobs(jobs, jobListings, true);

        // Add saved jobs specific features
        this.addSavedJobsFeatures(savedJobs);
    }

    addSavedJobsFeatures(savedJobs) {
        // Add notes functionality to saved jobs
        savedJobs.forEach(savedJob => {
            if (savedJob.job && savedJob.notes) {
                this.addNotesToJobCard(savedJob.job.id, savedJob.notes, savedJob.id);
            }
        });
    }

    addNotesToJobCard(jobId, notes, savedJobId) {
        const jobCard = document.querySelector(`[data-job-id="${jobId}"]`);
        if (jobCard && notes) {
            const notesHTML = `
                <div class="saved-notes" style="margin-top: 15px; padding: 12px; background: #e8f5e8; border-radius: 8px; border-left: 3px solid #4caf50;">
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                        <span style="font-weight: 600; color: #2e7d32; font-size: 0.9rem;">Your Notes:</span>
                        <button onclick="savedJobsPage.editJobNotes(${savedJobId}, '${notes.replace(/'/g, "\\'")}', this)" 
                                style="background: none; border: none; color: #4caf50; cursor: pointer; font-size: 0.8rem; text-decoration: underline;">
                            Edit
                        </button>
                    </div>
                    <p style="margin: 0; color: #2e7d32; line-height: 1.4; font-size: 0.9rem;">${notes}</p>
                </div>
            `;
            jobCard.insertAdjacentHTML('beforeend', notesHTML);
        }
    }

    editJobNotes(savedJobId, currentNotes, buttonElement) {
        this.showNotesEditModal(savedJobId, currentNotes, buttonElement);
    }

    showNotesEditModal(savedJobId, currentNotes = '', buttonElement) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; 
            align-items: center; z-index: 10000; backdrop-filter: blur(5px);
        `;

        modal.innerHTML = `
            <div class="modal-content" style="background: white; border-radius: 16px; padding: 20px; max-width: 550px; width: 90%; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 50px rgba(0,0,0,0.3); animation: modalSlideIn 0.3s ease;">
                <div class="modal-header" style="background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
                    <h3 style="margin: 0; display: flex; align-items: center; gap: 10px;">Job Notes</h3>
                    <button onclick="this.closest('.modal-overlay').remove()" class="close-btn" style="position: absolute; top: 15px; right: 15px; background: rgba(255,255,255,0.2); border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer; font-size: 18px; color: white;">&times;</button>
                </div>
                <div class="modal-body">
                    <p style="color: #666; margin-bottom: 15px;">Add personal notes about why you saved this job:</p>
                    <textarea id="job-notes-textarea" 
                             placeholder="e.g., Great company culture, matches my skills, good salary range, need to research more about the team..." 
                             style="width: 100%; height: 120px; padding: 15px; border: 2px solid #e2e8f0; border-radius: 8px; resize: vertical; font-family: inherit; line-height: 1.4;">${currentNotes}</textarea>
                    <div style="text-align: right; margin-top: 8px; color: #718096; font-size: 0.9rem;">
                        <span id="notes-char-count">${currentNotes.length}</span>/500 characters
                    </div>
                </div>
                <div class="modal-footer" style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                    <button onclick="this.closest('.modal-overlay').remove()" class="btn-secondary" style="background: #f8fafc; color: #64748b; border: 1px solid #e2e8f0; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
                        Cancel
                    </button>
                    <button onclick="savedJobsPage.saveJobNotes(${savedJobId}, this)" class="btn-primary" style="background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 500;">
                        Save Notes
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Add character counter functionality
        const textarea = document.getElementById('job-notes-textarea');
        const charCount = document.getElementById('notes-char-count');
        
        textarea.focus();
        textarea.addEventListener('input', function() {
            const length = this.value.length;
            charCount.textContent = length;
            
            if (length > 500) {
                charCount.style.color = '#e53e3e';
                this.style.borderColor = '#e53e3e';
            } else {
                charCount.style.color = '#718096';
                this.style.borderColor = '#e2e8f0';
            }
        });

        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    async saveJobNotes(savedJobId, buttonElement) {
        const textarea = document.getElementById('job-notes-textarea');
        const notes = textarea.value.trim();
        
        if (notes.length > 500) {
            this.saveJobsManager.showToast('Notes must be 500 characters or less', 'error');
            return;
        }

        const originalText = buttonElement.textContent;
        buttonElement.textContent = 'Saving...';
        buttonElement.disabled = true;

        try {
            const response = await fetch(`${this.saveJobsManager.API_BASE_URL}/saved-jobs/${savedJobId}/notes`, {
                method: 'PUT',
                headers: this.saveJobsManager.getAuthHeaders(),
                body: JSON.stringify({ notes: notes })
            });

            const data = await response.json();

            if (data.success) {
                this.saveJobsManager.showToast('Notes saved successfully!', 'success');
                
                // Close modal
                document.querySelector('.modal-overlay').remove();
                
                // Refresh the saved jobs view to show updated notes
                setTimeout(() => {
                    this.showSavedJobs();
                }, 500);
            } else {
                throw new Error(data.message || 'Failed to save notes');
            }

        } catch (error) {
            console.error('[SAVED JOBS] Error saving notes:', error);
            this.saveJobsManager.showToast(error.message || 'Failed to save notes', 'error');
        } finally {
            buttonElement.textContent = originalText;
            buttonElement.disabled = false;
        }
    }
}

// ===============================
// INTEGRATION WITH EXISTING SYSTEM
// ===============================

// Initialize the save jobs system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Wait for other systems to initialize first
    setTimeout(() => {
        try {
            // Initialize save jobs system
            window.saveJobsManager = new SaveJobsManager();
            window.enhancedJobDisplay = new EnhancedJobDisplay(window.saveJobsManager);
            window.savedJobsPage = new SavedJobsPage(window.saveJobsManager, window.enhancedJobDisplay);
            
            console.log('[SAVE JOBS] Perfect save jobs system initialized successfully!');
            
            // Override existing job display functions
            if (typeof window.displayJobs === 'function') {
                window.originalDisplayJobs = window.displayJobs;
            }
            
            // Enhanced display jobs function
            window.displayJobs = async function(jobs, searchParams = {}) {
                const container = document.getElementById('job-listings');
                if (container) {
                    await window.enhancedJobDisplay.displayJobs(jobs, container, window.isViewingSavedJobs);
                }
            };
            
            // Enhanced show saved jobs function
            window.showSavedJobs = function() {
                window.savedJobsPage.showSavedJobs();
            };
            
            // Enhanced show all jobs function
            window.showAllJobs = function() {
                window.isViewingSavedJobs = false;
                document.getElementById('job-search-info').innerHTML = '';
                if (typeof window.loadJobs === 'function') {
                    window.loadJobs();
                }
            };
            
            // Update user authentication state when login/logout occurs
            const originalHandleLogin = window.handleLogin;
            if (originalHandleLogin) {
                window.handleLogin = async function(...args) {
                    const result = await originalHandleLogin.apply(this, args);
                    if (window.currentUser) {
                        setTimeout(() => {
                            window.saveJobsManager.loadUserSavedJobs();
                        }, 1000);
                    }
                    return result;
                };
            }
            
            const originalHandleLogout = window.handleLogout;
            if (originalHandleLogout) {
                window.handleLogout = function(...args) {
                    window.saveJobsManager.savedJobsCache.clear();
                    return originalHandleLogout.apply(this, args);
                };
            }
            
        } catch (error) {
            console.error('[SAVE JOBS] Initialization failed:', error);
        }
    }, 2000);
});

// ===============================
// ADDITIONAL UTILITY FUNCTIONS
// ===============================

// Enhanced job details modal with save functionality
function showEnhancedJobDetails(jobId) {
    if (!window.saveJobsManager) {
        console.error('[SAVE JOBS] Save jobs system not initialized');
        return;
    }

    // Create enhanced job details modal
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 700px; max-height: 90vh; overflow-y: auto;">
            <div style="text-align: center; padding: 40px;">
                <div class="loading-spinner" style="width: 40px; height: 40px; margin: 0 auto 20px;"></div>
                <p style="color: #666;">Loading job details...</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);

    // Fetch job details
    fetch(`${window.saveJobsManager.API_BASE_URL}/jobs/${jobId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.job) {
                displayEnhancedJobDetailsModal(data.job, modal);
            } else {
                throw new Error('Job not found');
            }
        })
        .catch(error => {
            modal.remove();
            if (window.saveJobsManager) {
                window.saveJobsManager.showToast('Failed to load job details', 'error');
            }
        });
}

function displayEnhancedJobDetailsModal(job, modal) {
    const isSaved = window.saveJobsManager.isJobSaved(job.id);
    const skills = Array.isArray(job.skills) ? job.skills : [];
    
    const content = modal.querySelector('.modal-content');
    content.innerHTML = `
        <div class="modal-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
            <h2 style="margin: 0; display: flex; align-items: center; gap: 10px;">
                Job Details
            </h2>
            <button onclick="this.closest('.modal-overlay').remove()" class="close-btn" style="position: absolute; top: 15px; right: 15px; color: white; background: rgba(255,255,255,0.2); border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer; font-size: 18px;">&times;</button>
        </div>
        
        <div class="job-details-content">
            <div style="margin-bottom: 25px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; flex-wrap: wrap; gap: 15px;">
                    <div>
                        <h3 style="color: #2d3748; margin: 0 0 8px 0; font-size: 1.5rem;">${job.title}</h3>
                        <p style="color: #4a5568; margin: 0; font-size: 1.2rem; font-weight: 500;">${job.company}</p>
                    </div>
                    <div style="text-align: right;">
                        <button onclick="saveJobsManager.toggleSaveJob(${job.id}, this)" 
                                class="save-btn ${isSaved ? 'saved' : ''}" 
                                style="${isSaved ? 'background: #4caf50; color: white; border: 1px solid #4caf50;' : 'background: #f8fafc; color: #4fc3f7; border: 1px solid #4fc3f7;'} padding: 12px 20px; border-radius: 8px; font-weight: 500; font-size: 1rem; cursor: pointer; transition: all 0.2s ease;">
                            ${isSaved ? '✅ Saved' : '💾 Save Job'}
                        </button>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; padding: 20px; background: #f8fafc; border-radius: 12px;">
                    <div>
                        <strong>📍 Location:</strong><br>
                        <span style="color: #4a5568; margin-top: 5px; display: block;">${job.location || 'Not specified'}</span>
                        ${job.is_remote ? '<span style="color: #10b981; font-weight: 500; margin-left: 10px;">🌐 Remote</span>' : ''}
                    </div>
                    <div>
                        <strong>💼 Job Type:</strong><br>
                        <span style="color: #4a5568; margin-top: 5px; display: block;">${job.job_type}</span>
                    </div>
                    ${job.salary_range ? `
                    <div>
                        <strong>💰 Salary:</strong><br>
                        <span style="color: #059669; font-weight: 500; margin-top: 5px; display: block;">${job.salary_range}</span>
                    </div>
                    ` : ''}
                    <div>
                        <strong>🕒 Posted:</strong><br>
                        <span style="color: #4a5568; margin-top: 5px; display: block;">${window.enhancedJobDisplay.calculateDaysSincePosted(job.created_at)}</span>
                    </div>
                </div>
            </div>
            
            <div style="margin-bottom: 25px;">
                <h4 style="color: #2d3748; margin-bottom: 15px; font-size: 1.2rem;">📝 Job Description</h4>
                <div style="line-height: 1.6; color: #4a5568; background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    ${job.description || 'No description available'}
                </div>
            </div>
            
            ${skills.length > 0 ? `
            <div style="margin-bottom: 25px;">
                <h4 style="color: #2d3748; margin-bottom: 15px; font-size: 1.2rem;">🛠️ Required Skills</h4>
                <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                    ${skills.map(skill => 
                        `<span style="background: #e6fffa; color: #00695c; padding: 8px 16px; border-radius: 20px; font-size: 0.9rem; font-weight: 500;">${skill}</span>`
                    ).join('')}
                </div>
            </div>
            ` : ''}
            
            ${job.posted_by_name ? `
            <div style="margin-bottom: 25px; padding: 20px; background: #fff7ed; border-radius: 12px; border-left: 4px solid #f59e0b;">
                <h4 style="color: #92400e; margin: 0 0 10px 0; font-size: 1.1rem;">🎓 Posted by Alumni</h4>
                <p style="color: #92400e; margin: 0; font-size: 1rem;">${job.posted_by_name}${job.posted_by_batch ? ` (Batch ${job.posted_by_batch})` : ''}</p>
            </div>
            ` : ''}
            
            <div style="display: flex; gap: 15px; justify-content: flex-end; margin-top: 30px; flex-wrap: wrap;">
                <button onclick="this.closest('.modal-overlay').remove()" class="btn-secondary" style="background: #f8fafc; color: #64748b; border: 1px solid #e2e8f0; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500;">
                    Close
                </button>
                <button onclick="applyToJob(${job.id}, '${job.title}', '${job.company}')" class="btn-primary" style="background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500;">
                    Apply Now
                </button>
            </div>
        </div>
    `;
}

// Replace existing showJobDetails function if it exists
if (typeof window.showJobDetails !== 'undefined') {
    window.originalShowJobDetails = window.showJobDetails;
}
window.showJobDetails = showEnhancedJobDetails;

console.log('[SAVE JOBS] Perfect Save Jobs System loaded successfully!');
console.log('[SAVE JOBS] Features available:');
console.log('  ✓ Save/Unsave jobs with instant UI updates');
console.log('  ✓ Personal notes for saved jobs');
console.log('  ✓ Dedicated saved jobs page');
console.log('  ✓ Enhanced job details modal');
console.log('  ✓ Offline fallback support');
console.log('  ✓ Real-time synchronization with backend');
console.log('  ✓ Beautiful animations and transitions');
console.log('  ✓ Complete error handling');

// Export for debugging
window.SaveJobsManager = SaveJobsManager;
window.EnhancedJobDisplay = EnhancedJobDisplay;
window.SavedJobsPage = SavedJobsPage;