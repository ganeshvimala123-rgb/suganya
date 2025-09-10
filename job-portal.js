// // job-portal.js - Enhanced Job Portal with Save Jobs Functionality

// // Global variables
// let currentJobsPage = 1;
// let totalJobsPages = 1;
// let currentJobFilters = {};
// let savedJobsData = [];
// let isViewingSavedJobs = false;

// // API Configuration
// const API_BASE_URL = 'http://127.0.0.1:5000/api';

// // Token management
// function getAuthToken() {
//     return localStorage.getItem('auth_token');
// }

// function getAuthHeaders() {
//     const token = getAuthToken();
//     return token ? {
//         'Authorization': `Bearer ${token}`,
//         'Content-Type': 'application/json'
//     } : {
//         'Content-Type': 'application/json'
//     };
// }

// function isAuthenticated() {
//     return !!getAuthToken();
// }

// // ===============================
// // SAVE/UNSAVE JOB FUNCTIONALITY
// // ===============================

// async function toggleSaveJob(jobId, element) {
//     if (!isAuthenticated()) {
//         showToast('Please login to save jobs', 'error');
//         showLoginModal();
//         return;
//     }

//     try {
//         // Get current save status
//         const isSaved = element.classList.contains('saved');
//         const originalHTML = element.innerHTML;
        
//         // Show loading state
//         element.innerHTML = isSaved ? 'Unsaving...' : 'Saving...';
//         element.disabled = true;
//         element.style.opacity = '0.6';

//         let response;
//         if (isSaved) {
//             // Unsave the job
//             response = await fetch(`${API_BASE_URL}/jobs/${jobId}/unsave`, {
//                 method: 'DELETE',
//                 headers: getAuthHeaders()
//             });
//         } else {
//             // Save the job
//             response = await fetch(`${API_BASE_URL}/jobs/${jobId}/save`, {
//                 method: 'POST',
//                 headers: getAuthHeaders(),
//                 body: JSON.stringify({})
//             });
//         }

//         const result = await response.json();

//         if (result.success) {
//             // Update UI based on new status
//             updateSaveButtonUI(element, !isSaved);
            
//             const message = isSaved ? 'Job removed from saved jobs' : 'Job saved successfully!';
//             showToast(message, 'success');
            
//             // If we're viewing saved jobs and unsaving, remove from view
//             if (isViewingSavedJobs && isSaved) {
//                 const jobCard = element.closest('.job-card');
//                 if (jobCard) {
//                     jobCard.style.transition = 'all 0.3s ease';
//                     jobCard.style.opacity = '0';
//                     jobCard.style.transform = 'translateX(-100%)';
//                     setTimeout(() => {
//                         jobCard.remove();
//                         // If no more jobs, show empty state
//                         const jobListings = document.getElementById('job-listings');
//                         if (jobListings.children.length === 0) {
//                             displayNoSavedJobsState();
//                         }
//                     }, 300);
//                 }
//             }
//         } else {
//             throw new Error(result.message || 'Failed to update job save status');
//         }

//     } catch (error) {
//         console.error('Error toggling job save:', error);
//         showToast(error.message || 'Failed to save job', 'error');
        
//         // Reset button state
//         element.innerHTML = originalHTML;
        
//     } finally {
//         element.disabled = false;
//         element.style.opacity = '1';
//     }
// }

// function updateSaveButtonUI(element, isSaved) {
//     if (isSaved) {
//         element.classList.add('saved');
//         element.innerHTML = '✅ Saved';
//         element.style.background = '#4caf50';
//         element.style.color = 'white';
//         element.style.borderColor = '#4caf50';
//     } else {
//         element.classList.remove('saved');
//         element.innerHTML = '💾 Save Job';
//         element.style.background = '#f8fafc';
//         element.style.color = '#4fc3f7';
//         element.style.borderColor = '#4fc3f7';
//     }
// }

// // ===============================
// // SAVED JOBS MANAGEMENT
// // ===============================

// async function showSavedJobs() {
//     if (!isAuthenticated()) {
//         showToast('Please login to view saved jobs', 'error');
//         showLoginModal();
//         return;
//     }

//     try {
//         isViewingSavedJobs = true;
        
//         // Show loading state
//         const jobListings = document.getElementById('job-listings');
//         jobListings.innerHTML = `
//             <div style="text-align: center; padding: 50px;">
//                 <div class="loading-spinner"></div>
//                 <h3 style="color: #666; margin: 20px 0 0 0;">Loading your saved jobs...</h3>
//             </div>
//         `;

//         const response = await fetch(`${API_BASE_URL}/saved-jobs`, {
//             headers: getAuthHeaders()
//         });

//         const result = await response.json();

//         if (result.success) {
//             savedJobsData = result.saved_jobs;
//             displaySavedJobs(result.saved_jobs, result.pagination);
            
//             // Update search info
//             updateSavedJobsHeader(result.saved_jobs.length);
//         } else {
//             throw new Error(result.message || 'Failed to load saved jobs');
//         }

//     } catch (error) {
//         console.error('Error loading saved jobs:', error);
//         showToast('Failed to load saved jobs', 'error');
//         displaySavedJobsError(error.message);
//     }
// }

// function updateSavedJobsHeader(count) {
//     const searchInfo = document.getElementById('job-search-info');
//     searchInfo.innerHTML = `
//         <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 12px; margin-bottom: 25px; color: white;">
//             <div style="display: flex; justify-content: space-between; align-items: center;">
//                 <div>
//                     <h3 style="margin: 0; font-size: 1.3rem; display: flex; align-items: center; gap: 10px;">
//                         💾 Your Saved Jobs
//                     </h3>
//                     <p style="margin: 8px 0 0 0; opacity: 0.9;">
//                         You have ${count} saved job${count !== 1 ? 's' : ''}
//                     </p>
//                 </div>
//                 <button onclick="backToAllJobs()" class="search-btn" style="background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3); backdrop-filter: blur(10px);">
//                     ← Back to All Jobs
//                 </button>
//             </div>
//         </div>
//     `;
// }

// function backToAllJobs() {
//     isViewingSavedJobs = false;
//     document.getElementById('job-search-info').innerHTML = '';
//     loadJobs();
// }

// function displaySavedJobs(savedJobs, pagination) {
//     const jobListings = document.getElementById('job-listings');
    
//     if (!savedJobs || savedJobs.length === 0) {
//         displayNoSavedJobsState();
//         return;
//     }

//     let jobsHTML = '';
    
//     savedJobs.forEach(savedJobData => {
//         if (!savedJobData.job) return; // Skip if job is null
        
//         const job = savedJobData.job;
//         const skills = Array.isArray(job.skills) ? job.skills : [];
        
//         jobsHTML += `
//             <div class="job-card saved-job-card" style="position: relative; border-left: 4px solid #4caf50;">
//                 ${job.featured ? '<div class="featured-badge">⭐ Featured</div>' : ''}
//                 ${job.urgency_level === 'urgent' ? '<div class="urgent-badge">🔥 Urgent</div>' : ''}
                
//                 <div class="job-header">
//                     <div>
//                         <h3 class="job-title" onclick="showJobDetails(${job.id})">${job.title}</h3>
//                         <p class="company-name">🏢 ${job.company}</p>
//                         <div class="job-meta">
//                             <span class="location">📍 ${job.location || 'Location not specified'}</span>
//                             <span class="job-type">💼 ${job.job_type}</span>
//                             ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
//                         </div>
//                     </div>
//                     <div class="job-actions">
//                         <button onclick="toggleSaveJob(${job.id}, this)" 
//                                 class="save-btn saved" 
//                                 style="background: #4caf50; color: white; border: 1px solid #4caf50;">
//                             ✅ Saved
//                         </button>
//                         <button onclick="showJobDetails(${job.id})" class="view-btn">
//                             👁️ View Details
//                         </button>
//                     </div>
//                 </div>

//                 <div class="job-details">
//                     <p class="job-description">${job.description ? job.description.substring(0, 200) + '...' : 'No description available'}</p>
                    
//                     ${job.salary_range ? `<p class="salary">💰 ${job.salary_range}</p>` : ''}
                    
//                     ${skills.length > 0 ? `
//                         <div class="skills-container">
//                             <span class="skills-label">Skills:</span>
//                             ${skills.slice(0, 5).map(skill => 
//                                 `<span class="skill-tag">${skill}</span>`
//                             ).join('')}
//                             ${skills.length > 5 ? `<span class="skill-tag more">+${skills.length - 5} more</span>` : ''}
//                         </div>
//                     ` : ''}
                    
//                     <div class="job-footer">
//                         <div class="job-info">
//                             <span class="posted-date">🕒 ${job.days_since_posted || 'Recently posted'}</span>
//                             <span class="saved-date" style="color: #4caf50; font-weight: 500;">💾 Saved ${savedJobData.days_since_saved || 'recently'}</span>
//                             ${job.posted_by_name ? `<span class="alumni-posted">🎓 Posted by ${job.posted_by_name}</span>` : ''}
//                         </div>
                        
//                         ${savedJobData.notes ? `
//                             <div class="saved-notes" style="margin-top: 12px; padding: 12px; background: #e8f5e8; border-radius: 8px; border-left: 3px solid #4caf50;">
//                                 <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
//                                     <span style="font-weight: 600; color: #2e7d32;">📝 Your Notes:</span>
//                                 </div>
//                                 <p style="margin: 0; color: #2e7d32; line-height: 1.4;">${savedJobData.notes}</p>
//                             </div>
//                         ` : ''}
                        
//                         <div style="margin-top: 12px;">
//                             <button onclick="addJobNotes(${savedJobData.id}, '${escapeQuotes(savedJobData.notes || '')}')" 
//                                     class="notes-btn" 
//                                     style="background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; padding: 8px 15px; border-radius: 6px; font-size: 0.85rem; cursor: pointer; transition: all 0.2s;">
//                                 📝 ${savedJobData.notes ? 'Edit Notes' : 'Add Notes'}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         `;
//     });
    
//     jobListings.innerHTML = jobsHTML;
    
//     // Update pagination if needed
//     if (pagination && pagination.pages > 1) {
//         displayJobPagination(pagination);
//     } else {
//         document.getElementById('job-pagination').style.display = 'none';
//     }
// }

// function displayNoSavedJobsState() {
//     const jobListings = document.getElementById('job-listings');
//     jobListings.innerHTML = `
//         <div style="text-align: center; padding: 80px 20px; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); border-radius: 16px; margin: 20px 0;">
//             <div style="font-size: 4rem; margin-bottom: 20px; opacity: 0.6;">💾</div>
//             <h3 style="color: #4a5568; margin: 0 0 12px 0; font-size: 1.5rem;">No Saved Jobs Yet</h3>
//             <p style="color: #718096; margin: 0 0 25px 0; font-size: 1.1rem; line-height: 1.5; max-width: 400px; margin-left: auto; margin-right: auto;">
//                 Start browsing jobs and save the ones that catch your interest. Build your personal collection of opportunities!
//             </p>
//             <button onclick="backToAllJobs()" class="search-btn" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; font-size: 1.1rem; border-radius: 25px; border: none; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
//                 🔍 Browse Jobs
//             </button>
//         </div>
//     `;
// }

// function displaySavedJobsError(errorMessage) {
//     const jobListings = document.getElementById('job-listings');
//     jobListings.innerHTML = `
//         <div style="text-align: center; padding: 60px; background: #ffebee; border-radius: 12px; margin: 20px 0;">
//             <div style="font-size: 3rem; margin-bottom: 20px; color: #e57373;">⚠️</div>
//             <h3 style="color: #c62828; margin: 0 0 10px 0;">Failed to Load Saved Jobs</h3>
//             <p style="color: #d32f2f; margin: 0 0 20px 0;">${errorMessage}</p>
//             <button onclick="showSavedJobs()" class="search-btn" style="background: #f44336; color: white; margin-right: 10px;">
//                 Try Again
//             </button>
//             <button onclick="backToAllJobs()" class="search-btn" style="background: #757575; color: white;">
//                 Back to Jobs
//             </button>
//         </div>
//     `;
// }

// // ===============================
// // NOTES FUNCTIONALITY FOR SAVED JOBS
// // ===============================

// function addJobNotes(savedJobId, currentNotes = '') {
//     const modal = document.createElement('div');
//     modal.className = 'modal-overlay';
//     modal.innerHTML = `
//         <div class="modal-content" style="max-width: 550px; animation: modalSlideIn 0.3s ease;">
//             <div class="modal-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
//                 <h3 style="margin: 0; display: flex; align-items: center; gap: 10px;">📝 Job Notes</h3>
//                 <button onclick="this.closest('.modal-overlay').remove()" class="close-btn" style="color: white; background: rgba(255,255,255,0.2);">&times;</button>
//             </div>
//             <div class="modal-body">
//                 <p style="color: #666; margin-bottom: 15px;">Add personal notes about why you saved this job:</p>
//                 <textarea id="job-notes" 
//                          placeholder="e.g., Great company culture, matches my skills, good salary range, need to research more about the team..." 
//                          style="width: 100%; height: 120px; padding: 15px; border: 2px solid #e2e8f0; border-radius: 8px; resize: vertical; font-family: inherit; line-height: 1.4;">${currentNotes}</textarea>
//                 <div style="text-align: right; margin-top: 8px; color: #718096; font-size: 0.9rem;">
//                     <span id="notes-char-count">${currentNotes.length}</span>/500 characters
//                 </div>
//             </div>
//             <div class="modal-footer">
//                 <button onclick="this.closest('.modal-overlay').remove()" 
//                         class="btn-secondary">Cancel</button>
//                 <button onclick="saveJobNotes(${savedJobId})" 
//                         class="btn-primary">Save Notes</button>
//             </div>
//         </div>
//     `;
    
//     document.body.appendChild(modal);
    
//     const textarea = document.getElementById('job-notes');
//     textarea.focus();
    
//     // Add character counter
//     textarea.addEventListener('input', function() {
//         const charCount = document.getElementById('notes-char-count');
//         const length = this.value.length;
//         charCount.textContent = length;
        
//         if (length > 500) {
//             charCount.style.color = '#e53e3e';
//             this.style.borderColor = '#e53e3e';
//         } else {
//             charCount.style.color = '#718096';
//             this.style.borderColor = '#e2e8f0';
//         }
//     });
// }

// async function saveJobNotes(savedJobId) {
//     try {
//         const notesTextarea = document.getElementById('job-notes');
//         const notes = notesTextarea.value.trim();
        
//         if (notes.length > 500) {
//             showToast('Notes must be 500 characters or less', 'error');
//             return;
//         }
        
//         // Show saving state
//         const saveBtn = document.querySelector('.btn-primary');
//         const originalText = saveBtn.textContent;
//         saveBtn.textContent = 'Saving...';
//         saveBtn.disabled = true;
        
//         const response = await fetch(`${API_BASE_URL}/saved-jobs/${savedJobId}/notes`, {
//             method: 'PUT',
//             headers: getAuthHeaders(),
//             body: JSON.stringify({ notes: notes })
//         });

//         const result = await response.json();

//         if (result.success) {
//             showToast('Notes saved successfully!', 'success');
//             document.querySelector('.modal-overlay').remove();
            
//             // Refresh saved jobs to show updated notes
//             if (isViewingSavedJobs) {
//                 showSavedJobs();
//             }
//         } else {
//             throw new Error(result.message || 'Failed to save notes');
//         }

//     } catch (error) {
//         console.error('Error saving notes:', error);
//         showToast(error.message || 'Failed to save notes', 'error');
        
//         // Reset save button
//         const saveBtn = document.querySelector('.btn-primary');
//         if (saveBtn) {
//             saveBtn.textContent = 'Save Notes';
//             saveBtn.disabled = false;
//         }
//     }
// }

// // ===============================
// // ENHANCED JOB SEARCH & DISPLAY
// // ===============================

// async function loadJobs(page = 1) {
//     try {
//         isViewingSavedJobs = false;
        
//         // Show loading state
//         const jobListings = document.getElementById('job-listings');
//         jobListings.innerHTML = `
//             <div style="text-align: center; padding: 50px;">
//                 <div class="loading-spinner"></div>
//                 <h3 style="color: #666; margin: 20px 0 0 0;">Loading jobs...</h3>
//             </div>
//         `;

//         // Clear search info when loading all jobs
//         document.getElementById('job-search-info').innerHTML = '';

//         // Get user location for better job matching
//         const userLocation = getUserLocation();

//         // Build query parameters
//         const params = new URLSearchParams({
//             page: page,
//             limit: 12,
//             ...currentJobFilters
//         });

//         if (userLocation) {
//             params.append('user_location', userLocation);
//         }

//         const response = await fetch(`${API_BASE_URL}/jobs?${params}`, {
//             headers: getAuthHeaders()
//         });

//         const result = await response.json();

//         if (result.success) {
//             displayJobs(result.jobs, result.pagination, result.statistics);
//             currentJobsPage = page;
//             totalJobsPages = result.pagination.pages;
//         } else {
//             throw new Error(result.message || 'Failed to load jobs');
//         }

//     } catch (error) {
//         console.error('Error loading jobs:', error);
//         showToast('Failed to load jobs', 'error');
        
//         // Show error state
//         document.getElementById('job-listings').innerHTML = `
//             <div style="text-align: center; padding: 60px; background: #ffebee; border-radius: 12px; margin: 20px 0;">
//                 <div style="font-size: 3rem; margin-bottom: 20px; color: #e57373;">⚠️</div>
//                 <h3 style="color: #c62828; margin: 0 0 10px 0;">Failed to Load Jobs</h3>
//                 <p style="color: #d32f2f; margin: 0 0 20px 0;">${error.message}</p>
//                 <button onclick="loadJobs()" class="search-btn" style="background: #f44336; color: white;">
//                     Try Again
//                 </button>
//             </div>
//         `;
//     }
// }

// function displayJobs(jobs, pagination, statistics) {
//     const jobListings = document.getElementById('job-listings');
    
//     if (!jobs || jobs.length === 0) {
//         jobListings.innerHTML = `
//             <div style="text-align: center; padding: 60px; background: #f9f9f9; border-radius: 12px; margin: 20px 0;">
//                 <div style="font-size: 3rem; margin-bottom: 20px; opacity: 0.5;">🔍</div>
//                 <h3 style="color: #666; margin: 0 0 10px 0;">No Jobs Found</h3>
//                 <p style="color: #999; margin: 0 0 20px 0;">Try adjusting your search filters or check back later for new opportunities.</p>
//                 <button onclick="clearJobSearch()" class="search-btn" style="background: #4fc3f7; color: white;">
//                     Clear Filters
//                 </button>
//             </div>
//         `;
//         return;
//     }

//     let jobsHTML = '';
    
//     jobs.forEach(job => {
//         const skills = Array.isArray(job.skills) ? job.skills : [];
        
//         jobsHTML += `
//             <div class="job-card" style="position: relative;">
//                 ${job.featured ? '<div class="featured-badge">⭐ Featured</div>' : ''}
//                 ${job.urgency_level === 'urgent' ? '<div class="urgent-badge">🔥 Urgent</div>' : ''}
//                 ${job.is_local ? '<div class="local-badge">📍 Near You</div>' : ''}
                
//                 <div class="job-header">
//                     <div>
//                         <h3 class="job-title" onclick="showJobDetails(${job.id})">${job.title}</h3>
//                         <p class="company-name">🏢 ${job.company}</p>
//                         <div class="job-meta">
//                             <span class="location">📍 ${job.location || 'Location not specified'}</span>
//                             <span class="job-type">💼 ${job.job_type}</span>
//                             ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
//                         </div>
//                     </div>
//                     <div class="job-actions">
//                         <button onclick="toggleSaveJob(${job.id}, this)" 
//                                 class="save-btn ${job.is_saved ? 'saved' : ''}" 
//                                 style="${job.is_saved ? 'background: #4caf50; color: white; border: 1px solid #4caf50;' : 'background: #f8fafc; color: #4fc3f7; border: 1px solid #4fc3f7;'}">
//                             ${job.is_saved ? '✅ Saved' : '💾 Save Job'}
//                         </button>
//                         <button onclick="showJobDetails(${job.id})" class="view-btn">
//                             👁️ View Details
//                         </button>
//                     </div>
//                 </div>

//                 <div class="job-details">
//                     <p class="job-description">${job.description ? job.description.substring(0, 200) + '...' : 'No description available'}</p>
                    
//                     ${job.salary_range ? `<p class="salary">💰 ${job.salary_range}</p>` : ''}
                    
//                     ${skills.length > 0 ? `
//                         <div class="skills-container">
//                             <span class="skills-label">Skills:</span>
//                             ${skills.slice(0, 5).map(skill => 
//                                 `<span class="skill-tag">${skill}</span>`
//                             ).join('')}
//                             ${skills.length > 5 ? `<span class="skill-tag more">+${skills.length - 5} more</span>` : ''}
//                         </div>
//                     ` : ''}
                    
//                     <div class="job-footer">
//                         <div class="job-info">
//                             <span class="posted-date">🕒 ${job.days_since_posted || 'Recently posted'}</span>
//                             ${job.posted_by_name ? `<span class="alumni-posted">🎓 Posted by ${job.posted_by_name}</span>` : ''}
//                             ${job.view_count ? `<span class="view-count">👁️ ${job.view_count} views</span>` : ''}
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         `;
//     });
    
//     jobListings.innerHTML = jobsHTML;
    
//     // Display pagination
//     if (pagination && pagination.pages > 1) {
//         displayJobPagination(pagination);
//     } else {
//         document.getElementById('job-pagination').style.display = 'none';
//     }

//     // Update statistics if provided
//     if (statistics) {
//         updateJobStatistics(statistics);
//     }
// }

// // ===============================
// // SEARCH AND FILTER FUNCTIONS
// // ===============================

// async function searchJobs() {
//     const search = document.getElementById('job-search').value.trim();
//     const location = document.getElementById('location-filter').value;
//     const salary = document.getElementById('salary-filter').value;
    
//     // Update current filters
//     currentJobFilters = {};
//     if (search) currentJobFilters.search = search;
//     if (location) currentJobFilters.location = location;
//     if (salary) currentJobFilters.salary = salary;
    
//     // Reset to first page and load jobs
//     await loadJobs(1);
    
//     // Update search info
//     updateSearchInfo(currentJobFilters);
// }

// function clearJobSearch() {
//     // Clear all form inputs
//     document.getElementById('job-search').value = '';
//     document.getElementById('location-filter').value = '';
//     document.getElementById('salary-filter').value = '';
    
//     // Clear filters and reload
//     currentJobFilters = {};
//     loadJobs(1);
    
//     // Clear search info
//     document.getElementById('job-search-info').innerHTML = '';
// }

// // ===============================
// // UTILITY FUNCTIONS
// // ===============================

// function escapeQuotes(str) {
//     if (!str) return '';
//     return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
// }

// function getUserLocation() {
//     // Try to get user location from profile or localStorage
//     const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
//     return userProfile.location || localStorage.getItem('user_location') || '';
// }

// function showToast(message, type = 'info') {
//     // Remove existing toasts
//     const existingToasts = document.querySelectorAll('.toast');
//     existingToasts.forEach(toast => toast.remove());
    
//     const toast = document.createElement('div');
//     toast.className = `toast toast-${type}`;
//     toast.style.cssText = `
//         position: fixed;
//         top: 20px;
//         right: 20px;
//         padding: 15px 25px;
//         border-radius: 8px;
//         color: white;
//         font-weight: 500;
//         z-index: 10000;
//         animation: slideInRight 0.3s ease;
//         max-width: 350px;
//         box-shadow: 0 4px 20px rgba(0,0,0,0.15);
//         display: flex;
//         align-items: center;
//         gap: 10px;
//     `;
    
//     // Set background color and icon based on type
//     const config = {
//         success: { bg: '#10b981', icon: '✅' },
//         error: { bg: '#ef4444', icon: '❌' },
//         warning: { bg: '#f59e0b', icon: '⚠️' },
//         info: { bg: '#3b82f6', icon: 'ℹ️' }
//     };
    
//     const { bg, icon } = config[type] || config.info;
//     toast.style.background = bg;
//     toast.innerHTML = `${icon} ${message}`;
    
//     document.body.appendChild(toast);
    
//     // Auto remove after 4 seconds
//     setTimeout(() => {
//         toast.style.animation = 'slideOutRight 0.3s ease';
//         setTimeout(() => toast.remove(), 300);
//     }, 4000);
// }

// // ===============================
// // INITIALIZATION
// // ===============================

// // Load jobs when page loads
// document.addEventListener('DOMContentLoaded', function() {
//     // Load initial jobs
//     loadJobs();
    
//     // Add event listeners for Enter key on search
//     const jobSearchInput = document.getElementById('job-search');
//     if (jobSearchInput) {
//         jobSearchInput.addEventListener('keypress', function(e) {
//             if (e.key === 'Enter') {
//                 searchJobs();
//             }
//         });
//     }
// });

// // CSS animations
// const style = document.createElement('style');
// style.textContent = `
//     @keyframes slideInRight {
//         from { transform: translateX(100%); opacity: 0; }
//         to { transform: translateX(0); opacity: 1; }
//     }
    
//     @keyframes slideOutRight {
//         from { transform: translateX(0); opacity: 1; }
//         to { transform: translateX(100%); opacity: 0; }
//     }
    
//     @keyframes modalSlideIn {
//         from { transform: translateY(-20px); opacity: 0; }
//         to { transform: translateY(0); opacity: 1; }
//     }
    
//     .loading-spinner {
//         width: 40px;
//         height: 40px;
//         border: 4px solid #e2e8f0;
//         border-top: 4px solid #4fc3f7;
//         border-radius: 50%;
//         animation: spin 1s linear infinite;
//         margin: 0 auto;
//     }
    
//     @keyframes spin {
//         0% { transform: rotate(0deg); }
//         100% { transform: rotate(360deg); }
//     }
    
//     .job-card {
//         transition: all 0.3s ease;
//         border-radius: 12px;
//         box-shadow: 0 2px 8px rgba(0,0,0,0.1);
//         background: white;
//         padding: 20px;
//         margin-bottom: 20px;
//     }
    
//     .job-card:hover {
//         transform: translateY(-3px);
//         box-shadow: 0 8px 25px rgba(0,0,0,0.15);
//     }
    
//     .saved-job-card {
//         background: linear-gradient(135deg, #f8fff9 0%, #f0fff4 100%);
//         border-left: 4px solid #4caf50 !important;
//     }
    
//     .save-btn, .view-btn, .notes-btn {
//         transition: all 0.2s ease;
//         border-radius: 6px;
//         padding: 8px 16px;
//         font-size: 0.9rem;
//         cursor: pointer;
//         border: none;
//         font-weight: 500;
//     }
    
//     .save-btn:hover {
//         transform: scale(1.05);
//         box-shadow: 0 2px 8px rgba(0,0,0,0.2);
//     }
    
//     .view-btn {
//         background: #e3f2fd;
//         color: #1976d2;
//         border: 1px solid #1976d2;
//     }
    
//     .view-btn:hover {
//         background: #1976d2;
//         color: white;
//     }
    
//     .notes-btn:hover {
//         background: #fff8e1;
//         transform: scale(1.02);
//     }
    
//     .quick-filter-btn {
//         transition: all 0.2s ease;
//     }
    
//     .quick-filter-btn:hover {
//         transform: scale(1.05);
//         opacity: 0.8;
//         box-shadow: 0 2px 8px rgba(0,0,0,0.15);
//     }
    
//     .pagination-btn {
//         padding: 8px 12px;
//         margin: 0 2px;
//         border: 1px solid #ddd;
//         background: white;
//         border-radius: 4px;
//         cursor: pointer;
//         transition: all 0.2s ease;
//         font-weight: 500;
//     }
    
//     .pagination-btn:hover {
//         background: #f5f5f5;
//         transform: translateY(-1px);
//     }
    
//     .pagination-btn.active {
//         background: #4fc3f7;
//         color: white;
//         border-color: #4fc3f7;
//     }
    
//     .pagination-ellipsis {
//         padding: 8px 4px;
//         color: #999;
//     }
    
//     .modal-overlay {
//         position: fixed;
//         top: 0;
//         left: 0;
//         width: 100%;
//         height: 100%;
//         background: rgba(0, 0, 0, 0.5);
//         display: flex;
//         justify-content: center;
//         align-items: center;
//         z-index: 10000;
//         backdrop-filter: blur(5px);
//     }
    
//     .modal-content {
//         background: white;
//         border-radius: 16px;
//         padding: 20px;
//         max-width: 90%;
//         max-height: 90%;
//         overflow-y: auto;
//         box-shadow: 0 20px 50px rgba(0,0,0,0.3);
//     }
    
//     .modal-header {
//         display: flex;
//         justify-content: space-between;
//         align-items: center;
//     }
    
//     .close-btn {
//         background: #f5f5f5;
//         border: none;
//         border-radius: 50%;
//         width: 30px;
//         height: 30px;
//         cursor: pointer;
//         font-size: 18px;
//         color: #666;
//         transition: all 0.2s ease;
//     }
    
//     .close-btn:hover {
//         background: #e0e0e0;
//         transform: rotate(90deg);
//     }
    
//     .modal-footer {
//         display: flex;
//         gap: 10px;
//         justify-content: flex-end;
//         margin-top: 20px;
//     }
    
//     .btn-primary {
//         background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
//         color: white;
//         border: none;
//         padding: 10px 20px;
//         border-radius: 6px;
//         cursor: pointer;
//         font-weight: 500;
//         transition: all 0.2s ease;
//     }
    
//     .btn-primary:hover {
//         transform: translateY(-1px);
//         box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
//     }
    
//     .btn-secondary {
//         background: #f8fafc;
//         color: #64748b;
//         border: 1px solid #e2e8f0;
//         padding: 10px 20px;
//         border-radius: 6px;
//         cursor: pointer;
//         font-weight: 500;
//         transition: all 0.2s ease;
//     }
    
//     .btn-secondary:hover {
//         background: #e2e8f0;
//     }
    
//     .job-header {
//         display: flex;
//         justify-content: space-between;
//         align-items: flex-start;
//         margin-bottom: 15px;
//     }
    
//     .job-title {
//         color: #2d3748;
//         margin: 0 0 8px 0;
//         cursor: pointer;
//         transition: color 0.2s ease;
//         font-size: 1.2rem;
//         font-weight: 600;
//     }
    
//     .job-title:hover {
//         color: #4fc3f7;
//     }
    
//     .company-name {
//         color: #4a5568;
//         margin: 0 0 8px 0;
//         font-weight: 500;
//     }
    
//     .job-meta {
//         display: flex;
//         gap: 15px;
//         flex-wrap: wrap;
//     }
    
//     .job-meta span {
//         font-size: 0.9rem;
//         color: #718096;
//         display: flex;
//         align-items: center;
//         gap: 4px;
//     }
    
//     .job-actions {
//         display: flex;
//         gap: 8px;
//         flex-direction: column;
//     }
    
//     .job-description {
//         color: #4a5568;
//         line-height: 1.5;
//         margin: 15px 0;
//     }
    
//     .salary {
//         color: #38a169;
//         font-weight: 600;
//         margin: 10px 0;
//     }
    
//     .skills-container {
//         margin: 15px 0;
//     }
    
//     .skills-label {
//         font-weight: 600;
//         color: #2d3748;
//         margin-right: 10px;
//     }
    
//     .skill-tag {
//         display: inline-block;
//         background: #edf2f7;
//         color: #4a5568;
//         padding: 4px 8px;
//         border-radius: 4px;
//         font-size: 0.8rem;
//         margin-right: 6px;
//         margin-bottom: 4px;
//     }
    
//     .skill-tag.more {
//         background: #bee3f8;
//         color: #2b6cb0;
//     }
    
//     .job-footer {
//         margin-top: 15px;
//         padding-top: 15px;
//         border-top: 1px solid #e2e8f0;
//     }
    
//     .job-info {
//         display: flex;
//         gap: 15px;
//         flex-wrap: wrap;
//         margin-bottom: 10px;
//     }
    
//     .job-info span {
//         font-size: 0.85rem;
//         color: #718096;
//     }
    
//     .posted-date {
//         color: #4a5568 !important;
//     }
    
//     .alumni-posted {
//         color: #d69e2e !important;
//         font-weight: 500;
//     }
    
//     .saved-date {
//         color: #38a169 !important;
//         font-weight: 500;
//     }
    
//     .featured-badge, .urgent-badge, .local-badge {
//         position: absolute;
//         top: 15px;
//         right: 15px;
//         padding: 4px 8px;
//         border-radius: 4px;
//         font-size: 0.75rem;
//         font-weight: 600;
//         z-index: 1;
//     }
    
//     .featured-badge {
//         background: linear-gradient(135deg, #ffd700, #ffed4e);
//         color: #744210;
//     }
    
//     .urgent-badge {
//         background: linear-gradient(135deg, #ff6b6b, #ee5a52);
//         color: white;
//         top: 45px;
//     }
    
//     .local-badge {
//         background: linear-gradient(135deg, #4ecdc4, #44a08d);
//         color: white;
//         top: 75px;
//     }
    
//     .remote-badge {
//         background: #e6fffa;
//         color: #00a88f;
//         padding: 2px 6px;
//         border-radius: 3px;
//         font-size: 0.75rem;
//     }
// `;
// document.head.appendChild(style);

// job-portal.js - Enhanced Job Portal with Save Jobs Functionality

// Global variables
let currentJobsPage = 1;
let totalJobsPages = 1;
let currentJobFilters = {};
let savedJobsData = [];
let isViewingSavedJobs = false;

// API Configuration
const API_BASE_URL = 'http://127.0.0.1:5000/api';

// Token management
function getAuthToken() {
    return localStorage.getItem('auth_token');
}

function getAuthHeaders() {
    const token = getAuthToken();
    return token ? {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    } : {
        'Content-Type': 'application/json'
    };
}

function isAuthenticated() {
    return !!getAuthToken();
}

// ===============================
// SAVE/UNSAVE JOB FUNCTIONALITY
// ===============================

async function toggleSaveJob(jobId, element) {
    if (!isAuthenticated()) {
        showToast('Please login to save jobs', 'error');
        showLoginModal();
        return;
    }

    try {
        // Get current save status
        const isSaved = element.classList.contains('saved');
        const originalHTML = element.innerHTML;
        
        // Show loading state
        element.innerHTML = isSaved ? 'Unsaving...' : 'Saving...';
        element.disabled = true;
        element.style.opacity = '0.6';

        let response;
        if (isSaved) {
            // Unsave the job
            response = await fetch(`${API_BASE_URL}/jobs/${jobId}/unsave`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
        } else {
            // Save the job
            response = await fetch(`${API_BASE_URL}/jobs/${jobId}/save`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({})
            });
        }

        const result = await response.json();

        if (result.success) {
            // Update UI based on new status
            updateSaveButtonUI(element, !isSaved);
            
            const message = isSaved ? 'Job removed from saved jobs' : 'Job saved successfully!';
            showToast(message, 'success');
            
            // If we're viewing saved jobs and unsaving, remove from view
            if (isViewingSavedJobs && isSaved) {
                const jobCard = element.closest('.job-card');
                if (jobCard) {
                    jobCard.style.transition = 'all 0.3s ease';
                    jobCard.style.opacity = '0';
                    jobCard.style.transform = 'translateX(-100%)';
                    setTimeout(() => {
                        jobCard.remove();
                        // If no more jobs, show empty state
                        const jobListings = document.getElementById('job-listings');
                        if (jobListings.children.length === 0) {
                            displayNoSavedJobsState();
                        }
                    }, 300);
                }
            }
        } else {
            throw new Error(result.message || 'Failed to update job save status');
        }

    } catch (error) {
        console.error('Error toggling job save:', error);
        showToast(error.message || 'Failed to save job', 'error');
        
        // Reset button state
        element.innerHTML = originalHTML;
        
    } finally {
        element.disabled = false;
        element.style.opacity = '1';
    }
}

function updateSaveButtonUI(element, isSaved) {
    if (isSaved) {
        element.classList.add('saved');
        element.innerHTML = '✅ Saved';
        element.style.background = '#4caf50';
        element.style.color = 'white';
        element.style.borderColor = '#4caf50';
    } else {
        element.classList.remove('saved');
        element.innerHTML = '💾 Save Job';
        element.style.background = '#f8fafc';
        element.style.color = '#4fc3f7';
        element.style.borderColor = '#4fc3f7';
    }
}

// ===============================
// SAVED JOBS MANAGEMENT
// ===============================

async function showSavedJobs() {
    if (!isAuthenticated()) {
        showToast('Please login to view saved jobs', 'error');
        showLoginModal();
        return;
    }

    try {
        isViewingSavedJobs = true;
        
        // Show loading state
        const jobListings = document.getElementById('job-listings');
        jobListings.innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <div class="loading-spinner"></div>
                <h3 style="color: #666; margin: 20px 0 0 0;">Loading your saved jobs...</h3>
            </div>
        `;

        const response = await fetch(`${API_BASE_URL}/saved-jobs`, {
            headers: getAuthHeaders()
        });

        const result = await response.json();

        if (result.success) {
            savedJobsData = result.saved_jobs;
            displaySavedJobs(result.saved_jobs, result.pagination);
            
            // Update search info
            updateSavedJobsHeader(result.saved_jobs.length);
        } else {
            throw new Error(result.message || 'Failed to load saved jobs');
        }

    } catch (error) {
        console.error('Error loading saved jobs:', error);
        showToast('Failed to load saved jobs', 'error');
        displaySavedJobsError(error.message);
    }
}

function updateSavedJobsHeader(count) {
    const searchInfo = document.getElementById('job-search-info');
    searchInfo.innerHTML = `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 12px; margin-bottom: 25px; color: white;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h3 style="margin: 0; font-size: 1.3rem; display: flex; align-items: center; gap: 10px;">
                        💾 Your Saved Jobs
                    </h3>
                    <p style="margin: 8px 0 0 0; opacity: 0.9;">
                        You have ${count} saved job${count !== 1 ? 's' : ''}
                    </p>
                </div>
                <button onclick="backToAllJobs()" class="search-btn" style="background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3); backdrop-filter: blur(10px);">
                    ← Back to All Jobs
                </button>
            </div>
        </div>
    `;
}

function backToAllJobs() {
    isViewingSavedJobs = false;
    document.getElementById('job-search-info').innerHTML = '';
    loadJobs();
}

function displaySavedJobs(savedJobs, pagination) {
    const jobListings = document.getElementById('job-listings');
    
    if (!savedJobs || savedJobs.length === 0) {
        displayNoSavedJobsState();
        return;
    }

    let jobsHTML = '';
    
    savedJobs.forEach(savedJobData => {
        if (!savedJobData.job) return; // Skip if job is null
        
        const job = savedJobData.job;
        const skills = Array.isArray(job.skills) ? job.skills : [];
        
        jobsHTML += `
            <div class="job-card saved-job-card" style="position: relative; border-left: 4px solid #4caf50;">
                ${job.featured ? '<div class="featured-badge">⭐ Featured</div>' : ''}
                ${job.urgency_level === 'urgent' ? '<div class="urgent-badge">🔥 Urgent</div>' : ''}
                
                <div class="job-header">
                    <div>
                        <h3 class="job-title" onclick="showJobDetails(${job.id})">${job.title}</h3>
                        <p class="company-name">🏢 ${job.company}</p>
                        <div class="job-meta">
                            <span class="location">📍 ${job.location || 'Location not specified'}</span>
                            <span class="job-type">💼 ${job.job_type}</span>
                            ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
                        </div>
                    </div>
                    <div class="job-actions">
                        <button onclick="toggleSaveJob(${job.id}, this)" 
                                class="save-btn saved" 
                                style="background: #4caf50; color: white; border: 1px solid #4caf50;">
                            ✅ Saved
                        </button>
                        <button onclick="showJobDetails(${job.id})" class="view-btn">
                            👁️ View Details
                        </button>
                    </div>
                </div>

                <div class="job-details">
                    <p class="job-description">${job.description ? job.description.substring(0, 200) + '...' : 'No description available'}</p>
                    
                    ${job.salary_range ? `<p class="salary">💰 ${job.salary_range}</p>` : ''}
                    
                    ${skills.length > 0 ? `
                        <div class="skills-container">
                            <span class="skills-label">Skills:</span>
                            ${skills.slice(0, 5).map(skill => 
                                `<span class="skill-tag">${skill}</span>`
                            ).join('')}
                            ${skills.length > 5 ? `<span class="skill-tag more">+${skills.length - 5} more</span>` : ''}
                        </div>
                    ` : ''}
                    
                    <div class="job-footer">
                        <div class="job-info">
                            <span class="posted-date">🕒 ${job.days_since_posted || 'Recently posted'}</span>
                            <span class="saved-date" style="color: #4caf50; font-weight: 500;">💾 Saved ${savedJobData.days_since_saved || 'recently'}</span>
                            ${job.posted_by_name ? `<span class="alumni-posted">🎓 Posted by ${job.posted_by_name}</span>` : ''}
                        </div>
                        
                        ${savedJobData.notes ? `
                            <div class="saved-notes" style="margin-top: 12px; padding: 12px; background: #e8f5e8; border-radius: 8px; border-left: 3px solid #4caf50;">
                                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                                    <span style="font-weight: 600; color: #2e7d32;">📝 Your Notes:</span>
                                </div>
                                <p style="margin: 0; color: #2e7d32; line-height: 1.4;">${savedJobData.notes}</p>
                            </div>
                        ` : ''}
                        
                        <div style="margin-top: 12px;">
                            <button onclick="addJobNotes(${savedJobData.id}, '${escapeQuotes(savedJobData.notes || '')}')" 
                                    class="notes-btn" 
                                    style="background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; padding: 8px 15px; border-radius: 6px; font-size: 0.85rem; cursor: pointer; transition: all 0.2s;">
                                📝 ${savedJobData.notes ? 'Edit Notes' : 'Add Notes'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    jobListings.innerHTML = jobsHTML;
    
    // Update pagination if needed
    if (pagination && pagination.pages > 1) {
        displayJobPagination(pagination);
    } else {
        document.getElementById('job-pagination').style.display = 'none';
    }
}

function displayNoSavedJobsState() {
    const jobListings = document.getElementById('job-listings');
    jobListings.innerHTML = `
        <div style="text-align: center; padding: 80px 20px; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); border-radius: 16px; margin: 20px 0;">
            <div style="font-size: 4rem; margin-bottom: 20px; opacity: 0.6;">💾</div>
            <h3 style="color: #4a5568; margin: 0 0 12px 0; font-size: 1.5rem;">No Saved Jobs Yet</h3>
            <p style="color: #718096; margin: 0 0 25px 0; font-size: 1.1rem; line-height: 1.5; max-width: 400px; margin-left: auto; margin-right: auto;">
                Start browsing jobs and save the ones that catch your interest. Build your personal collection of opportunities!
            </p>
            <button onclick="backToAllJobs()" class="search-btn" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; font-size: 1.1rem; border-radius: 25px; border: none; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                🔍 Browse Jobs
            </button>
        </div>
    `;
}

function displaySavedJobsError(errorMessage) {
    const jobListings = document.getElementById('job-listings');
    jobListings.innerHTML = `
        <div style="text-align: center; padding: 60px; background: #ffebee; border-radius: 12px; margin: 20px 0;">
            <div style="font-size: 3rem; margin-bottom: 20px; color: #e57373;">⚠️</div>
            <h3 style="color: #c62828; margin: 0 0 10px 0;">Failed to Load Saved Jobs</h3>
            <p style="color: #d32f2f; margin: 0 0 20px 0;">${errorMessage}</p>
            <button onclick="showSavedJobs()" class="search-btn" style="background: #f44336; color: white; margin-right: 10px;">
                Try Again
            </button>
            <button onclick="backToAllJobs()" class="search-btn" style="background: #757575; color: white;">
                Back to Jobs
            </button>
        </div>
    `;
}

// ===============================
// NOTES FUNCTIONALITY FOR SAVED JOBS
// ===============================

function addJobNotes(savedJobId, currentNotes = '') {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 550px; animation: modalSlideIn 0.3s ease;">
            <div class="modal-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 12px 12px 0 0; margin: -20px -20px 20px -20px;">
                <h3 style="margin: 0; display: flex; align-items: center; gap: 10px;">📝 Job Notes</h3>
                <button onclick="this.closest('.modal-overlay').remove()" class="close-btn" style="color: white; background: rgba(255,255,255,0.2);">&times;</button>
            </div>
            <div class="modal-body">
                <p style="color: #666; margin-bottom: 15px;">Add personal notes about why you saved this job:</p>
                <textarea id="job-notes" 
                         placeholder="e.g., Great company culture, matches my skills, good salary range, need to research more about the team..." 
                         style="width: 100%; height: 120px; padding: 15px; border: 2px solid #e2e8f0; border-radius: 8px; resize: vertical; font-family: inherit; line-height: 1.4;">${currentNotes}</textarea>
                <div style="text-align: right; margin-top: 8px; color: #718096; font-size: 0.9rem;">
                    <span id="notes-char-count">${currentNotes.length}</span>/500 characters
                </div>
            </div>
            <div class="modal-footer">
                <button onclick="this.closest('.modal-overlay').remove()" 
                        class="btn-secondary">Cancel</button>
                <button onclick="saveJobNotes(${savedJobId})" 
                        class="btn-primary">Save Notes</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const textarea = document.getElementById('job-notes');
    textarea.focus();
    
    // Add character counter
    textarea.addEventListener('input', function() {
        const charCount = document.getElementById('notes-char-count');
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
}

async function saveJobNotes(savedJobId) {
    try {
        const notesTextarea = document.getElementById('job-notes');
        const notes = notesTextarea.value.trim();
        
        if (notes.length > 500) {
            showToast('Notes must be 500 characters or less', 'error');
            return;
        }
        
        // Show saving state
        const saveBtn = document.querySelector('.btn-primary');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;
        
        const response = await fetch(`${API_BASE_URL}/saved-jobs/${savedJobId}/notes`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ notes: notes })
        });

        const result = await response.json();

        if (result.success) {
            showToast('Notes saved successfully!', 'success');
            document.querySelector('.modal-overlay').remove();
            
            // Refresh saved jobs to show updated notes
            if (isViewingSavedJobs) {
                showSavedJobs();
            }
        } else {
            throw new Error(result.message || 'Failed to save notes');
        }

    } catch (error) {
        console.error('Error saving notes:', error);
        showToast(error.message || 'Failed to save notes', 'error');
        
        // Reset save button
        const saveBtn = document.querySelector('.btn-primary');
        if (saveBtn) {
            saveBtn.textContent = 'Save Notes';
            saveBtn.disabled = false;
        }
    }
}

// ===============================
// ENHANCED JOB SEARCH & DISPLAY
// ===============================

async function loadJobs(page = 1) {
    try {
        isViewingSavedJobs = false;
        
        // Show loading state
        const jobListings = document.getElementById('job-listings');
        jobListings.innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <div class="loading-spinner"></div>
                <h3 style="color: #666; margin: 20px 0 0 0;">Loading jobs...</h3>
            </div>
        `;

        // Clear search info when loading all jobs
        document.getElementById('job-search-info').innerHTML = '';

        // Get user location for better job matching
        const userLocation = getUserLocation();

        // Build query parameters
        const params = new URLSearchParams({
            page: page,
            limit: 12,
            ...currentJobFilters
        });

        if (userLocation) {
            params.append('user_location', userLocation);
        }

        const response = await fetch(`${API_BASE_URL}/jobs?${params}`, {
            headers: getAuthHeaders()
        });

        const result = await response.json();

        if (result.success) {
            displayJobs(result.jobs, result.pagination, result.statistics);
            currentJobsPage = page;
            totalJobsPages = result.pagination.pages;
        } else {
            throw new Error(result.message || 'Failed to load jobs');
        }

    } catch (error) {
        console.error('Error loading jobs:', error);
        showToast('Failed to load jobs', 'error');
        
        // Show error state
        document.getElementById('job-listings').innerHTML = `
            <div style="text-align: center; padding: 60px; background: #ffebee; border-radius: 12px; margin: 20px 0;">
                <div style="font-size: 3rem; margin-bottom: 20px; color: #e57373;">⚠️</div>
                <h3 style="color: #c62828; margin: 0 0 10px 0;">Failed to Load Jobs</h3>
                <p style="color: #d32f2f; margin: 0 0 20px 0;">${error.message}</p>
                <button onclick="loadJobs()" class="search-btn" style="background: #f44336; color: white;">
                    Try Again
                </button>
            </div>
        `;
    }
}

function displayJobs(jobs, pagination, statistics) {
    const jobListings = document.getElementById('job-listings');
    
    if (!jobs || jobs.length === 0) {
        jobListings.innerHTML = `
            <div style="text-align: center; padding: 60px; background: #f9f9f9; border-radius: 12px; margin: 20px 0;">
                <div style="font-size: 3rem; margin-bottom: 20px; opacity: 0.5;">🔍</div>
                <h3 style="color: #666; margin: 0 0 10px 0;">No Jobs Found</h3>
                <p style="color: #999; margin: 0 0 20px 0;">Try adjusting your search filters or check back later for new opportunities.</p>
                <button onclick="clearJobSearch()" class="search-btn" style="background: #4fc3f7; color: white;">
                    Clear Filters
                </button>
            </div>
        `;
        return;
    }

    let jobsHTML = '';
    
    jobs.forEach(job => {
        const skills = Array.isArray(job.skills) ? job.skills : [];
        
        jobsHTML += `
            <div class="job-card" style="position: relative;">
                ${job.featured ? '<div class="featured-badge">⭐ Featured</div>' : ''}
                ${job.urgency_level === 'urgent' ? '<div class="urgent-badge">🔥 Urgent</div>' : ''}
                ${job.is_local ? '<div class="local-badge">📍 Near You</div>' : ''}
                
                <div class="job-header">
                    <div>
                        <h3 class="job-title" onclick="showJobDetails(${job.id})">${job.title}</h3>
                        <p class="company-name">🏢 ${job.company}</p>
                        <div class="job-meta">
                            <span class="location">📍 ${job.location || 'Location not specified'}</span>
                            <span class="job-type">💼 ${job.job_type}</span>
                            ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
                        </div>
                    </div>
                    <div class="job-actions">
                        <button onclick="toggleSaveJob(${job.id}, this)" 
                                class="save-btn ${job.is_saved ? 'saved' : ''}" 
                                style="${job.is_saved ? 'background: #4caf50; color: white; border: 1px solid #4caf50;' : 'background: #f8fafc; color: #4fc3f7; border: 1px solid #4fc3f7;'}">
                            ${job.is_saved ? '✅ Saved' : '💾 Save Job'}
                        </button>
                        <button onclick="showJobDetails(${job.id})" class="view-btn">
                            👁️ View Details
                        </button>
                    </div>
                </div>

                <div class="job-details">
                    <p class="job-description">${job.description ? job.description.substring(0, 200) + '...' : 'No description available'}</p>
                    
                    ${job.salary_range ? `<p class="salary">💰 ${job.salary_range}</p>` : ''}
                    
                    ${skills.length > 0 ? `
                        <div class="skills-container">
                            <span class="skills-label">Skills:</span>
                            ${skills.slice(0, 5).map(skill => 
                                `<span class="skill-tag">${skill}</span>`
                            ).join('')}
                            ${skills.length > 5 ? `<span class="skill-tag more">+${skills.length - 5} more</span>` : ''}
                        </div>
                    ` : ''}
                    
                    <div class="job-footer">
                        <div class="job-info">
                            <span class="posted-date">🕒 ${job.days_since_posted || 'Recently posted'}</span>
                            ${job.posted_by_name ? `<span class="alumni-posted">🎓 Posted by ${job.posted_by_name}</span>` : ''}
                            ${job.view_count ? `<span class="view-count">👁️ ${job.view_count} views</span>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    jobListings.innerHTML = jobsHTML;
    
    // Display pagination
    if (pagination && pagination.pages > 1) {
        displayJobPagination(pagination);
    } else {
        document.getElementById('job-pagination').style.display = 'none';
    }

    // Update statistics if provided
    if (statistics) {
        updateJobStatistics(statistics);
    }
}

// ===============================
// SEARCH AND FILTER FUNCTIONS
// ===============================

async function searchJobs() {
    const search = document.getElementById('job-search').value.trim();
    const location = document.getElementById('location-filter').value;
    const salary = document.getElementById('salary-filter').value;
    
    // Update current filters
    currentJobFilters = {};
    if (search) currentJobFilters.search = search;
    if (location) currentJobFilters.location = location;
    if (salary) currentJobFilters.salary = salary;
    
    // Reset to first page and load jobs
    await loadJobs(1);
    
    // Update search info
    updateSearchInfo(currentJobFilters);
}

function clearJobSearch() {
    // Clear all form inputs
    document.getElementById('job-search').value = '';
    document.getElementById('location-filter').value = '';
    document.getElementById('salary-filter').value = '';
    
    // Clear filters and reload
    currentJobFilters = {};
    loadJobs(1);
    
    // Clear search info
    document.getElementById('job-search-info').innerHTML = '';
}

// ===============================
// UTILITY FUNCTIONS
// ===============================

function escapeQuotes(str) {
    if (!str) return '';
    return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
}

function getUserLocation() {
    // Try to get user location from profile or localStorage
    const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
    return userProfile.location || localStorage.getItem('user_location') || '';
}

function showToast(message, type = 'info') {
    // Remove existing toasts
    const existingToasts = document.querySelectorAll('.toast');
    existingToasts.forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 350px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    // Set background color and icon based on type
    const config = {
        success: { bg: '#10b981', icon: '✅' },
        error: { bg: '#ef4444', icon: '❌' },
        warning: { bg: '#f59e0b', icon: '⚠️' },
        info: { bg: '#3b82f6', icon: 'ℹ️' }
    };
    
    const { bg, icon } = config[type] || config.info;
    toast.style.background = bg;
    toast.innerHTML = `${icon} ${message}`;
    
    document.body.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ===============================
// INITIALIZATION
// ===============================

// Load jobs when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Load initial jobs
    loadJobs();
    
    // Add event listeners for Enter key on search
    const jobSearchInput = document.getElementById('job-search');
    if (jobSearchInput) {
        jobSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchJobs();
            }
        });
    }
});

// CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes modalSlideIn {
        from { transform: translateY(-20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    
    .loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #e2e8f0;
        border-top: 4px solid #4fc3f7;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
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
        transform: translateY(-3px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.15);
    }
    
    .saved-job-card {
        background: linear-gradient(135deg, #f8fff9 0%, #f0fff4 100%);
        border-left: 4px solid #4caf50 !important;
    }
    
    .save-btn, .view-btn, .notes-btn {
        transition: all 0.2s ease;
        border-radius: 6px;
        padding: 8px 16px;
        font-size: 0.9rem;
        cursor: pointer;
        border: none;
        font-weight: 500;
    }
    
    .save-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    
    .view-btn {
        background: #e3f2fd;
        color: #1976d2;
        border: 1px solid #1976d2;
    }
    
    .view-btn:hover {
        background: #1976d2;
        color: white;
    }
    
    .notes-btn:hover {
        background: #fff8e1;
        transform: scale(1.02);
    }
    
    .quick-filter-btn {
        transition: all 0.2s ease;
    }
    
    .quick-filter-btn:hover {
        transform: scale(1.05);
        opacity: 0.8;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    
    .pagination-btn {
        padding: 8px 12px;
        margin: 0 2px;
        border: 1px solid #ddd;
        background: white;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.2s ease;
        font-weight: 500;
    }
    
    .pagination-btn:hover {
        background: #f5f5f5;
        transform: translateY(-1px);
    }
    
    .pagination-btn.active {
        background: #4fc3f7;
        color: white;
        border-color: #4fc3f7;
    }
    
    .pagination-ellipsis {
        padding: 8px 4px;
        color: #999;
    }
    
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        backdrop-filter: blur(5px);
    }
    
    .modal-content {
        background: white;
        border-radius: 16px;
        padding: 20px;
        max-width: 90%;
        max-height: 90%;
        overflow-y: auto;
        box-shadow: 0 20px 50px rgba(0,0,0,0.3);
    }
    
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .close-btn {
        background: #f5f5f5;
        border: none;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        cursor: pointer;
        font-size: 18px;
        color: #666;
        transition: all 0.2s ease;
    }
    
    .close-btn:hover {
        background: #e0e0e0;
        transform: rotate(90deg);
    }
    
    .modal-footer {
        display: flex;
        gap: 10px;
        justify-content: flex-end;
        margin-top: 20px;
    }
    
    .btn-primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s ease;
    }
    
    .btn-primary:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
    
    .btn-secondary {
        background: #f8fafc;
        color: #64748b;
        border: 1px solid #e2e8f0;
        padding: 10px 20px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s ease;
    }
    
    .btn-secondary:hover {
        background: #e2e8f0;
    }
    
    .job-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 15px;
    }
    
    .job-title {
        color: #2d3748;
        margin: 0 0 8px 0;
        cursor: pointer;
        transition: color 0.2s ease;
        font-size: 1.2rem;
        font-weight: 600;
    }
    
    .job-title:hover {
        color: #4fc3f7;
    }
    
    .company-name {
        color: #4a5568;
        margin: 0 0 8px 0;
        font-weight: 500;
    }
    
    .job-meta {
        display: flex;
        gap: 15px;
        flex-wrap: wrap;
    }
    
    .job-meta span {
        font-size: 0.9rem;
        color: #718096;
        display: flex;
        align-items: center;
        gap: 4px;
    }
    
    .job-actions {
        display: flex;
        gap: 8px;
        flex-direction: column;
    }
    
    .job-description {
        color: #4a5568;
        line-height: 1.5;
        margin: 15px 0;
    }
    
    .salary {
        color: #38a169;
        font-weight: 600;
        margin: 10px 0;
    }
    
    .skills-container {
        margin: 15px 0;
    }
    
    .skills-label {
        font-weight: 600;
        color: #2d3748;
        margin-right: 10px;
    }
    
    .skill-tag {
        display: inline-block;
        background: #edf2f7;
        color: #4a5568;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 0.8rem;
        margin-right: 6px;
        margin-bottom: 4px;
    }
    
    .skill-tag.more {
        background: #bee3f8;
        color: #2b6cb0;
    }
    
    .job-footer {
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid #e2e8f0;
    }
    
    .job-info {
        display: flex;
        gap: 15px;
        flex-wrap: wrap;
        margin-bottom: 10px;
    }
    
    .job-info span {
        font-size: 0.85rem;
        color: #718096;
    }
    
    .posted-date {
        color: #4a5568 !important;
    }
    
    .alumni-posted {
        color: #d69e2e !important;
        font-weight: 500;
    }
    
    .saved-date {
        color: #38a169 !important;
        font-weight: 500;
    }
    
    .featured-badge, .urgent-badge, .local-badge {
        position: absolute;
        top: 15px;
        right: 15px;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 0.75rem;
        font-weight: 600;
        z-index: 1;
    }
    
    .featured-badge {
        background: linear-gradient(135deg, #ffd700, #ffed4e);
        color: #744210;
    }
    
    .urgent-badge {
        background: linear-gradient(135deg, #ff6b6b, #ee5a52);
        color: white;
        top: 45px;
    }
    
    .local-badge {
        background: linear-gradient(135deg, #4ecdc4, #44a08d);
        color: white;
        top: 75px;
    }
    
    .remote-badge {
        background: #e6fffa;
        color: #00a88f;
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 0.75rem;
    }
`;
document.head.appendChild(style);