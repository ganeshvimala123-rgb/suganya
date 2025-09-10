// js/complete-dashboard-integration.js - Complete Dashboard Integration with Save Jobs Feature
class DashboardManager {
    constructor() {
        this.user = null;
        this.dashboardStats = null;
        this.isLoggedIn = false;
        this.currentSection = 'dashboard';
        
        this.init();
    }

    init() {
        this.loadUserSession();
        this.setupEventListeners();
        
        if (this.isLoggedIn) {
            this.showDashboard();
            this.loadDashboardData();
        } else {
            this.showLandingPage();
        }
    }

    loadUserSession() {
        try {
            const token = localStorage.getItem('authToken');
            const userDataString = localStorage.getItem('currentUser');
            
            if (token && userDataString) {
                this.user = JSON.parse(userDataString);
                this.isLoggedIn = true;
                console.log('User session loaded:', this.user.username);
            }
        } catch (error) {
            console.error('Error loading user session:', error);
            this.clearSession();
        }
    }

    setupEventListeners() {
        // Add saved jobs button to navigation if not present
        this.addSavedJobsToNavigation();
        
        // Listen for login/logout events
        document.addEventListener('userLoggedIn', (event) => {
            this.user = event.detail.user;
            this.isLoggedIn = true;
            this.showDashboard();
            this.loadDashboardData();
        });

        document.addEventListener('userLoggedOut', () => {
            this.clearSession();
            this.showLandingPage();
        });

        // Dashboard navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-section]')) {
                e.preventDefault();
                const section = e.target.dataset.section;
                this.showSection(section);
            }
        });
    }

    addSavedJobsToNavigation() {
        const sidebar = document.querySelector('.sidebar-menu');
        if (sidebar && !document.getElementById('saved-jobs-nav')) {
            const savedJobsItem = document.createElement('li');
            savedJobsItem.innerHTML = `
                <a href="#" id="saved-jobs-nav" data-section="saved-jobs">
                    <span class="icon">💾</span>
                    Saved Jobs
                    <span class="saved-jobs-count badge" id="nav-saved-count">0</span>
                </a>
            `;
            
            // Insert after Job Portal
            const jobPortalItem = sidebar.querySelector('a[onclick*="jobs"]')?.parentElement;
            if (jobPortalItem && jobPortalItem.nextSibling) {
                sidebar.insertBefore(savedJobsItem, jobPortalItem.nextSibling);
            } else {
                sidebar.appendChild(savedJobsItem);
            }
        }
    }

    async loadDashboardData() {
        if (!this.isLoggedIn) return;

        try {
            // Load dashboard statistics
            await this.loadDashboardStats();
            
            // Update user info display
            this.updateUserDisplay();
            
            // Load recent activities
            await this.loadRecentActivities();
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNotification('Error loading dashboard data', 'error');
        }
    }

    async loadDashboardStats() {
        try {
            const response = await fetch('/api/dashboard/stats', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.dashboardStats = data.stats;
                this.updateDashboardStats();
            }
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }

    updateDashboardStats() {
        if (!this.dashboardStats) return;

        // Update saved jobs count in navigation
        const navCountElement = document.getElementById('nav-saved-count');
        if (navCountElement) {
            navCountElement.textContent = this.dashboardStats.saved_jobs || 0;
            navCountElement.style.display = this.dashboardStats.saved_jobs > 0 ? 'inline' : 'none';
        }

        // Update dashboard cards
        const statsElements = {
            'saved-jobs-count': this.dashboardStats.saved_jobs,
            'recent-jobs-count': this.dashboardStats.recent_jobs,
            'local-jobs-count': this.dashboardStats.local_jobs,
            'alumni-jobs-count': this.dashboardStats.alumni_jobs,
            'total-jobs-count': this.dashboardStats.total_active_jobs
        };

        Object.entries(statsElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value || 0;
            }
        });

        // Update dashboard overview cards
        this.updateDashboardOverview();
    }

    updateDashboardOverview() {
        const dashboardSection = document.getElementById('dashboard-section');
        if (!dashboardSection || !this.dashboardStats) return;

        const overviewHTML = `
            <div class="dashboard-grid">
                <!-- Saved Jobs Card -->
                <div class="dashboard-card saved-jobs-card">
                    <div class="card-header">
                        <div class="card-icon">💾</div>
                        <div>
                            <div class="card-title">Saved Jobs</div>
                            <div class="card-subtitle">Jobs you've bookmarked</div>
                        </div>
                    </div>
                    <div class="card-content">
                        <div class="stat-number">${this.dashboardStats.saved_jobs || 0}</div>
                        <div class="card-actions">
                            <button onclick="dashboardManager.showSavedJobs()" class="card-action-btn">
                                View All Saved Jobs
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Quick Stats Card -->
                <div class="dashboard-card">
                    <div class="card-header">
                        <div class="card-icon">📊</div>
                        <div>
                            <div class="card-title">Job Market Overview</div>
                            <div class="card-subtitle">Current opportunities</div>
                        </div>
                    </div>
                    <div class="card-content">
                        <div class="stats-grid">
                            <div class="stat-item">
                                <span class="stat-value">${this.dashboardStats.total_active_jobs || 0}</span>
                                <span class="stat-label">Total Jobs</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value">${this.dashboardStats.recent_jobs || 0}</span>
                                <span class="stat-label">This Week</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value">${this.dashboardStats.local_jobs || 0}</span>
                                <span class="stat-label">Near You</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value">${this.dashboardStats.alumni_jobs || 0}</span>
                                <span class="stat-label">By Alumni</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Quick Actions Card -->
                <div class="dashboard-card">
                    <div class="card-header">
                        <div class="card-icon">⚡</div>
                        <div>
                            <div class="card-title">Quick Actions</div>
                            <div class="card-subtitle">Common tasks</div>
                        </div>
                    </div>
                    <div class="card-content">
                        <div class="quick-actions">
                            <button onclick="dashboardManager.showSection('jobs')" class="quick-action-btn">
                                🔍 Browse Jobs
                            </button>
                            <button onclick="dashboardManager.showSavedJobs()" class="quick-action-btn">
                                💾 Saved Jobs
                            </button>
                            <button onclick="showPostJobModal()" class="quick-action-btn">
                                📝 Post Job
                            </button>
                            <button onclick="dashboardManager.showSection('profile')" class="quick-action-btn">
                                👤 Update Profile
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Recent Activity Card -->
                <div class="dashboard-card">
                    <div class="card-header">
                        <div class="card-icon">📈</div>
                        <div>
                            <div class="card-title">Recent Activity</div>
                            <div class="card-subtitle">Your latest actions</div>
                        </div>
                    </div>
                    <div class="card-content" id="recent-activity-content">
                        <div class="loading-placeholder">Loading recent activity...</div>
                    </div>
                </div>
            </div>
        `;

        dashboardSection.innerHTML = overviewHTML;
    }

    async loadRecentActivities() {
        try {
            const recentActivityElement = document.getElementById('recent-activity-content');
            if (!recentActivityElement) return;

            // Load recent saved jobs as activity
            const response = await fetch('/api/saved-jobs?limit=5', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.renderRecentActivity(data.saved_jobs || []);
            } else {
                recentActivityElement.innerHTML = '<div class="no-activity">No recent activity</div>';
            }
        } catch (error) {
            console.error('Error loading recent activities:', error);
            const recentActivityElement = document.getElementById('recent-activity-content');
            if (recentActivityElement) {
                recentActivityElement.innerHTML = '<div class="error-message">Failed to load recent activity</div>';
            }
        }
    }

    renderRecentActivity(savedJobs) {
        const recentActivityElement = document.getElementById('recent-activity-content');
        if (!recentActivityElement) return;

        if (savedJobs.length === 0) {
            recentActivityElement.innerHTML = `
                <div class="no-activity">
                    <div class="empty-state-small">
                        <div class="empty-icon">📱</div>
                        <p>No recent activity</p>
                        <small>Start browsing jobs to see your activity here</small>
                    </div>
                </div>
            `;
            return;
        }

        const activitiesHTML = savedJobs.map(savedJob => {
            if (!savedJob.job) return '';
            
            return `
                <div class="activity-item" onclick="dashboardManager.viewJobDetails(${savedJob.job.id})">
                    <div class="activity-icon">💾</div>
                    <div class="activity-content">
                        <div class="activity-title">Saved "${savedJob.job.title}"</div>
                        <div class="activity-details">${savedJob.job.company} • ${savedJob.days_since_saved || 'recently'}</div>
                    </div>
                </div>
            `;
        }).join('');

        recentActivityElement.innerHTML = `
            <div class="activity-list">
                ${activitiesHTML}
            </div>
        `;
    }

    updateUserDisplay() {
        if (!this.user) return;

        // Update user info in header
        const userNameElement = document.getElementById('user-name');
        const userPositionElement = document.getElementById('user-position');
        const userAvatarElement = document.getElementById('user-avatar');
        const welcomeElement = document.getElementById('dashboard-welcome');

        if (userNameElement) {
            userNameElement.textContent = this.user.full_name || this.user.username;
        }
        
        if (userPositionElement) {
            userPositionElement.textContent = `${this.user.position} at ${this.user.company}`;
        }
        
        if (userAvatarElement) {
            const initials = this.getInitials(this.user.full_name || this.user.username);
            userAvatarElement.textContent = initials;
        }
        
        if (welcomeElement) {
            const firstName = this.user.full_name ? this.user.full_name.split(' ')[0] : this.user.username;
            welcomeElement.textContent = `Welcome back, ${firstName}!`;
        }
    }

    getInitials(name) {
        return name
            .split(' ')
            .map(word => word.charAt(0))
            .slice(0, 2)
            .join('')
            .toUpperCase();
    }

    showDashboard() {
        const heroSection = document.getElementById('hero-section');
        const dashboardContainer = document.getElementById('dashboard-container');
        
        if (heroSection) heroSection.style.display = 'none';
        if (dashboardContainer) dashboardContainer.style.display = 'flex';
        
        // Initialize job portal if on jobs section
        if (window.jobPortal) {
            window.jobPortal.loadUserInfo();
            window.jobPortal.loadSavedJobsIds();
        }
    }

    showLandingPage() {
        const heroSection = document.getElementById('hero-section');
        const dashboardContainer = document.getElementById('dashboard-container');
        
        if (heroSection) heroSection.style.display = 'block';
        if (dashboardContainer) dashboardContainer.style.display = 'none';
    }

    showSection(sectionName) {
        this.currentSection = sectionName;
        
        // Hide all sections
        document.querySelectorAll('[id$="-section"]').forEach(section => {
            section.classList.add('hidden');
        });

        // Show target section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.remove('hidden');
        }

        // Update navigation
        document.querySelectorAll('.sidebar-menu a').forEach(link => {
            link.classList.remove('active');
        });

        const activeLink = document.querySelector(`[data-section="${sectionName}"], [onclick*="${sectionName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    loadSectionData(sectionName) {
        switch (sectionName) {
            case 'jobs':
                if (window.jobPortal) {
                    window.jobPortal.loadJobs();
                }
                break;
            case 'saved-jobs':
                this.showSavedJobsSection();
                break;
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'profile':
                this.loadProfile();
                break;
        }
    }

    async showSavedJobs() {
        if (!this.isLoggedIn) {
            this.showNotification('Please login to view saved jobs', 'warning');
            return;
        }

        // Show saved jobs section
        this.showSection('saved-jobs');
    }

    async showSavedJobsSection() {
        const savedJobsSection = document.getElementById('saved-jobs-section');
        if (!savedJobsSection) {
            // Create saved jobs section if it doesn't exist
            this.createSavedJobsSection();
            return;
        }

        try {
            this.showLoadingState('saved-jobs-content');
            
            const response = await fetch('/api/saved-jobs', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.renderSavedJobsSection(data.saved_jobs || []);
            } else {
                throw new Error('Failed to load saved jobs');
            }
        } catch (error) {
            console.error('Error loading saved jobs:', error);
            this.showNotification('Failed to load saved jobs', 'error');
            this.showErrorState('saved-jobs-content', 'Failed to load saved jobs');
        }
    }

    createSavedJobsSection() {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        const savedJobsHTML = `
            <div id="saved-jobs-section" class="hidden">
                <div class="section-header">
                    <h2>💾 Your Saved Jobs</h2>
                    <p>Jobs you've bookmarked for later</p>
                </div>
                
                <div class="search-container">
                    <div class="search-filters">
                        <input type="text" id="saved-jobs-search" placeholder="Search your saved jobs..." class="search-input">
                        <button onclick="dashboardManager.searchSavedJobs()" class="search-btn">Search</button>
                        <button onclick="dashboardManager.clearSavedJobsSearch()" class="search-btn secondary">Clear</button>
                    </div>
                </div>
                
                <div id="saved-jobs-content">
                    <div class="loading-state">Loading your saved jobs...</div>
                </div>
            </div>
        `;

        mainContent.insertAdjacentHTML('beforeend', savedJobsHTML);
        
        // Add event listener for search input
        const searchInput = document.getElementById('saved-jobs-search');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(() => {
                this.searchSavedJobs();
            }, 500));
        }
        
        this.showSavedJobsSection();
    }

    renderSavedJobsSection(savedJobs) {
        const contentElement = document.getElementById('saved-jobs-content');
        if (!contentElement) return;

        if (savedJobs.length === 0) {
            contentElement.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">💾</div>
                    <h3>No Saved Jobs Yet</h3>
                    <p>Start saving jobs you're interested in to view them here later.</p>
                    <button onclick="dashboardManager.showSection('jobs')" class="btn-primary">Browse Jobs</button>
                </div>
            `;
            return;
        }

        const jobsHTML = savedJobs.map(savedJob => {
            if (!savedJob.job) return '';

            return `
                <div class="saved-job-card" data-job-id="${savedJob.job.id}">
                    <div class="job-card-header">
                        <div class="job-info">
                            <h3 class="job-title" onclick="dashboardManager.viewJobDetails(${savedJob.job.id})">${this.escapeHtml(savedJob.job.title)}</h3>
                            <div class="job-company">${this.escapeHtml(savedJob.job.company)}</div>
                            <div class="job-location">📍 ${this.escapeHtml(savedJob.job.location)}</div>
                        </div>
                        <div class="job-actions">
                            <button onclick="dashboardManager.viewJobDetails(${savedJob.job.id})" class="view-btn">👁️ View</button>
                            <button onclick="dashboardManager.unsaveJob(${savedJob.job.id})" class="unsave-btn">🗑️ Remove</button>
                        </div>
                    </div>
                    
                    <div class="job-meta">
                        <span class="job-type">${this.escapeHtml(savedJob.job.job_type)}</span>
                        ${savedJob.job.salary_range ? `<span class="salary">💰 ${this.escapeHtml(savedJob.job.salary_range)}</span>` : ''}
                        ${savedJob.job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
                        ${savedJob.job.is_alumni_posted ? '<span class="alumni-badge">🎓 Alumni Posted</span>' : ''}
                    </div>
                    
                    ${savedJob.job.skills && savedJob.job.skills.length > 0 ? `
                        <div class="job-skills">
                            ${savedJob.job.skills.slice(0, 5).map(skill => 
                                `<span class="skill-tag">${this.escapeHtml(skill)}</span>`
                            ).join('')}
                            ${savedJob.job.skills.length > 5 ? `<span class="skill-more">+${savedJob.job.skills.length - 5} more</span>` : ''}
                        </div>
                    ` : ''}
                    
                    <div class="saved-info">
                        <div class="saved-date">Saved ${savedJob.days_since_saved || 'recently'}</div>
                        ${savedJob.notes ? `<div class="saved-notes"><strong>Notes:</strong> ${this.escapeHtml(savedJob.notes)}</div>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        contentElement.innerHTML = `
            <div class="saved-jobs-grid">
                ${jobsHTML}
            </div>
        `;
    }

    async viewJobDetails(jobId) {
        if (window.jobPortal) {
            window.jobPortal.viewJobDetails(jobId);
        } else {
            // Fallback to basic job details view
            this.showNotification('Opening job details...', 'info');
        }
    }

    async unsaveJob(jobId) {
        if (!confirm('Are you sure you want to remove this job from your saved jobs?')) {
            return;
        }

        try {
            const response = await fetch(`/api/jobs/${jobId}/unsave`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                // Remove from UI
                const jobCard = document.querySelector(`[data-job-id="${jobId}"]`);
                if (jobCard) {
                    jobCard.style.transition = 'all 0.3s ease';
                    jobCard.style.opacity = '0';
                    jobCard.style.transform = 'translateX(-100px)';
                    
                    setTimeout(() => {
                        jobCard.remove();
                        
                        // Check if no more saved jobs
                        const remainingCards = document.querySelectorAll('.saved-job-card');
                        if (remainingCards.length === 0) {
                            this.renderSavedJobsSection([]);
                        }
                    }, 300);
                }
                
                // Update counts
                this.loadDashboardStats();
                
                this.showNotification('Job removed from saved jobs', 'success');
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to unsave job');
            }
        } catch (error) {
            console.error('Error unsaving job:', error);
            this.showNotification('Failed to remove job: ' + error.message, 'error');
        }
    }

    async searchSavedJobs() {
        const searchInput = document.getElementById('saved-jobs-search');
        const searchTerm = searchInput ? searchInput.value.trim() : '';

        try {
            this.showLoadingState('saved-jobs-content');
            
            const url = searchTerm ? `/api/saved-jobs?search=${encodeURIComponent(searchTerm)}` : '/api/saved-jobs';
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.renderSavedJobsSection(data.saved_jobs || []);
            } else {
                throw new Error('Failed to search saved jobs');
            }
        } catch (error) {
            console.error('Error searching saved jobs:', error);
            this.showNotification('Search failed', 'error');
            this.showErrorState('saved-jobs-content', 'Search failed');
        }
    }

    clearSavedJobsSearch() {
        const searchInput = document.getElementById('saved-jobs-search');
        if (searchInput) {
            searchInput.value = '';
            this.searchSavedJobs();
        }
    }

    async loadProfile() {
        if (!this.isLoggedIn) return;

        try {
            const response = await fetch('/api/profile', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.user = data.user;
                localStorage.setItem('currentUser', JSON.stringify(this.user));
                this.updateUserDisplay();
                this.populateProfileForm();
            }
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    }

    populateProfileForm() {
        if (!this.user) return;

        const fields = [
            'profile-name', 'profile-email', 'profile-batch', 'profile-chapter',
            'profile-position', 'profile-company', 'profile-industry', 'profile-location',
            'profile-bio', 'profile-phone', 'profile-linkedin', 'profile-website', 'profile-experience'
        ];

        fields.forEach(fieldId => {
            const element = document.getElementById(fieldId);
            if (element && this.user) {
                const fieldName = fieldId.replace('profile-', '').replace('-', '_');
                element.value = this.user[fieldName] || '';
            }
        });

        // Update profile completeness display
        this.updateProfileCompleteness();
    }

    updateProfileCompleteness() {
        const completenessBar = document.getElementById('completeness-bar');
        const completenessText = document.getElementById('completeness-text');
        
        if (completenessBar && this.user) {
            const percentage = this.user.profile_completeness || 0;
            completenessBar.style.width = `${percentage}%`;
            
            // Update color based on percentage
            if (percentage >= 80) {
                completenessBar.className = 'completeness-fill high';
            } else if (percentage >= 50) {
                completenessBar.className = 'completeness-fill medium';
            } else {
                completenessBar.className = 'completeness-fill low';
            }
        }
        
        if (completenessText && this.user) {
            completenessText.textContent = `${this.user.profile_completeness || 0}% Complete`;
        }
    }

    // Utility methods
    showLoadingState(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = `
                <div class="loading-state">
                    <div class="loading-spinner"></div>
                    <p>Loading...</p>
                </div>
            `;
        }
    }

    showErrorState(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = `
                <div class="error-state">
                    <div class="error-icon">⚠️</div>
                    <h3>Error</h3>
                    <p>${this.escapeHtml(message)}</p>
                    <button onclick="dashboardManager.${elementId === 'saved-jobs-content' ? 'showSavedJobsSection' : 'loadDashboardData'}()" class="btn-primary">
                        Try Again
                    </button>
                </div>
            `;
        }
    }

    clearSession() {
        this.user = null;
        this.isLoggedIn = false;
        this.dashboardStats = null;
        
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${this.escapeHtml(message)}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    debounce(func, wait) {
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

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize dashboard manager
let dashboardManager;

document.addEventListener('DOMContentLoaded', function() {
    dashboardManager = new DashboardManager();
    window.dashboardManager = dashboardManager;
    
    // Make functions globally available for onclick handlers
    window.showSection = (section) => dashboardManager.showSection(section);
});

// Enhanced CSS for dashboard components
const dashboardStyles = `
    <style id="dashboard-styles">
        .dashboard-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        
        .dashboard-card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
        }
        
        .dashboard-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }
        
        .card-header {
            display: flex;
            align-items: center;
            margin-bottom: 15px;
        }
        
        .card-icon {
            font-size: 2rem;
            margin-right: 15px;
        }
        
        .card-title {
            font-size: 1.2rem;
            font-weight: 600;
            color: #2c3e50;
            margin: 0;
        }
        
        .card-subtitle {
            font-size: 0.9rem;
            color: #7f8c8d;
            margin: 0;
        }
        
        .stat-number {
            font-size: 2.5rem;
            font-weight: bold;
            color: #4fc3f7;
            text-align: center;
            margin: 20px 0;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
        }
        
        .stat-item {
            text-align: center;
            padding: 15px;
            background: #f8fafc;
            border-radius: 8px;
        }
        
        .stat-value {
            display: block;
            font-size: 1.8rem;
            font-weight: bold;
            color: #4fc3f7;
        }
        
        .stat-label {
            font-size: 0.85rem;
            color: #7f8c8d;
            margin-top: 5px;
        }
        
        .quick-actions {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
        }
        
        .quick-action-btn {
            padding: 12px;
            border: 1px solid #e1e5e9;
            border-radius: 8px;
            background: white;
            cursor: pointer;
            transition: all 0.2s;
            font-size: 0.9rem;
        }
        
        .quick-action-btn:hover {
            background: #f8fafc;
            border-color: #4fc3f7;
            transform: translateY(-1px);
        }
        
        .card-action-btn, .btn-primary {
            background: #4fc3f7;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.2s;
        }
        
        .card-action-btn:hover, .btn-primary:hover {
            background: #29b6f6;
        }
        
        .activity-list {
            max-height: 300px;
            overflow-y: auto;
        }
        
        .activity-item {
            display: flex;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #f0f0f0;
            cursor: pointer;
            transition: all 0.2s;
        }
        
        .activity-item:hover {
            background: #f8fafc;
            margin: 0 -10px;
            padding-left: 10px;
            padding-right: 10px;
            border-radius: 6px;
        }
        
        .activity-icon {
            font-size: 1.2rem;
            margin-right: 12px;
            flex-shrink: 0;
        }
        
        .activity-title {
            font-weight: 500;
            color: #2c3e50;
            margin-bottom: 4px;
        }
        
        .activity-details {
            font-size: 0.85rem;
            color: #7f8c8d;
        }
        
        .saved-jobs-grid {
            display: grid;
            gap: 15px;
        }
        
        .saved-job-card {
            background: white;
            border: 1px solid #e1e5e9;
            border-radius: 12px;
            padding: 20px;
            transition: all 0.3s ease;
        }
        
        .saved-job-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }
        
        .job-card-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 15px;
        }
        
        .job-title {
            color: #2c3e50;
            cursor: pointer;
            margin: 0 0 8px 0;
            font-size: 1.1rem;
        }
        
        .job-title:hover {
            color: #4fc3f7;
        }
        
        .job-company {
            color: #4fc3f7;
            font-weight: 500;
            margin-bottom: 5px;
        }
        
        .job-location {
            color: #7f8c8d;
            font-size: 0.9rem;
        }
        
        .job-actions {
            display: flex;
            gap: 8px;
        }
        
        .view-btn, .unsave-btn {
            padding: 8px 12px;
            border: 1px solid #ddd;
            border-radius: 6px;
            background: white;
            cursor: pointer;
            font-size: 0.85rem;
            transition: all 0.2s;
        }
        
        .view-btn:hover {
            background: #e3f2fd;
            border-color: #4fc3f7;
        }
        
        .unsave-btn:hover {
            background: #ffebee;
            border-color: #f44336;
        }
        
        .job-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-bottom: 15px;
            font-size: 0.9rem;
            color: #666;
        }
        
        .job-meta span {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.8rem;
        }
        
        .job-type {
            background: #e3f2fd;
            color: #1976d2;
        }
        
        .salary {
            background: #e8f5e8;
            color: #2e7d32;
        }
        
        .remote-badge {
            background: #e1f5fe;
            color: #00bcd4;
        }
        
        .alumni-badge {
            background: #fff3e0;
            color: #e65100;
        }
        
        .job-skills {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-bottom: 15px;
        }
        
        .skill-tag {
            background: #f0f4f8;
            color: #2d3748;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.8rem;
            border: 1px solid #e2e8f0;
        }
        
        .skill-more {
            color: #718096;
            font-size: 0.8rem;
            font-style: italic;
        }
        
        .saved-info {
            margin-top: 15px;
            padding-top: 15px;
            border-top: 1px solid #f0f0f0;
        }
        
        .saved-date {
            color: #7f8c8d;
            font-size: 0.85rem;
            margin-bottom: 8px;
        }
        
        .saved-notes {
            background: #fff3e0;
            padding: 8px 12px;
            border-radius: 6px;
            border-left: 3px solid #ff9800;
            font-size: 0.9rem;
        }
        
        .badge {
            background: #4fc3f7;
            color: white;
            padding: 2px 6px;
            border-radius: 10px;
            font-size: 0.75rem;
            margin-left: 8px;
            display: inline-block;
        }
        
        .section-header {
            margin-bottom: 30px;
        }
        
        .section-header h2 {
            margin: 0 0 10px 0;
            color: #2c3e50;
        }
        
        .section-header p {
            margin: 0;
            color: #7f8c8d;
        }
        
        .loading-state, .error-state {
            text-align: center;
            padding: 60px 20px;
            color: #666;
        }
        
        .loading-spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #4fc3f7;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        
        .error-icon {
            font-size: 3rem;
            margin-bottom: 15px;
        }
        
        .empty-state {
            text-align: center;
            padding: 60px 20px;
        }
        
        .empty-icon {
            font-size: 4rem;
            margin-bottom: 20px;
            opacity: 0.5;
        }
        
        .empty-state h3 {
            margin: 0 0 15px 0;
            color: #2c3e50;
        }
        
        .empty-state p {
            color: #7f8c8d;
            margin-bottom: 25px;
        }
        
        .empty-state-small {
            text-align: center;
            padding: 20px;
        }
        
        .empty-state-small .empty-icon {
            font-size: 2rem;
            margin-bottom: 10px;
        }
        
        .no-activity {
            color: #7f8c8d;
            text-align: center;
            font-style: italic;
        }
        
        .search-filters {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        
        .search-input {
            flex: 1;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 6px;
            font-size: 1rem;
        }
        
        .search-btn {
            padding: 10px 20px;
            background: #4fc3f7;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.2s;
        }
        
        .search-btn:hover {
            background: #29b6f6;
        }
        
        .search-btn.secondary {
            background: #f5f5f5;
            color: #666;
            border: 1px solid #ddd;
        }
        
        .search-btn.secondary:hover {
            background: #e0e0e0;
        }
        
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            min-width: 300px;
            max-width: 500px;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1001;
            animation: slideIn 0.3s ease-out;
        }
        
        .notification-success {
            background: #d4edda;
            border-left: 4px solid #28a745;
            color: #155724;
        }
        
        .notification-error {
            background: #f8d7da;
            border-left: 4px solid #dc3545;
            color: #721c24;
        }
        
        .notification-warning {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            color: #856404;
        }
        
        .notification-info {
            background: #d1ecf1;
            border-left: 4px solid #17a2b8;
            color: #0c5460;
        }
        
        .notification-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .notification-close {
            background: none;
            border: none;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0 0 0 10px;
            color: inherit;
        }
        
        .loading-placeholder {
            text-align: center;
            padding: 20px;
            color: #7f8c8d;
            font-style: italic;
        }
        
        .error-message {
            text-align: center;
            padding: 20px;
            color: #d32f2f;
            font-style: italic;
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
            .dashboard-grid {
                grid-template-columns: 1fr;
            }
            
            .stats-grid {
                grid-template-columns: 1fr;
            }
            
            .quick-actions {
                grid-template-columns: 1fr;
            }
            
            .job-card-header {
                flex-direction: column;
                gap: 15px;
            }
            
            .job-actions {
                align-self: stretch;
                justify-content: space-between;
            }
            
            .search-filters {
                flex-direction: column;
                gap: 10px;
            }
            
            .search-input {
                width: 100%;
            }
            
            .notification {
                left: 10px;
                right: 10px;
                min-width: auto;
            }
        }
        
        /* Profile completeness bar styles */
        .completeness-fill.high {
            background: linear-gradient(90deg, #4caf50, #66bb6a);
        }
        
        .completeness-fill.medium {
            background: linear-gradient(90deg, #ff9800, #ffb74d);
        }
        
        .completeness-fill.low {
            background: linear-gradient(90deg, #f44336, #ef5350);
        }
        
        /* Hidden class */
        .hidden {
            display: none !important;
        }
    </style>
`;

// Add dashboard styles if not already present
if (!document.getElementById('dashboard-styles')) {
    document.head.insertAdjacentHTML('beforeend', dashboardStyles);
}