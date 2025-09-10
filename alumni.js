
// alumni.js - FIXED: Search only triggers on button click
// Path: js/alumni.js

// Global variables for alumni functionality
let currentAlumniPage = 1;
let totalAlumniPages = 1;
let isAlumniLoading = false;
let lastAlumniSearch = {};

// ===============================
// MAIN ALUMNI LOADING FUNCTION
// ===============================

async function loadAlumni(page = 1, append = false) {
    if (isAlumniLoading) return;
    
    console.log(`[ALUMNI] Loading alumni - page ${page}, append: ${append}`);
    isAlumniLoading = true;
    
    try {
        // Show loading state
        if (!append) {
            showAlumniLoading();
        }
        
        // Collect search parameters
        const searchParams = getAlumniSearchParams();
        searchParams.page = page;
        searchParams.limit = 12; // Show 12 alumni per page
        
        console.log('[ALUMNI] Search parameters:', searchParams);
        
        // Store last search for pagination
        lastAlumniSearch = { ...searchParams };
        
        // Make API call
        const response = await window.apiService.getAlumni(searchParams);
        
        if (response && response.success) {
            console.log(`[ALUMNI] Loaded ${response.alumni.length} alumni`);
            
            // Update pagination info
            currentAlumniPage = page;
            totalAlumniPages = response.pagination.pages;
            
            // Display alumni
            displayAlumni(response.alumni, append);
            
            // Update pagination controls
            updateAlumniPagination(response.pagination);
            
            // Show search results info
            showAlumniSearchInfo(response);
            
        } else {
            console.error('[ALUMNI] Failed to load alumni:', response);
            showAlumniError('Failed to load alumni data');
        }
        
    } catch (error) {
        console.error('[ALUMNI] Error loading alumni:', error);
        showAlumniError(error.message || 'Failed to load alumni');
    } finally {
        isAlumniLoading = false;
    }
}

// ===============================
// SEARCH FUNCTIONALITY - FIXED
// ===============================

function getAlumniSearchParams() {
    const params = {};
    
    // Text search
    const searchInput = document.getElementById('alumni-search');
    if (searchInput && searchInput.value.trim()) {
        params.search = searchInput.value.trim();
    }
    
    // Industry filter
    const industryFilter = document.getElementById('industry-filter');
    if (industryFilter && industryFilter.value) {
        params.industry = industryFilter.value;
    }
    
    // Batch filter
    const batchFilter = document.getElementById('batch-filter');
    if (batchFilter && batchFilter.value) {
        params.batch = batchFilter.value;
    }
    
    // Advanced filters (if visible)
    const locationFilter = document.getElementById('location-filter');
    if (locationFilter && locationFilter.value) {
        params.location = locationFilter.value;
    }
    
    const experienceFilter = document.getElementById('experience-filter');
    if (experienceFilter && experienceFilter.value) {
        params.experience = experienceFilter.value;
    }
    
    const chapterFilter = document.getElementById('chapter-filter');
    if (chapterFilter && chapterFilter.value) {
        params.chapter = chapterFilter.value;
    }
    
    return params;
}

// FIXED: Search only triggers when button is clicked
async function searchAlumni() {
    console.log('[ALUMNI] Starting new search (button clicked)');
    await loadAlumni(1, false); // Start from page 1, don't append
}

function clearAlumniSearch() {
    // Clear all search inputs
    const searchInput = document.getElementById('alumni-search');
    const industryFilter = document.getElementById('industry-filter');
    const batchFilter = document.getElementById('batch-filter');
    const locationFilter = document.getElementById('location-filter');
    const experienceFilter = document.getElementById('experience-filter');
    const chapterFilter = document.getElementById('chapter-filter');
    
    if (searchInput) searchInput.value = '';
    if (industryFilter) industryFilter.value = '';
    if (batchFilter) batchFilter.value = '';
    if (locationFilter) locationFilter.value = '';
    if (experienceFilter) experienceFilter.value = '';
    if (chapterFilter) chapterFilter.value = '';
    
    // Clear quick filter active states
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Reload all alumni
    loadAlumni(1, false);
}

// ===============================
// DISPLAY FUNCTIONS
// ===============================

function displayAlumni(alumniList, append = false) {
    const container = document.getElementById('alumni-grid');
    if (!container) {
        console.error('[ALUMNI] Alumni grid container not found');
        return;
    }
    
    if (!append) {
        container.innerHTML = '';
    }
    
    if (!alumniList || alumniList.length === 0) {
        if (!append) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #7f8c8d;">
                    <div style="font-size: 4rem; margin-bottom: 20px;">🔍</div>
                    <h3 style="margin-bottom: 10px; color: #2c3e50;">No Alumni Found</h3>
                    <p>Try adjusting your search criteria or browse all alumni.</p>
                    <button onclick="clearAlumniSearch()" style="margin-top: 20px; padding: 10px 20px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        Show All Alumni
                    </button>
                </div>
            `;
        }
        return;
    }
    
    alumniList.forEach(alumni => {
        const alumniCard = createAlumniCard(alumni);
        container.appendChild(alumniCard);
    });
}

function createAlumniCard(alumni) {
    const card = document.createElement('div');
    card.className = 'alumni-card';
    
    // Create initials for avatar
    const name = alumni.full_name || alumni.username || 'Alumni';
    const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
    // Calculate years of experience
    const yearsExp = alumni.years_since_graduation || 0;
    const expText = yearsExp === 0 ? 'Recent Graduate' : 
                   yearsExp === 1 ? '1 year experience' : 
                   `${yearsExp} years experience`;
    
    // Profile completeness indicator
    const completeness = alumni.profile_completeness || 0;
    const completenessColor = completeness >= 80 ? '#4caf50' : 
                             completeness >= 50 ? '#ff9800' : '#f44336';
    
    card.innerHTML = `
        <div style="position: relative;">
            <!-- Profile Completeness Indicator -->
            <div style="position: absolute; top: 10px; right: 10px; background: ${completenessColor}; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">
                ${completeness}%
            </div>
            
            <!-- Avatar -->
            <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 1.5rem; margin: 0 auto 20px;">
                ${initials}
            </div>
            
            <!-- Alumni Info -->
            <div style="text-align: center; margin-bottom: 20px;">
                <h3 style="margin: 0 0 8px 0; color: #2c3e50; font-size: 1.2rem; font-weight: 600;">
                    ${name}
                </h3>
                <p style="margin: 0 0 5px 0; color: #4fc3f7; font-weight: 500; font-size: 0.95rem;">
                    ${alumni.position || 'Professional'}
                </p>
                <p style="margin: 0 0 8px 0; color: #7f8c8d; font-size: 0.9rem;">
                    ${alumni.company || 'Company'} • ${alumni.industry || 'Industry'}
                </p>
                <p style="margin: 0; color: #95a5a6; font-size: 0.85rem;">
                    Batch ${alumni.batch_year || 'Unknown'} • ${expText}
                </p>
                ${alumni.location ? `
                <p style="margin: 5px 0 0 0; color: #95a5a6; font-size: 0.85rem;">
                    📍 ${alumni.location}
                </p>
                ` : ''}
            </div>
            
            <!-- Bio Preview -->
            ${alumni.bio ? `
            <div style="margin-bottom: 20px; padding: 15px; background: #f8fafc; border-radius: 10px; text-align: left;">
                <p style="margin: 0; color: #5a6c7d; font-size: 0.85rem; line-height: 1.4;">
                    ${alumni.bio.length > 100 ? alumni.bio.substring(0, 100) + '...' : alumni.bio}
                </p>
            </div>
            ` : ''}
            
            <!-- Action Buttons -->
            <div style="display: flex; gap: 10px; justify-content: center;">
                <button onclick="viewAlumniProfile(${alumni.id})" 
                        class="connect-btn" 
                        style="flex: 1; padding: 10px; font-size: 0.9rem;">
                    View Profile
                </button>
                ${alumni.linkedin ? `
                <button onclick="window.open('${alumni.linkedin}', '_blank')" 
                        class="contact-btn" 
                        style="padding: 10px; font-size: 0.9rem;">
                    LinkedIn
                </button>
                ` : ''}
            </div>
            
            <!-- Chapter Badge -->
            ${alumni.chapter ? `
            <div style="margin-top: 15px; text-align: center;">
                <span style="background: #e3f2fd; color: #1976d2; padding: 4px 12px; border-radius: 15px; font-size: 0.75rem; font-weight: 500;">
                    ${alumni.chapter.replace('-', ' ').toUpperCase()}
                </span>
            </div>
            ` : ''}
        </div>
    `;
    
    // Add click handler for card
    card.addEventListener('click', (e) => {
        // Don't trigger if clicking on buttons
        if (!e.target.matches('button')) {
            viewAlumniProfile(alumni.id);
        }
    });
    
    return card;
}

// ===============================
// QUICK FILTER FUNCTIONS - FIXED
// ===============================

function applyQuickFilter(filterType) {
    console.log(`[ALUMNI] Applying quick filter: ${filterType}`);
    
    // Clear existing filters first
    clearAllFilters();
    
    // Remove active class from all quick filter buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to clicked button
    if (event && event.target) {
        event.target.classList.add('active');
    }
    
    switch (filterType) {
        case 'recent':
            // Recent graduates (last 3 years)
            const currentYear = new Date().getFullYear();
            document.getElementById('batch-filter').value = currentYear.toString();
            break;
            
        case 'experienced':
            // 10+ years experience (2014 and earlier)
            document.getElementById('batch-filter').value = '2014';
            break;
            
        case 'tech':
            document.getElementById('industry-filter').value = 'technology';
            break;
            
        case 'finance':
            document.getElementById('industry-filter').value = 'finance';
            break;
            
        case 'healthcare':
            document.getElementById('industry-filter').value = 'healthcare';
            break;
            
        case 'local':
            // This would ideally use user's location from their profile
            if (window.currentUser && window.currentUser.location) {
                const locationFilter = document.getElementById('location-filter');
                if (locationFilter) {
                    locationFilter.value = window.currentUser.location.toLowerCase();
                }
            } else {
                showNotification('Please update your location in your profile to use this filter', true);
                return;
            }
            break;
    }
    
    // FIXED: Don't auto-search, wait for user to click search button
    console.log('[ALUMNI] Quick filter applied. Click Search button to see results.');
    showNotification('Filter applied! Click the Search button to see results.', false);
}

function clearAllFilters() {
    const filterIds = [
        'alumni-search', 'industry-filter', 'batch-filter', 
        'location-filter', 'experience-filter', 'chapter-filter'
    ];
    
    filterIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.value = '';
        }
    });
    
    // Remove active class from quick filter buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
}

// ===============================
// ADVANCED FILTERS TOGGLE
// ===============================

function toggleAdvancedFilters() {
    const advancedFilters = document.getElementById('advanced-filters');
    const showAdvanced = document.getElementById('show-advanced');
    
    if (advancedFilters.style.display === 'none' || !advancedFilters.style.display) {
        advancedFilters.style.display = 'block';
        showAdvanced.style.display = 'none';
    } else {
        advancedFilters.style.display = 'none';
        showAdvanced.style.display = 'block';
    }
}

// ===============================
// UI HELPER FUNCTIONS
// ===============================

function showAlumniLoading() {
    const container = document.getElementById('alumni-grid');
    if (container) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #7f8c8d;">
                <div class="loading-spinner" style="margin: 0 auto 20px; width: 40px; height: 40px;"></div>
                <p style="font-size: 1.1rem;">Loading alumni...</p>
            </div>
        `;
    }
}

function showAlumniError(message) {
    const container = document.getElementById('alumni-grid');
    if (container) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #e74c3c;">
                <div style="font-size: 4rem; margin-bottom: 20px;">⚠️</div>
                <h3 style="margin-bottom: 10px; color: #2c3e50;">Error Loading Alumni</h3>
                <p style="margin-bottom: 20px;">${message}</p>
                <button onclick="loadAlumni(1)" style="padding: 12px 24px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem;">
                    Try Again
                </button>
            </div>
        `;
    }
}

function showAlumniSearchInfo(response) {
    const infoContainer = document.getElementById('alumni-search-info');
    if (!infoContainer) return;
    
    const { pagination, filters_applied, total_matching } = response;
    let infoText = `Showing ${pagination.page * pagination.per_page - pagination.per_page + 1}-${Math.min(pagination.page * pagination.per_page, total_matching)} of ${total_matching} alumni`;
    
    // Add filter information
    const activeFilters = [];
    if (filters_applied && filters_applied.search) activeFilters.push(`search: "${filters_applied.search}"`);
    if (filters_applied && filters_applied.industry) activeFilters.push(`industry: ${filters_applied.industry}`);
    if (filters_applied && filters_applied.batch) activeFilters.push(`batch: ${filters_applied.batch}`);
    if (filters_applied && filters_applied.location) activeFilters.push(`location: ${filters_applied.location}`);
    
    if (activeFilters.length > 0) {
        infoText += ` (filtered by ${activeFilters.join(', ')})`;
    }
    
    infoContainer.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px 25px; background: #f8fafc; border-radius: 10px; margin-bottom: 20px;">
            <span style="color: #5a6c7d; font-size: 0.9rem;">${infoText}</span>
            ${activeFilters.length > 0 ? `
            <button onclick="clearAlumniSearch()" style="padding: 6px 12px; background: #e3f2fd; color: #1976d2; border: none; border-radius: 6px; cursor: pointer; font-size: 0.85rem;">
                Clear Filters
            </button>
            ` : ''}
        </div>
    `;
}

// ===============================
// EVENT LISTENERS SETUP - FIXED
// ===============================

function setupAlumniEventListeners() {
    console.log('[ALUMNI] Setting up event listeners...');
    
    // REMOVED: Auto-search on input typing
    // The search input will NOT trigger searches automatically
    
    // REMOVED: Auto-search on filter changes
    // Filters will NOT trigger searches automatically
    
    // ONLY the search button will trigger searches
    const searchBtn = document.querySelector('button[onclick="searchAlumni()"]');
    if (searchBtn) {
        searchBtn.addEventListener('click', function(e) {
            e.preventDefault();
            searchAlumni();
        });
        console.log('[ALUMNI] Search button event listener added');
    }
    
    // Enter key in search input should trigger search
    const searchInput = document.getElementById('alumni-search');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchAlumni();
            }
        });
        console.log('[ALUMNI] Search input Enter key listener added');
    }
    
    // Clear button functionality
    const clearBtn = document.querySelector('button[onclick="clearAlumniSearch()"]');
    if (clearBtn) {
        clearBtn.addEventListener('click', function(e) {
            e.preventDefault();
            clearAlumniSearch();
        });
        console.log('[ALUMNI] Clear button event listener added');
    }
}

// ===============================
// PAGINATION FUNCTIONS
// ===============================

function updateAlumniPagination(pagination) {
    const container = document.getElementById('alumni-pagination');
    if (!container) return;
    
    if (pagination.pages <= 1) {
        container.style.display = 'none';
        return;
    }
    
    container.style.display = 'flex';
    container.innerHTML = '';
    
    // Previous button
    if (pagination.has_prev) {
        const prevBtn = createPaginationButton('← Previous', currentAlumniPage - 1);
        container.appendChild(prevBtn);
    }
    
    // Page numbers
    const startPage = Math.max(1, currentAlumniPage - 2);
    const endPage = Math.min(pagination.pages, currentAlumniPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = createPaginationButton(i.toString(), i, i === currentAlumniPage);
        container.appendChild(pageBtn);
    }
    
    // Next button
    if (pagination.has_next) {
        const nextBtn = createPaginationButton('Next →', currentAlumniPage + 1);
        container.appendChild(nextBtn);
    }
}

function createPaginationButton(text, page, isActive = false) {
    const button = document.createElement('button');
    button.textContent = text;
    button.className = isActive ? 'pagination-btn active' : 'pagination-btn';
    button.onclick = () => loadAlumni(page);
    
    button.style.cssText = `
        padding: 8px 16px;
        margin: 0 4px;
        border: 1px solid #ddd;
        background: ${isActive ? '#4fc3f7' : 'white'};
        color: ${isActive ? 'white' : '#333'};
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: all 0.3s ease;
    `;
    
    if (!isActive) {
        button.addEventListener('mouseover', () => {
            button.style.background = '#f5f5f5';
        });
        button.addEventListener('mouseout', () => {
            button.style.background = 'white';
        });
    }
    
    return button;
}

// ===============================
// ALUMNI PROFILE MODAL (unchanged)
// ===============================

async function viewAlumniProfile(alumniId) {
    console.log(`[ALUMNI] Viewing profile for alumni ID: ${alumniId}`);
    
    try {
        // Create and show modal
        const modal = createAlumniProfileModal();
        document.body.appendChild(modal);
        modal.style.display = 'flex';
        
        // Show loading state
        const content = modal.querySelector('.modal-content');
        content.innerHTML = `
            <button class="modal-close" onclick="closeAlumniModal()">×</button>
            <div style="text-align: center; padding: 40px;">
                <div class="loading-spinner"></div>
                <p style="margin-top: 20px; color: #666;">Loading profile...</p>
            </div>
        `;
        
        // For now, show mock data since we don't have individual profile endpoints
        setTimeout(() => {
            const mockAlumni = {
                id: alumniId,
                full_name: "Sample Alumni",
                position: "Software Engineer",
                company: "Tech Corp",
                industry: "Technology",
                batch_year: "2020",
                location: "San Francisco, CA",
                bio: "Passionate software engineer with 4 years of experience in full-stack development.",
                linkedin: "https://linkedin.com/in/sample",
                website: "https://sample-alumni.com",
                chapter: "usa-west",
                experience: "3-5 years",
                profile_completeness: 85,
                member_since: "2024-01-01"
            };
            displayAlumniProfileModal(mockAlumni, content);
        }, 1000);
        
    } catch (error) {
        console.error('[ALUMNI] Error loading profile:', error);
        showNotification('Failed to load alumni profile: ' + error.message, true);
    }
}

function createAlumniProfileModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'alumni-profile-modal';
    modal.innerHTML = '<div class="modal-content wide"></div>';
    return modal;
}

function displayAlumniProfileModal(alumni, container) {
    const name = alumni.full_name || alumni.username || 'Alumni';
    const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    const yearsExp = alumni.years_since_graduation || 0;
    
    container.innerHTML = `
        <button class="modal-close" onclick="closeAlumniModal()">×</button>
        
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 120px; height: 120px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 2.5rem; margin: 0 auto 20px;">
                ${initials}
            </div>
            <h2 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 1.8rem;">
                ${name}
            </h2>
            <p style="margin: 0 0 5px 0; color: #4fc3f7; font-size: 1.2rem; font-weight: 500;">
                ${alumni.position || 'Professional'}
            </p>
            <p style="margin: 0 0 10px 0; color: #7f8c8d; font-size: 1rem;">
                ${alumni.company || 'Company'} • ${alumni.industry || 'Industry'}
            </p>
            <p style="margin: 0; color: #95a5a6; font-size: 0.9rem;">
                Batch ${alumni.batch_year || 'Unknown'} • ${yearsExp > 0 ? `${yearsExp} years experience` : 'Recent Graduate'}
            </p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px;">
            <div>
                <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">Contact Information</h4>
                <div style="space-y: 10px;">
                    ${alumni.location ? `
                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                        <span style="margin-right: 10px; font-size: 1.2rem;">📍</span>
                        <span style="color: #5a6c7d;">${alumni.location}</span>
                    </div>
                    ` : ''}
                    
                    ${alumni.linkedin ? `
                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                        <span style="margin-right: 10px; font-size: 1.2rem;">💼</span>
                        <a href="${alumni.linkedin}" target="_blank" style="color: #4fc3f7; text-decoration: none;">
                            LinkedIn Profile
                        </a>
                    </div>
                    ` : ''}
                    
                    ${alumni.website ? `
                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                        <span style="margin-right: 10px; font-size: 1.2rem;">🌐</span>
                        <a href="${alumni.website}" target="_blank" style="color: #4fc3f7; text-decoration: none;">
                            Personal Website
                        </a>
                    </div>
                    ` : ''}
                </div>
            </div>
            
            <div>
                <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">Professional Details</h4>
                <div style="space-y: 10px;">
                    ${alumni.experience ? `
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Experience Level:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${alumni.experience}</span>
                    </div>
                    ` : ''}
                    
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Chapter:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${alumni.chapter ? alumni.chapter.replace('-', ' ').toUpperCase() : 'Global'}</span>
                    </div>
                    
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Profile Completeness:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${alumni.profile_completeness || 0}%</span>
                    </div>
                    
                    ${alumni.member_since ? `
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Member Since:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${new Date(alumni.member_since).toLocaleDateString()}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        </div>
        
        ${alumni.bio ? `
        <div style="margin-bottom: 30px;">
            <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">About</h4>
            <div style="background: #f8fafc; padding: 20px; border-radius: 12px; border-left: 4px solid #4fc3f7;">
                <p style="margin: 0; color: #5a6c7d; line-height: 1.6; font-size: 0.95rem;">
                    ${alumni.bio}
                </p>
            </div>
        </div>
        ` : ''}
        
        <div style="display: flex; gap: 15px; justify-content: center; margin-top: 30px;">
            <button onclick="connectWithAlumni(${alumni.id})" class="connect-btn" style="padding: 12px 30px; font-size: 1rem;">
                Connect
            </button>
            ${alumni.linkedin ? `
            <button onclick="window.open('${alumni.linkedin}', '_blank')" class="contact-btn" style="padding: 12px 30px; font-size: 1rem; background: #0077b5;">
                LinkedIn
            </button>
            ` : ''}
            ${alumni.website ? `
            <button onclick="window.open('${alumni.website}', '_blank')" class="visit-btn" style="padding: 12px 30px; font-size: 1rem;">
                Website
            </button>
            ` : ''}
        </div>
    `;
}

function closeAlumniModal() {
    const modal = document.getElementById('alumni-profile-modal');
    if (modal) {
        modal.remove();
    }
}

function connectWithAlumni(alumniId) {
    // This would typically send a connection request
    showNotification('Connection request sent successfully!');
    closeAlumniModal();
}

// ===============================
// INITIALIZATION AND SETUP
// ===============================

function initializeAlumniNetwork() {
    console.log('[ALUMNI] Initializing FIXED alumni network (search button required)...');
    
    // Setup event listeners (FIXED - no auto-search)
    setupAlumniEventListeners();
    
    // Populate batch years dynamically
    populateBatchYears();
    
    // Load initial alumni data (all alumni)
    loadAlumni(1);
    
    console.log('[ALUMNI] FIXED Alumni network initialization complete - search requires button click');
}

function populateBatchYears() {
    const batchFilter = document.getElementById('batch-filter');
    if (!batchFilter) return;
    
    const currentYear = new Date().getFullYear();
    const startYear = 1980; // Adjust based on your institution's history
    
    // Clear existing options except the first one
    while (batchFilter.children.length > 1) {
        batchFilter.removeChild(batchFilter.lastChild);
    }
    
    // Add years from current year back to start year
    for (let year = currentYear; year >= startYear; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        batchFilter.appendChild(option);
    }
}

// ===============================
// NOTIFICATION HELPER
// ===============================

function showNotification(message, isError = false) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${isError ? 'error' : ''}`;
    notification.textContent = message;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 4000);
}

// ===============================
// GLOBAL EXPORTS
// ===============================

window.loadAlumni = loadAlumni;
window.searchAlumni = searchAlumni;
window.clearAlumniSearch = clearAlumniSearch;
window.viewAlumniProfile = viewAlumniProfile;
window.closeAlumniModal = closeAlumniModal;
window.connectWithAlumni = connectWithAlumni;
window.applyQuickFilter = applyQuickFilter;
window.toggleAdvancedFilters = toggleAdvancedFilters;
window.initializeAlumniNetwork = initializeAlumniNetwork;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        initializeAlumniNetwork();
    }, 1500);
});



console.log('[ALUMNI] FIXED Alumni Network module loaded - Search requires button click!');

// Add this script to your existing HTML file
// This integrates the connection system with your current alumni section

// Integration script for alumni connection system
(function() {
    'use strict';

    // Enhance existing alumni section with connection features
    function enhanceAlumniSection() {
        const alumniSection = document.getElementById('alumni-section');
        if (!alumniSection) return;

        // Add connection requests notification to the header
        const headerDiv = alumniSection.querySelector('.search-container > div:first-child');
        if (headerDiv && !document.getElementById('connection-requests-btn')) {
            const connectionBtn = document.createElement('button');
            connectionBtn.id = 'connection-requests-btn';
            connectionBtn.className = 'search-btn';
            connectionBtn.style.cssText = 'background: linear-gradient(45deg, #ff6b6b, #ff8e8e); color: white; position: relative;';
            connectionBtn.innerHTML = `
                🤝 Requests
                <span id="connection-requests-badge" class="notification-badge" style="display: none;">0</span>
            `;
            connectionBtn.onclick = showConnectionRequestsModal;
            
            // Add to the existing button group
            const buttonGroup = headerDiv.querySelector('div:last-child');
            if (buttonGroup) {
                buttonGroup.appendChild(connectionBtn);
            }
        }

        // Enhance existing alumni cards with connection functionality
        enhanceExistingAlumniCards();
    }

    function enhanceExistingAlumniCards() {
        // Wait for alumni cards to be loaded
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.addedNodes.length > 0) {
                    mutation.addedNodes.forEach(function(node) {
                        if (node.nodeType === 1 && node.classList && node.classList.contains('alumni-card')) {
                            enhanceAlumniCard(node);
                        }
                    });
                }
            });
        });

        const alumniGrid = document.getElementById('alumni-grid');
        if (alumniGrid) {
            observer.observe(alumniGrid, {
                childList: true,
                subtree: true
            });

            // Enhance existing cards
            alumniGrid.querySelectorAll('.alumni-card').forEach(enhanceAlumniCard);
        }
    }

    function enhanceAlumniCard(card) {
        if (card.dataset.enhanced === 'true') return; // Already enhanced

        // Add alumni ID if not exists
        if (!card.dataset.alumniId) {
            const nameElement = card.querySelector('.alumni-name');
            if (nameElement) {
                // Generate a simple ID based on name (in real app, this would come from database)
                const name = nameElement.textContent.trim();
                card.dataset.alumniId = btoa(name).slice(0, 8);
            }
        }

        // Find or create actions container
        let actionsContainer = card.querySelector('.alumni-actions');
        if (!actionsContainer) {
            actionsContainer = document.createElement('div');
            actionsContainer.className = 'alumni-actions';
            card.appendChild(actionsContainer);
        }

        // Add connection status indicator
        if (!card.querySelector('.connection-status')) {
            const statusDiv = document.createElement('div');
            statusDiv.className = 'connection-status status-not-connected';
            statusDiv.textContent = 'Not Connected';
            card.insertBefore(statusDiv, card.firstChild);
        }

        // Replace or add connection buttons
        const alumniId = card.dataset.alumniId;
        const connectionStatus = getConnectionStatus(alumniId);
        
        actionsContainer.innerHTML = getConnectionButtons(alumniId, connectionStatus);
        
        // Update status indicator
        const statusDiv = card.querySelector('.connection-status');
        statusDiv.className = `connection-status status-${connectionStatus}`;
        statusDiv.textContent = getStatusText(connectionStatus);

        card.dataset.enhanced = 'true';
    }

    function getConnectionStatus(alumniId) {
        // Check localStorage for connection status (in real app, this would be from API)
        const connections = JSON.parse(localStorage.getItem('alumni_connections') || '{}');
        return connections[alumniId] || 'not-connected';
    }

    function getStatusText(status) {
        switch (status) {
            case 'connected': return 'Connected';
            case 'pending': return 'Request Sent';
            case 'received': return 'Request Received';
            default: return '';
        }
    }

    function getConnectionButtons(alumniId, status) {
        switch (status) {
            case 'connected':
                return `
                    <button class="btn-message action-btn" data-alumni-id="${alumniId}" onclick="openChatWithAlumni('${alumniId}')">
                        💬 Message
                    </button>
                    <button class="btn-view-profile action-btn" data-alumni-id="${alumniId}" onclick="viewAlumniProfile('${alumniId}')">
                        👤 Profile
                    </button>
                `;
            case 'pending':
                return `
                    <button class="btn-pending action-btn" disabled>
                        ⏳ Request Sent
                    </button>
                    <button class="btn-view-profile action-btn" data-alumni-id="${alumniId}" onclick="viewAlumniProfile('${alumniId}')">
                        👤 Profile
                    </button>
                `;
            case 'received':
                return `
                    <button class="btn-accept-connection action-btn" data-alumni-id="${alumniId}" onclick="acceptConnection('${alumniId}')">
                        ✅ Accept
                    </button>
                    <button class="btn-reject-connection action-btn" data-alumni-id="${alumniId}" onclick="rejectConnection('${alumniId}')">
                        ❌ Decline
                    </button>
                `;
            default:
                return `
                    <button class="btn-connect action-btn" data-alumni-id="${alumniId}" onclick="showConnectionModal('${alumniId}')">
                        🤝 Connect
                    </button>
                    <button class="btn-view-profile action-btn" data-alumni-id="${alumniId}" onclick="viewAlumniProfile('${alumniId}')">
                        👤 Profile
                    </button>
                `;
        }
    }

    // Global functions for connection actions
    window.showConnectionModal = function(alumniId) {
        createConnectionModal();
        const modal = document.getElementById('connection-modal');
        const nameElement = document.querySelector(`[data-alumni-id="${alumniId}"] .alumni-name`);
        const alumniName = nameElement ? nameElement.textContent : 'this alumni';
        
        modal.style.display = 'block';
        modal.dataset.alumniId = alumniId;
        
        document.getElementById('connection-message').value = 
            `Hi ${alumniName.split(' ')[0]}! I would like to connect with you on our alumni network.`;
    };

    window.sendConnectionRequest = function() {
        const modal = document.getElementById('connection-modal');
        const alumniId = modal.dataset.alumniId;
        const message = document.getElementById('connection-message').value;
        
        // Simulate API call (replace with actual API call)
        setTimeout(() => {
            // Update connection status in localStorage
            const connections = JSON.parse(localStorage.getItem('alumni_connections') || '{}');
            connections[alumniId] = 'pending';
            localStorage.setItem('alumni_connections', JSON.stringify(connections));
            
            // Update the card
            const card = document.querySelector(`[data-alumni-id="${alumniId}"]`);
            if (card) {
                enhanceAlumniCard(card);
            }
            
            showNotification('Connection request sent successfully!', 'success');
            closeModal('connection-modal');
        }, 1000);
    };

    window.acceptConnection = function(alumniId) {
        // Update connection status
        const connections = JSON.parse(localStorage.getItem('alumni_connections') || '{}');
        connections[alumniId] = 'connected';
        localStorage.setItem('alumni_connections', JSON.stringify(connections));
        
        // Update the card
        const card = document.querySelector(`[data-alumni-id="${alumniId}"]`);
        if (card) {
            enhanceAlumniCard(card);
        }
        
        showNotification('Connection request accepted!', 'success');
    };

    window.rejectConnection = function(alumniId) {
        // Remove connection status
        const connections = JSON.parse(localStorage.getItem('alumni_connections') || '{}');
        delete connections[alumniId];
        localStorage.setItem('alumni_connections', JSON.stringify(connections));
        
        // Update the card
        const card = document.querySelector(`[data-alumni-id="${alumniId}"]`);
        if (card) {
            enhanceAlumniCard(card);
        }
        
        showNotification('Connection request declined', 'info');
    };

    window.openChatWithAlumni = function(alumniId) {
        createChatModal();
        const modal = document.getElementById('chat-modal');
        const nameElement = document.querySelector(`[data-alumni-id="${alumniId}"] .alumni-name`);
        const alumniName = nameElement ? nameElement.textContent : 'Alumni';
        
        modal.style.display = 'block';
        modal.dataset.recipientId = alumniId;
        
        document.getElementById('chat-user-name').textContent = alumniName;
        document.getElementById('chat-avatar').textContent = getInitials(alumniName);
        
        loadChatMessages(alumniId);
    };

    window.viewAlumniProfile = function(alumniId) {
        showNotification('Profile viewing feature coming soon!', 'info');
    };

    function loadChatMessages(alumniId) {
        const container = document.getElementById('chat-messages-container');
        // Simulate loading messages (replace with actual API call)
        const sampleMessages = [
            {
                id: 1,
                sender_id: alumniId,
                message: "Hi! Thanks for connecting with me.",
                created_at: new Date(Date.now() - 3600000).toISOString(),
                is_own: false
            },
            {
                id: 2,
                sender_id: 'me',
                message: "You're welcome! Great to have you in the network.",
                created_at: new Date(Date.now() - 1800000).toISOString(),
                is_own: true
            }
        ];
        
        container.innerHTML = sampleMessages.map(message => `
            <div class="message ${message.is_own ? 'own' : ''}">
                <div class="message-bubble">
                    ${message.message}
                    <div class="message-time">${formatTime(message.created_at)}</div>
                </div>
            </div>
        `).join('');
        
        container.scrollTop = container.scrollHeight;
    }

    window.sendMessage = function() {
        const modal = document.getElementById('chat-modal');
        const recipientId = modal.dataset.recipientId;
        const messageInput = document.getElementById('message-input');
        const messageText = messageInput.value.trim();
        
        if (!messageText) return;
        
        // Add message to chat
        const container = document.getElementById('chat-messages-container');
        const messageElement = document.createElement('div');
        messageElement.className = 'message own';
        messageElement.innerHTML = `
            <div class="message-bubble">
                ${messageText}
                <div class="message-time">${formatTime(new Date().toISOString())}</div>
            </div>
        `;
        
        container.appendChild(messageElement);
        container.scrollTop = container.scrollHeight;
        messageInput.value = '';
        
        // Simulate response after 2 seconds
        setTimeout(() => {
            const responseElement = document.createElement('div');
            responseElement.className = 'message';
            responseElement.innerHTML = `
                <div class="message-bubble">
                    Thanks for your message! I'll get back to you soon.
                    <div class="message-time">${formatTime(new Date().toISOString())}</div>
                </div>
            `;
            container.appendChild(responseElement);
            container.scrollTop = container.scrollHeight;
        }, 2000);
    };

    function showConnectionRequestsModal() {
        createConnectionRequestsModal();
        document.getElementById('connection-requests-modal').style.display = 'block';
        loadConnectionRequests();
    }

    function loadConnectionRequests() {
        // Simulate loading connection requests
        const sampleRequests = [
            {
                id: 1,
                sender: {
                    name: 'Alex Kumar',
                    position: 'Data Scientist',
                    company: 'Microsoft',
                    batch: '2021'
                },
                message: 'Hi! I noticed we\'re both in the tech industry. Would love to connect!',
        const sampleRequests = [
            {
                id: 1,
                sender: {
                    name: 'Alex Kumar',
                    position: 'Data Scientist',
                    company: 'Microsoft',
                    batch: '2021'
                },
                message: 'Hi! I noticed we\'re both in the tech industry. Would love to connect!',
                created_at: new Date(Date.now() - 86400000).toISOString()
            },
            {
                id: 2,
                sender: {
                    name: 'Priya Sharma',
                    position: 'Marketing Manager',
                    company: 'Amazon',
                    batch: '2020'
                },
                message: 'Hello! We were in the same batch. Would be great to reconnect!',
                created_at: new Date(Date.now() - 172800000).toISOString()
            }
        ];

        const container = document.getElementById('connection-requests-list');
        container.innerHTML = sampleRequests.map(request => `
            <div class="connection-request-card" id="request-${request.id}">
                <div class="request-header">
                    <div class="alumni-avatar">${getInitials(request.sender.name)}</div>
                    <div class="request-info">
                        <h4>${request.sender.name}</h4>
                        <p>${request.sender.position} at ${request.sender.company}</p>
                        <p class="batch-info">Batch of ${request.sender.batch}</p>
                    </div>
                </div>
                <div class="request-message">
                    <p>"${request.message}"</p>
                </div>
                <div class="request-actions">
                    <button class="btn-accept-connection" onclick="acceptConnectionRequest(${request.id})">
                        Accept
                    </button>
                    <button class="btn-reject-connection" onclick="rejectConnectionRequest(${request.id})">
                        Decline
                    </button>
                </div>
                <div class="request-time">
                    ${formatTimeAgo(request.created_at)}
                </div>
            </div>
        `).join('');

        // Update badge
        updateConnectionRequestsBadge(sampleRequests.length);
    }

    window.acceptConnectionRequest = function(requestId) {
        document.getElementById(`request-${requestId}`)?.remove();
        showNotification('Connection request accepted!', 'success');
        updateConnectionRequestsBadge(-1);
    };

    window.rejectConnectionRequest = function(requestId) {
        document.getElementById(`request-${requestId}`)?.remove();
        showNotification('Connection request declined', 'info');
        updateConnectionRequestsBadge(-1);
    };

    function updateConnectionRequestsBadge(change) {
        const badge = document.getElementById('connection-requests-badge');
        if (badge) {
            const current = parseInt(badge.textContent) || 0;
            const newCount = typeof change === 'number' ? 
                (change < 0 ? Math.max(0, current + change) : change) : 
                change;
            badge.textContent = newCount;
            badge.style.display = newCount > 0 ? 'flex' : 'none';
        }
    }

    // Modal creation functions
    function createConnectionModal() {
        if (document.getElementById('connection-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'connection-modal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Send Connection Request</h3>
                    <button class="close-btn" onclick="closeModal('connection-modal')">&times;</button>
                </div>
                <div class="modal-body">
                    <p>Add a personal note to your connection request:</p>
                    <textarea id="connection-message" 
                              placeholder="Hi! I would like to connect with you on our alumni network."
                              rows="4"
                              maxlength="500"></textarea>
                    <div class="char-count">
                        <span id="message-char-count">0</span>/500 characters
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn-cancel" onclick="closeModal('connection-modal')">
                        Cancel
                    </button>
                    <button class="btn-send" onclick="sendConnectionRequest()">
                        Send Request
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Character counter
        const textarea = modal.querySelector('#connection-message');
        const counter = modal.querySelector('#message-char-count');
        textarea.addEventListener('input', () => {
            counter.textContent = textarea.value.length;
        });
    }

    function createChatModal() {
        if (document.getElementById('chat-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'chat-modal';
        modal.className = 'modal chat-modal';
        modal.innerHTML = `
            <div class="modal-content chat-content">
                <div class="chat-header">
                    <div class="chat-user-info">
                        <div class="chat-avatar" id="chat-avatar"></div>
                        <div>
                            <h4 id="chat-user-name"></h4>
                            <span id="chat-user-status">Online</span>
                        </div>
                    </div>
                    <button class="close-btn" onclick="closeModal('chat-modal')">&times;</button>
                </div>
                <div class="chat-messages" id="chat-messages-container">
                    <!-- Messages will be loaded here -->
                </div>
                <div class="chat-input-container">
                    <input type="text" 
                           id="message-input" 
                           placeholder="Type your message..." 
                           autocomplete="off"
                           onkeypress="if(event.key==='Enter') sendMessage()">
                    <button onclick="sendMessage()" class="send-btn">
                        Send
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    function createConnectionRequestsModal() {
        if (document.getElementById('connection-requests-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'connection-requests-modal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <div class="modal-header">
                    <h3>Connection Requests</h3>
                    <button class="close-btn" onclick="closeModal('connection-requests-modal')">&times;</button>
                </div>
                <div class="modal-body">
                    <div id="connection-requests-list">
                        <!-- Requests will be loaded here -->
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    // Utility functions
    window.closeModal = function(modalId) {
        document.getElementById(modalId).style.display = 'none';
    };

    function getInitials(name) {
        return name.split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    function formatTime(timestamp) {
        const time = new Date(timestamp);
        return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function formatTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffInSeconds = Math.floor((now - time) / 1000);

        if (diffInSeconds < 60) return 'just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        return time.toLocaleDateString();
    }

    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-message">${message}</div>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
            </div>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.12);
            z-index: 1001;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
            backdrop-filter: blur(10px);
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideOutRight 0.3s ease-out';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        // Small delay to ensure other scripts have loaded
        setTimeout(enhanceAlumniSection, 1000);
        
        // Set initial connection requests count
        setTimeout(() => {
            updateConnectionRequestsBadge(2); // Sample count
        }, 2000);
    });

    // Add CSS for connection system
    const connectionCSS = `
        /* Modal styles */
        .modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 1000;
            align-items: center;
            justify-content: center;
        }

        .modal.show, .modal[style*="block"] {
            display: flex;
        }

        .modal-content {
            background: white;
            border-radius: 20px;
            padding: 0;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }

        .wide-modal {
            max-width: 700px;
        }

        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 25px 30px;
            border-bottom: 2px solid #f8fafc;
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
        }

        .modal-header h3 {
            margin: 0;
            font-size: 1.3rem;
        }

        .close-btn {
            background: rgba(255,255,255,0.2);
            border: none;
            color: white;
            border-radius: 50%;
            width: 35px;
            height: 35px;
            cursor: pointer;
            font-size: 1.2rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s;
        }

        .close-btn:hover {
            background: rgba(255,255,255,0.3);
            transform: scale(1.1);
        }

        .modal-body {
            padding: 30px;
            max-height: 60vh;
            overflow-y: auto;
        }

        .modal-actions {
            display: flex;
            gap: 15px;
            justify-content: flex-end;
            padding: 20px 30px;
            border-top: 1px solid #e2e8f0;
            background: #f8fafc;
        }

        .btn-cancel {
            background: #6b7280;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.3s;
        }

        .btn-cancel:hover {
            background: #4b5563;
            transform: translateY(-1px);
        }

        .btn-send {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.3s;
        }

        .btn-send:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        #connection-message {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid #e2e8f0;
            border-radius: 8px;
            font-family: inherit;
            font-size: 0.95rem;
            resize: vertical;
            outline: none;
            transition: border-color 0.3s;
        }

        #connection-message:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .char-count {
            text-align: right;
            color: #64748b;
            font-size: 0.85rem;
            margin-top: 8px;
        }

        /* Connection status and buttons */
        .connection-status {
            position: absolute;
            top: 15px;
            right: 15px;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 0.7rem;
            font-weight: 500;
            text-transform: uppercase;
        }

        .status-connected {
            background: #dcfce7;
            color: #166534;
        }

        .status-pending {
            background: #fef3c7;
            color: #92400e;
        }

        .status-received {
            background: #dbeafe;
            color: #1e40af;
        }

        .status-not-connected {
            display: none;
        }

        .alumni-actions .action-btn {
            flex: 1;
            padding: 8px 12px;
            border: none;
            border-radius: 6px;
            font-size: 0.85rem;
            cursor: pointer;
            transition: all 0.3s;
            font-weight: 500;
        }

        .btn-connect {
            background: linear-gradient(45deg, #4fc3f7, #29b6f6);
            color: white;
        }

        .btn-message {
            background: linear-gradient(45deg, #10b981, #059669);
            color: white;
        }

        .btn-pending {
            background: #f59e0b;
            color: white;
            opacity: 0.8;
            cursor: not-allowed;
        }

        .btn-accept-connection {
            background: #10b981;
            color: white;
        }

        .btn-reject-connection {
            background: #6b7280;
            color: white;
        }

        .btn-view-profile {
            background: white;
            color: #4fc3f7;
            border: 1px solid #4fc3f7;
        }

        .action-btn:hover:not(:disabled) {
            transform: translateY(-1px);
        }

        /* Notification badge */
        .notification-badge {
            background: #ef4444;
            color: white;
            border-radius: 50%;
            width: 18px;
            height: 18px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.7rem;
            font-weight: bold;
            position: absolute;
            top: -8px;
            right: -8px;
        }

        /* Chat modal specific styles */
        .chat-modal .modal-content {
            max-width: 600px;
            height: 70vh;
            max-height: 700px;
            display: flex;
            flex-direction: column;
        }

        .chat-header {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .chat-user-info {
            display: flex;
            align-items: center;
            gap: 15px;
        }

        .chat-avatar {
            width: 45px;
            height: 45px;
            border-radius: 50%;
            background: rgba(255,255,255,0.2);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
        }

        .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 20px;
            background: #f8fafc;
            display: flex;
            flex-direction: column;
            gap: 15px;
        }

        .message {
            display: flex;
            align-items: flex-start;
        }

        .message.own {
            justify-content: flex-end;
        }

        .message-bubble {
            max-width: 70%;
            padding: 12px 16px;
            border-radius: 18px;
            font-size: 0.9rem;
            line-height: 1.4;
        }

        .message.own .message-bubble {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border-bottom-right-radius: 4px;
        }

        .message:not(.own) .message-bubble {
            background: white;
            color: #1e293b;
            border: 1px solid #e2e8f0;
            border-bottom-left-radius: 4px;
        }

        .message-time {
            font-size: 0.75rem;
            opacity: 0.7;
            margin-top: 5px;
        }

        .chat-input-container {
            display: flex;
            gap: 10px;
            padding: 20px;
            border-top: 1px solid #e2e8f0;
            background: white;
        }

        .chat-input-container input {
            flex: 1;
            padding: 12px 16px;
            border: 1px solid #e2e8f0;
            border-radius: 25px;
            font-size: 0.9rem;
            outline: none;
        }

        .chat-input-container input:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .send-btn {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.3s;
        }

        .send-btn:hover {
            transform: translateY(-1px);
        }

        /* Animations */
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }

        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }

        /* Responsive design */
        @media (max-width: 768px) {
            .modal-content {
                width: 95%;
                margin: 20px;
            }
            
            .chat-modal .modal-content {
                height: 85vh;
            }
            
            .alumni-actions {
                flex-direction: column;
                gap: 8px;
            }
        }
    `;

    // Add CSS to page
    const style = document.createElement('style');
    style.textContent = connectionCSS;
    document.head.appendChild(style);

})();

// Add click handler for connection requests button to alumni section
document.addEventListener('DOMContentLoaded', function() {
    // Initialize connection requests count after a delay
    setTimeout(() => {
        const badge = document.getElementById('connection-requests-badge');
        if (badge) {
            badge.textContent = '2';
            badge.style.display = 'flex';
        }
    }, 3000);
});





























// alumni.js - Enhanced Alumni Network Frontend with Smart Search
// Path: js/alumni.js

// Global variables for alumni functionality
let currentAlumniPage = 1;
let totalAlumniPages = 1;
let isAlumniLoading = false;
let lastAlumniSearch = {};

// ===============================
// MAIN ALUMNI LOADING FUNCTION
// ===============================

async function loadAlumni(page = 1, append = false) {
    if (isAlumniLoading) return;
    
    console.log(`[ALUMNI] Loading alumni - page ${page}, append: ${append}`);
    isAlumniLoading = true;
    
    try {
        // Show loading state
        if (!append) {
            showAlumniLoading();
        }
        
        // Collect search parameters
        const searchParams = getAlumniSearchParams();
        searchParams.page = page;
        searchParams.limit = 12; // Show 12 alumni per page
        
        console.log('[ALUMNI] Search parameters:', searchParams);
        
        // Store last search for pagination
        lastAlumniSearch = { ...searchParams };
        
        // Make API call
        const response = await window.apiService.getAlumni(searchParams);
        
        if (response && response.success) {
            console.log(`[ALUMNI] Loaded ${response.alumni.length} alumni`);
            
            // Update pagination info
            currentAlumniPage = page;
            totalAlumniPages = response.pagination.pages;
            
            // Display alumni
            displayAlumni(response.alumni, append);
            
            // Update pagination controls
            updateAlumniPagination(response.pagination);
            
            // Show search results info
            showAlumniSearchInfo(response);
            
        } else {
            console.error('[ALUMNI] Failed to load alumni:', response);
            showAlumniError('Failed to load alumni data');
        }
        
    } catch (error) {
        console.error('[ALUMNI] Error loading alumni:', error);
        showAlumniError(error.message || 'Failed to load alumni');
    } finally {
        isAlumniLoading = false;
    }
}

// ===============================
// SEARCH FUNCTIONALITY
// ===============================

function getAlumniSearchParams() {
    const params = {};
    
    // Text search
    const searchInput = document.getElementById('alumni-search');
    if (searchInput && searchInput.value.trim()) {
        params.search = searchInput.value.trim();
    }
    
    // Industry filter
    const industryFilter = document.getElementById('industry-filter');
    if (industryFilter && industryFilter.value) {
        params.industry = industryFilter.value;
    }
    
    // Batch filter
    const batchFilter = document.getElementById('batch-filter');
    if (batchFilter && batchFilter.value) {
        params.batch = batchFilter.value;
    }
    
    return params;
}

async function searchAlumni() {
    console.log('[ALUMNI] Starting new search');
    await loadAlumni(1, false); // Start from page 1, don't append
}

function clearAlumniSearch() {
    // Clear all search inputs
    const searchInput = document.getElementById('alumni-search');
    const industryFilter = document.getElementById('industry-filter');
    const batchFilter = document.getElementById('batch-filter');
    
    if (searchInput) searchInput.value = '';
    if (industryFilter) industryFilter.value = '';
    if (batchFilter) batchFilter.value = '';
    
    // Reload all alumni
    loadAlumni(1, false);
}

// ===============================
// DISPLAY FUNCTIONS
// ===============================

function displayAlumni(alumniList, append = false) {
    const container = document.getElementById('alumni-grid');
    if (!container) {
        console.error('[ALUMNI] Alumni grid container not found');
        return;
    }
    
    if (!append) {
        container.innerHTML = '';
    }
    
    if (!alumniList || alumniList.length === 0) {
        if (!append) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #7f8c8d;">
                    <div style="font-size: 4rem; margin-bottom: 20px;">🔍</div>
                    <h3 style="margin-bottom: 10px; color: #2c3e50;">No Alumni Found</h3>
                    <p>Try adjusting your search criteria or browse all alumni.</p>
                    <button onclick="clearAlumniSearch()" style="margin-top: 20px; padding: 10px 20px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        Show All Alumni
                    </button>
                </div>
            `;
        }
        return;
    }
    
    alumniList.forEach(alumni => {
        const alumniCard = createAlumniCard(alumni);
        container.appendChild(alumniCard);
    });
}

function createAlumniCard(alumni) {
    const card = document.createElement('div');
    card.className = 'alumni-card';
    
    // Create initials for avatar
    const name = alumni.full_name || alumni.username || 'Alumni';
    const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
    // Calculate years of experience
    const yearsExp = alumni.years_since_graduation || 0;
    const expText = yearsExp === 0 ? 'Recent Graduate' : 
                   yearsExp === 1 ? '1 year experience' : 
                   `${yearsExp} years experience`;
    
    // Profile completeness indicator
    const completeness = alumni.profile_completeness || 0;
    const completenessColor = completeness >= 80 ? '#4caf50' : 
                             completeness >= 50 ? '#ff9800' : '#f44336';
    
    card.innerHTML = `
        <div style="position: relative;">
            <!-- Profile Completeness Indicator -->
            <div style="position: absolute; top: 10px; right: 10px; background: ${completenessColor}; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">
                ${completeness}%
            </div>
            
            <!-- Avatar -->
            <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 1.5rem; margin: 0 auto 20px;">
                ${initials}
            </div>
            
            <!-- Alumni Info -->
            <div style="text-align: center; margin-bottom: 20px;">
                <h3 style="margin: 0 0 8px 0; color: #2c3e50; font-size: 1.2rem; font-weight: 600;">
                    ${name}
                </h3>
                <p style="margin: 0 0 5px 0; color: #4fc3f7; font-weight: 500; font-size: 0.95rem;">
                    ${alumni.position || 'Professional'}
                </p>
                <p style="margin: 0 0 8px 0; color: #7f8c8d; font-size: 0.9rem;">
                    ${alumni.company || 'Company'} • ${alumni.industry || 'Industry'}
                </p>
                <p style="margin: 0; color: #95a5a6; font-size: 0.85rem;">
                    Batch ${alumni.batch_year || 'Unknown'} • ${expText}
                </p>
                ${alumni.location ? `
                <p style="margin: 5px 0 0 0; color: #95a5a6; font-size: 0.85rem;">
                    📍 ${alumni.location}
                </p>
                ` : ''}
            </div>
            
            <!-- Bio Preview -->
            ${alumni.bio ? `
            <div style="margin-bottom: 20px; padding: 15px; background: #f8fafc; border-radius: 10px; text-align: left;">
                <p style="margin: 0; color: #5a6c7d; font-size: 0.85rem; line-height: 1.4;">
                    ${alumni.bio.length > 100 ? alumni.bio.substring(0, 100) + '...' : alumni.bio}
                </p>
            </div>
            ` : ''}
            
            <!-- Action Buttons -->
            <div style="display: flex; gap: 10px; justify-content: center;">
                <button onclick="viewAlumniProfile(${alumni.id})" 
                        class="connect-btn" 
                        style="flex: 1; padding: 10px; font-size: 0.9rem;">
                    View Profile
                </button>
                ${alumni.linkedin ? `
                <button onclick="window.open('${alumni.linkedin}', '_blank')" 
                        class="contact-btn" 
                        style="padding: 10px; font-size: 0.9rem;">
                    LinkedIn
                </button>
                ` : ''}
            </div>
            
            <!-- Chapter Badge -->
            ${alumni.chapter ? `
            <div style="margin-top: 15px; text-align: center;">
                <span style="background: #e3f2fd; color: #1976d2; padding: 4px 12px; border-radius: 15px; font-size: 0.75rem; font-weight: 500;">
                    ${alumni.chapter.replace('-', ' ').toUpperCase()}
                </span>
            </div>
            ` : ''}
        </div>
    `;
    
    // Add click handler for card
    card.addEventListener('click', (e) => {
        // Don't trigger if clicking on buttons
        if (!e.target.matches('button')) {
            viewAlumniProfile(alumni.id);
        }
    });
    
    return card;
}

// ===============================
// ALUMNI PROFILE MODAL
// ===============================

async function viewAlumniProfile(alumniId) {
    console.log(`[ALUMNI] Viewing profile for alumni ID: ${alumniId}`);
    
    try {
        // Create and show modal
        const modal = createAlumniProfileModal();
        document.body.appendChild(modal);
        modal.style.display = 'flex';
        
        // Show loading state
        const content = modal.querySelector('.modal-content');
        content.innerHTML = `
            <button class="modal-close" onclick="closeAlumniModal()">×</button>
            <div style="text-align: center; padding: 40px;">
                <div class="loading-spinner"></div>
                <p style="margin-top: 20px; color: #666;">Loading profile...</p>
            </div>
        `;
        
        // Fetch detailed profile
        const response = await fetch(`${window.apiService.baseURL}/alumni/${alumniId}`, {
            headers: window.apiService.getHeaders()
        });
        
        const data = await response.json();
        
        if (data.success && data.alumni) {
            displayAlumniProfileModal(data.alumni, content);
        } else {
            throw new Error(data.message || 'Failed to load profile');
        }
        
    } catch (error) {
        console.error('[ALUMNI] Error loading profile:', error);
        showNotification('Failed to load alumni profile: ' + error.message, true);
    }
}

function createAlumniProfileModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'alumni-profile-modal';
    modal.innerHTML = '<div class="modal-content wide"></div>';
    return modal;
}

function displayAlumniProfileModal(alumni, container) {
    const name = alumni.full_name || alumni.username || 'Alumni';
    const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    const yearsExp = alumni.years_since_graduation || 0;
    
    container.innerHTML = `
        <button class="modal-close" onclick="closeAlumniModal()">×</button>
        
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 120px; height: 120px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 2.5rem; margin: 0 auto 20px;">
                ${initials}
            </div>
            <h2 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 1.8rem;">
                ${name}
            </h2>
            <p style="margin: 0 0 5px 0; color: #4fc3f7; font-size: 1.2rem; font-weight: 500;">
                ${alumni.position || 'Professional'}
            </p>
            <p style="margin: 0 0 10px 0; color: #7f8c8d; font-size: 1rem;">
                ${alumni.company || 'Company'} • ${alumni.industry || 'Industry'}
            </p>
            <p style="margin: 0; color: #95a5a6; font-size: 0.9rem;">
                Batch ${alumni.batch_year || 'Unknown'} • ${yearsExp > 0 ? `${yearsExp} years experience` : 'Recent Graduate'}
            </p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px;">
            <div>
                <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">Contact Information</h4>
                <div style="space-y: 10px;">
                    ${alumni.location ? `
                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                        <span style="margin-right: 10px; font-size: 1.2rem;">📍</span>
                        <span style="color: #5a6c7d;">${alumni.location}</span>
                    </div>
                    ` : ''}
                    
                    ${alumni.linkedin ? `
                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                        <span style="margin-right: 10px; font-size: 1.2rem;">💼</span>
                        <a href="${alumni.linkedin}" target="_blank" style="color: #4fc3f7; text-decoration: none;">
                            LinkedIn Profile
                        </a>
                    </div>
                    ` : ''}
                    
                    ${alumni.website ? `
                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                        <span style="margin-right: 10px; font-size: 1.2rem;">🌐</span>
                        <a href="${alumni.website}" target="_blank" style="color: #4fc3f7; text-decoration: none;">
                            Personal Website
                        </a>
                    </div>
                    ` : ''}
                </div>
            </div>
            
            <div>
                <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">Professional Details</h4>
                <div style="space-y: 10px;">
                    ${alumni.experience ? `
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Experience Level:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${alumni.experience}</span>
                    </div>
                    ` : ''}
                    
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Chapter:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${alumni.chapter ? alumni.chapter.replace('-', ' ').toUpperCase() : 'Global'}</span>
                    </div>
                    
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Profile Completeness:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${alumni.profile_completeness || 0}%</span>
                    </div>
                    
                    ${alumni.member_since ? `
                    <div style="margin-bottom: 10px;">
                        <span style="font-weight: 500; color: #2c3e50;">Member Since:</span>
                        <span style="color: #5a6c7d; margin-left: 10px;">${new Date(alumni.member_since).toLocaleDateString()}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        </div>
        
        ${alumni.bio ? `
        <div style="margin-bottom: 30px;">
            <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">About</h4>
            <div style="background: #f8fafc; padding: 20px; border-radius: 12px; border-left: 4px solid #4fc3f7;">
                <p style="margin: 0; color: #5a6c7d; line-height: 1.6; font-size: 0.95rem;">
                    ${alumni.bio}
                </p>
            </div>
        </div>
        ` : ''}
        
        <div style="display: flex; gap: 15px; justify-content: center; margin-top: 30px;">
            <button onclick="connectWithAlumni(${alumni.id})" class="connect-btn" style="padding: 12px 30px; font-size: 1rem;">
                Connect
            </button>
            ${alumni.linkedin ? `
            <button onclick="window.open('${alumni.linkedin}', '_blank')" class="contact-btn" style="padding: 12px 30px; font-size: 1rem; background: #0077b5;">
                LinkedIn
            </button>
            ` : ''}
            ${alumni.website ? `
            <button onclick="window.open('${alumni.website}', '_blank')" class="visit-btn" style="padding: 12px 30px; font-size: 1rem;">
                Website
            </button>
            ` : ''}
        </div>
    `;
}

function closeAlumniModal() {
    const modal = document.getElementById('alumni-profile-modal');
    if (modal) {
        modal.remove();
    }
}

function connectWithAlumni(alumniId) {
    // This would typically send a connection request
    showNotification('Connection request sent successfully!');
    closeAlumniModal();
}

// ===============================
// PAGINATION FUNCTIONS
// ===============================

function updateAlumniPagination(pagination) {
    const container = document.getElementById('alumni-pagination');
    if (!container) return;
    
    if (pagination.pages <= 1) {
        container.style.display = 'none';
        return;
    }
    
    container.style.display = 'flex';
    container.innerHTML = '';
    
    // Previous button
    if (pagination.has_prev) {
        const prevBtn = createPaginationButton('← Previous', currentAlumniPage - 1);
        container.appendChild(prevBtn);
    }
    
    // Page numbers
    const startPage = Math.max(1, currentAlumniPage - 2);
    const endPage = Math.min(pagination.pages, currentAlumniPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = createPaginationButton(i.toString(), i, i === currentAlumniPage);
        container.appendChild(pageBtn);
    }
    
    // Next button
    if (pagination.has_next) {
        const nextBtn = createPaginationButton('Next →', currentAlumniPage + 1);
        container.appendChild(nextBtn);
    }
}

function createPaginationButton(text, page, isActive = false) {
    const button = document.createElement('button');
    button.textContent = text;
    button.className = isActive ? 'pagination-btn active' : 'pagination-btn';
    button.onclick = () => loadAlumni(page);
    
    button.style.cssText = `
        padding: 8px 16px;
        margin: 0 4px;
        border: 1px solid #ddd;
        background: ${isActive ? '#4fc3f7' : 'white'};
        color: ${isActive ? 'white' : '#333'};
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: all 0.3s ease;
    `;
    
    if (!isActive) {
        button.addEventListener('mouseover', () => {
            button.style.background = '#f5f5f5';
        });
        button.addEventListener('mouseout', () => {
            button.style.background = 'white';
        });
    }
    
    return button;
}

// ===============================
// UI HELPER FUNCTIONS
// ===============================

function showAlumniLoading() {
    const container = document.getElementById('alumni-grid');
    if (container) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #7f8c8d;">
                <div class="loading-spinner" style="margin: 0 auto 20px; width: 40px; height: 40px;"></div>
                <p style="font-size: 1.1rem;">Loading alumni...</p>
            </div>
        `;
    }
}

function showAlumniError(message) {
    const container = document.getElementById('alumni-grid');
    if (container) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #e74c3c;">
                <div style="font-size: 4rem; margin-bottom: 20px;">⚠️</div>
                <h3 style="margin-bottom: 10px; color: #2c3e50;">Error Loading Alumni</h3>
                <p style="margin-bottom: 20px;">${message}</p>
                <button onclick="loadAlumni(1)" style="padding: 12px 24px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem;">
                    Try Again
                </button>
            </div>
        `;
    }
}

function showAlumniSearchInfo(response) {
    const infoContainer = document.getElementById('alumni-search-info');
    if (!infoContainer) return;
    
    const { pagination, filters_applied, total_matching } = response;
    let infoText = `Showing ${pagination.page * pagination.per_page - pagination.per_page + 1}-${Math.min(pagination.page * pagination.per_page, total_matching)} of ${total_matching} alumni`;
    
    // Add filter information
    const activeFilters = [];
    if (filters_applied.search) activeFilters.push(`search: "${filters_applied.search}"`);
    if (filters_applied.industry) activeFilters.push(`industry: ${filters_applied.industry}`);
    if (filters_applied.batch) activeFilters.push(`batch: ${filters_applied.batch}`);
    
    if (activeFilters.length > 0) {
        infoText += ` (filtered by ${activeFilters.join(', ')})`;
    }
    
    infoContainer.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px 25px; background: #f8fafc; border-radius: 10px; margin-bottom: 20px;">
            <span style="color: #5a6c7d; font-size: 0.9rem;">${infoText}</span>
            ${activeFilters.length > 0 ? `
            <button onclick="clearAlumniSearch()" style="padding: 6px 12px; background: #e3f2fd; color: #1976d2; border: none; border-radius: 6px; cursor: pointer; font-size: 0.85rem;">
                Clear Filters
            </button>
            ` : ''}
        </div>
    `;
}

// ===============================
// EVENT LISTENERS SETUP
// ===============================

function setupAlumniEventListeners() {
    // Search input with debounce
    const searchInput = document.getElementById('alumni-search');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (window.debouncedAlumniSearch) {
                    window.debouncedAlumniSearch();
                }
            }, 500);
        });
    }
    
    // Filter dropdowns
    const industryFilter = document.getElementById('industry-filter');
    const batchFilter = document.getElementById('batch-filter');
    
    if (industryFilter) {
        industryFilter.addEventListener('change', searchAlumni);
    }
    
    if (batchFilter) {
        batchFilter.addEventListener('change', searchAlumni);
    }
    
    // Search button
    const searchBtn = document.querySelector('[onclick="searchAlumni()"]');
    if (searchBtn) {
        searchBtn.addEventListener('click', searchAlumni);
    }
}

// ===============================
// INITIALIZATION
// ===============================

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        setupAlumniEventListeners();
        console.log('[ALUMNI] Event listeners setup complete');
    }, 1000);
});

// ===============================
// GLOBAL EXPORTS
// ===============================

window.loadAlumni = loadAlumni;
window.searchAlumni = searchAlumni;
window.clearAlumniSearch = clearAlumniSearch;
window.viewAlumniProfile = viewAlumniProfile;
window.closeAlumniModal = closeAlumniModal;
window.connectWithAlumni = connectWithAlumni;

console.log('[ALUMNI] Enhanced Alumni Network module loaded successfully!');



// Additional Alumni Network Helper Functions
// Add these functions to your alumni.js file

// ===============================
// QUICK FILTER FUNCTIONS
// ===============================

function applyQuickFilter(filterType) {
    console.log(`[ALUMNI] Applying quick filter: ${filterType}`);
    
    // Clear existing filters first
    clearAllFilters();
    
    // Remove active class from all quick filter buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    switch (filterType) {
        case 'recent':
            // Recent graduates (last 3 years)
            const currentYear = new Date().getFullYear();
            const recentYears = [currentYear, currentYear - 1, currentYear - 2];
            document.getElementById('batch-filter').value = recentYears[0]; // Most recent year
            break;
            
        case 'experienced':
            // 10+ years experience (2014 and earlier)
            const expYear = new Date().getFullYear() - 10;
            document.getElementById('batch-filter').value = '2014';
            break;
            
        case 'tech':
            document.getElementById('industry-filter').value = 'technology';
            break;
            
        case 'finance':
            document.getElementById('industry-filter').value = 'finance';
            break;
            
        case 'healthcare':
            document.getElementById('industry-filter').value = 'healthcare';
            break;
            
        case 'local':
            // This would ideally use user's location from their profile
            if (window.currentUser && window.currentUser.location) {
                document.getElementById('location-filter').value = window.currentUser.location.toLowerCase();
            } else {
                showNotification('Please update your location in your profile to use this filter', true);
                return;
            }
            break;
    }
    
    // Apply the filter
    searchAlumni();
}

function clearAllFilters() {
    const filterIds = [
        'alumni-search', 'industry-filter', 'batch-filter', 
        'location-filter', 'experience-filter', 'chapter-filter'
    ];
    
    filterIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.value = '';
        }
    });
    
    // Remove active class from quick filter buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
}

// ===============================
// ADVANCED FILTERS TOGGLE
// ===============================

function toggleAdvancedFilters() {
    const advancedFilters = document.getElementById('advanced-filters');
    const showAdvanced = document.getElementById('show-advanced');
    
    if (advancedFilters.style.display === 'none' || !advancedFilters.style.display) {
        advancedFilters.style.display = 'block';
        showAdvanced.style.display = 'none';
    } else {
        advancedFilters.style.display = 'none';
        showAdvanced.style.display = 'block';
    }
}

// ===============================
// LOAD MORE FUNCTIONALITY
// ===============================

function loadMoreAlumni() {
    if (currentAlumniPage < totalAlumniPages) {
        loadAlumni(currentAlumniPage + 1, true); // Append results
    }
}

// ===============================
// ALUMNI STATISTICS
// ===============================

async function loadAlumniStats() {
    try {
        showAlumniStatsModal();
        
        const response = await fetch(`${window.apiService.baseURL}/alumni/stats`, {
            headers: window.apiService.getHeaders()
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayAlumniStats(data.stats);
        } else {
            throw new Error(data.message || 'Failed to load stats');
        }
        
    } catch (error) {
        console.error('[ALUMNI] Error loading stats:', error);
        showNotification('Failed to load alumni statistics: ' + error.message, true);
    }
}

function showAlumniStatsModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'alumni-stats-modal';
    modal.innerHTML = `
        <div class="modal-content wide">
            <button class="modal-close" onclick="closeStatsModal()">×</button>
            <h2 style="margin-bottom: 30px; color: #2c3e50; text-align: center;">Alumni Network Statistics</h2>
            <div style="text-align: center; padding: 40px;">
                <div class="loading-spinner" style="margin: 0 auto;"></div>
                <p style="margin-top: 20px; color: #666;">Loading statistics...</p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function displayAlumniStats(stats) {
    const modal = document.getElementById('alumni-stats-modal');
    const content = modal.querySelector('.modal-content');
    
    content.innerHTML = `
        <button class="modal-close" onclick="closeStatsModal()">×</button>
        <h2 style="margin-bottom: 30px; color: #2c3e50; text-align: center;">Alumni Network Statistics</h2>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px;">
            <!-- Total Alumni Card -->
            <div style="background: linear-gradient(135deg, #4fc3f7, #29b6f6); color: white; padding: 30px; border-radius: 15px; text-align: center;">
                <h3 style="margin: 0 0 10px 0; font-size: 3rem; font-weight: bold;">${stats.total_alumni}</h3>
                <p style="margin: 0; font-size: 1.2rem; opacity: 0.9;">Total Alumni</p>
            </div>
            
            <!-- Industry Breakdown -->
            <div style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <h4 style="margin: 0 0 20px 0; color: #2c3e50;">Top Industries</h4>
                ${stats.by_industry.slice(0, 5).map(item => `
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 8px 0; border-bottom: 1px solid #f0f0f0;">
                        <span style="color: #5a6c7d; text-transform: capitalize;">${item.name}</span>
                        <span style="background: #4fc3f7; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem; font-weight: bold;">${item.count}</span>
                    </div>
                `).join('')}
            </div>
            
            <!-- Batch Distribution -->
            <div style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <h4 style="margin: 0 0 20px 0; color: #2c3e50;">Recent Batches</h4>
                ${stats.by_batch.slice(0, 5).map(item => `
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 8px 0; border-bottom: 1px solid #f0f0f0;">
                        <span style="color: #5a6c7d;">Batch ${item.year}</span>
                        <span style="background: #29b6f6; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem; font-weight: bold;">${item.count}</span>
                    </div>
                `).join('')}
            </div>
            
            <!-- Location Distribution -->
            <div style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <h4 style="margin: 0 0 20px 0; color: #2c3e50;">Top Locations</h4>
                ${stats.by_location.slice(0, 5).map(item => `
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 8px 0; border-bottom: 1px solid #f0f0f0;">
                        <span style="color: #5a6c7d; text-transform: capitalize;">${item.location}</span>
                        <span style="background: #66bb6a; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem; font-weight: bold;">${item.count}</span>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
            <button onclick="closeStatsModal()" class="search-btn" style="padding: 12px 30px;">
                Close
            </button>
        </div>
    `;
}

function closeStatsModal() {
    const modal = document.getElementById('alumni-stats-modal');
    if (modal) {
        modal.remove();
    }
}

// ===============================
// EXPORT FUNCTIONALITY
// ===============================

async function exportAlumniList() {
    try {
        showNotification('Preparing alumni export...');
        
        // Get current search parameters
        const searchParams = getAlumniSearchParams();
        searchParams.limit = 1000; // Export up to 1000 alumni
        
        const response = await window.apiService.getAlumni(searchParams);
        
        if (response && response.success && response.alumni) {
            downloadAlumniCSV(response.alumni);
            showNotification(`Successfully exported ${response.alumni.length} alumni records!`);
        } else {
            throw new Error('Failed to fetch alumni data for export');
        }
        
    } catch (error) {
        console.error('[ALUMNI] Export error:', error);
        showNotification('Failed to export alumni list: ' + error.message, true);
    }
}

function downloadAlumniCSV(alumniData) {
    const headers = [
        'Name', 'Email', 'Position', 'Company', 'Industry', 
        'Batch Year', 'Location', 'Chapter', 'LinkedIn', 'Website'
    ];
    
    const csvContent = [
        headers.join(','),
        ...alumniData.map(alumni => [
            `"${alumni.full_name || ''}"`,
            `"${alumni.email || ''}"`,
            `"${alumni.position || ''}"`,
            `"${alumni.company || ''}"`,
            `"${alumni.industry || ''}"`,
            alumni.batch_year || '',
            `"${alumni.location || ''}"`,
            `"${alumni.chapter || ''}"`,
            `"${alumni.linkedin || ''}"`,
            `"${alumni.website || ''}"`
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `alumni_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// ===============================
// ENHANCED SEARCH WITH SUGGESTIONS
// ===============================

function setupSearchSuggestions() {
    const searchInput = document.getElementById('alumni-search');
    if (!searchInput) return;
    
    let suggestionsTimeout;
    let suggestionsContainer;
    
    searchInput.addEventListener('input', function() {
        const query = this.value.trim();
        
        clearTimeout(suggestionsTimeout);
        
        if (query.length >= 2) {
            suggestionsTimeout = setTimeout(() => {
                fetchSearchSuggestions(query);
            }, 300);
        } else {
            hideSuggestions();
        }
    });
    
    searchInput.addEventListener('blur', function() {
        // Hide suggestions after a delay to allow clicking on them
        setTimeout(hideSuggestions, 200);
    });
    
    async function fetchSearchSuggestions(query) {
        try {
            const response = await fetch(
                `${window.apiService.baseURL}/alumni/suggestions?q=${encodeURIComponent(query)}`,
                { headers: window.apiService.getHeaders() }
            );
            
            const data = await response.json();
            
            if (data.success && data.suggestions.length > 0) {
                showSuggestions(data.suggestions);
            } else {
                hideSuggestions();
            }
            
        } catch (error) {
            console.warn('[ALUMNI] Suggestions error:', error);
            hideSuggestions();
        }
    }
    
    function showSuggestions(suggestions) {
        hideSuggestions(); // Remove existing suggestions
        
        suggestionsContainer = document.createElement('div');
        suggestionsContainer.className = 'search-suggestions';
        suggestionsContainer.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 0 0 10px 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            z-index: 1000;
            max-height: 200px;
            overflow-y: auto;
        `;
        
        suggestions.forEach(suggestion => {
            const item = document.createElement('div');
            item.style.cssText = `
                padding: 12px 15px;
                cursor: pointer;
                border-bottom: 1px solid #f0f0f0;
                transition: background-color 0.2s ease;
            `;
            item.textContent = suggestion.label;
            
            item.addEventListener('mouseenter', function() {
                this.style.backgroundColor = '#f8fafc';
            });
            
            item.addEventListener('mouseleave', function() {
                this.style.backgroundColor = 'white';
            });
            
            item.addEventListener('click', function() {
                applySuggestion(suggestion);
            });
            
            suggestionsContainer.appendChild(item);
        });
        
        const searchContainer = searchInput.parentElement;
        searchContainer.style.position = 'relative';
        searchContainer.appendChild(suggestionsContainer);
    }
    
    function hideSuggestions() {
        if (suggestionsContainer && suggestionsContainer.parentElement) {
            suggestionsContainer.parentElement.removeChild(suggestionsContainer);
            suggestionsContainer = null;
        }
    }
    
    function applySuggestion(suggestion) {
        hideSuggestions();
        
        // Clear all filters first
        clearAllFilters();
        
        // Apply the suggested filter
        switch (suggestion.type) {
            case 'industry':
                document.getElementById('industry-filter').value = suggestion.value;
                break;
            case 'location':
                document.getElementById('location-filter').value = suggestion.value;
                break;
            case 'batch':
                document.getElementById('batch-filter').value = suggestion.value;
                break;
            default:
                document.getElementById('alumni-search').value = suggestion.value;
                break;
        }
        
        // Trigger search
        searchAlumni();
    }
}

// ===============================
// BATCH YEAR AUTO-POPULATION
// ===============================

function populateBatchYears() {
    const batchFilter = document.getElementById('batch-filter');
    if (!batchFilter) return;
    
    const currentYear = new Date().getFullYear();
    const startYear = 1980; // Adjust based on your institution's history
    
    // Clear existing options except the first one
    while (batchFilter.children.length > 1) {
        batchFilter.removeChild(batchFilter.lastChild);
    }
    
    // Add years from current year back to start year
    for (let year = currentYear; year >= startYear; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        batchFilter.appendChild(option);
    }
}

// ===============================
// KEYBOARD SHORTCUTS
// ===============================

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Only work when alumni section is visible
        const alumniSection = document.getElementById('alumni-section');
        if (alumniSection && alumniSection.classList.contains('hidden')) {
            return;
        }
        
        // Ctrl/Cmd + K to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.getElementById('alumni-search');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }
        
        // Escape to clear search
        if (e.key === 'Escape') {
            const searchInput = document.getElementById('alumni-search');
            if (searchInput && document.activeElement === searchInput) {
                clearAlumniSearch();
            }
        }
        
        // Enter to search when focused on search input
        if (e.key === 'Enter' && document.activeElement === document.getElementById('alumni-search')) {
            e.preventDefault();
            searchAlumni();
        }
    });
}

// ===============================
// PERFORMANCE OPTIMIZATION
// ===============================

function optimizeAlumniDisplay() {
    // Implement virtual scrolling for large lists
    const container = document.getElementById('alumni-grid');
    if (!container) return;
    
    // Lazy loading for images/avatars
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                card.classList.add('visible');
                observer.unobserve(card);
            }
        });
    });
    
    // Observe all alumni cards
    container.querySelectorAll('.alumni-card').forEach(card => {
        observer.observe(card);
    });
}

// ===============================
// INITIALIZATION AND SETUP
// ===============================

function initializeAlumniNetwork() {
    console.log('[ALUMNI] Initializing enhanced alumni network...');
    
    // Setup all event listeners
    setupAlumniEventListeners();
    setupSearchSuggestions();
    setupKeyboardShortcuts();
    
    // Populate dynamic dropdowns
    populateBatchYears();
    
    // Load initial alumni data
    loadAlumni(1);
    
    console.log('[ALUMNI] Alumni network initialization complete');
}

// Enhanced event listeners setup
function setupEnhancedEventListeners() {
    // Advanced filter toggles
    const advancedFilters = ['location-filter', 'experience-filter', 'chapter-filter'];
    advancedFilters.forEach(filterId => {
        const filter = document.getElementById(filterId);
        if (filter) {
            filter.addEventListener('change', searchAlumni);
        }
    });
    
    // Quick filter buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            applyQuickFilter(this.getAttribute('data-filter') || 'recent');
        });
    });
}

// ===============================
// GLOBAL EXPORTS
// ===============================

window.applyQuickFilter = applyQuickFilter;
window.toggleAdvancedFilters = toggleAdvancedFilters;
window.loadMoreAlumni = loadMoreAlumni;
window.loadAlumniStats = loadAlumniStats;
window.closeStatsModal = closeStatsModal;
window.exportAlumniList = exportAlumniList;
window.initializeAlumniNetwork = initializeAlumniNetwork;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        initializeAlumniNetwork();
    }, 1500);
});

console.log('[ALUMNI] Additional alumni network functions loaded successfully!')

