// additional-functions.js - Missing functions for the job portal

// ===============================
// PAGINATION FUNCTIONS
// ===============================

function displayJobPagination(pagination) {
    const paginationContainer = document.getElementById('job-pagination');
    paginationContainer.style.display = 'flex';
    
    let paginationHTML = '';
    
    // Previous button
    if (pagination.has_prev) {
        paginationHTML += `<button onclick="loadJobsPage(${pagination.page - 1})" class="pagination-btn">← Previous</button>`;
    }
    
    // Page numbers
    const startPage = Math.max(1, pagination.page - 2);
    const endPage = Math.min(pagination.pages, pagination.page + 2);
    
    if (startPage > 1) {
        paginationHTML += `<button onclick="loadJobsPage(1)" class="pagination-btn">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `<button onclick="loadJobsPage(${i})" class="pagination-btn ${i === pagination.page ? 'active' : ''}">${i}</button>`;
    }
    
    if (endPage < pagination.pages) {
        if (endPage < pagination.pages - 1) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
        paginationHTML += `<button onclick="loadJobsPage(${pagination.pages})" class="pagination-btn">${pagination.pages}</button>`;
    }
    
    // Next button
    if (pagination.has_next) {
        paginationHTML += `<button onclick="loadJobsPage(${pagination.page + 1})" class="pagination-btn">Next →</button>`;
    }
    
    paginationContainer.innerHTML = paginationHTML;
}

function loadJobsPage(page) {
    if (isViewingSavedJobs) {
        loadSavedJobsPage(page);
    } else {
        loadJobs(page);
    }
}

async function loadSavedJobsPage(page) {
    try {
        const response = await fetch(`${API_BASE_URL}/saved-jobs?page=${page}`, {
            headers: getAuthHeaders()
        });

        const result = await response.json();

        if (result.success) {
            displaySavedJobs(result.saved_jobs, result.pagination);
        } else {
            throw new Error(result.message || 'Failed to load saved jobs');
        }
    } catch (error) {
        console.error('Error loading saved jobs page:', error);
        showToast('Failed to load page', 'error');
    }
}

// ===============================
// QUICK FILTER FUNCTIONS
// ===============================

function applyQuickFilter(filterType) {
    // Clear existing filters
    currentJobFilters = {};
    
    switch (filterType) {
        case 'local':
            currentJobFilters.location = 'local';
            break;
        case 'remote':
            currentJobFilters.remote = 'true';
            break;
        case 'alumni':
            currentJobFilters.alumni_only = 'true';
            break;
        case 'recent':
            currentJobFilters.posted_within = '7_days';
            break;
        case 'tech':
            currentJobFilters.search = 'technology';
            break;
        case 'finance':
            currentJobFilters.search = 'finance';
            break;
        case 'healthcare':
            currentJobFilters.search = 'healthcare';
            break;
    }
    
    // Update form inputs to reflect filters
    updateFormInputs();
    
    // Load jobs with new filter
    loadJobs(1);
    
    // Update search info
    updateSearchInfo(currentJobFilters);
}

function updateFormInputs() {
    // Update search input
    if (currentJobFilters.search) {
        document.getElementById('job-search').value = currentJobFilters.search;
    }
    
    // Update location filter
    if (currentJobFilters.location) {
        document.getElementById('location-filter').value = currentJobFilters.location;
    } else if (currentJobFilters.remote === 'true') {
        document.getElementById('location-filter').value = 'remote';
    }
}

function updateSearchInfo(filters) {
    const searchInfo = document.getElementById('job-search-info');
    
    if (Object.keys(filters).length === 0) {
        searchInfo.innerHTML = '';
        return;
    }
    
    let filterText = 'Showing jobs';
    const filterDescriptions = [];
    
    if (filters.search) filterDescriptions.push(`matching "${filters.search}"`);
    if (filters.location === 'local') filterDescriptions.push('near you');
    if (filters.location === 'remote') filterDescriptions.push('remote only');
    if (filters.remote === 'true') filterDescriptions.push('remote positions');
    if (filters.alumni_only === 'true') filterDescriptions.push('posted by alumni');
    if (filters.posted_within === '7_days') filterDescriptions.push('posted this week');
    if (filters.salary) filterDescriptions.push(`salary range ${filters.salary}`);
    
    if (filterDescriptions.length > 0) {
        filterText += ' ' + filterDescriptions.join(', ');
    }
    
    searchInfo.innerHTML = `
        <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #4caf50;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: #2e7d32; font-weight: 500;">${filterText}</span>
                <button onclick="clearJobSearch()" style="background: none; border: none; color: #4caf50; font-size: 0.9rem; cursor: pointer; text-decoration: underline;">
                    Clear filters
                </button>
            </div>
        </div>
    `;
}

function updateJobStatistics(stats) {
    if (!stats) return;
    
    // Display statistics in console for now
    console.log('Job Statistics:', stats);
    
    // You can add UI elements to display these stats
    // For example, in the search info area or a stats widget
}

// ===============================
// JOB DETAILS MODAL
// ===============================

async function showJobDetails(jobId) {
    try {
        // Show loading modal
        const loadingModal = document.createElement('div');
        loadingModal.className = 'modal-overlay';
        loadingModal.innerHTML = `
            <div class="modal-content" style="text-align: center; max-width: 400px;">
                <div class="loading-spinner"></div>
                <p style="margin-top: 20px;">Loading job details...</p>
            </div>
        `;
        document.body.appendChild(loadingModal);

        const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
            headers: getAuthHeaders()
        });

        const result = await response.json();

        if (result.success) {
            displayJobDetailsModal(result.job);
        } else {
            throw new Error(result.message || 'Failed to load job details');
        }

    } catch (error) {
        console.error('Error loading job details:', error);
        showToast('Failed to load job details', 'error');
    } finally {
        // Remove loading modal
        const loadingModal = document.querySelector('.modal-overlay');
        if (loadingModal) {
            loadingModal.remove();
        }
    }
}

function displayJobDetailsModal(job) {
    const skills = Array.isArray(job.skills) ? job.skills : [];
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 700px; max-height: 90vh; overflow-y: auto;">
            <div class="modal-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
                <h2 style="margin: 0; display: flex; align-items: center; gap: 10px;">
                    💼 ${job.title}
                </h2>
                <button onclick="this.closest('.modal-overlay').remove()" class="close-btn" style="color: white; background: rgba(255,255,255,0.2);">&times;</button>
            </div>
            
            <div class="job-details-content">
                <div style="margin-bottom: 25px;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                        <div>
                            <h3 style="color: #2d3748; margin: 0 0 8px 0;">${job.title}</h3>
                            <p style="color: #4a5568; margin: 0; font-size: 1.1rem; font-weight: 500;">🏢 ${job.company}</p>
                        </div>
                        <div style="text-align: right;">
                            <button onclick="toggleSaveJob(${job.id}, this)" 
                                    class="save-btn ${job.is_saved ? 'saved' : ''}" 
                                    style="${job.is_saved ? 'background: #4caf50; color: white; border: 1px solid #4caf50;' : 'background: #f8fafc; color: #4fc3f7; border: 1px solid #4fc3f7;'} padding: 10px 20px; border-radius: 6px; font-weight: 500;">
                                ${job.is_saved ? '✅ Saved' : '💾 Save Job'}
                            </button>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 8px;">
                        <div>
                            <strong>📍 Location:</strong><br>
                            <span style="color: #4a5568;">${job.location || 'Not specified'}</span>
                            ${job.is_remote ? '<span style="color: #10b981; font-weight: 500; margin-left: 10px;">🌐 Remote</span>' : ''}
                        </div>
                        <div>
                            <strong>💼 Job Type:</strong><br>
                            <span style="color: #4a5568;">${job.job_type}</span>
                        </div>
                        ${job.salary_range ? `
                        <div>
                            <strong>💰 Salary:</strong><br>
                            <span style="color: #059669; font-weight: 500;">${job.salary_range}</span>
                        </div>
                        ` : ''}
                        <div>
                            <strong>🕒 Posted:</strong><br>
                            <span style="color: #4a5568;">${job.days_since_posted}</span>
                        </div>
                    </div>
                </div>
                
                <div style="margin-bottom: 25px;">
                    <h4 style="color: #2d3748; margin-bottom: 10px;">📝 Job Description</h4>
                    <div style="line-height: 1.6; color: #4a5568; background: white; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
                        ${job.description || 'No description available'}
                    </div>
                </div>
                
                ${skills.length > 0 ? `
                <div style="margin-bottom: 25px;">
                    <h4 style="color: #2d3748; margin-bottom: 10px;">🛠️ Required Skills</h4>
                    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                        ${skills.map(skill => 
                            `<span style="background: #e6fffa; color: #00695c; padding: 6px 12px; border-radius: 15px; font-size: 0.9rem; font-weight: 500;">${skill}</span>`
                        ).join('')}
                    </div>
                </div>
                ` : ''}
                
                ${job.experience_required ? `
                <div style="margin-bottom: 25px;">
                    <h4 style="color: #2d3748; margin-bottom: 10px;">📈 Experience Required</h4>
                    <p style="color: #4a5568; margin: 0;">${job.experience_required}</p>
                </div>
                ` : ''}
                
                ${job.posted_by_name ? `
                <div style="margin-bottom: 25px; padding: 15px; background: #fff7ed; border-radius: 8px; border-left: 4px solid #f59e0b;">
                    <h4 style="color: #92400e; margin: 0 0 8px 0;">🎓 Posted by Alumni</h4>
                    <p style="color: #92400e; margin: 0;">${job.posted_by_name}${job.posted_by_batch ? ` (Batch ${job.posted_by_batch})` : ''}</p>
                </div>
                ` : ''}
                
                <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 30px;">
                    <button onclick="this.closest('.modal-overlay').remove()" class="btn-secondary">
                        Close
                    </button>
                    <button onclick="applyToJob(${job.id})" class="btn-primary">
                        Apply Now
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// ===============================
// JOB APPLICATION FUNCTIONS
// ===============================

function applyToJob(jobId) {
    // For now, just show a message
    // You can implement actual application functionality later
    showToast('Application feature coming soon!', 'info');
}

// ===============================
// POST JOB MODAL
// ===============================

function showPostJobModal() {
    if (!isAuthenticated()) {
        showToast('Please login to post a job', 'error');
        showLoginModal();
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px; max-height: 90vh; overflow-y: auto;">
            <div class="modal-header" style="background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
                <h2 style="margin: 0;">📝 Post a Job</h2>
                <button onclick="this.closest('.modal-overlay').remove()" class="close-btn" style="color: white; background: rgba(255,255,255,0.2);">&times;</button>
            </div>
            
            <div class="modal-body">
                <div style="margin-bottom: 20px; padding: 15px; background: #e8f5e8; border-radius: 8px; border-left: 4px solid #4caf50;">
                    <p style="margin: 0; color: #2e7d32;">
                        🌟 Help fellow alumni find great opportunities! Share job openings from your company or network.
                    </p>
                </div>
                
                <form id="post-job-form" style="display: grid; gap: 15px;">
                    <input type="text" id="job-title" placeholder="Job Title *" required style="padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                    
                    <input type="text" id="job-company" placeholder="Company Name *" required style="padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                    
                    <textarea id="job-description" rows="5" placeholder="Job Description *" required style="padding: 12px; border: 1px solid #ddd; border-radius: 6px; resize: vertical;"></textarea>
                    
                    <input type="text" id="job-location" placeholder="Location (e.g., San Francisco, CA or Remote)" style="padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                    
                    <input type="text" id="job-salary" placeholder="Salary Range (e.g., ₹10L - ₹15L)" style="padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                    
                    <select id="job-type" style="padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                        <option value="Freelance">Freelance</option>
                    </select>
                    
                    <input type="text" id="job-skills" placeholder="Required Skills (comma-separated)" style="padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                    
                    <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" id="job-remote">
                        <span>This is a remote position</span>
                    </label>
                </form>
            </div>
            
            <div class="modal-footer">
                <button onclick="this.closest('.modal-overlay').remove()" class="btn-secondary">
                    Cancel
                </button>
                <button onclick="submitJobPost()" class="btn-primary">
                    Post Job
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

async function submitJobPost() {
    // For now, just show a message
    // You can implement actual job posting functionality later
    showToast('Job posting feature coming soon!', 'info');
    document.querySelector('.modal-overlay').remove();
}

// ===============================
// MODAL FUNCTIONS FROM AUTH.JS
// ===============================

function showLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function showRegisterModal() {
    const modal = document.getElementById('register-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// ===============================
// EVENT LISTENERS
// ===============================

document.addEventListener('DOMContentLoaded', function() {
    // Add event listener for Enter key on job search
    const jobSearchInput = document.getElementById('job-search');
    if (jobSearchInput) {
        jobSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchJobs();
            }
        });
    }
    
    // Close modals when clicking outside
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal-overlay')) {
            e.target.remove();
        }
    });
    
    // Close modals with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const modal = document.querySelector('.modal-overlay');
            if (modal) {
                modal.remove();
            }
        }
    });
});