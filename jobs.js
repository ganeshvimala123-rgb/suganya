
// jobs.js - Enhanced Job Portal with Location-Based Search and Alumni Job Posting
// Path: js/jobs.js

// ===============================
// GLOBAL VARIABLES
// ===============================

let currentJobFilters = {};
let allJobs = [];
let userLocation = null;

// ===============================
// LOCATION DETECTION AND MANAGEMENT
// ===============================

function initializeLocationServices() {
    console.log('[JOBS] Initializing location services...');
    
    // Get user location from profile first
    if (window.currentUser && window.currentUser.location) {
        userLocation = window.currentUser.location;
        console.log('[JOBS] Using profile location:', userLocation);
        updateLocationFilter();
    }
    
    // Offer to detect current location
    if (navigator.geolocation && !userLocation) {
        navigator.geolocation.getCurrentPosition(
            handleLocationSuccess,
            handleLocationError,
            { timeout: 5000, enableHighAccuracy: false }
        );
    }
}

function handleLocationSuccess(position) {
    const { latitude, longitude } = position.coords;
    console.log('[JOBS] Location detected:', latitude, longitude);
    
    // Reverse geocoding to get city name (you can implement this with a geocoding API)
    // For now, we'll use a simple approximation
    reverseGeocode(latitude, longitude);
}

function handleLocationError(error) {
    console.log('[JOBS] Location detection failed:', error.message);
    // Use profile location or default
}

async function reverseGeocode(lat, lng) {
    try {
        // This is a placeholder - in production you'd use Google Maps API or similar
        // For now, we'll just set a default based on coordinates
        const response = await fetch(`https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=YOUR_API_KEY&limit=1`);
        if (response.ok) {
            const data = await response.json();
            if (data.results.length > 0) {
                const location = data.results[0].components;
                userLocation = `${location.city || location.town || location.village}, ${location.state || location.county}, ${location.country}`;
                updateLocationFilter();
            }
        }
    } catch (error) {
        console.log('[JOBS] Geocoding failed, using profile location');
    }
}

function updateLocationFilter() {
    const locationFilter = document.getElementById('location-filter');
    if (locationFilter && userLocation) {
        // Add user's location as the first option
        const userLocationOption = document.createElement('option');
        userLocationOption.value = userLocation.toLowerCase();
        userLocationOption.textContent = `Near me (${userLocation})`;
        
        // Insert after "All Locations"
        locationFilter.insertBefore(userLocationOption, locationFilter.children[2]);
        
        // Auto-select user location
        locationFilter.value = userLocation.toLowerCase();
    }
}

// ===============================
// ENHANCED JOB DATA LOADING
// ===============================

async function loadJobs(searchParams = {}) {
    const container = document.getElementById('job-listings');
    if (!container) return;

    // Show loading state
    container.innerHTML = `
        <div style="text-align: center; padding: 50px; color: #7f8c8d;">
            <div class="loading-spinner" style="margin: 0 auto 20px;"></div>
            <h3>Loading jobs...</h3>
            <p>Finding the best opportunities for you</p>
        </div>
    `;

    try {
        // Add user location context to search
        if (userLocation && !searchParams.location) {
            searchParams.user_location = userLocation;
        }

        const response = await window.apiService.getJobs(searchParams);
        
        if (response.success && response.jobs) {
            allJobs = response.jobs;
            displayJobs(response.jobs, searchParams);
            updateJobStats(response.jobs, searchParams);
        } else {
            displayNoJobsMessage();
        }
    } catch (error) {
        displayJobsError(error);
    }
}

function updateJobStats(jobs, searchParams) {
    const hasFilters = Object.keys(searchParams).length > 0;
    const localJobs = jobs.filter(job => isLocalJob(job));
    const alumniJobs = jobs.filter(job => job.posted_by_name);
    
    // Update search results info
    const searchInfo = document.getElementById('job-search-info');
    if (searchInfo) {
        searchInfo.innerHTML = `
            <div style="background: #f8fafc; border-radius: 10px; padding: 15px; margin: 20px 0; border-left: 4px solid #4fc3f7;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
                    <div>
                        <strong style="color: #2c3e50;">${jobs.length} jobs found</strong>
                        ${hasFilters ? '<span style="color: #7f8c8d;"> with current filters</span>' : ''}
                    </div>
                    <div style="display: flex; gap: 20px; font-size: 0.9rem; color: #7f8c8d;">
                        <span>📍 ${localJobs.length} in your area</span>
                        <span>🎓 ${alumniJobs.length} from alumni</span>
                    </div>
                </div>
            </div>
        `;
    }
}

function isLocalJob(job) {
    if (!userLocation || !job.location) return false;
    
    const userLocationLower = userLocation.toLowerCase();
    const jobLocationLower = job.location.toLowerCase();
    
    // Check if job location contains user location keywords
    const userParts = userLocationLower.split(',').map(part => part.trim());
    return userParts.some(part => jobLocationLower.includes(part));
}

// ===============================
// ENHANCED JOB DISPLAY
// ===============================

function displayJobs(jobs, searchParams = {}) {
    const container = document.getElementById('job-listings');
    if (!container) return;

    if (jobs.length === 0) {
        displayNoJobsMessage(searchParams);
        return;
    }

    // Sort jobs by relevance (local jobs first, then alumni posted, then by date)
    const sortedJobs = sortJobsByRelevance(jobs);

    container.innerHTML = sortedJobs.map((job, index) => createJobCard(job, index)).join('');

    // Add intersection observer for lazy loading if there are many jobs
    if (jobs.length > 10) {
        setupJobLazyLoading();
    }
}

function sortJobsByRelevance(jobs) {
    return jobs.sort((a, b) => {
        // Priority 1: Local jobs
        const aLocal = isLocalJob(a) ? 1 : 0;
        const bLocal = isLocalJob(b) ? 1 : 0;
        if (aLocal !== bLocal) return bLocal - aLocal;
        
        // Priority 2: Alumni posted
        const aAlumni = a.posted_by_name ? 1 : 0;
        const bAlumni = b.posted_by_name ? 1 : 0;
        if (aAlumni !== bAlumni) return bAlumni - aAlumni;
        
        // Priority 3: Recent jobs
        const aDate = new Date(a.created_at || 0);
        const bDate = new Date(b.created_at || 0);
        return bDate - aDate;
    });
}

function createJobCard(job, index) {
    const isLocal = isLocalJob(job);
    const isAlumniPosted = job.posted_by_name;
    const daysSincePosted = calculateDaysSincePosted(job.created_at);
    
    return `
        <div class="job-card" data-job-id="${job.id}" style="opacity: 0; animation: slideInUp 0.5s ease-out ${index * 0.1}s forwards;">
            <!-- Job Header -->
            <div class="job-header" style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                <div style="flex: 1;">
                    <div class="job-title" style="font-size: 1.3rem; font-weight: 600; color: #2c3e50; margin-bottom: 5px;">
                        ${job.title}
                    </div>
                    <div class="job-company" style="color: #4fc3f7; font-weight: 500; font-size: 1.1rem;">
                        ${job.company}
                    </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 5px; align-items: flex-end;">
                    ${isAlumniPosted ? `
                        <div class="alumni-badge" style="background: linear-gradient(45deg, #4fc3f7, #29b6f6); color: white; padding: 5px 10px; border-radius: 15px; font-size: 0.8rem; font-weight: 500;">
                            🎓 Alumni Posted
                        </div>
                    ` : ''}
                    ${isLocal ? `
                        <div class="local-badge" style="background: linear-gradient(45deg, #4caf50, #66bb6a); color: white; padding: 5px 10px; border-radius: 15px; font-size: 0.8rem; font-weight: 500;">
                            📍 Near You
                        </div>
                    ` : ''}
                </div>
            </div>

            <!-- Job Details -->
            <div class="job-details" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 15px;">
                <div class="detail-item" style="display: flex; align-items: center; gap: 8px; color: #7f8c8d; font-size: 0.95rem;">
                    <span style="color: #4fc3f7;">📍</span>
                    <span>${job.location || 'Location not specified'}</span>
                </div>
                <div class="detail-item" style="display: flex; align-items: center; gap: 8px; color: #7f8c8d; font-size: 0.95rem;">
                    <span style="color: #4fc3f7;">💰</span>
                    <span>${job.salary_range || 'Salary not disclosed'}</span>
                </div>
                <div class="detail-item" style="display: flex; align-items: center; gap: 8px; color: #7f8c8d; font-size: 0.95rem;">
                    <span style="color: #4fc3f7;">🏢</span>
                    <span>${job.job_type || 'Full-time'}</span>
                </div>
                <div class="detail-item" style="display: flex; align-items: center; gap: 8px; color: #7f8c8d; font-size: 0.95rem;">
                    <span style="color: #4fc3f7;">⏰</span>
                    <span>${daysSincePosted}</span>
                </div>
            </div>

            ${job.is_remote ? `
                <div class="remote-badge" style="display: inline-block; background: #e8f5e8; color: #4caf50; padding: 5px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 500; margin-bottom: 15px;">
                    🌐 Remote Work Available
                </div>
            ` : ''}

            <!-- Job Description -->
            <div class="job-description" style="color: #5a6c7d; line-height: 1.6; margin-bottom: 15px;">
                ${truncateDescription(job.description, 150)}
            </div>

            <!-- Skills -->
            ${job.skills && job.skills.length > 0 ? `
                <div class="job-skills" style="margin-bottom: 20px;">
                    <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 8px;">Required Skills:</div>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                        ${job.skills.map(skill => `
                            <span class="skill-tag" style="background: #e3f2fd; color: #1976d2; padding: 5px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 500;">
                                ${skill}
                            </span>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            <!-- Action Buttons -->
            <div class="job-actions" style="display: flex; gap: 10px; margin-top: auto;">
                <button onclick="applyJob(${job.id}, '${job.title}', '${job.company}')" 
                        class="apply-btn" 
                        style="background: linear-gradient(45deg, #4caf50, #66bb6a); color: white; border: none; flex: 1; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; transition: transform 0.2s;">
                    Apply Now
                </button>
                <button onclick="saveJob(${job.id}, '${job.title}')" 
                        class="save-btn" 
                        style="background: #f8fafc; color: #4fc3f7; border: 2px solid #4fc3f7; flex: 1; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.2s;">
                    Save Job
                </button>
                <button onclick="shareJob(${job.id}, '${job.title}', '${job.company}')" 
                        class="share-btn" 
                        style="background: #f8fafc; color: #7f8c8d; border: 2px solid #e0e0e0; padding: 10px 15px; border-radius: 8px; cursor: pointer; transition: all 0.2s;">
                    Share
                </button>
            </div>

            <!-- Alumni Contact (if alumni posted) -->
            ${isAlumniPosted ? `
                <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e0e0e0; color: #7f8c8d; font-size: 0.9rem;">
                    Posted by alumni: <strong style="color: #4fc3f7;">${job.posted_by_name}</strong>
                    <button onclick="contactAlumni(${job.posted_by})" 
                            style="background: none; border: none; color: #4fc3f7; text-decoration: underline; cursor: pointer; margin-left: 10px;">
                        Contact
                    </button>
                </div>
            ` : ''}
        </div>
    `;
}

// ===============================
// UTILITY FUNCTIONS
// ===============================

function calculateDaysSincePosted(createdAt) {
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

function truncateDescription(description, maxLength) {
    if (!description) return 'No description available';
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + '... <span style="color: #4fc3f7; cursor: pointer;" onclick="toggleDescription(this)">Read more</span>';
}

function toggleDescription(element) {
    const jobCard = element.closest('.job-card');
    const jobId = jobCard.dataset.jobId;
    const job = allJobs.find(j => j.id == jobId);
    
    if (job && job.description) {
        const descDiv = jobCard.querySelector('.job-description');
        if (element.textContent === 'Read more') {
            descDiv.innerHTML = job.description + ' <span style="color: #4fc3f7; cursor: pointer;" onclick="toggleDescription(this)">Show less</span>';
        } else {
            descDiv.innerHTML = truncateDescription(job.description, 150);
        }
    }
}

// ===============================
// ENHANCED SEARCH FUNCTIONS
// ===============================

async function searchJobs() {
    const searchBtn = document.querySelector('.search-btn');
    const originalText = searchBtn.textContent;
    
    // Show loading state
    searchBtn.textContent = 'Searching...';
    searchBtn.disabled = true;

    try {
        const searchParams = {
            search: document.getElementById('job-search').value.trim(),
            location: document.getElementById('location-filter').value,
            salary: document.getElementById('salary-filter').value
        };

        // Remove empty parameters
        Object.keys(searchParams).forEach(key => {
            if (!searchParams[key]) delete searchParams[key];
        });

        currentJobFilters = searchParams;
        await loadJobs(searchParams);

        // Show search suggestions based on results
        showSearchSuggestions(searchParams);
        
    } catch (error) {
        showNotification('Search failed. Please try again.', true);
    } finally {
        searchBtn.textContent = originalText;
        searchBtn.disabled = false;
    }
}

function clearJobSearch() {
    document.getElementById('job-search').value = '';
    document.getElementById('location-filter').value = '';
    document.getElementById('salary-filter').value = '';
    
    currentJobFilters = {};
    loadJobs();
}

function showSearchSuggestions(searchParams) {
    if (!allJobs || allJobs.length === 0) return;
    
    const suggestions = [];
    
    // Location suggestions
    const locations = [...new Set(allJobs.map(job => job.location).filter(Boolean))];
    
    // Skill suggestions
    const skills = [...new Set(allJobs.flatMap(job => job.skills || []))];
    
    // Company suggestions
    const companies = [...new Set(allJobs.map(job => job.company).filter(Boolean))];
    
    // You can implement a suggestions dropdown here
}

// ===============================
// JOB ACTION FUNCTIONS
// ===============================

function applyJob(jobId, jobTitle, company) {
    if (!window.currentUser) {
        showNotification('Please login to apply for jobs', true);
        showLoginModal();
        return;
    }
    
    // Create application modal or redirect to application form
    showJobApplicationModal(jobId, jobTitle, company);
}

function showJobApplicationModal(jobId, jobTitle, company) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <button class="modal-close" onclick="this.closest('.modal').remove()">×</button>
            <h2 style="color: #2c3e50; margin-bottom: 20px;">Apply for ${jobTitle}</h2>
            <p style="color: #7f8c8d; margin-bottom: 20px;">at <strong>${company}</strong></p>
            
            <div style="background: #f8fafc; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <h3 style="margin: 0 0 10px 0; color: #2c3e50;">Your Application Details</h3>
                <div style="color: #7f8c8d;">
                    <strong>Name:</strong> ${window.currentUser.full_name}<br>
                    <strong>Email:</strong> ${window.currentUser.email}<br>
                    <strong>Position:</strong> ${window.currentUser.position}<br>
                    <strong>Company:</strong> ${window.currentUser.company}
                </div>
            </div>
            
            <textarea placeholder="Why are you interested in this position? (Optional)" 
                      style="width: 100%; height: 100px; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-family: inherit; resize: vertical;"
                      id="application-message"></textarea>
            
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button onclick="submitJobApplication(${jobId}, '${jobTitle}', '${company}')" 
                        style="background: linear-gradient(45deg, #4caf50, #66bb6a); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; flex: 1;">
                    Submit Application
                </button>
                <button onclick="this.closest('.modal').remove()" 
                        style="background: #f8fafc; color: #7f8c8d; border: 2px solid #e0e0e0; padding: 10px 24px; border-radius: 8px; cursor: pointer;">
                    Cancel
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function submitJobApplication(jobId, jobTitle, company) {
    const message = document.getElementById('application-message').value;
    
    // Here you would normally send the application to your backend
    console.log('Submitting application:', { jobId, message, user: window.currentUser });
    
    // Close modal
    document.querySelector('.modal').remove();
    
    // Show success message
    showNotification(`Application submitted for ${jobTitle} at ${company}!`);
    
    // Optionally, track the application
    trackJobApplication(jobId, jobTitle, company);
}

function saveJob(jobId, jobTitle) {
    if (!window.currentUser) {
        showNotification('Please login to save jobs', true);
        showLoginModal();
        return;
    }
    
    // Add to saved jobs (implement local storage or backend storage)
    let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
    
    if (!savedJobs.includes(jobId)) {
        savedJobs.push(jobId);
        localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
        showNotification(`${jobTitle} saved to your favorites!`);
        
        // Update UI to show saved state
        updateSaveButton(jobId, true);
    } else {
        showNotification('Job already in your favorites');
    }
}

function shareJob(jobId, jobTitle, company) {
    if (navigator.share) {
        navigator.share({
            title: `Job Opportunity: ${jobTitle}`,
            text: `Check out this job opportunity at ${company}`,
            url: window.location.href + `#job-${jobId}`
        });
    } else {
        // Fallback: copy to clipboard
        const jobUrl = window.location.href + `#job-${jobId}`;
        navigator.clipboard.writeText(jobUrl).then(() => {
            showNotification('Job link copied to clipboard!');
        });
    }
}

function contactAlumni(alumniId) {
    if (!window.currentUser) {
        showNotification('Please login to contact alumni', true);
        showLoginModal();
        return;
    }
    
    // Redirect to alumni profile or open contact modal
    showSection('alumni');
    // You could also implement a direct messaging system
    showNotification('Redirecting to alumni network...');
}

// ===============================
// DISPLAY HELPER FUNCTIONS
// ===============================

function displayNoJobsMessage(searchParams = {}) {
    const container = document.getElementById('job-listings');
    const hasFilters = Object.keys(searchParams).length > 0;
    
    container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px; color: #7f8c8d;">
            <div style="font-size: 4rem; margin-bottom: 20px;">🔍</div>
            <h3 style="color: #2c3e50; margin-bottom: 10px;">
                ${hasFilters ? 'No jobs match your criteria' : 'No jobs available'}
            </h3>
            <p style="margin-bottom: 30px;">
                ${hasFilters ? 
                    'Try adjusting your search filters or check back later' : 
                    'Be the first to post a job opportunity for fellow alumni!'
                }
            </p>
            <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                ${hasFilters ? `
                    <button onclick="clearJobSearch()" 
                            style="background: linear-gradient(45deg, #4fc3f7, #29b6f6); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600;">
                        Clear Filters
                    </button>
                ` : ''}
                <button onclick="showPostJobModal()" 
                        style="background: #f8fafc; color: #4fc3f7; border: 2px solid #4fc3f7; padding: 10px 24px; border-radius: 8px; cursor: pointer; font-weight: 600;">
                    Post a Job
                </button>
            </div>
        </div>
    `;
}

function displayJobsError(error) {
    const container = document.getElementById('job-listings');
    container.innerHTML = `
        <div style="text-align: center; padding: 50px; color: #f44336;">
            <div style="font-size: 4rem; margin-bottom: 20px;">⚠️</div>
            <h3>Error loading jobs</h3>
            <p>Please check your connection and try again</p>
            <button onclick="loadJobs()" 
                    style="background: linear-gradient(45deg, #4fc3f7, #29b6f6); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; margin-top: 20px;">
                Retry
            </button>
        </div>
    `;
    console.error('Error loading jobs:', error);
}

// ===============================
// JOB POSTING FUNCTIONALITY
// ===============================

function showPostJobModal() {
    if (!window.currentUser) {
        showNotification('Please login to post jobs', true);
        showLoginModal();
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content wide">
            <button class="modal-close" onclick="this.closest('.modal').remove()">×</button>
            <h2 style="color: #2c3e50; margin-bottom: 20px;">Post a Job Opportunity</h2>
            
            <div class="form-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                <input type="text" id="post-job-title" placeholder="Job Title *" required>
                <input type="text" id="post-job-company" placeholder="Company Name *" value="${window.currentUser.company || ''}" required>
                <input type="text" id="post-job-location" placeholder="Job Location *" value="${userLocation || ''}" required>
                <select id="post-job-type" required>
                    <option value="">Job Type *</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Internship">Internship</option>
                </select>
                <input type="text" id="post-job-salary" placeholder="Salary Range (Optional)">
                <label style="display: flex; align-items: center; gap: 10px; color: #7f8c8d;">
                    <input type="checkbox" id="post-job-remote"> Remote work available
                </label>
            </div>
            
            <textarea id="post-job-description" 
                      placeholder="Job Description *" 
                      style="width: 100%; height: 120px; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-family: inherit; resize: vertical; margin-bottom: 20px;" 
                      required></textarea>
            
            <input type="text" id="post-job-skills" 
                   placeholder="Required Skills (comma-separated)" 
                   style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; margin-bottom: 20px;">
            
            <div style="display: flex; gap: 10px;">
                <button onclick="submitJobPost()" 
                        style="background: linear-gradient(45deg, #4caf50, #66bb6a); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; flex: 1;">
                    Post Job
                </button>
                <button onclick="this.closest('.modal').remove()" 
                        style="background: #f8fafc; color: #7f8c8d; border: 2px solid #e0e0e0; padding: 10px 24px; border-radius: 8px; cursor: pointer;">
                    Cancel
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function submitJobPost() {
    const jobData = {
        title: document.getElementById('post-job-title').value.trim(),
        company: document.getElementById('post-job-company').value.trim(),
        location: document.getElementById('post-job-location').value.trim(),
        job_type: document.getElementById('post-job-type').value,
        salary_range: document.getElementById('post-job-salary').value.trim() || null,
        is_remote: document.getElementById('post-job-remote').checked,
        description: document.getElementById('post-job-description').value.trim(),
        skills: document.getElementById('post-job-skills').value.trim()
    };
    
    // Validate required fields
    const requiredFields = ['title', 'company', 'location', 'job_type', 'description'];
    const missingFields = requiredFields.filter(field => !jobData[field]);
    
    if (missingFields.length > 0) {
        showNotification('Please fill in all required fields', true);
        return;
    }
    
    // Process skills
    if (jobData.skills) {
        jobData.skills = jobData.skills.split(',').map(skill => skill.trim()).filter(Boolean);
    }
    
    // Add poster information
    jobData.posted_by_name = window.currentUser.full_name;
    jobData.posted_by = window.currentUser.id;
    
    // Simulate posting (in real app, this would call your API)
    console.log('Posting job:', jobData);
    
    // Close modal
    document.querySelector('.modal').remove();
    
    // Show success message
    showNotification(`Job "${jobData.title}" posted successfully!`);
    
    // Refresh job listings to show the new job
    loadJobs();
}

// ===============================
// LOCATION-BASED FEATURES
// ===============================

function getLocationBasedJobs(jobs) {
    if (!userLocation) return jobs;
    
    const localJobs = jobs.filter(job => isLocalJob(job));
    const nearbyJobs = jobs.filter(job => !isLocalJob(job) && isNearbyJob(job));
    const otherJobs = jobs.filter(job => !isLocalJob(job) && !isNearbyJob(job));
    
    return [...localJobs, ...nearbyJobs, ...otherJobs];
}

function isNearbyJob(job) {
    if (!userLocation || !job.location) return false;
    
    const userLocationLower = userLocation.toLowerCase();
    const jobLocationLower = job.location.toLowerCase();
    
    // Check if job is in the same state/region
    const userParts = userLocationLower.split(',');
    const jobParts = jobLocationLower.split(',');
    
    if (userParts.length >= 2 && jobParts.length >= 2) {
        // Check if same state/region (second part of location)
        const userState = userParts[1].trim();
        const jobState = jobParts[1].trim();
        return userState === jobState;
    }
    
    return false;
}

function addLocationFilters() {
    const locationFilter = document.getElementById('location-filter');
    if (!locationFilter) return;
    
    // Get unique locations from all jobs
    const locations = [...new Set(allJobs.map(job => job.location).filter(Boolean))];
    
    // Sort locations by proximity to user
    const sortedLocations = locations.sort((a, b) => {
        const aLocal = a.toLowerCase().includes(userLocation?.toLowerCase() || '');
        const bLocal = b.toLowerCase().includes(userLocation?.toLowerCase() || '');
        if (aLocal !== bLocal) return bLocal - aLocal;
        return a.localeCompare(b);
    });
    
    // Clear existing options except the first few
    while (locationFilter.children.length > 3) {
        locationFilter.removeChild(locationFilter.lastChild);
    }
    
    // Add location options
    sortedLocations.forEach(location => {
        if (!Array.from(locationFilter.options).some(option => option.value === location.toLowerCase())) {
            const option = document.createElement('option');
            option.value = location.toLowerCase();
            option.textContent = location;
            locationFilter.appendChild(option);
        }
    });
}

// ===============================
// QUICK FILTER FUNCTIONS
// ===============================

function applyQuickFilter(filterType) {
    const searchParams = { ...currentJobFilters };
    
    switch (filterType) {
        case 'local':
            if (userLocation) {
                searchParams.location = userLocation.toLowerCase();
                document.getElementById('location-filter').value = userLocation.toLowerCase();
            }
            break;
        case 'remote':
            searchParams.remote = 'true';
            break;
        case 'alumni':
            searchParams.alumni_only = 'true';
            break;
        case 'recent':
            searchParams.posted_within = '7_days';
            break;
        case 'tech':
            searchParams.search = 'software developer engineer tech';
            document.getElementById('job-search').value = 'software developer engineer tech';
            break;
        case 'finance':
            searchParams.search = 'finance analyst banking';
            document.getElementById('job-search').value = 'finance analyst banking';
            break;
        case 'healthcare':
            searchParams.search = 'healthcare medical doctor nurse';
            document.getElementById('job-search').value = 'healthcare medical doctor nurse';
            break;
    }
    
    currentJobFilters = searchParams;
    loadJobs(searchParams);
    
    // Update UI to show active filter
    updateQuickFilterUI(filterType);
}

function updateQuickFilterUI(activeFilter) {
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeBtn = document.querySelector(`[onclick="applyQuickFilter('${activeFilter}')"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

// ===============================
// TRACKING AND ANALYTICS
// ===============================

function trackJobApplication(jobId, jobTitle, company) {
    const applications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
    applications.push({
        jobId,
        jobTitle,
        company,
        appliedAt: new Date().toISOString(),
        status: 'applied'
    });
    localStorage.setItem('jobApplications', JSON.stringify(applications));
}

function trackJobView(jobId) {
    const views = JSON.parse(localStorage.getItem('jobViews') || '[]');
    views.push({
        jobId,
        viewedAt: new Date().toISOString()
    });
    localStorage.setItem('jobViews', JSON.stringify(views));
}

function updateSaveButton(jobId, isSaved) {
    const jobCard = document.querySelector(`[data-job-id="${jobId}"]`);
    if (jobCard) {
        const saveBtn = jobCard.querySelector('.save-btn');
        if (saveBtn) {
            if (isSaved) {
                saveBtn.textContent = 'Saved';
                saveBtn.style.background = '#4caf50';
                saveBtn.style.color = 'white';
                saveBtn.style.border = '2px solid #4caf50';
            } else {
                saveBtn.textContent = 'Save Job';
                saveBtn.style.background = '#f8fafc';
                saveBtn.style.color = '#4fc3f7';
                saveBtn.style.border = '2px solid #4fc3f7';
            }
        }
    }
}

// ===============================
// LAZY LOADING AND PERFORMANCE
// ===============================

function setupJobLazyLoading() {
    const jobCards = document.querySelectorAll('.job-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const jobId = entry.target.dataset.jobId;
                trackJobView(jobId);
                observer.unobserve(entry.target);
            }
        });
    });
    
    jobCards.forEach(card => observer.observe(card));
}

// ===============================
// INITIALIZATION AND CLEANUP
// ===============================

function initializeJobPortal() {
    console.log('[JOBS] Initializing job portal...');
    
    // Initialize location services
    initializeLocationServices();
    
    // Load initial jobs
    loadJobs();
    
    // Set up search event listeners
    setupJobSearchListeners();
    
    // Load saved jobs state
    loadSavedJobsState();
    
    console.log('[JOBS] Job portal initialized successfully');
}

function setupJobSearchListeners() {
    const searchInput = document.getElementById('job-search');
    if (searchInput) {
        // Real-time search suggestions
        searchInput.addEventListener('input', debounce(() => {
            if (searchInput.value.length > 2) {
                showSearchSuggestions({ search: searchInput.value });
            }
        }, 300));
    }
    
    // Filter change listeners
    const filters = ['location-filter', 'salary-filter'];
    filters.forEach(filterId => {
        const filter = document.getElementById(filterId);
        if (filter) {
            filter.addEventListener('change', () => {
                if (Object.keys(currentJobFilters).length > 0) {
                    searchJobs();
                }
            });
        }
    });
}

function loadSavedJobsState() {
    const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
    savedJobs.forEach(jobId => {
        updateSaveButton(jobId, true);
    });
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
// GLOBAL EXPORTS
// ===============================

window.loadJobs = loadJobs;
window.displayJobs = displayJobs;
window.searchJobs = searchJobs;
window.clearJobSearch = clearJobSearch;
window.applyJob = applyJob;
window.saveJob = saveJob;
window.shareJob = shareJob;
window.contactAlumni = contactAlumni;
window.showPostJobModal = showPostJobModal;
window.submitJobPost = submitJobPost;
window.applyQuickFilter = applyQuickFilter;
window.toggleDescription = toggleDescription;
window.initializeJobPortal = initializeJobPortal;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (document.getElementById('job-listings')) {
            initializeJobPortal();
        }
    }, 1000);
});

console.log('[JOBS] Enhanced Job Portal Module Loaded Successfully!');


// REPLACE THESE FUNCTIONS IN YOUR jobs.js FILE

// ===============================
// FIXED: submitJobPost function
// ===============================
async function submitJobPost() {
    const jobData = {
        title: document.getElementById('post-job-title').value.trim(),
        company: document.getElementById('post-job-company').value.trim(),
        location: document.getElementById('post-job-location').value.trim(),
        job_type: document.getElementById('post-job-type').value,
        salary_range: document.getElementById('post-job-salary').value.trim() || null,
        is_remote: document.getElementById('post-job-remote').checked,
        description: document.getElementById('post-job-description').value.trim(),
        skills: document.getElementById('post-job-skills').value.trim()
    };
    
    // Validate required fields
    const requiredFields = ['title', 'company', 'location', 'job_type', 'description'];
    const missingFields = requiredFields.filter(field => !jobData[field]);
    
    if (missingFields.length > 0) {
        showNotification('Please fill in all required fields', true);
        return;
    }
    
    // Process skills
    if (jobData.skills) {
        jobData.skills = jobData.skills.split(',').map(skill => skill.trim()).filter(Boolean);
    }
    
    // Show loading state
    const submitBtn = document.querySelector('.modal button[onclick="submitJobPost()"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Posting...';
    submitBtn.disabled = true;
    
    try {
        // Call the API to create job
        const response = await window.apiService.createJob(jobData);
        
        if (response.success) {
            // Close modal
            document.querySelector('.modal').remove();
            
            // Show success message
            showNotification(`Job "${jobData.title}" posted successfully!`);
            
            // Refresh job listings to show the new job
            loadJobs();
        } else {
            showNotification(response.message || 'Failed to post job', true);
        }
    } catch (error) {
        console.error('Job posting failed:', error);
        showNotification('Failed to post job. Please try again.', true);
    } finally {
        if (submitBtn) {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }
}

// ===============================
// FIXED: applyJob function 
// ===============================
async function applyJob(jobId, jobTitle, company) {
    if (!window.currentUser) {
        showNotification('Please login to apply for jobs', true);
        showLoginModal();
        return;
    }
    
    // Create application modal
    showJobApplicationModal(jobId, jobTitle, company);
}

// ===============================
// FIXED: submitJobApplication function
// ===============================
async function submitJobApplication(jobId, jobTitle, company) {
    const message = document.getElementById('application-message').value;
    
    const applicationData = {
        message: message,
        jobTitle: jobTitle,
        company: company
    };
    
    // Show loading state
    const submitBtn = document.querySelector('.modal button[onclick*="submitJobApplication"]');
    if (submitBtn) {
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;
    }
    
    try {
        const response = await window.apiService.applyToJob(jobId, applicationData);
        
        if (response.success) {
            // Close modal
            document.querySelector('.modal').remove();
            
            // Show success message
            showNotification(`Application submitted for ${jobTitle} at ${company}!`);
            
            // Track the application
            trackJobApplication(jobId, jobTitle, company);
        } else {
            showNotification(response.message || 'Failed to submit application', true);
        }
    } catch (error) {
        console.error('Job application failed:', error);
        showNotification('Failed to submit application. Please try again.', true);
    }
}

// ===============================
// FIXED: saveJob function
// ===============================
async function saveJob(jobId, jobTitle) {
    if (!window.currentUser) {
        showNotification('Please login to save jobs', true);
        showLoginModal();
        return;
    }
    
    try {
        const response = await window.apiService.saveJob(jobId);
        
        if (response.success) {
            showNotification(`${jobTitle} saved to your favorites!`);
            updateSaveButton(jobId, true);
        } else {
            showNotification('Failed to save job', true);
        }
    } catch (error) {
        console.error('Save job failed:', error);
        showNotification('Failed to save job. Please try again.', true);
    }
}

// ===============================
// IMPROVED: Location initialization
// ===============================
function initializeLocationServices() {
    console.log('[JOBS] Initializing location services...');
    
    // Get user location from profile first
    if (window.currentUser && window.currentUser.location) {
        userLocation = window.currentUser.location;
        console.log('[JOBS] Using profile location:', userLocation);
        updateLocationFilter();
        return;
    }
    
    // Try to detect current location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log('[JOBS] Location detected:', position.coords.latitude, position.coords.longitude);
                // For Tamil Nadu region detection
                if (position.coords.latitude >= 8 && position.coords.latitude <= 13.5 && 
                    position.coords.longitude >= 77 && position.coords.longitude <= 80) {
                    if (position.coords.latitude >= 9.3 && position.coords.latitude <= 9.4 && 
                        position.coords.longitude >= 78.1 && position.coords.longitude <= 78.2) {
                        userLocation = "Ramnad, Tamil Nadu";
                    } else {
                        userLocation = "Tamil Nadu, India";
                    }
                } else {
                    userLocation = "India";
                }
                console.log('[JOBS] Set approximate location:', userLocation);
                updateLocationFilter();
            },
            (error) => {
                console.log('[JOBS] Location detection failed:', error.message);
                // Use default or ask user to set location
                userLocation = null;
            },
            { timeout: 5000, enableHighAccuracy: false }
        );
    }
}

// ===============================
// ENHANCED: updateLocationFilter
// ===============================
function updateLocationFilter() {
    const locationFilter = document.getElementById('location-filter');
    if (locationFilter && userLocation) {
        // Check if user location option already exists
        const existingOption = Array.from(locationFilter.options)
            .find(option => option.value === userLocation.toLowerCase());
            
        if (!existingOption) {
            // Add user's location as an option
            const userLocationOption = document.createElement('option');
            userLocationOption.value = userLocation.toLowerCase();
            userLocationOption.textContent = `📍 ${userLocation} (Your Area)`;
            
            // Insert after "Near Me" option
            locationFilter.insertBefore(userLocationOption, locationFilter.children[3]);
        }
    }
    
    // Add common locations
    addCommonLocations();
}

// ===============================
// NEW: Add common locations
// ===============================
function addCommonLocations() {
    const locationFilter = document.getElementById('location-filter');
    if (!locationFilter) return;
    
    const commonLocations = [
        'Mumbai, Maharashtra',
        'Bangalore, Karnataka', 
        'Delhi, Delhi',
        'Chennai, Tamil Nadu',
        'Hyderabad, Telangana',
        'Pune, Maharashtra',
        'Kolkata, West Bengal',
        'Ramnad, Tamil Nadu',
        'Madurai, Tamil Nadu',
        'Coimbatore, Tamil Nadu'
    ];
    
    commonLocations.forEach(location => {
        // Check if location already exists
        const exists = Array.from(locationFilter.options)
            .some(option => option.value === location.toLowerCase());
            
        if (!exists) {
            const option = document.createElement('option');
            option.value = location.toLowerCase();
            option.textContent = location;
            locationFilter.appendChild(option);
        }
    });
}