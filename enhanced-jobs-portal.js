// Enhanced Job Portal with Perfect Save/Unsave System
class JobPortal {
    constructor() {
        this.currentPage = 1;
        this.jobsPerPage = 12;
        this.totalJobs = 0;
        this.currentFilters = {};
        this.savedJobs = new Set();
        this.isLoading = false;
        this.user = {
            id: 1,
            name: "John Doe",
            email: "john.doe@example.com",
            location: "Madurai, Tamil Nadu, IN"
        };
        
        // Mock job data optimized for the HTML structure
        this.mockJobs = this.generateMockJobs();
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadJobs();
        this.updateSavedJobsCount();
        this.populateLocationDropdown();
    }

    generateMockJobs() {
        const companies = ["Google", "Microsoft", "Apple", "Amazon", "Meta", "Netflix", "Spotify", "Uber", "Twitter", "LinkedIn", "TCS", "Infosys", "Wipro", "HCL", "Cognizant"];
        const titles = ["Software Engineer", "Frontend Developer", "Backend Developer", "Data Scientist", "Product Manager", "UX Designer", "DevOps Engineer", "Full Stack Developer", "Mobile Developer", "AI Engineer", "Business Analyst", "QA Engineer"];
        const locations = ["Mumbai", "Bangalore", "Chennai", "Delhi", "Madurai", "Ramnad", "Pune", "Hyderabad", "Remote"];
        const skills = ["JavaScript", "React", "Node.js", "Python", "Java", "TypeScript", "AWS", "Docker", "Kubernetes", "SQL", "MongoDB", "GraphQL", "Angular", "Vue.js", "Spring Boot"];

        const jobs = [];
        for (let i = 1; i <= 75; i++) {
            const isRemote = Math.random() > 0.7;
            const location = isRemote ? "Remote" : locations[Math.floor(Math.random() * (locations.length - 1))];
            
            jobs.push({
                id: i,
                title: titles[Math.floor(Math.random() * titles.length)],
                company: companies[Math.floor(Math.random() * companies.length)],
                location: location,
                description: "We are looking for a talented professional to join our growing team. You will work on cutting-edge projects and collaborate with industry experts to deliver innovative solutions that impact millions of users.",
                job_type: Math.random() > 0.3 ? "Full-time" : Math.random() > 0.5 ? "Contract" : "Part-time",
                is_remote: isRemote,
                salary_range: this.generateSalaryRange(),
                skills: skills.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 6) + 2),
                days_since_posted: this.generateDaysPosted(),
                is_alumni_posted: Math.random() > 0.75,
                posted_by_name: Math.random() > 0.75 ? "Rajesh Kumar" : null,
                posted_by_batch: Math.random() > 0.75 ? "2018-2022" : null,
                featured: Math.random() > 0.9,
                urgency_level: Math.random() > 0.95 ? "urgent" : "normal",
                is_local: location === "Madurai" || location === "Ramnad" || Math.random() > 0.8,
                view_count: Math.floor(Math.random() * 2000) + 50,
                application_count: Math.floor(Math.random() * 150) + 5,
                experience_required: this.generateExperience()
            });
        }
        return jobs;
    }

    generateSalaryRange() {
        const ranges = ["₹3L - ₹5L", "₹5L - ₹8L", "₹8L - ₹12L", "₹12L - ₹18L", "₹18L - ₹25L", "₹25L - ₹40L", null];
        return ranges[Math.floor(Math.random() * ranges.length)];
    }

    generateDaysPosted() {
        const days = Math.floor(Math.random() * 45) + 1;
        if (days === 1) return "1 day ago";
        if (days <= 7) return `${days} days ago`;
        if (days <= 14) return "1 week ago";
        if (days <= 30) return `${Math.floor(days / 7)} weeks ago`;
        return "1 month ago";
    }

    generateExperience() {
        const experiences = ["0-1 years", "1-3 years", "3-5 years", "5-8 years", "8+ years", null];
        return experiences[Math.floor(Math.random() * experiences.length)];
    }

    populateLocationDropdown() {
        const locationFilter = document.getElementById('location-filter');
        if (!locationFilter) return;

        const uniqueLocations = [...new Set(this.mockJobs.map(job => job.location))].filter(loc => loc !== "Remote");
        
        // Clear existing options except the first 3
        const existingOptions = locationFilter.querySelectorAll('option');
        for (let i = 3; i < existingOptions.length; i++) {
            existingOptions[i].remove();
        }

        // Add dynamic locations
        uniqueLocations.forEach(location => {
            const option = document.createElement('option');
            option.value = location.toLowerCase();
            option.textContent = location;
            locationFilter.appendChild(option);
        });
    }

    bindEvents() {
        const searchInput = document.getElementById('job-search');
        const locationFilter = document.getElementById('location-filter');
        const salaryFilter = document.getElementById('salary-filter');

        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(() => {
                this.currentPage = 1;
                this.loadJobs();
            }, 500));
        }

        [locationFilter, salaryFilter].forEach(element => {
            if (element) {
                element.addEventListener('change', () => {
                    this.currentPage = 1;
                    this.loadJobs();
                });
            }
        });

        // Quick filter hover effects
        document.querySelectorAll('.quick-filter-btn').forEach(btn => {
            btn.addEventListener('mouseenter', (e) => {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
            });
            
            btn.addEventListener('mouseleave', (e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
            });
        });
    }

    loadJobs() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.showLoading();

        // Simulate API delay with realistic loading time
        setTimeout(() => {
            try {
                const filteredJobs = this.filterJobs();
                const startIndex = (this.currentPage - 1) * this.jobsPerPage;
                const endIndex = startIndex + this.jobsPerPage;
                const paginatedJobs = filteredJobs.slice(startIndex, endIndex);

                this.totalJobs = filteredJobs.length;
                this.renderJobs(paginatedJobs);
                this.renderPagination({
                    page: this.currentPage,
                    pages: Math.ceil(this.totalJobs / this.jobsPerPage),
                    total: this.totalJobs,
                    per_page: this.jobsPerPage,
                    has_prev: this.currentPage > 1,
                    has_next: this.currentPage < Math.ceil(this.totalJobs / this.jobsPerPage)
                });
                this.renderSearchInfo({
                    jobs: paginatedJobs,
                    total: this.totalJobs,
                    filtered: filteredJobs
                });
            } catch (error) {
                console.error('Error loading jobs:', error);
                this.showError('Failed to load jobs. Please try again.');
            } finally {
                this.isLoading = false;
                this.hideLoading();
            }
        }, Math.random() * 800 + 400); // Realistic loading time
    }

    filterJobs() {
        let filtered = [...this.mockJobs];
        
        const search = document.getElementById('job-search')?.value?.trim().toLowerCase();
        if (search) {
            filtered = filtered.filter(job => 
                job.title.toLowerCase().includes(search) ||
                job.company.toLowerCase().includes(search) ||
                job.description.toLowerCase().includes(search) ||
                job.skills.some(skill => skill.toLowerCase().includes(search))
            );
        }

        const location = document.getElementById('location-filter')?.value;
        if (location) {
            if (location === 'remote') {
                filtered = filtered.filter(job => job.is_remote);
            } else if (location === 'local') {
                filtered = filtered.filter(job => job.is_local);
            } else {
                filtered = filtered.filter(job => 
                    job.location.toLowerCase().includes(location.replace('-', ' '))
                );
            }
        }

        const salary = document.getElementById('salary-filter')?.value;
        if (salary && salary !== '') {
            const [min, max] = salary.split('-').map(s => s.replace('+', ''));
            filtered = filtered.filter(job => {
                if (!job.salary_range) return false;
                // Simple salary filtering based on range
                const salaryText = job.salary_range.toLowerCase();
                if (salary === '0-5') return salaryText.includes('3l') || salaryText.includes('5l');
                if (salary === '5-10') return salaryText.includes('5l') || salaryText.includes('8l');
                if (salary === '10-15') return salaryText.includes('12l') || salaryText.includes('15l');
                if (salary === '15-25') return salaryText.includes('18l') || salaryText.includes('25l');
                if (salary === '25+') return salaryText.includes('25l') || salaryText.includes('40l');
                return true;
            });
        }

        // Apply current filters
        if (this.currentFilters.alumni_only === 'true') {
            filtered = filtered.filter(job => job.is_alumni_posted);
        }

        if (this.currentFilters.posted_within === '7') {
            filtered = filtered.filter(job => {
                const daysText = job.days_since_posted;
                return daysText.includes('day') || daysText.includes('1 week');
            });
        }

        return filtered;
    }

    renderJobs(jobs) {
        const container = document.getElementById('job-listings');
        if (!container) return;

        if (jobs.length === 0) {
            container.innerHTML = this.renderNoJobsMessage();
            return;
        }

        container.innerHTML = jobs.map(job => this.renderJobCard(job)).join('');
        this.bindJobCardEvents();
    }

    renderJobCard(job) {
        const isSaved = this.savedJobs.has(job.id);
        const saveButtonText = isSaved ? '💾 Saved' : '💾 Save';
        const saveButtonClass = isSaved ? 'saved' : '';
        const saveButtonTitle = isSaved ? 'Remove from saved jobs' : 'Save this job';

        return `
            <div class="job-card" data-job-id="${job.id}" style="background: white; border: 1px solid #e1e5e9; border-radius: 12px; padding: 20px; margin-bottom: 20px; transition: all 0.3s ease; cursor: pointer; position: relative;">
                <div class="job-card-header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                    <div class="job-title-section" style="flex: 1;">
                        <h3 class="job-title" style="margin: 0 0 8px 0; color: #2c3e50; font-size: 1.2rem; font-weight: 600; line-height: 1.3;">
                            ${this.escapeHtml(job.title)}
                        </h3>
                        <div class="job-company" style="color: #4fc3f7; font-weight: 500; font-size: 0.95rem;">
                            ${this.escapeHtml(job.company)}
                        </div>
                    </div>
                    <div class="job-actions" style="display: flex; gap: 8px; flex-shrink: 0;">
                        <button 
                            class="save-job-btn ${saveButtonClass}" 
                            data-job-id="${job.id}"
                            title="${saveButtonTitle}"
                            style="padding: 8px 12px; border: 1px solid ${isSaved ? '#4caf50' : '#ddd'}; border-radius: 6px; background: ${isSaved ? '#e8f5e8' : 'white'}; color: ${isSaved ? '#2e7d32' : '#333'}; cursor: pointer; font-size: 0.85rem; transition: all 0.2s;"
                            ${this.isLoading ? 'disabled' : ''}
                        >
                            ${saveButtonText}
                        </button>
                        <button class="view-job-btn" data-job-id="${job.id}" style="padding: 8px 12px; border: 1px solid #ddd; border-radius: 6px; background: white; cursor: pointer; font-size: 0.85rem; transition: all 0.2s;">
                            👁️ View Details
                        </button>
                    </div>
                </div>
                
                <div class="job-meta" style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 15px; font-size: 0.9rem; color: #666;">
                    <span style="display: flex; align-items: center; gap: 4px;">📍 ${this.escapeHtml(job.location || 'Location not specified')}</span>
                    <span style="display: flex; align-items: center; gap: 4px;">${this.escapeHtml(job.job_type || 'Full-time')}</span>
                    ${job.is_remote ? '<span style="background: #e3f2fd; color: #1976d2; padding: 3px 8px; border-radius: 12px; font-size: 0.8rem;">🌐 Remote</span>' : ''}
                    ${job.salary_range ? `<span style="background: #e3f2fd; color: #1976d2; padding: 3px 8px; border-radius: 12px; font-size: 0.8rem;">💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
                    ${job.experience_required ? `<span style="display: flex; align-items: center; gap: 4px;">📊 ${this.escapeHtml(job.experience_required)}</span>` : ''}
                </div>
                
                <div class="job-description" style="color: #4a5568; line-height: 1.5; margin-bottom: 15px;">
                    ${this.truncateText(job.description || '', 150)}
                </div>
                
                ${job.skills && job.skills.length > 0 ? `
                    <div class="job-skills" style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 15px;">
                        ${job.skills.slice(0, 5).map(skill => 
                            `<span style="background: #f0f4f8; color: #2d3748; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; border: 1px solid #e2e8f0;">${this.escapeHtml(skill)}</span>`
                        ).join('')}
                        ${job.skills.length > 5 ? `<span style="color: #718096; font-size: 0.8rem; font-style: italic;">+${job.skills.length - 5} more</span>` : ''}
                    </div>
                ` : ''}
                
                <div class="job-footer" style="display: flex; justify-content: space-between; align-items: center; padding-top: 15px; border-top: 1px solid #f0f0f0;">
                    <div class="job-posted-info" style="display: flex; flex-wrap: wrap; gap: 10px; font-size: 0.85rem;">
                        <span>📅 ${job.days_since_posted || 'Recently'}</span>
                        ${job.is_alumni_posted ? '<span style="background: #fff3e0; color: #e65100; padding: 2px 6px; border-radius: 4px;">🎓 Alumni Posted</span>' : ''}
                        ${job.featured ? '<span style="background: #fce4ec; color: #c2185b; padding: 2px 6px; border-radius: 4px;">⭐ Featured</span>' : ''}
                        ${job.urgency_level === 'urgent' ? '<span style="background: #ffebee; color: #d32f2f; padding: 2px 6px; border-radius: 4px; animation: pulse 2s infinite;">🔥 Urgent</span>' : ''}
                        ${job.is_local ? '<span style="background: #e8f5e8; color: #2e7d32; padding: 2px 6px; border-radius: 4px;">📍 Near You</span>' : ''}
                    </div>
                    
                    <div class="job-stats" style="display: flex; gap: 12px; font-size: 0.85rem; color: #666;">
                        <span title="Views">👁️ ${job.view_count || 0}</span>
                        ${job.application_count ? `<span title="Applications">📝 ${job.application_count}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    bindJobCardEvents() {
        // Save/Unsave job events
        document.querySelectorAll('.save-job-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const jobId = parseInt(btn.dataset.jobId);
                const isSaved = this.savedJobs.has(jobId);
                
                if (isSaved) {
                    await this.unsaveJob(jobId, btn);
                } else {
                    await this.saveJob(jobId, btn);
                }
            });
        });

        // View job details events
        document.querySelectorAll('.view-job-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const jobId = parseInt(btn.dataset.jobId);
                this.viewJobDetails(jobId);
            });
        });

        // Make entire job card clickable for details (except when clicking buttons)
        document.querySelectorAll('.job-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                
                const jobId = parseInt(card.dataset.jobId);
                this.viewJobDetails(jobId);
            });

            // Add hover effects
            card.addEventListener('mouseenter', (e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
                e.target.style.borderColor = '#4fc3f7';
            });

            card.addEventListener('mouseleave', (e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
                e.target.style.borderColor = '#e1e5e9';
            });
        });
    }

    async saveJob(jobId, buttonElement) {
        try {
            buttonElement.disabled = true;
            buttonElement.innerHTML = '⏳ Saving...';
            buttonElement.style.opacity = '0.7';

            // Simulate realistic API call delay
            await new Promise(resolve => setTimeout(resolve, 600));

            this.savedJobs.add(jobId);
            buttonElement.innerHTML = '💾 Saved';
            buttonElement.classList.add('saved');
            buttonElement.style.background = '#e8f5e8';
            buttonElement.style.borderColor = '#4caf50';
            buttonElement.style.color = '#2e7d32';
            buttonElement.title = 'Remove from saved jobs';
            
            this.showNotification('Job saved successfully! 🎉', 'success');
            this.updateSavedJobsCount();

            // Add success animation
            buttonElement.style.transform = 'scale(1.1)';
            setTimeout(() => {
                buttonElement.style.transform = 'scale(1)';
            }, 200);

        } catch (error) {
            console.error('Error saving job:', error);
            this.showNotification('Failed to save job: ' + error.message, 'error');
        } finally {
            buttonElement.disabled = false;
            buttonElement.style.opacity = '1';
            if (!this.savedJobs.has(jobId)) {
                buttonElement.innerHTML = '💾 Save';
            }
        }
    }

    async unsaveJob(jobId, buttonElement) {
        try {
            buttonElement.disabled = true;
            buttonElement.innerHTML = '⏳ Removing...';
            buttonElement.style.opacity = '0.7';

            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 600));

            this.savedJobs.delete(jobId);
            buttonElement.innerHTML = '💾 Save';
            buttonElement.classList.remove('saved');
            buttonElement.style.background = 'white';
            buttonElement.style.borderColor = '#ddd';
            buttonElement.style.color = '#333';
            buttonElement.title = 'Save this job';
            
            this.showNotification('Job removed from saved jobs', 'success');
            this.updateSavedJobsCount();

        } catch (error) {
            console.error('Error unsaving job:', error);
            this.showNotification('Failed to remove job: ' + error.message, 'error');
        } finally {
            buttonElement.disabled = false;
            buttonElement.style.opacity = '1';
            if (this.savedJobs.has(jobId)) {
                buttonElement.innerHTML = '💾 Saved';
            }
        }
    }

    viewJobDetails(jobId) {
        const job = this.mockJobs.find(j => j.id === jobId);
        if (job) {
            // Increment view count
            job.view_count = (job.view_count || 0) + 1;
            this.showJobDetailsModal(job);
        }
    }

    showJobDetailsModal(job) {
        // Remove existing modal if any
        const existingModal = document.getElementById('job-details-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.id = 'job-details-modal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
            background: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; 
            align-items: center; z-index: 1000; backdrop-filter: blur(4px);
        `;
        
        modal.innerHTML = `
            <div style="background: white; border-radius: 16px; max-width: 800px; max-height: 90vh; overflow-y: auto; margin: 20px; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2); animation: slideUp 0.3s ease;">
                <div style="padding: 25px; border-bottom: 1px solid #e1e5e9; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px 16px 0 0; color: white;">
                    <div>
                        <h2 style="margin: 0; font-size: 1.5rem;">${this.escapeHtml(job.title)}</h2>
                        <p style="margin: 5px 0 0; opacity: 0.9;">at ${this.escapeHtml(job.company)}</p>
                    </div>
                    <button onclick="document.getElementById('job-details-modal').remove()" style="background: rgba(255,255,255,0.2); border: none; color: white; font-size: 1.5rem; cursor: pointer; padding: 8px; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">&times;</button>
                </div>
                
                <div style="padding: 25px;">
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 25px; padding: 20px; background: #f8fafc; border-radius: 12px;">
                        <div style="display: flex; align-items: center; gap: 8px;"><strong>📍</strong> ${this.escapeHtml(job.location)}</div>
                        <div style="display: flex; align-items: center; gap: 8px;"><strong>💼</strong> ${this.escapeHtml(job.job_type)}</div>
                        ${job.is_remote ? '<div style="display: flex; align-items: center; gap: 8px; color: #1976d2;"><strong>🌐</strong> Remote Work</div>' : ''}
                        ${job.salary_range ? `<div style="display: flex; align-items: center; gap: 8px; color: #4caf50;"><strong>💰</strong> ${this.escapeHtml(job.salary_range)}</div>` : ''}
                        ${job.experience_required ? `<div style="display: flex; align-items: center; gap: 8px;"><strong>📊</strong> ${this.escapeHtml(job.experience_required)}</div>` : ''}
                        <div style="display: flex; align-items: center; gap: 8px;"><strong>📅</strong> Posted ${job.days_since_posted}</div>
                    </div>
                    
                    <div style="margin-bottom: 25px;">
                        <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">📋 Job Description</h4>
                        <div style="line-height: 1.7; color: #4a5568; background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #4fc3f7;">
                            ${this.escapeHtml(job.description)}
                        </div>
                    </div>
                    
                    ${job.skills && job.skills.length > 0 ? `
                        <div style="margin-bottom: 25px;">
                            <h4 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.1rem;">🛠️ Required Skills</h4>
                            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                                ${job.skills.map(skill => `
                                    <span style="background: linear-gradient(135deg, #4fc3f7, #29b6f6); color: white; padding: 8px 16px; border-radius: 20px; font-size: 0.9rem; font-weight: 500; box-shadow: 0 2px 4px rgba(79, 195, 247, 0.3);">
                                        ${this.escapeHtml(skill)}
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-bottom: 25px;">
                        <div style="text-align: center; padding: 15px; background: #e3f2fd; border-radius: 8px;">
                            <div style="font-size: 1.5rem; color: #1976d2;">👁️</div>
                            <div style="font-weight: 600; color: #1976d2;">${job.view_count || 0}</div>
                            <div style="font-size: 0.85rem; color: #666;">Views</div>
                        </div>
                        ${job.application_count ? `
                            <div style="text-align: center; padding: 15px; background: #e8f5e8; border-radius: 8px;">
                                <div style="font-size: 1.5rem; color: #4caf50;">📝</div>
                                <div style="font-weight: 600; color: #4caf50;">${job.application_count}</div>
                                <div style="font-size: 0.85rem; color: #666;">Applications</div>
                            </div>
                        ` : ''}
                        ${job.is_alumni_posted ? `
                            <div style="text-align: center; padding: 15px; background: #fff3e0; border-radius: 8px;">
                                <div style="font-size: 1.5rem; color: #ff9800;">🎓</div>
                                <div style="font-weight: 600; color: #ff9800;">Alumni</div>
                                <div style="font-size: 0.85rem; color: #666;">Posted by ${job.posted_by_name || 'Alumni'}</div>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div style="display: flex; gap: 12px; flex-wrap: wrap; padding: 20px; background: #f8fafc; border-radius: 12px; border-top: 1px solid #e1e5e9;">
                        <button 
                            onclick="jobPortal.toggleSaveFromModal(${job.id}, this)"
                            style="flex: 1; min-width: 140px; padding: 12px 20px; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; background: ${this.savedJobs.has(job.id) ? '#e8f5e8' : 'linear-gradient(135deg, #4fc3f7, #29b6f6)'}; color: ${this.savedJobs.has(job.id) ? '#2e7d32' : 'white'}; transition: all 0.3s;"
                        >
                            ${this.savedJobs.has(job.id) ? '💾 Saved' : '💾 Save Job'}
                        </button>
                        <button 
                            onclick="jobPortal.applyForJob(${job.id})"
                            style="flex: 1; min-width: 140px; padding: 12px 20px; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; transition: all 0.3s;"
                        >
                            📝 Apply Now
                        </button>
                        <button 
                            onclick="jobPortal.shareJob(${job.id})"
                            style="flex: 1; min-width: 140px; padding: 12px 20px; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; background: linear-gradient(135deg, #2196f3, #42a5f5); color: white; transition: all 0.3s;"
                        >
                            📤 Share
                        </button>
                    </div>
                </div>
            </div>
            
            <style>
                @keyframes slideUp {
                    from { transform: translateY(50px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            </style>
        `;

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        document.body.appendChild(modal);
    }

    async toggleSaveFromModal(jobId, buttonElement) {
        const isSaved = this.savedJobs.has(jobId);
        
        if (isSaved) {
            await this.unsaveJob(jobId, buttonElement);
        } else {
            await this.saveJob(jobId, buttonElement);
        }

        // Update modal button appearance
        const newIsSaved = this.savedJobs.has(jobId);
        buttonElement.innerHTML = newIsSaved ? '💾 Saved' : '💾 Save Job';
        buttonElement.style.background = newIsSaved ? '#e8f5e8' : 'linear-gradient(135deg, #4fc3f7, #29b6f6)';
        buttonElement.style.color = newIsSaved ? '#2e7d32' : 'white';
    }

    applyForJob(jobId) {
        this.showNotification('Application feature coming soon! We\'ll notify you when it\'s ready.', 'info');
    }

    shareJob(jobId) {
        const job = this.mockJobs.find(j => j.id === jobId);
        const url = `${window.location.origin}/?job=${jobId}`;
        const shareText = `Check out this job opportunity: ${job.title} at ${job.company}`;
        
        if (navigator.share) {
            navigator.share({
                title: shareText,
                text: shareText,
                url: url
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(`${shareText}\n${url}`).then(() => {
                this.showNotification('Job link copied to clipboard!', 'success');
            }).catch(() => {
                // Fallback for browsers without clipboard API
                this.showNotification('Share: ' + url, 'info');
            });
        }
    }

    showSavedJobs() {
        const savedJobsData = this.mockJobs.filter(job => this.savedJobs.has(job.id));
        this.showSavedJobsModal(savedJobsData);
    }

    showSavedJobsModal(savedJobs) {
        // Remove existing modal if any
        const existingModal = document.getElementById('saved-jobs-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.id = 'saved-jobs-modal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
            background: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; 
            align-items: center; z-index: 1000; backdrop-filter: blur(4px);
        `;
        
        modal.innerHTML = `
            <div style="background: white; border-radius: 16px; max-width: 900px; max-height: 90vh; overflow-y: auto; margin: 20px; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2); animation: slideUp 0.3s ease;">
                <div style="padding: 25px; border-bottom: 1px solid #e1e5e9; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px 16px 0 0; color: white; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h2 style="margin: 0; font-size: 1.5rem;">💾 Your Saved Jobs</h2>
                        <p style="margin: 5px 0 0; opacity: 0.9;">${savedJobs.length} job${savedJobs.length !== 1 ? 's' : ''} saved</p>
                    </div>
                    <button onclick="document.getElementById('saved-jobs-modal').remove()" style="background: rgba(255,255,255,0.2); border: none; color: white; font-size: 1.5rem; cursor: pointer; padding: 8px; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">&times;</button>
                </div>
                
                <div style="padding: 25px;">
                    ${savedJobs.length === 0 ? `
                        <div style="text-align: center; padding: 60px 20px; color: #666;">
                            <div style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;">💾</div>
                            <h3 style="color: #2c3e50; margin-bottom: 15px;">No Saved Jobs Yet</h3>
                            <p style="color: #7f8c8d; margin-bottom: 30px; line-height: 1.6;">Start saving jobs you're interested in to view them here later. Click the save button on any job card to add it to your collection.</p>
                            <button onclick="document.getElementById('saved-jobs-modal').remove()" style="background: linear-gradient(135deg, #4fc3f7, #29b6f6); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500; transition: all 0.3s;">
                                Browse Jobs
                            </button>
                        </div>
                    ` : `
                        <div style="display: grid; gap: 20px;">
                            ${savedJobs.map(job => `
                                <div style="border: 1px solid #e1e5e9; border-radius: 12px; padding: 20px; background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%); transition: all 0.3s; position: relative;">
                                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                                        <div style="flex: 1;">
                                            <h4 style="margin: 0 0 8px 0; color: #2c3e50; font-size: 1.2rem;">${this.escapeHtml(job.title)}</h4>
                                            <div style="color: #4fc3f7; font-weight: 500; margin-bottom: 10px;">${this.escapeHtml(job.company)}</div>
                                            <div style="display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.9rem; color: #666;">
                                                <span>📍 ${this.escapeHtml(job.location)}</span>
                                                <span>💼 ${job.job_type}</span>
                                                ${job.salary_range ? `<span>💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
                                                ${job.is_remote ? '<span style="color: #1976d2;">🌐 Remote</span>' : ''}
                                            </div>
                                        </div>
                                        <div style="display: flex; gap: 8px; flex-shrink: 0;">
                                            <button onclick="jobPortal.viewJobDetails(${job.id})" style="padding: 8px 12px; border: 1px solid #4fc3f7; border-radius: 6px; background: white; color: #4fc3f7; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;">
                                                👁️ View
                                            </button>
                                            <button onclick="jobPortal.unsaveJobFromModal(${job.id}, this)" style="padding: 8px 12px; border: 1px solid #f44336; border-radius: 6px; background: white; color: #f44336; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;">
                                                🗑️ Remove
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div style="margin: 15px 0; padding: 15px; background: white; border-radius: 8px; border-left: 4px solid #4fc3f7;">
                                        <p style="margin: 0; color: #4a5568; line-height: 1.5;">
                                            ${this.truncateText(job.description, 120)}
                                        </p>
                                    </div>
                                    
                                    ${job.skills && job.skills.length > 0 ? `
                                        <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 15px;">
                                            ${job.skills.slice(0, 4).map(skill => `
                                                <span style="background: #e3f2fd; color: #1976d2; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem;">
                                                    ${this.escapeHtml(skill)}
                                                </span>
                                            `).join('')}
                                            ${job.skills.length > 4 ? `<span style="color: #666; font-size: 0.8rem; padding: 4px;">+${job.skills.length - 4} more</span>` : ''}
                                        </div>
                                    ` : ''}
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>
            </div>
        `;

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        document.body.appendChild(modal);
    }

    async unsaveJobFromModal(jobId, buttonElement) {
        try {
            buttonElement.disabled = true;
            buttonElement.innerHTML = '⏳ Removing...';
            
            await new Promise(resolve => setTimeout(resolve, 400));

            this.savedJobs.delete(jobId);
            
            // Remove the job item from the modal with animation
            const jobElement = buttonElement.closest('[style*="border: 1px solid #e1e5e9"]');
            if (jobElement) {
                jobElement.style.transition = 'all 0.3s ease';
                jobElement.style.transform = 'translateX(-100%)';
                jobElement.style.opacity = '0';
                
                setTimeout(() => {
                    jobElement.remove();
                    
                    // Update counter in modal header
                    const modal = document.getElementById('saved-jobs-modal');
                    const headerText = modal?.querySelector('p');
                    if (headerText) {
                        headerText.textContent = `${this.savedJobs.size} job${this.savedJobs.size !== 1 ? 's' : ''} saved`;
                    }
                    
                    // Show empty state if no more saved jobs
                    if (this.savedJobs.size === 0) {
                        const container = modal?.querySelector('[style*="display: grid; gap: 20px;"]')?.parentElement;
                        if (container) {
                            container.innerHTML = `
                                <div style="text-align: center; padding: 60px 20px; color: #666;">
                                    <div style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;">💾</div>
                                    <h3 style="color: #2c3e50; margin-bottom: 15px;">No Saved Jobs</h3>
                                    <p style="color: #7f8c8d; margin-bottom: 30px; line-height: 1.6;">All your saved jobs have been removed. Start browsing to save new opportunities!</p>
                                    <button onclick="document.getElementById('saved-jobs-modal').remove()" style="background: linear-gradient(135deg, #4fc3f7, #29b6f6); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500; transition: all 0.3s;">
                                        Browse Jobs
                                    </button>
                                </div>
                            `;
                        }
                    }
                }, 300);
            }
            
            // Update main page save button if visible
            const mainJobCard = document.querySelector(`.job-card[data-job-id="${jobId}"] .save-job-btn`);
            if (mainJobCard) {
                mainJobCard.innerHTML = '💾 Save';
                mainJobCard.classList.remove('saved');
                mainJobCard.style.background = 'white';
                mainJobCard.style.borderColor = '#ddd';
                mainJobCard.style.color = '#333';
            }
            
            this.showNotification('Job removed from saved jobs', 'success');
            this.updateSavedJobsCount();
            
        } catch (error) {
            console.error('Error unsaving job:', error);
            this.showNotification('Failed to remove job: ' + error.message, 'error');
        } finally {
            if (buttonElement && !buttonElement.closest('[style*="transform: translateX(-100%)"]')) {
                buttonElement.disabled = false;
            }
        }
    }

    // Quick filter functionality
    applyQuickFilter(filterType) {
        this.currentFilters = {}; // Reset filters
        this.currentPage = 1;
        
        const locationFilter = document.getElementById('location-filter');
        const searchInput = document.getElementById('job-search');
        
        // Clear existing values first
        if (locationFilter) locationFilter.value = '';
        if (searchInput) searchInput.value = '';
        
        switch (filterType) {
            case 'local':
                if (locationFilter) locationFilter.value = 'local';
                break;
            case 'remote':
                if (locationFilter) locationFilter.value = 'remote';
                break;
            case 'alumni':
                this.currentFilters.alumni_only = 'true';
                break;
            case 'recent':
                this.currentFilters.posted_within = '7';
                break;
            case 'tech':
                if (searchInput) searchInput.value = 'software developer technology engineer';
                break;
            case 'finance':
                if (searchInput) searchInput.value = 'finance analyst banking';
                break;
            case 'healthcare':
                if (searchInput) searchInput.value = 'healthcare medical nurse doctor';
                break;
        }
        
        this.loadJobs();
    }

    // Search functionality
    searchJobs() {
        this.currentPage = 1;
        this.loadJobs();
    }

    clearJobSearch() {
        const searchInput = document.getElementById('job-search');
        const locationFilter = document.getElementById('location-filter');
        const salaryFilter = document.getElementById('salary-filter');
        
        if (searchInput) searchInput.value = '';
        if (locationFilter) locationFilter.value = '';
        if (salaryFilter) salaryFilter.value = '';
        
        this.currentFilters = {};
        this.currentPage = 1;
        this.loadJobs();
    }

    // Pagination
    renderPagination(pagination) {
        const container = document.getElementById('job-pagination');
        if (!container || !pagination) return;

        if (pagination.pages <= 1) {
            container.style.display = 'none';
            return;
        }

        container.style.display = 'flex';
        
        let html = '';
        
        // Previous button
        if (pagination.has_prev) {
            html += `<button onclick="jobPortal.goToPage(${pagination.page - 1})" style="padding: 10px 15px; margin: 0 2px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 6px; transition: all 0.2s; font-size: 0.9rem;">← Previous</button>`;
        }
        
        // Page numbers
        const startPage = Math.max(1, pagination.page - 2);
        const endPage = Math.min(pagination.pages, pagination.page + 2);
        
        if (startPage > 1) {
            html += `<button onclick="jobPortal.goToPage(1)" style="padding: 10px 12px; margin: 0 2px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 6px; transition: all 0.2s;">1</button>`;
            if (startPage > 2) html += `<span style="padding: 10px 4px; color: #999;">...</span>`;
        }
        
        for (let i = startPage; i <= endPage; i++) {
            const isActive = i === pagination.page;
            html += `<button onclick="jobPortal.goToPage(${i})" style="padding: 10px 12px; margin: 0 2px; border: 1px solid ${isActive ? '#4fc3f7' : '#ddd'}; background: ${isActive ? '#4fc3f7' : 'white'}; color: ${isActive ? 'white' : '#333'}; cursor: pointer; border-radius: 6px; transition: all 0.2s;">${i}</button>`;
        }
        
        if (endPage < pagination.pages) {
            if (endPage < pagination.pages - 1) html += `<span style="padding: 10px 4px; color: #999;">...</span>`;
            html += `<button onclick="jobPortal.goToPage(${pagination.pages})" style="padding: 10px 12px; margin: 0 2px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 6px; transition: all 0.2s;">${pagination.pages}</button>`;
        }
        
        // Next button
        if (pagination.has_next) {
            html += `<button onclick="jobPortal.goToPage(${pagination.page + 1})" style="padding: 10px 15px; margin: 0 2px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 6px; transition: all 0.2s; font-size: 0.9rem;">Next →</button>`;
        }
        
        container.innerHTML = html;
    }

    goToPage(page) {
        this.currentPage = page;
        this.loadJobs();
        
        // Smooth scroll to top of jobs section
        const jobsSection = document.getElementById('job-listings');
        if (jobsSection) {
            jobsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // Search info display
    renderSearchInfo(data) {
        const container = document.getElementById('job-search-info');
        if (!container) return;

        const { total, filtered } = data;
        const startIndex = (this.currentPage - 1) * this.jobsPerPage + 1;
        const endIndex = Math.min(this.currentPage * this.jobsPerPage, total);

        const remoteJobs = filtered.filter(job => job.is_remote).length;
        const localJobs = filtered.filter(job => job.is_local).length;
        const alumniJobs = filtered.filter(job => job.is_alumni_posted).length;
        const savedJobsCount = filtered.filter(job => this.savedJobs.has(job.id)).length;

        let html = `
            <div style="background: linear-gradient(135deg, #f8fafc 0%, #e3f2fd 100%); padding: 20px; border-radius: 12px; margin-bottom: 25px; border: 1px solid #e1e5e9;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 15px;">
                    <div style="font-weight: 600; color: #2c3e50; font-size: 1rem;">
                        Showing ${startIndex} - ${endIndex} of ${total} jobs
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                        ${localJobs ? `<span style="background: #e8f5e8; color: #2e7d32; padding: 4px 12px; border-radius: 12px; font-size: 0.85rem; font-weight: 500;">📍 ${localJobs} near you</span>` : ''}
                        ${remoteJobs ? `<span style="background: #e3f2fd; color: #1976d2; padding: 4px 12px; border-radius: 12px; font-size: 0.85rem; font-weight: 500;">🌐 ${remoteJobs} remote</span>` : ''}
                        ${alumniJobs ? `<span style="background: #fff3e0; color: #e65100; padding: 4px 12px; border-radius: 12px; font-size: 0.85rem; font-weight: 500;">🎓 ${alumniJobs} by alumni</span>` : ''}
                        ${savedJobsCount ? `<span style="background: #f3e5f5; color: #9c27b0; padding: 4px 12px; border-radius: 12px; font-size: 0.85rem; font-weight: 500;">💾 ${savedJobsCount} saved</span>` : ''}
                    </div>
                </div>
        `;
        
        // Show active filters
        const activeFilters = [];
        const search = document.getElementById('job-search')?.value;
        const location = document.getElementById('location-filter')?.value;
        const salary = document.getElementById('salary-filter')?.value;
        
        if (search) activeFilters.push(`Search: "${search}"`);
        if (location) activeFilters.push(`Location: ${location}`);
        if (salary) activeFilters.push(`Salary: ${salary}`);
        if (this.currentFilters.alumni_only) activeFilters.push('Alumni Posted');
        if (this.currentFilters.posted_within) activeFilters.push('Recent Jobs');
        
        if (activeFilters.length > 0) {
            html += `
                <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
                    <span style="color: #7f8c8d; font-size: 0.9rem; font-weight: 500;">Active Filters:</span>
                    ${activeFilters.map(filter => `<span style="background: #4fc3f7; color: white; padding: 4px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 500;">${filter}</span>`).join('')}
                    <button onclick="jobPortal.clearJobSearch()" style="background: #f44336; color: white; border: none; padding: 4px 12px; border-radius: 12px; cursor: pointer; font-size: 0.8rem; font-weight: 500; transition: all 0.2s;">Clear All</button>
                </div>
            `;
        }
        
        html += `</div>`;
        container.innerHTML = html;
    }

    // Utility methods
    renderNoJobsMessage() {
        return `
            <div style="text-align: center; padding: 80px 20px; color: #666;">
                <div style="font-size: 4rem; margin-bottom: 25px; opacity: 0.3;">🔍</div>
                <h3 style="color: #2c3e50; margin-bottom: 15px; font-size: 1.5rem;">No Jobs Found</h3>
                <p style="color: #7f8c8d; margin-bottom: 30px; line-height: 1.6; max-width: 400px; margin-left: auto; margin-right: auto;">
                    We couldn't find any jobs matching your criteria. Try adjusting your search filters or browse all available positions.
                </p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button onclick="jobPortal.clearJobSearch()" style="background: linear-gradient(135deg, #4fc3f7, #29b6f6); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500; transition: all 0.3s;">
                        Clear Filters
                    </button>
                    <button onclick="jobPortal.applyQuickFilter('recent')" style="background: #f5f5f5; color: #666; border: 1px solid #ddd; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500; transition: all 0.3s;">
                        View Recent Jobs
                    </button>
                </div>
            </div>
        `;
    }

    updateSavedJobsCount() {
        // Update saved jobs counter everywhere
        const counters = document.querySelectorAll('.saved-jobs-count');
        counters.forEach(counter => {
            counter.textContent = this.savedJobs.size;
            counter.style.display = this.savedJobs.size > 0 ? 'block' : 'none';
        });

        // Update button text if it exists
        const savedJobsButtons = document.querySelectorAll('[onclick*="showSavedJobs"]');
        savedJobsButtons.forEach(button => {
            if (button.textContent.includes('My Saved Jobs') || button.textContent.includes('Saved Jobs')) {
                const baseText = button.textContent.includes('My Saved Jobs') ? '💾 My Saved Jobs' : '💾 Saved Jobs';
                button.textContent = this.savedJobs.size > 0 ? `${baseText} (${this.savedJobs.size})` : baseText;
            }
        });
    }

    showLoading() {
        const container = document.getElementById('job-listings');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; color: #666;">
                    <div style="width: 50px; height: 50px; border: 4px solid #f3f3f3; border-top: 4px solid #4fc3f7; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 25px;"></div>
                    <h3 style="color: #2c3e50; margin-bottom: 10px;">Loading Jobs...</h3>
                    <p style="color: #7f8c8d;">Please wait while we fetch the latest opportunities for you.</p>
                </div>
                <style>
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                </style>
            `;
        }
    }

    hideLoading() {
        // Loading state will be replaced by renderJobs()
    }

    showError(message, details = '') {
        const container = document.getElementById('job-listings');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; color: #666;">
                    <div style="font-size: 3rem; margin-bottom: 20px; color: #f44336;">⚠️</div>
                    <h3 style="color: #2c3e50; margin-bottom: 15px;">Error Loading Jobs</h3>
                    <p style="color: #7f8c8d; margin-bottom: 20px;">${this.escapeHtml(message)}</p>
                    ${details ? `<details style="margin-bottom: 20px; text-align: left; max-width: 400px; margin-left: auto; margin-right: auto;"><summary style="cursor: pointer; color: #4fc3f7;">Technical Details</summary><p style="margin-top: 10px; font-family: monospace; background: #f5f5f5; padding: 10px; border-radius: 4px;">${this.escapeHtml(details)}</p></details>` : ''}
                    <button onclick="jobPortal.loadJobs()" style="background: linear-gradient(135deg, #4fc3f7, #29b6f6); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500; transition: all 0.3s;">
                        Try Again
                    </button>
                </div>
            `;
        }
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        document.querySelectorAll('.notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = 'notification';
        
        const colors = {
            success: { bg: '#d4edda', border: '#28a745', color: '#155724' },
            error: { bg: '#f8d7da', border: '#dc3545', color: '#721c24' },
            warning: { bg: '#fff3cd', border: '#ffc107', color: '#856404' },
            info: { bg: '#d1ecf1', border: '#17a2b8', color: '#0c5460' }
        };

        const style = colors[type] || colors.info;
        
        notification.style.cssText = `
            position: fixed; top: 20px; right: 20px; min-width: 300px; max-width: 500px;
            padding: 15px 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1001; animation: slideInRight 0.3s ease-out; background: ${style.bg};
            border-left: 4px solid ${style.border}; color: ${style.color};
        `;
        
        notification.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: 500;">${this.escapeHtml(message)}</span>
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; font-size: 1.2rem; cursor: pointer; padding: 0 0 0 15px; color: inherit; opacity: 0.7;">&times;</button>
            </div>
            
            <style>
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            </style>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);

        // Add slide out animation
        if (!document.getElementById('notification-slide-out-style')) {
            const style = document.createElement('style');
            style.id = 'notification-slide-out-style';
            style.textContent = `
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    truncateText(text, maxLength = 150) {
        if (!text || text.length <= maxLength) return this.escapeHtml(text);
        return this.escapeHtml(text.substring(0, maxLength)) + '...';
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
}

// Initialize job portal and make functions globally available
let jobPortal;

document.addEventListener('DOMContentLoaded', function() {
    jobPortal = new JobPortal();
    
    // Make functions globally available for onclick handlers
    window.jobPortal = jobPortal;
    window.searchJobs = () => jobPortal.searchJobs();
    window.clearJobSearch = () => jobPortal.clearJobSearch();
    window.applyQuickFilter = (filterType) => jobPortal.applyQuickFilter(filterType);
    window.showSavedJobs = () => jobPortal.showSavedJobs();
    window.showPostJobModal = () => {
        jobPortal.showNotification('Post job feature coming soon!', 'info');
    };
});

// Enhanced CSS for animations and interactions
const enhancedStyles = `
    <style id="job-portal-enhanced-styles">
        /* Pulse animation for urgent jobs */
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
        }
        
        /* Hover effects for buttons */
        .search-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        }
        
        .quick-filter-btn:hover {
            transform: translateY(-1px) scale(1.05);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        /* Focus states for accessibility */
        .search-input:focus {
            outline: none;
            border-color: #4fc3f7;
            box-shadow: 0 0 0 3px rgba(79, 195, 247, 0.1);
        }
        
        button:focus {
            outline: 2px solid #4fc3f7;
            outline-offset: 2px;
        }
        
        /* Loading skeleton animation */
        @keyframes shimmer {
            0% { background-position: -200px 0; }
            100% { background-position: calc(200px + 100%) 0; }
        }
        
        .skeleton {
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200px 100%;
            animation: shimmer 1.5s infinite;
        }
        
        /* Smooth transitions */
        * {
            transition: all 0.2s ease;
        }
        
        /* Responsive design improvements */
        @media (max-width: 768px) {
            .search-filters {
                grid-template-columns: 1fr !important;
                gap: 10px !important;
            }
            
            .quick-filter-btn {
                font-size: 0.8rem !important;
                padding: 4px 8px !important;
            }
            
            .notification {
                left: 10px !important;
                right: 10px !important;
                top: 10px !important;
                min-width: auto !important;
            }
        }
        
        /* Enhanced modal animations */
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes scaleIn {
            from { transform: scale(0.9); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
        
        .modal {
            animation: fadeIn 0.3s ease-out;
        }
        
        .modal > div {
            animation: scaleIn 0.3s ease-out;
        }
        
        /* Custom scrollbar for webkit browsers */
        ::-webkit-scrollbar {
            width: 8px;
        }
        
        ::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb {
            background: #c1c1c1;
            border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
            background: #a8a8a8;
        }
        
        /* Enhanced job card interactions */
        .job-card {
            position: relative;
            overflow: hidden;
        }
        
        .job-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(79, 195, 247, 0.1), transparent);
            transition: left 0.6s ease;
            pointer-events: none;
        }
        
        .job-card:hover::before {
            left: 100%;
        }
        
        /* Button loading states */
        button[disabled] {
            cursor: not-allowed;
            opacity: 0.6;
        }
        
        /* Enhanced typography */
        .job-title {
            background: linear-gradient(135deg, #2c3e50, #34495e);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        /* Improved spacing and layout */
        .search-container {
            max-width: 100%;
            margin: 0 auto;
        }
        
        /* Better visual hierarchy */
        .job-card:nth-child(odd) {
            background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
        }
        
        .job-card:nth-child(even) {
            background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
        }
        
        /* Enhanced focus management */
        [tabindex="-1"]:focus {
            outline: none;
        }
        
        /* Loading state improvements */
        .loading-overlay {
            position: relative;
        }
        
        .loading-overlay::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(248, 250, 252, 0.8);
            backdrop-filter: blur(2px);
            z-index: 10;
        }
    </style>
`;

// Add enhanced styles to document
if (!document.getElementById('job-portal-enhanced-styles')) {
    document.head.insertAdjacentHTML('beforeend', enhancedStyles);
}
























// // js/enhanced-jobs-portal.js - Complete Job Portal with Save/Unsave Feature
// class JobPortal {
//     constructor() {
//         this.currentPage = 1;
//         this.jobsPerPage = 12;
//         this.totalJobs = 0;
//         this.currentFilters = {};
//         this.savedJobs = new Set();
//         this.isLoading = false;
//         this.user = null;
        
//         this.init();
//     }

//     init() {
//         this.bindEvents();
//         this.loadUserInfo();
//         this.loadJobs();
//         this.loadSavedJobsIds();
//     }

//     bindEvents() {
//         // Search and filter events
//         const searchInput = document.getElementById('job-search');
//         const locationFilter = document.getElementById('location-filter');
//         const salaryFilter = document.getElementById('salary-filter');

//         if (searchInput) {
//             searchInput.addEventListener('input', this.debounce(() => {
//                 this.currentPage = 1;
//                 this.loadJobs();
//             }, 500));
//         }

//         [locationFilter, salaryFilter].forEach(element => {
//             if (element) {
//                 element.addEventListener('change', () => {
//                     this.currentPage = 1;
//                     this.loadJobs();
//                 });
//             }
//         });

//         // Quick filter events
//         document.querySelectorAll('.quick-filter-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 e.preventDefault();
//                 const filterType = btn.getAttribute('onclick')?.match(/applyQuickFilter\('(.+?)'\)/)?.[1];
//                 if (filterType) {
//                     this.applyQuickFilter(filterType);
//                 }
//             });
//         });
//     }

//     loadUserInfo() {
//         try {
//             const userData = localStorage.getItem('currentUser');
//             if (userData) {
//                 this.user = JSON.parse(userData);
//             }
//         } catch (error) {
//             console.error('Error loading user info:', error);
//         }
//     }

//     async loadSavedJobsIds() {
//         if (!this.user) return;
        
//         try {
//             const response = await fetch('/api/saved-jobs', {
//                 headers: {
//                     'Authorization': `Bearer ${localStorage.getItem('authToken')}`
//                 }
//             });
            
//             if (response.ok) {
//                 const data = await response.json();
//                 this.savedJobs = new Set(data.saved_jobs?.map(savedJob => savedJob.job_id) || []);
//             }
//         } catch (error) {
//             console.error('Error loading saved jobs:', error);
//         }
//     }

//     async loadJobs() {
//         if (this.isLoading) return;
        
//         this.isLoading = true;
//         this.showLoading();

//         try {
//             const params = this.buildSearchParams();
//             const response = await fetch(`/api/jobs?${params}`, {
//                 headers: this.getAuthHeaders()
//             });

//             if (!response.ok) {
//                 throw new Error(`HTTP ${response.status}: ${response.statusText}`);
//             }

//             const data = await response.json();
            
//             if (data.success) {
//                 this.totalJobs = data.pagination?.total || 0;
//                 this.renderJobs(data.jobs || []);
//                 this.renderPagination(data.pagination);
//                 this.renderSearchInfo(data);
//             } else {
//                 throw new Error(data.message || 'Failed to load jobs');
//             }
//         } catch (error) {
//             console.error('Error loading jobs:', error);
//             this.showError('Failed to load jobs. Please try again.', error.message);
//         } finally {
//             this.isLoading = false;
//             this.hideLoading();
//         }
//     }

//     buildSearchParams() {
//         const params = new URLSearchParams();
        
//         // Basic pagination
//         params.append('page', this.currentPage);
//         params.append('limit', this.jobsPerPage);
        
//         // Search and filters
//         const search = document.getElementById('job-search')?.value?.trim();
//         if (search) params.append('search', search);
        
//         const location = document.getElementById('location-filter')?.value;
//         if (location) params.append('location', location);
        
//         const salary = document.getElementById('salary-filter')?.value;
//         if (salary) params.append('salary', salary);
        
//         // User location for local search
//         if (this.user?.location) {
//             params.append('user_location', this.user.location);
//         }
        
//         // Additional filters from currentFilters
//         Object.entries(this.currentFilters).forEach(([key, value]) => {
//             if (value) params.append(key, value);
//         });
        
//         return params.toString();
//     }

//     renderJobs(jobs) {
//         const container = document.getElementById('job-listings');
//         if (!container) return;

//         if (jobs.length === 0) {
//             container.innerHTML = this.renderNoJobsMessage();
//             return;
//         }

//         container.innerHTML = jobs.map(job => this.renderJobCard(job)).join('');
        
//         // Bind save/unsave events after rendering
//         this.bindJobCardEvents();
//     }

//     renderJobCard(job) {
//         const isSaved = this.savedJobs.has(job.id);
//         const saveButtonText = isSaved ? '💾 Saved' : '💾 Save';
//         const saveButtonClass = isSaved ? 'saved' : '';
//         const saveButtonTitle = isSaved ? 'Remove from saved jobs' : 'Save this job';

//         return `
//             <div class="job-card" data-job-id="${job.id}">
//                 <div class="job-card-header">
//                     <div class="job-title-section">
//                         <h3 class="job-title">${this.escapeHtml(job.title)}</h3>
//                         <div class="job-company">${this.escapeHtml(job.company)}</div>
//                     </div>
//                     <div class="job-actions">
//                         ${this.user ? `
//                             <button 
//                                 class="save-job-btn ${saveButtonClass}" 
//                                 data-job-id="${job.id}"
//                                 title="${saveButtonTitle}"
//                                 ${this.isLoading ? 'disabled' : ''}
//                             >
//                                 ${saveButtonText}
//                             </button>
//                         ` : ''}
//                         <button class="view-job-btn" data-job-id="${job.id}">
//                             👁️ View Details
//                         </button>
//                     </div>
//                 </div>
                
//                 <div class="job-meta">
//                     <span class="job-location">📍 ${this.escapeHtml(job.location || 'Location not specified')}</span>
//                     <span class="job-type">${this.escapeHtml(job.job_type || 'Full-time')}</span>
//                     ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
//                     ${job.salary_range ? `<span class="salary-range">💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
//                 </div>
                
//                 <div class="job-description">
//                     ${this.truncateText(job.description || '', 150)}
//                 </div>
                
//                 ${job.skills && job.skills.length > 0 ? `
//                     <div class="job-skills">
//                         ${job.skills.slice(0, 5).map(skill => 
//                             `<span class="skill-tag">${this.escapeHtml(skill)}</span>`
//                         ).join('')}
//                         ${job.skills.length > 5 ? `<span class="skill-more">+${job.skills.length - 5} more</span>` : ''}
//                     </div>
//                 ` : ''}
                
//                 <div class="job-footer">
//                     <div class="job-posted-info">
//                         <span class="posted-date">📅 ${job.days_since_posted || 'Recently'}</span>
//                         ${job.is_alumni_posted ? '<span class="alumni-badge">🎓 Alumni Posted</span>' : ''}
//                         ${job.featured ? '<span class="featured-badge">⭐ Featured</span>' : ''}
//                         ${job.urgency_level === 'urgent' ? '<span class="urgent-badge">🔥 Urgent</span>' : ''}
//                         ${job.is_local ? '<span class="local-badge">📍 Near You</span>' : ''}
//                     </div>
                    
//                     <div class="job-stats">
//                         <span class="view-count" title="Views">👁️ ${job.view_count || 0}</span>
//                         ${job.application_count ? `<span class="application-count" title="Applications">📝 ${job.application_count}</span>` : ''}
//                     </div>
//                 </div>
//             </div>
//         `;
//     }

//     bindJobCardEvents() {
//         // Save/Unsave job events
//         document.querySelectorAll('.save-job-btn').forEach(btn => {
//             btn.addEventListener('click', async (e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
                
//                 const jobId = parseInt(btn.dataset.jobId);
//                 const isSaved = this.savedJobs.has(jobId);
                
//                 if (isSaved) {
//                     await this.unsaveJob(jobId, btn);
//                 } else {
//                     await this.saveJob(jobId, btn);
//                 }
//             });
//         });

//         // View job details events
//         document.querySelectorAll('.view-job-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 e.preventDefault();
//                 const jobId = parseInt(btn.dataset.jobId);
//                 this.viewJobDetails(jobId);
//             });
//         });

//         // Make entire job card clickable for details
//         document.querySelectorAll('.job-card').forEach(card => {
//             card.addEventListener('click', (e) => {
//                 // Don't trigger if clicking on buttons
//                 if (e.target.closest('button')) return;
                
//                 const jobId = parseInt(card.dataset.jobId);
//                 this.viewJobDetails(jobId);
//             });
//         });
//     }

//     async saveJob(jobId, buttonElement) {
//         if (!this.user) {
//             this.showNotification('Please login to save jobs', 'warning');
//             return;
//         }

//         try {
//             buttonElement.disabled = true;
//             buttonElement.innerHTML = '⏳ Saving...';

//             const response = await fetch(`/api/jobs/${jobId}/save`, {
//                 method: 'POST',
//                 headers: {
//                     ...this.getAuthHeaders(),
//                     'Content-Type': 'application/json'
//                 },
//                 body: JSON.stringify({
//                     notes: '' // Could be enhanced to allow user notes
//                 })
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.savedJobs.add(jobId);
//                 buttonElement.innerHTML = '💾 Saved';
//                 buttonElement.classList.add('saved');
//                 buttonElement.title = 'Remove from saved jobs';
                
//                 this.showNotification('Job saved successfully!', 'success');
//                 this.updateSavedJobsCount();
//             } else {
//                 throw new Error(data.message || 'Failed to save job');
//             }
//         } catch (error) {
//             console.error('Error saving job:', error);
//             this.showNotification('Failed to save job: ' + error.message, 'error');
//         } finally {
//             buttonElement.disabled = false;
//             if (!this.savedJobs.has(jobId)) {
//                 buttonElement.innerHTML = '💾 Save';
//             }
//         }
//     }

//     async unsaveJob(jobId, buttonElement) {
//         try {
//             buttonElement.disabled = true;
//             buttonElement.innerHTML = '⏳ Removing...';

//             const response = await fetch(`/api/jobs/${jobId}/unsave`, {
//                 method: 'DELETE',
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.savedJobs.delete(jobId);
//                 buttonElement.innerHTML = '💾 Save';
//                 buttonElement.classList.remove('saved');
//                 buttonElement.title = 'Save this job';
                
//                 this.showNotification('Job removed from saved jobs', 'success');
//                 this.updateSavedJobsCount();
//             } else {
//                 throw new Error(data.message || 'Failed to unsave job');
//             }
//         } catch (error) {
//             console.error('Error unsaving job:', error);
//             this.showNotification('Failed to remove job: ' + error.message, 'error');
//         } finally {
//             buttonElement.disabled = false;
//             if (this.savedJobs.has(jobId)) {
//                 buttonElement.innerHTML = '💾 Saved';
//             }
//         }
//     }

//     async viewJobDetails(jobId) {
//         try {
//             const response = await fetch(`/api/jobs/${jobId}`, {
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.showJobDetailsModal(data.job);
//             } else {
//                 throw new Error(data.message || 'Failed to load job details');
//             }
//         } catch (error) {
//             console.error('Error loading job details:', error);
//             this.showNotification('Failed to load job details: ' + error.message, 'error');
//         }
//     }

//     showJobDetailsModal(job) {
//         const modalHtml = `
//             <div class="job-details-modal" id="job-details-modal">
//                 <div class="modal-content job-details-content">
//                     <div class="modal-header">
//                         <h2>${this.escapeHtml(job.title)}</h2>
//                         <button class="modal-close" onclick="document.getElementById('job-details-modal').remove()">×</button>
//                     </div>
                    
//                     <div class="job-details-body">
//                         <div class="job-company-info">
//                             <h3>🏢 ${this.escapeHtml(job.company)}</h3>
//                             <div class="job-meta-detailed">
//                                 <span>📍 ${this.escapeHtml(job.location)}</span>
//                                 <span>💼 ${this.escapeHtml(job.job_type)}</span>
//                                 ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
//                                 ${job.salary_range ? `<span>💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
//                             </div>
//                         </div>
                        
//                         <div class="job-description-full">
//                             <h4>📋 Job Description</h4>
//                             <div class="description-content">${this.formatDescription(job.description)}</div>
//                         </div>
                        
//                         ${job.skills && job.skills.length > 0 ? `
//                             <div class="job-skills-full">
//                                 <h4>🛠️ Required Skills</h4>
//                                 <div class="skills-container">
//                                     ${job.skills.map(skill => `<span class="skill-tag">${this.escapeHtml(skill)}</span>`).join('')}
//                                 </div>
//                             </div>
//                         ` : ''}
                        
//                         ${job.experience_required ? `
//                             <div class="job-experience">
//                                 <h4>📊 Experience Required</h4>
//                                 <p>${this.escapeHtml(job.experience_required)}</p>
//                             </div>
//                         ` : ''}
                        
//                         <div class="job-additional-info">
//                             <div class="info-grid">
//                                 <div class="info-item">
//                                     <strong>Posted:</strong> ${job.days_since_posted || 'Recently'}
//                                 </div>
//                                 <div class="info-item">
//                                     <strong>Views:</strong> ${job.view_count || 0}
//                                 </div>
//                                 ${job.application_count ? `
//                                     <div class="info-item">
//                                         <strong>Applications:</strong> ${job.application_count}
//                                     </div>
//                                 ` : ''}
//                                 ${job.is_alumni_posted ? `
//                                     <div class="info-item">
//                                         <strong>Posted by:</strong> Alumni ${job.posted_by_name} (${job.posted_by_batch})
//                                     </div>
//                                 ` : ''}
//                             </div>
//                         </div>
//                     </div>
                    
//                     <div class="job-details-actions">
//                         ${this.user ? `
//                             <button 
//                                 class="save-job-btn ${this.savedJobs.has(job.id) ? 'saved' : ''}" 
//                                 onclick="jobPortal.${this.savedJobs.has(job.id) ? 'unsaveJob' : 'saveJob'}(${job.id}, this)"
//                             >
//                                 ${this.savedJobs.has(job.id) ? '💾 Saved' : '💾 Save Job'}
//                             </button>
//                             <button class="apply-job-btn" onclick="jobPortal.applyForJob(${job.id})">
//                                 📝 Apply Now
//                             </button>
//                         ` : `
//                             <button class="login-required-btn" onclick="showLoginModal()">
//                                 Login to Save & Apply
//                             </button>
//                         `}
//                         <button class="share-job-btn" onclick="jobPortal.shareJob(${job.id})">
//                             📤 Share
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         `;

//         // Remove existing modal if any
//         const existingModal = document.getElementById('job-details-modal');
//         if (existingModal) existingModal.remove();

//         // Add modal to body
//         document.body.insertAdjacentHTML('beforeend', modalHtml);
        
//         // Add modal styles if not present
//         this.addJobModalStyles();
//     }

//     applyForJob(jobId) {
//         // This would integrate with your application system
//         this.showNotification('Application feature coming soon!', 'info');
//     }

//     shareJob(jobId) {
//         const url = `${window.location.origin}/?job=${jobId}`;
        
//         if (navigator.share) {
//             navigator.share({
//                 title: 'Job Opportunity',
//                 url: url
//             });
//         } else {
//             // Fallback to clipboard
//             navigator.clipboard.writeText(url).then(() => {
//                 this.showNotification('Job link copied to clipboard!', 'success');
//             }).catch(() => {
//                 this.showNotification('Unable to copy link', 'error');
//             });
//         }
//     }

//     async showSavedJobs() {
//         if (!this.user) {
//             this.showNotification('Please login to view saved jobs', 'warning');
//             return;
//         }

//         try {
//             this.showLoading();
            
//             const response = await fetch('/api/saved-jobs', {
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.showSavedJobsModal(data.saved_jobs || []);
//             } else {
//                 throw new Error(data.message || 'Failed to load saved jobs');
//             }
//         } catch (error) {
//             console.error('Error loading saved jobs:', error);
//             this.showNotification('Failed to load saved jobs: ' + error.message, 'error');
//         } finally {
//             this.hideLoading();
//         }
//     }

//     showSavedJobsModal(savedJobs) {
//         const modalHtml = `
//             <div class="saved-jobs-modal" id="saved-jobs-modal">
//                 <div class="modal-content saved-jobs-content">
//                     <div class="modal-header">
//                         <h2>💾 Your Saved Jobs (${savedJobs.length})</h2>
//                         <button class="modal-close" onclick="document.getElementById('saved-jobs-modal').remove()">×</button>
//                     </div>
                    
//                     <div class="saved-jobs-body">
//                         ${savedJobs.length === 0 ? `
//                             <div class="no-saved-jobs">
//                                 <div class="empty-state">
//                                     <div class="empty-icon">💾</div>
//                                     <h3>No Saved Jobs Yet</h3>
//                                     <p>Start saving jobs you're interested in to view them here later.</p>
//                                     <button onclick="document.getElementById('saved-jobs-modal').remove()" class="btn-primary">
//                                         Browse Jobs
//                                     </button>
//                                 </div>
//                             </div>
//                         ` : `
//                             <div class="saved-jobs-list">
//                                 ${savedJobs.map(savedJob => this.renderSavedJobItem(savedJob)).join('')}
//                             </div>
//                         `}
//                     </div>
//                 </div>
//             </div>
//         `;

//         // Remove existing modal if any
//         const existingModal = document.getElementById('saved-jobs-modal');
//         if (existingModal) existingModal.remove();

//         // Add modal to body
//         document.body.insertAdjacentHTML('beforeend', modalHtml);
        
//         // Add modal styles
//         this.addSavedJobsModalStyles();
//     }

//     renderSavedJobItem(savedJob) {
//         const job = savedJob.job;
//         if (!job) return '';

//         return `
//             <div class="saved-job-item" data-job-id="${job.id}">
//                 <div class="saved-job-header">
//                     <div class="job-title-section">
//                         <h4 class="job-title">${this.escapeHtml(job.title)}</h4>
//                         <div class="job-company">${this.escapeHtml(job.company)}</div>
//                     </div>
//                     <div class="saved-job-actions">
//                         <button class="view-btn" onclick="jobPortal.viewJobDetails(${job.id})">
//                             👁️ View
//                         </button>
//                         <button class="unsave-btn" onclick="jobPortal.unsaveJobFromModal(${job.id})">
//                             🗑️ Remove
//                         </button>
//                     </div>
//                 </div>
                
//                 <div class="job-meta">
//                     <span>📍 ${this.escapeHtml(job.location)}</span>
//                     <span>💼 ${job.job_type}</span>
//                     ${job.salary_range ? `<span>💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
//                 </div>
                
//                 <div class="saved-info">
//                     <small>Saved ${savedJob.days_since_saved || 'recently'}</small>
//                     ${savedJob.notes ? `
//                         <div class="saved-notes">
//                             <strong>Notes:</strong> ${this.escapeHtml(savedJob.notes)}
//                         </div>
//                     ` : ''}
//                 </div>
//             </div>
//         `;
//     }

//     async unsaveJobFromModal(jobId) {
//         try {
//             const response = await fetch(`/api/jobs/${jobId}/unsave`, {
//                 method: 'DELETE',
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.savedJobs.delete(jobId);
                
//                 // Remove from modal
//                 const jobElement = document.querySelector(`[data-job-id="${jobId}"]`);
//                 if (jobElement) {
//                     jobElement.remove();
//                 }
                
//                 // Update counter
//                 const modal = document.getElementById('saved-jobs-modal');
//                 const header = modal?.querySelector('h2');
//                 if (header) {
//                     header.textContent = `💾 Your Saved Jobs (${this.savedJobs.size})`;
//                 }
                
//                 // Update main page if job is visible
//                 const mainJobCard = document.querySelector(`.job-card[data-job-id="${jobId}"] .save-job-btn`);
//                 if (mainJobCard) {
//                     mainJobCard.innerHTML = '💾 Save';
//                     mainJobCard.classList.remove('saved');
//                 }
                
//                 this.showNotification('Job removed from saved jobs', 'success');
//                 this.updateSavedJobsCount();
                
//                 // Show empty state if no more saved jobs
//                 if (this.savedJobs.size === 0) {
//                     const bodyElement = modal?.querySelector('.saved-jobs-body');
//                     if (bodyElement) {
//                         bodyElement.innerHTML = `
//                             <div class="no-saved-jobs">
//                                 <div class="empty-state">
//                                     <div class="empty-icon">💾</div>
//                                     <h3>No Saved Jobs Yet</h3>
//                                     <p>Start saving jobs you're interested in to view them here later.</p>
//                                     <button onclick="document.getElementById('saved-jobs-modal').remove()" class="btn-primary">
//                                         Browse Jobs
//                                     </button>
//                                 </div>
//                             </div>
//                         `;
//                     }
//                 }
//             } else {
//                 throw new Error(data.message || 'Failed to unsave job');
//             }
//         } catch (error) {
//             console.error('Error unsaving job:', error);
//             this.showNotification('Failed to remove job: ' + error.message, 'error');
//         }
//     }

//     // Quick filter functionality
//     applyQuickFilter(filterType) {
//         this.currentFilters = {}; // Reset filters
//         this.currentPage = 1;
        
//         const locationFilter = document.getElementById('location-filter');
//         const searchInput = document.getElementById('job-search');
        
//         switch (filterType) {
//             case 'local':
//                 if (locationFilter) locationFilter.value = 'local';
//                 break;
//             case 'remote':
//                 if (locationFilter) locationFilter.value = 'remote';
//                 break;
//             case 'alumni':
//                 this.currentFilters.alumni_only = 'true';
//                 break;
//             case 'recent':
//                 this.currentFilters.posted_within = '7';
//                 break;
//             case 'tech':
//                 if (searchInput) searchInput.value = 'technology software developer';
//                 break;
//             case 'finance':
//                 if (searchInput) searchInput.value = 'finance analyst banking';
//                 break;
//             case 'healthcare':
//                 if (searchInput) searchInput.value = 'healthcare medical nurse doctor';
//                 break;
//         }
        
//         this.loadJobs();
//     }

//     // Search functionality
//     searchJobs() {
//         this.currentPage = 1;
//         this.loadJobs();
//     }

//     clearJobSearch() {
//         const searchInput = document.getElementById('job-search');
//         const locationFilter = document.getElementById('location-filter');
//         const salaryFilter = document.getElementById('salary-filter');
        
//         if (searchInput) searchInput.value = '';
//         if (locationFilter) locationFilter.value = '';
//         if (salaryFilter) salaryFilter.value = '';
        
//         this.currentFilters = {};
//         this.currentPage = 1;
//         this.loadJobs();
//     }

//     // Pagination
//     renderPagination(pagination) {
//         const container = document.getElementById('job-pagination');
//         if (!container || !pagination) return;

//         if (pagination.pages <= 1) {
//             container.style.display = 'none';
//             return;
//         }

//         container.style.display = 'flex';
        
//         let html = '';
        
//         // Previous button
//         if (pagination.has_prev) {
//             html += `<button onclick="jobPortal.goToPage(${pagination.page - 1})" class="pagination-btn">← Previous</button>`;
//         }
        
//         // Page numbers
//         const startPage = Math.max(1, pagination.page - 2);
//         const endPage = Math.min(pagination.pages, pagination.page + 2);
        
//         if (startPage > 1) {
//             html += `<button onclick="jobPortal.goToPage(1)" class="pagination-btn">1</button>`;
//             if (startPage > 2) html += `<span class="pagination-ellipsis">...</span>`;
//         }
        
//         for (let i = startPage; i <= endPage; i++) {
//             const isActive = i === pagination.page;
//             html += `<button onclick="jobPortal.goToPage(${i})" class="pagination-btn ${isActive ? 'active' : ''}">${i}</button>`;
//         }
        
//         if (endPage < pagination.pages) {
//             if (endPage < pagination.pages - 1) html += `<span class="pagination-ellipsis">...</span>`;
//             html += `<button onclick="jobPortal.goToPage(${pagination.pages})" class="pagination-btn">${pagination.pages}</button>`;
//         }
        
//         // Next button
//         if (pagination.has_next) {
//             html += `<button onclick="jobPortal.goToPage(${pagination.page + 1})" class="pagination-btn">Next →</button>`;
//         }
        
//         container.innerHTML = html;
//     }

//     goToPage(page) {
//         this.currentPage = page;
//         this.loadJobs();
        
//         // Scroll to top of jobs section
//         const jobsSection = document.getElementById('job-listings');
//         if (jobsSection) {
//             jobsSection.scrollIntoView({ behavior: 'smooth' });
//         }
//     }

//     // Search info display
//     renderSearchInfo(data) {
//         const container = document.getElementById('job-search-info');
//         if (!container) return;

//         const { pagination, statistics, filters_applied } = data;
        
//         let html = `
//             <div class="search-results-info">
//                 <div class="results-count">
//                     Showing ${((pagination.page - 1) * pagination.per_page) + 1} - ${Math.min(pagination.page * pagination.per_page, pagination.total)} 
//                     of ${pagination.total} jobs
//                 </div>
//         `;
        
//         if (statistics) {
//             html += `
//                 <div class="results-stats">
//                     ${statistics.local_jobs ? `<span class="stat-item">📍 ${statistics.local_jobs} near you</span>` : ''}
//                     ${statistics.remote_jobs ? `<span class="stat-item">🌐 ${statistics.remote_jobs} remote</span>` : ''}
//                     ${statistics.alumni_jobs ? `<span class="stat-item">🎓 ${statistics.alumni_jobs} by alumni</span>` : ''}
//                     ${this.user && statistics.saved_jobs ? `<span class="stat-item">💾 ${statistics.saved_jobs} saved</span>` : ''}
//                 </div>
//             `;
//         }
        
//         // Show active filters
//         const activeFilters = [];
//         if (filters_applied.search) activeFilters.push(`Search: "${filters_applied.search}"`);
//         if (filters_applied.location) activeFilters.push(`Location: ${filters_applied.location}`);
//         if (filters_applied.salary) activeFilters.push(`Salary: ${filters_applied.salary}`);
        
//         if (activeFilters.length > 0) {
//             html += `
//                 <div class="active-filters">
//                     <span class="filters-label">Filters:</span>
//                     ${activeFilters.map(filter => `<span class="filter-tag">${filter}</span>`).join('')}
//                     <button onclick="jobPortal.clearJobSearch()" class="clear-filters-btn">Clear All</button>
//                 </div>
//             `;
//         }
        
//         html += `</div>`;
//         container.innerHTML = html;
//     }

//     // Utility methods
//     renderNoJobsMessage() {
//         return `
//             <div class="no-jobs-message">
//                 <div class="empty-state">
//                     <div class="empty-icon">🔍</div>
//                     <h3>No Jobs Found</h3>
//                     <p>We couldn't find any jobs matching your criteria. Try adjusting your search filters.</p>
//                     <div class="empty-state-actions">
//                         <button onclick="jobPortal.clearJobSearch()" class="btn-primary">Clear Filters</button>
//                         <button onclick="showPostJobModal()" class="btn-secondary">Post a Job</button>
//                     </div>
//                 </div>
//             </div>
//         `;
//     }

//     updateSavedJobsCount() {
//         // Update saved jobs counter in dashboard or navigation
//         const counters = document.querySelectorAll('.saved-jobs-count');
//         counters.forEach(counter => {
//             counter.textContent = this.savedJobs.size;
//         });
//     }

//     showLoading() {
//         const container = document.getElementById('job-listings');
//         if (container) {
//             container.innerHTML = `
//                 <div class="loading-state">
//                     <div class="loading-spinner"></div>
//                     <p>Loading jobs...</p>
//                 </div>
//             `;
//         }
//     }

//     hideLoading() {
//         // Loading state will be replaced by renderJobs()
//     }

//     showError(message, details = '') {
//         const container = document.getElementById('job-listings');
//         if (container) {
//             container.innerHTML = `
//                 <div class="error-state">
//                     <div class="error-icon">⚠️</div>
//                     <h3>Error Loading Jobs</h3>
//                     <p>${this.escapeHtml(message)}</p>
//                     ${details ? `<details><summary>Technical Details</summary><p>${this.escapeHtml(details)}</p></details>` : ''}
//                     <button onclick="jobPortal.loadJobs()" class="btn-primary">Try Again</button>
//                 </div>
//             `;
//         }
//     }

//     showNotification(message, type = 'info') {
//         // Create notification element
//         const notification = document.createElement('div');
//         notification.className = `notification notification-${type}`;
//         notification.innerHTML = `
//             <div class="notification-content">
//                 <span class="notification-message">${this.escapeHtml(message)}</span>
//                 <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
//             </div>
//         `;

//         // Add to page
//         document.body.appendChild(notification);

//         // Auto remove after 5 seconds
//         setTimeout(() => {
//             if (notification.parentNode) {
//                 notification.remove();
//             }
//         }, 5000);
//     }

//     getAuthHeaders() {
//         const headers = {
//             'Content-Type': 'application/json'
//         };
        
//         const token = localStorage.getItem('authToken');
//         if (token) {
//             headers['Authorization'] = `Bearer ${token}`;
//         }
        
//         return headers;
//     }

//     escapeHtml(text) {
//         if (!text) return '';
//         const div = document.createElement('div');
//         div.textContent = text;
//         return div.innerHTML;
//     }

//     truncateText(text, maxLength = 150) {
//         if (!text || text.length <= maxLength) return this.escapeHtml(text);
//         return this.escapeHtml(text.substring(0, maxLength)) + '...';
//     }

//     formatDescription(description) {
//         if (!description) return '';
        
//         // Basic formatting: convert newlines to <br> and maintain paragraphs
//         return this.escapeHtml(description)
//             .replace(/\n\n+/g, '</p><p>')
//             .replace(/\n/g, '<br>')
//             .replace(/^/, '<p>')
//             .replace(/$/, '</p>');
//     }

//     debounce(func, wait) {
//         let timeout;
//         return function executedFunction(...args) {
//             const later = () => {
//                 clearTimeout(timeout);
//                 func(...args);
//             };
//             clearTimeout(timeout);
//             timeout = setTimeout(later, wait);
//         };
//     }

//     // Add required CSS for modals and components
//     addJobModalStyles() {
//         if (document.getElementById('job-modal-styles')) return;
        
//         const styles = `
//             <style id="job-modal-styles">
//                 .job-details-modal {
//                     position: fixed;
//                     top: 0;
//                     left: 0;
//                     width: 100%;
//                     height: 100%;
//                     background: rgba(0, 0, 0, 0.5);
//                     display: flex;
//                     justify-content: center;
//                     align-items: center;
//                     z-index: 1000;
//                 }
                
//                 .job-details-content {
//                     background: white;
//                     border-radius: 12px;
//                     max-width: 800px;
//                     max-height: 90vh;
//                     overflow-y: auto;
//                     margin: 20px;
//                     box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
//                 }
                
//                 .job-details-body {
//                     padding: 20px;
//                 }
                
//                 .job-company-info h3 {
//                     margin: 0 0 10px 0;
//                     color: #2c3e50;
//                 }
                
//                 .job-meta-detailed {
//                     display: flex;
//                     flex-wrap: wrap;
//                     gap: 15px;
//                     margin-bottom: 20px;
//                     padding: 15px;
//                     background: #f8fafc;
//                     border-radius: 8px;
//                 }
                
//                 .job-meta-detailed span {
//                     background: white;
//                     padding: 6px 12px;
//                     border-radius: 6px;
//                     font-size: 0.9rem;
//                     border: 1px solid #e1e5e9;
//                 }
                
//                 .description-content {
//                     line-height: 1.6;
//                     color: #4a5568;
//                     margin-top: 10px;
//                 }
                
//                 .skills-container {
//                     display: flex;
//                     flex-wrap: wrap;
//                     gap: 8px;
//                     margin-top: 10px;
//                 }
                
//                 .info-grid {
//                     display: grid;
//                     grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
//                     gap: 15px;
//                     margin-top: 10px;
//                 }
                
//                 .info-item {
//                     padding: 10px;
//                     background: #f8fafc;
//                     border-radius: 6px;
//                 }
                
//                 .job-details-actions {
//                     display: flex;
//                     gap: 10px;
//                     padding: 20px;
//                     border-top: 1px solid #e1e5e9;
//                     background: #f8fafc;
//                 }
                
//                 .job-details-actions button {
//                     padding: 10px 20px;
//                     border: none;
//                     border-radius: 6px;
//                     cursor: pointer;
//                     font-weight: 500;
//                     transition: all 0.2s;
//                 }
                
//                 .apply-job-btn {
//                     background: #4caf50;
//                     color: white;
//                 }
                
//                 .apply-job-btn:hover {
//                     background: #45a049;
//                 }
                
//                 .share-job-btn {
//                     background: #2196f3;
//                     color: white;
//                 }
                
//                 .share-job-btn:hover {
//                     background: #1976d2;
//                 }
                
//                 .login-required-btn {
//                     background: #ff9800;
//                     color: white;
//                 }
                
//                 .login-required-btn:hover {
//                     background: #f57c00;
//                 }
//             </style>
//         `;
        
//         document.head.insertAdjacentHTML('beforeend', styles);
//     }

//     addSavedJobsModalStyles() {
//         if (document.getElementById('saved-jobs-modal-styles')) return;
        
//         const styles = `
//             <style id="saved-jobs-modal-styles">
//                 .saved-jobs-modal {
//                     position: fixed;
//                     top: 0;
//                     left: 0;
//                     width: 100%;
//                     height: 100%;
//                     background: rgba(0, 0, 0, 0.5);
//                     display: flex;
//                     justify-content: center;
//                     align-items: center;
//                     z-index: 1000;
//                 }
                
//                 .saved-jobs-content {
//                     background: white;
//                     border-radius: 12px;
//                     max-width: 900px;
//                     max-height: 90vh;
//                     overflow-y: auto;
//                     margin: 20px;
//                     box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
//                 }
                
//                 .saved-jobs-body {
//                     padding: 20px;
//                 }
                
//                 .saved-jobs-list {
//                     display: flex;
//                     flex-direction: column;
//                     gap: 15px;
//                 }
                
//                 .saved-job-item {
//                     border: 1px solid #e1e5e9;
//                     border-radius: 8px;
//                     padding: 15px;
//                     background: #fafbfc;
//                 }
                
//                 .saved-job-header {
//                     display: flex;
//                     justify-content: space-between;
//                     align-items: flex-start;
//                     margin-bottom: 10px;
//                 }
                
//                 .saved-job-actions {
//                     display: flex;
//                     gap: 8px;
//                 }
                
//                 .saved-job-actions button {
//                     padding: 6px 12px;
//                     border: 1px solid #ddd;
//                     border-radius: 4px;
//                     background: white;
//                     cursor: pointer;
//                     font-size: 0.9rem;
//                 }
                
//                 .view-btn:hover {
//                     background: #e3f2fd;
//                     border-color: #1976d2;
//                 }
                
//                 .unsave-btn:hover {
//                     background: #ffebee;
//                     border-color: #d32f2f;
//                 }
                
//                 .saved-info {
//                     margin-top: 10px;
//                     padding-top: 10px;
//                     border-top: 1px solid #e1e5e9;
//                 }
                
//                 .saved-notes {
//                     margin-top: 8px;
//                     padding: 8px;
//                     background: #fff3e0;
//                     border-radius: 4px;
//                     border-left: 3px solid #ff9800;
//                 }
                
//                 .no-saved-jobs {
//                     text-align: center;
//                     padding: 40px 20px;
//                 }
                
//                 .empty-state {
//                     max-width: 300px;
//                     margin: 0 auto;
//                 }
                
//                 .empty-icon {
//                     font-size: 3rem;
//                     margin-bottom: 15px;
//                 }
                
//                 .empty-state h3 {
//                     margin: 0 0 10px 0;
//                     color: #2c3e50;
//                 }
                
//                 .empty-state p {
//                     color: #7f8c8d;
//                     margin-bottom: 20px;
//                 }
                
//                 .btn-primary {
//                     background: #4fc3f7;
//                     color: white;
//                     border: none;
//                     padding: 10px 20px;
//                     border-radius: 6px;
//                     cursor: pointer;
//                     font-weight: 500;
//                 }
                
//                 .btn-primary:hover {
//                     background: #29b6f6;
//                 }
//             </style>
//         `;
        
//         document.head.insertAdjacentHTML('beforeend', styles);
//     }
// }

// // Enhanced notification styles
// const notificationStyles = `
//     <style id="notification-styles">
//         .notification {
//             position: fixed;
//             top: 20px;
//             right: 20px;
//             min-width: 300px;
//             max-width: 500px;
//             padding: 15px;
//             border-radius: 8px;
//             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
//             z-index: 1001;
//             animation: slideIn 0.3s ease-out;
//         }
        
//         .notification-success {
//             background: #d4edda;
//             border-left: 4px solid #28a745;
//             color: #155724;
//         }
        
//         .notification-error {
//             background: #f8d7da;
//             border-left: 4px solid #dc3545;
//             color: #721c24;
//         }
        
//         .notification-warning {
//             background: #fff3cd;
//             border-left: 4px solid #ffc107;
//             color: #856404;
//         }
        
//         .notification-info {
//             background: #d1ecf1;
//             border-left: 4px solid #17a2b8;
//             color: #0c5460;
//         }
        
//         .notification-content {
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//         }
        
//         .notification-close {
//             background: none;
//             border: none;
//             font-size: 1.2rem;
//             cursor: pointer;
//             padding: 0 0 0 10px;
//             color: inherit;
//         }
        
//         @keyframes slideIn {
//             from {
//                 transform: translateX(100%);
//                 opacity: 0;
//             }
//             to {
//                 transform: translateX(0);
//                 opacity: 1;
//             }
//         }
//     </style>
// `;

// // Add notification styles to document
// if (!document.getElementById('notification-styles')) {
//     document.head.insertAdjacentHTML('beforeend', notificationStyles);
// }

// // Global instance and functions for backward compatibility
// let jobPortal;

// // Initialize job portal when DOM is ready
// document.addEventListener('DOMContentLoaded', function() {
//     jobPortal = new JobPortal();
    
//     // Make functions globally available for onclick handlers
//     window.jobPortal = jobPortal;
//     window.searchJobs = () => jobPortal.searchJobs();
//     window.clearJobSearch = () => jobPortal.clearJobSearch();
//     window.applyQuickFilter = (filterType) => jobPortal.applyQuickFilter(filterType);
//     window.showSavedJobs = () => jobPortal.showSavedJobs();
// });

// // Enhanced CSS for job cards and components
// const jobPortalStyles = `
//     <style id="job-portal-styles">
//         .job-listings {
//             display: grid;
//             grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
//             gap: 20px;
//             margin-top: 20px;
//         }
        
//         .job-card {
//             background: white;
//             border: 1px solid #e1e5e9;
//             border-radius: 12px;
//             padding: 20px;
//             transition: all 0.3s ease;
//             cursor: pointer;
//             position: relative;
//         }
        
//         .job-card:hover {
//             transform: translateY(-2px);
//             box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
//             border-color: #4fc3f7;
//         }
        
//         .job-card-header {
//             display: flex;
//             justify-content: space-between;
//             align-items: flex-start;
//             margin-bottom: 15px;
//         }
        
//         .job-title {
//             margin: 0 0 8px 0;
//             color: #2c3e50;
//             font-size: 1.2rem;
//             font-weight: 600;
//             line-height: 1.3;
//         }
        
//         .job-company {
//             color: #4fc3f7;
//             font-weight: 500;
//             font-size: 0.95rem;
//         }
        
//         .job-actions {
//             display: flex;
//             gap: 8px;
//             flex-shrink: 0;
//         }
        
//         .save-job-btn, .view-job-btn {
//             padding: 8px 12px;
//             border: 1px solid #ddd;
//             border-radius: 6px;
//             background: white;
//             cursor: pointer;
//             font-size: 0.85rem;
//             transition: all 0.2s;
//         }
        
//         .save-job-btn:hover {
//             background: #e3f2fd;
//             border-color: #4fc3f7;
//         }
        
//         .save-job-btn.saved {
//             background: #e8f5e8;
//             border-color: #4caf50;
//             color: #2e7d32;
//         }
        
//         .view-job-btn:hover {
//             background: #f3e5f5;
//             border-color: #9c27b0;
//         }
        
//         .job-meta {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 12px;
//             margin-bottom: 15px;
//             font-size: 0.9rem;
//             color: #666;
//         }
        
//         .job-meta span {
//             display: flex;
//             align-items: center;
//             gap: 4px;
//         }
        
//         .remote-badge, .salary-range {
//             background: #e3f2fd;
//             color: #1976d2;
//             padding: 3px 8px;
//             border-radius: 12px;
//             font-size: 0.8rem;
//         }
        
//         .job-description {
//             color: #4a5568;
//             line-height: 1.5;
//             margin-bottom: 15px;
//         }
        
//         .job-skills {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 6px;
//             margin-bottom: 15px;
//         }
        
//         .skill-tag {
//             background: #f0f4f8;
//             color: #2d3748;
//             padding: 4px 8px;
//             border-radius: 4px;
//             font-size: 0.8rem;
//             border: 1px solid #e2e8f0;
//         }
        
//         .skill-more {
//             color: #718096;
//             font-size: 0.8rem;
//             font-style: italic;
//         }
        
//         .job-footer {
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//             padding-top: 15px;
//             border-top: 1px solid #f0f0f0;
//         }
        
//         .job-posted-info {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 10px;
//             font-size: 0.85rem;
//         }
        
//         .alumni-badge {
//             background: #fff3e0;
//             color: #e65100;
//             padding: 2px 6px;
//             border-radius: 4px;
//         }
        
//         .featured-badge {
//             background: #fce4ec;
//             color: #c2185b;
//             padding: 2px 6px;
//             border-radius: 4px;
//         }
        
//         .urgent-badge {
//             background: #ffebee;
//             color: #d32f2f;
//             padding: 2px 6px;
//             border-radius: 4px;
//             animation: pulse 2s infinite;
//         }
        
//         .local-badge {
//             background: #e8f5e8;
//             color: #2e7d32;
//             padding: 2px 6px;
//             border-radius: 4px;
//         }
        
//         .job-stats {
//             display: flex;
//             gap: 12px;
//             font-size: 0.85rem;
//             color: #666;
//         }
        
//         .loading-state, .error-state {
//             text-align: center;
//             padding: 60px 20px;
//             color: #666;
//         }
        
//         .loading-spinner {
//             width: 40px;
//             height: 40px;
//             border: 4px solid #f3f3f3;
//             border-top: 4px solid #4fc3f7;
//             border-radius: 50%;
//             animation: spin 1s linear infinite;
//             margin: 0 auto 20px;
//         }
        
//         .error-icon {
//             font-size: 3rem;
//             margin-bottom: 15px;
//         }
        
//         .pagination-btn {
//             padding: 8px 12px;
//             margin: 0 2px;
//             border: 1px solid #ddd;
//             background: white;
//             cursor: pointer;
//             border-radius: 4px;
//             transition: all 0.2s;
//         }
        
//         .pagination-btn:hover {
//             background: #f5f5f5;
//         }
        
//         .pagination-btn.active {
//             background: #4fc3f7;
//             color: white;
//             border-color: #4fc3f7;
//         }
        
//         .pagination-ellipsis {
//             padding: 8px 4px;
//             color: #999;
//         }
        
//         .search-results-info {
//             background: #f8fafc;
//             padding: 15px;
//             border-radius: 8px;
//             margin-bottom: 20px;
//         }
        
//         .results-count {
//             font-weight: 500;
//             color: #2c3e50;
//             margin-bottom: 10px;
//         }
        
//         .results-stats {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 15px;
//             margin-bottom: 10px;
//         }
        
//         .stat-item {
//             background: white;
//             padding: 4px 8px;
//             border-radius: 4px;
//             font-size: 0.9rem;
//             border: 1px solid #e1e5e9;
//         }
        
//         .active-filters {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 8px;
//             align-items: center;
//         }
        
//         .filter-tag {
//             background: #e3f2fd;
//             color: #1976d2;
//             padding: 4px 8px;
//             border-radius: 4px;
//             font-size: 0.85rem;
//         }
        
//         .clear-filters-btn {
//             background: #f44336;
//             color: white;
//             border: none;
//             padding: 4px 8px;
//             border-radius: 4px;
//             cursor: pointer;
//             font-size: 0.85rem;
//         }
        
//         @keyframes spin {
//             0% { transform: rotate(0deg); }
//             100% { transform: rotate(360deg); }
//         }
        
//         @keyframes pulse {
//             0% { opacity: 1; }
//             50% { opacity: 0.7; }
//             100% { opacity: 1; }
//         }
        
//         @media (max-width: 768px) {
//             .job-listings {
//                 grid-template-columns: 1fr;
//                 gap: 15px;
//             }
            
//             .job-card-header {
//                 flex-direction: column;
//                 gap: 10px;
//             }
            
//             .job-actions {
//                 align-self: stretch;
//                 justify-content: space-between;
//             }
            
//             .job-meta {
//                 flex-direction: column;
//                 gap: 8px;
//             }
            
//             .job-footer {
//                 flex-direction: column;
//                 gap: 10px;
//                 align-items: flex-start;
//             }
//         }
//     </style>
// `;

// // Add job portal styles
// if (!document.getElementById('job-portal-styles')) {
//     document.head.insertAdjacentHTML('beforeend', jobPortalStyles);
// }




// // // js/enhanced-jobs-portal.js - Complete Job Portal with Save/Unsave Feature
// // class JobPortal {
// //     constructor() {
// //         this.currentPage = 1;
// //         this.jobsPerPage = 12;
// //         this.totalJobs = 0;
// //         this.currentFilters = {};
// //         this.savedJobs = new Set();
// //         this.isLoading = false;
// //         this.user = null;
        
// //         this.init();
// //     }

// //     init() {
// //         this.bindEvents();
// //         this.loadUserInfo();
// //         this.loadJobs();
// //         this.loadSavedJobsIds();
// //     }

// //     bindEvents() {
// //         // Search and filter events
// //         const searchInput = document.getElementById('job-search');
// //         const locationFilter = document.getElementById('location-filter');
// //         const salaryFilter = document.getElementById('salary-filter');

// //         if (searchInput) {
// //             searchInput.addEventListener('input', this.debounce(() => {
// //                 this.currentPage = 1;
// //                 this.loadJobs();
// //             }, 500));
// //         }

// //         [locationFilter, salaryFilter].forEach(element => {
// //             if (element) {
// //                 element.addEventListener('change', () => {
// //                     this.currentPage = 1;
// //                     this.loadJobs();
// //                 });
// //             }
// //         });

// //         // Quick filter events
// //         document.querySelectorAll('.quick-filter-btn').forEach(btn => {
// //             btn.addEventListener('click', (e) => {
// //                 e.preventDefault();
// //                 const filterType = btn.getAttribute('onclick')?.match(/applyQuickFilter\('(.+?)'\)/)?.[1];
// //                 if (filterType) {
// //                     this.applyQuickFilter(filterType);
// //                 }
// //             });
// //         });
// //     }

// //     loadUserInfo() {
// //         try {
// //             const userData = localStorage.getItem('currentUser');
// //             if (userData) {
// //                 this.user = JSON.parse(userData);
// //             }
// //         } catch (error) {
// //             console.error('Error loading user info:', error);
// //         }
// //     }

// //     async loadSavedJobsIds() {
// //         if (!this.user) return;
        
// //         try {
// //             const response = await fetch('/api/saved-jobs', {
// //                 headers: {
// //                     'Authorization': `Bearer ${localStorage.getItem('authToken')}`
// //                 }
// //             });
            
// //             if (response.ok) {
// //                 const data = await response.json();
// //                 this.savedJobs = new Set(data.saved_jobs?.map(savedJob => savedJob.job_id) || []);
// //             }
// //         } catch (error) {
// //             console.error('Error loading saved jobs:', error);
// //         }
// //     }

// //     async loadJobs() {
// //         if (this.isLoading) return;
        
// //         this.isLoading = true;
// //         this.showLoading();

// //         try {
// //             const params = this.buildSearchParams();
// //             const response = await fetch(`/api/jobs?${params}`, {
// //                 headers: this.getAuthHeaders()
// //             });

// //             if (!response.ok) {
// //                 throw new Error(`HTTP ${response.status}: ${response.statusText}`);
// //             }

// //             const data = await response.json();
            
// //             if (data.success) {
// //                 this.totalJobs = data.pagination?.total || 0;
// //                 this.renderJobs(data.jobs || []);
// //                 this.renderPagination(data.pagination);
// //                 this.renderSearchInfo(data);
// //             } else {
// //                 throw new Error(data.message || 'Failed to load jobs');
// //             }
// //         } catch (error) {
// //             console.error('Error loading jobs:', error);
// //             this.showError('Failed to load jobs. Please try again.', error.message);
// //         } finally {
// //             this.isLoading = false;
// //             this.hideLoading();
// //         }
// //     }

// //     buildSearchParams() {
// //         const params = new URLSearchParams();
        
// //         // Basic pagination
// //         params.append('page', this.currentPage);
// //         params.append('limit', this.jobsPerPage);
        
// //         // Search and filters
// //         const search = document.getElementById('job-search')?.value?.trim();
// //         if (search) params.append('search', search);
        
// //         const location = document.getElementById('location-filter')?.value;
// //         if (location) params.append('location', location);
        
// //         const salary = document.getElementById('salary-filter')?.value;
// //         if (salary) params.append('salary', salary);
        
// //         // User location for local search
// //         if (this.user?.location) {
// //             params.append('user_location', this.user.location);
// //         }
        
// //         // Additional filters from currentFilters
// //         Object.entries(this.currentFilters).forEach(([key, value]) => {
// //             if (value) params.append(key, value);
// //         });
        
// //         return params.toString();
// //     }

// //     renderJobs(jobs) {
// //         const container = document.getElementById('job-listings');
// //         if (!container) return;

// //         if (jobs.length === 0) {
// //             container.innerHTML = this.renderNoJobsMessage();
// //             return;
// //         }

// //         container.innerHTML = jobs.map(job => this.renderJobCard(job)).join('');
        
// //         // Bind save/unsave events after rendering
// //         this.bindJobCardEvents();
// //     }

// //     renderJobCard(job) {
// //         const isSaved = this.savedJobs.has(job.id);
// //         const saveButtonText = isSaved ? '💾 Saved' : '💾 Save';
// //         const saveButtonClass = isSaved ? 'saved' : '';
// //         const saveButtonTitle = isSaved ? 'Remove from saved jobs' : 'Save this job';

// //         return `
// //             <div class="job-card" data-job-id="${job.id}">
// //                 <div class="job-card-header">
// //                     <div class="job-title-section">
// //                         <h3 class="job-title">${this.escapeHtml(job.title)}</h3>
// //                         <div class="job-company">${this.escapeHtml(job.company)}</div>
// //                     </div>
// //                     <div class="job-actions">
// //                         ${this.user ? `
// //                             <button 
// //                                 class="save-job-btn ${saveButtonClass}" 
// //                                 data-job-id="${job.id}"
// //                                 title="${saveButtonTitle}"
// //                                 ${this.isLoading ? 'disabled' : ''}
// //                             >
// //                                 ${saveButtonText}
// //                             </button>
// //                         ` : ''}
// //                         <button class="view-job-btn" data-job-id="${job.id}">
// //                             👁️ View Details
// //                         </button>
// //                     </div>
// //                 </div>
                
// //                 <div class="job-meta">
// //                     <span class="job-location">📍 ${this.escapeHtml(job.location || 'Location not specified')}</span>
// //                     <span class="job-type">${this.escapeHtml(job.job_type || 'Full-time')}</span>
// //                     ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
// //                     ${job.salary_range ? `<span class="salary-range">💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
// //                 </div>
                
// //                 <div class="job-description">
// //                     ${this.truncateText(job.description || '', 150)}
// //                 </div>
                
// //                 ${job.skills && job.skills.length > 0 ? `
// //                     <div class="job-skills">
// //                         ${job.skills.slice(0, 5).map(skill => 
// //                             `<span class="skill-tag">${this.escapeHtml(skill)}</span>`
// //                         ).join('')}
// //                         ${job.skills.length > 5 ? `<span class="skill-more">+${job.skills.length - 5} more</span>` : ''}
// //                     </div>
// //                 ` : ''}
                
// //                 <div class="job-footer">
// //                     <div class="job-posted-info">
// //                         <span class="posted-date">📅 ${job.days_since_posted || 'Recently'}</span>
// //                         ${job.is_alumni_posted ? '<span class="alumni-badge">🎓 Alumni Posted</span>' : ''}
// //                         ${job.featured ? '<span class="featured-badge">⭐ Featured</span>' : ''}
// //                         ${job.urgency_level === 'urgent' ? '<span class="urgent-badge">🔥 Urgent</span>' : ''}
// //                         ${job.is_local ? '<span class="local-badge">📍 Near You</span>' : ''}
// //                     </div>
                    
// //                     <div class="job-stats">
// //                         <span class="view-count" title="Views">👁️ ${job.view_count || 0}</span>
// //                         ${job.application_count ? `<span class="application-count" title="Applications">📝 ${job.application_count}</span>` : ''}
// //                     </div>
// //                 </div>
// //             </div>
// //         `;
// //     }

// //     bindJobCardEvents() {
// //         // Save/Unsave job events
// //         document.querySelectorAll('.save-job-btn').forEach(btn => {
// //             btn.addEventListener('click', async (e) => {
// //                 e.preventDefault();
// //                 e.stopPropagation();
                
// //                 const jobId = parseInt(btn.dataset.jobId);
// //                 const isSaved = this.savedJobs.has(jobId);
                
// //                 if (isSaved) {
// //                     await this.unsaveJob(jobId, btn);
// //                 } else {
// //                     await this.saveJob(jobId, btn);
// //                 }
// //             });
// //         });

// //         // View job details events
// //         document.querySelectorAll('.view-job-btn').forEach(btn => {
// //             btn.addEventListener('click', (e) => {
// //                 e.preventDefault();
// //                 const jobId = parseInt(btn.dataset.jobId);
// //                 this.viewJobDetails(jobId);
// //             });
// //         });

// //         // Make entire job card clickable for details
// //         document.querySelectorAll('.job-card').forEach(card => {
// //             card.addEventListener('click', (e) => {
// //                 // Don't trigger if clicking on buttons
// //                 if (e.target.closest('button')) return;
                
// //                 const jobId = parseInt(card.dataset.jobId);
// //                 this.viewJobDetails(jobId);
// //             });
// //         });
// //     }

// //     async saveJob(jobId, buttonElement) {
// //         if (!this.user) {
// //             this.showNotification('Please login to save jobs', 'warning');
// //             return;
// //         }

// //         try {
// //             buttonElement.disabled = true;
// //             buttonElement.innerHTML = '⏳ Saving...';

// //             const response = await fetch(`/api/jobs/${jobId}/save`, {
// //                 method: 'POST',
// //                 headers: {
// //                     ...this.getAuthHeaders(),
// //                     'Content-Type': 'application/json'
// //                 },
// //                 body: JSON.stringify({
// //                     notes: '' // Could be enhanced to allow user notes
// //                 })
// //             });

// //             const data = await response.json();

// //             if (response.ok && data.success) {
// //                 this.savedJobs.add(jobId);
// //                 buttonElement.innerHTML = '💾 Saved';
// //                 buttonElement.classList.add('saved');
// //                 buttonElement.title = 'Remove from saved jobs';
                
// //                 this.showNotification('Job saved successfully!', 'success');
// //                 this.updateSavedJobsCount();
// //             } else {
// //                 throw new Error(data.message || 'Failed to save job');
// //             }
// //         } catch (error) {
// //             console.error('Error saving job:', error);
// //             this.showNotification('Failed to save job: ' + error.message, 'error');
// //         } finally {
// //             buttonElement.disabled = false;
// //             if (!this.savedJobs.has(jobId)) {
// //                 buttonElement.innerHTML = '💾 Save';
// //             }
// //         }
// //     }

// //     async unsaveJob(jobId, buttonElement) {
// //         try {
// //             buttonElement.disabled = true;
// //             buttonElement.innerHTML = '⏳ Removing...';

// //             const response = await fetch(`/api/jobs/${jobId}/unsave`, {
// //                 method: 'DELETE',
// //                 headers: this.getAuthHeaders()
// //             });

// //             const data = await response.json();

// //             if (response.ok && data.success) {
// //                 this.savedJobs.delete(jobId);
// //                 buttonElement.innerHTML = '💾 Save';
// //                 buttonElement.classList.remove('saved');
// //                 buttonElement.title = 'Save this job';
                
// //                 this.showNotification('Job removed from saved jobs', 'success');
// //                 this.updateSavedJobsCount();
// //             } else {
// //                 throw new Error(data.message || 'Failed to unsave job');
// //             }
// //         } catch (error) {
// //             console.error('Error unsaving job:', error);
// //             this.showNotification('Failed to remove job: ' + error.message, 'error');
// //         } finally {
// //             buttonElement.disabled = false;
// //             if (this.savedJobs.has(jobId)) {
// //                 buttonElement.innerHTML = '💾 Saved';
// //             }
// //         }
// //     }

// //     async viewJobDetails(jobId) {
// //         try {
// //             const response = await fetch(`/api/jobs/${jobId}`, {
// //                 headers: this.getAuthHeaders()
// //             });

// //             const data = await response.json();

// //             if (response.ok && data.success) {
// //                 this.showJobDetailsModal(data.job);
// //             } else {
// //                 throw new Error(data.message || 'Failed to load job details');
// //             }
// //         } catch (error) {
// //             console.error('Error loading job details:', error);
// //             this.showNotification('Failed to load job details: ' + error.message, 'error');
// //         }
// //     }

// //     showJobDetailsModal(job) {
// //         const modalHtml = `
// //             <div class="job-details-modal" id="job-details-modal">
// //                 <div class="modal-content job-details-content">
// //                     <div class="modal-header">
// //                         <h2>${this.escapeHtml(job.title)}</h2>
// //                         <button class="modal-close" onclick="document.getElementById('job-details-modal').remove()">×</button>
// //                     </div>
                    
// //                     <div class="job-details-body">
// //                         <div class="job-company-info">
// //                             <h3>🏢 ${this.escapeHtml(job.company)}</h3>
// //                             <div class="job-meta-detailed">
// //                                 <span>📍 ${this.escapeHtml(job.location)}</span>
// //                                 <span>💼 ${this.escapeHtml(job.job_type)}</span>
// //                                 ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
// //                                 ${job.salary_range ? `<span>💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
// //                             </div>
// //                         </div>
                        
// //                         <div class="job-description-full">
// //                             <h4>📋 Job Description</h4>
// //                             <div class="description-content">${this.formatDescription(job.description)}</div>
// //                         </div>
                        
// //                         ${job.skills && job.skills.length > 0 ? `
// //                             <div class="job-skills-full">
// //                                 <h4>🛠️ Required Skills</h4>
// //                                 <div class="skills-container">
// //                                     ${job.skills.map(skill => `<span class="skill-tag">${this.escapeHtml(skill)}</span>`).join('')}
// //                                 </div>
// //                             </div>
// //                         ` : ''}
                        
// //                         ${job.experience_required ? `
// //                             <div class="job-experience">
// //                                 <h4>📊 Experience Required</h4>
// //                                 <p>${this.escapeHtml(job.experience_required)}</p>
// //                             </div>
// //                         ` : ''}
                        
// //                         <div class="job-additional-info">
// //                             <div class="info-grid">
// //                                 <div class="info-item">
// //                                     <strong>Posted:</strong> ${job.days_since_posted || 'Recently'}
// //                                 </div>
// //                                 <div class="info-item">
// //                                     <strong>Views:</strong> ${job.view_count || 0}
// //                                 </div>
// //                                 ${job.application_count ? `
// //                                     <div class="info-item">
// //                                         <strong>Applications:</strong> ${job.application_count}
// //                                     </div>
// //                                 ` : ''}
// //                                 ${job.is_alumni_posted ? `
// //                                     <div class="info-item">
// //                                         <strong>Posted by:</strong> Alumni ${job.posted_by_name} (${job.posted_by_batch})
// //                                     </div>
// //                                 ` : ''}
// //                             </div>
// //                         </div>
// //                     </div>
                    
// //                     <div class="job-details-actions">
// //                         ${this.user ? `
// //                             <button 
// //                                 class="save-job-btn ${this.savedJobs.has(job.id) ? 'saved' : ''}" 
// //                                 onclick="jobPortal.${this.savedJobs.has(job.id) ? 'unsaveJob' : 'saveJob'}(${job.id}, this)"
// //                             >
// //                                 ${this.savedJobs.has(job.id) ? '💾 Saved' : '💾 Save Job'}
// //                             </button>
// //                             <button class="apply-job-btn" onclick="jobPortal.applyForJob(${job.id})">
// //                                 📝 Apply Now
// //                             </button>
// //                         ` : `
// //                             <button class="login-required-btn" onclick="showLoginModal()">
// //                                 Login to Save & Apply
// //                             </button>
// //                         `}
// //                         <button class="share-job-btn" onclick="jobPortal.shareJob(${job.id})">
// //                             📤 Share
// //                         </button>
// //                     </div>
// //                 </div>
// //             </div>
// //         `;

// //         // Remove existing modal if any
// //         const existingModal = document.getElementById('job-details-modal');
// //         if (existingModal) existingModal.remove();

// //         // Add modal to body
// //         document.body.insertAdjacentHTML('beforeend', modalHtml);
        
// //         // Add modal styles if not present
// //         this.addJobModalStyles();
// //     }

// //     applyForJob(jobId) {
// //         // This would integrate with your application system
// //         this.showNotification('Application feature coming soon!', 'info');
// //     }

// //     shareJob(jobId) {
// //         const url = `${window.location.origin}/?job=${jobId}`;
        
// //         if (navigator.share) {
// //             navigator.share({
// //                 title: 'Job Opportunity',
// //                 url: url
// //             });
// //         } else {
// //             // Fallback to clipboard
// //             navigator.clipboard.writeText(url).then(() => {
// //                 this.showNotification('Job link copied to clipboard!', 'success');
// //             }).catch(() => {
// //                 this.showNotification('Unable to copy link', 'error');
// //             });
// //         }
// //     }

// //     async showSavedJobs() {
// //         if (!this.user) {
// //             this.showNotification('Please login to view saved jobs', 'warning');
// //             return;
// //         }

// //         try {
// //             this.showLoading();
            
// //             const response = await fetch('/api/saved-jobs', {
// //                 headers: this.getAuthHeaders()
// //             });

// //             const data = await response.json();

// //             if (response.ok && data.success) {
// //                 this.showSavedJobsModal(data.saved_jobs || []);
// //             } else {
// //                 throw new Error(data.message || 'Failed to load saved jobs');
// //             }
// //         } catch (error) {
// //             console.error('Error loading saved jobs:', error);
// //             this.showNotification('Failed to load saved jobs: ' + error.message, 'error');
// //         } finally {
// //             this.hideLoading();
// //         }
// //     }

// //     showSavedJobsModal(savedJobs) {
// //         const modalHtml = `
// //             <div class="saved-jobs-modal" id="saved-jobs-modal">
// //                 <div class="modal-content saved-jobs-content">
// //                     <div class="modal-header">
// //                         <h2>💾 Your Saved Jobs (${savedJobs.length})</h2>
// //                         <button class="modal-close" onclick="document.getElementById('saved-jobs-modal').remove()">×</button>
// //                     </div>
                    
// //                     <div class="saved-jobs-body">
// //                         ${savedJobs.length === 0 ? `
// //                             <div class="no-saved-jobs">
// //                                 <div class="empty-state">
// //                                     <div class="empty-icon">💾</div>
// //                                     <h3>No Saved Jobs Yet</h3>
// //                                     <p>Start saving jobs you're interested in to view them here later.</p>
// //                                     <button onclick="document.getElementById('saved-jobs-modal').remove()" class="btn-primary">
// //                                         Browse Jobs
// //                                     </button>
// //                                 </div>
// //                             </div>
// //                         ` : `
// //                             <div class="saved-jobs-list">
// //                                 ${savedJobs.map(savedJob => this.renderSavedJobItem(savedJob)).join('')}
// //                             </div>
// //                         `}
// //                     </div>
// //                 </div>
// //             </div>
// //         `;

// //         // Remove existing modal if any
// //         const existingModal = document.getElementById('saved-jobs-modal');
// //         if (existingModal) existingModal.remove();

// //         // Add modal to body
// //         document.body.insertAdjacentHTML('beforeend', modalHtml);
        
// //         // Add modal styles
// //         this.addSavedJobsModalStyles();
// //     }

// //     renderSavedJobItem(savedJob) {
// //         const job = savedJob.job;
// //         if (!job) return '';

// //         return `
// //             <div class="saved-job-item" data-job-id="${job.id}">
// //                 <div class="saved-job-header">
// //                     <div class="job-title-section">
// //                         <h4 class="job-title">${this.escapeHtml(job.title)}</h4>
// //                         <div class="job-company">${this.escapeHtml(job.company)}</div>
// //                     </div>
// //                     <div class="saved-job-actions">
// //                         <button class="view-btn" onclick="jobPortal.viewJobDetails(${job.id})">
// //                             👁️ View
// //                         </button>
// //                         <button class="unsave-btn" onclick="jobPortal.unsaveJobFromModal(${job.id})">
// //                             🗑️ Remove
// //                         </button>
// //                     </div>
// //                 </div>
                
// //                 <div class="job-meta">
// //                     <span>📍 ${this.escapeHtml(job.location)}</span>
// //                     <span>💼 ${job.job_type}</span>
// //                     ${job.salary_range ? `<span>💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
// //                 </div>
                
// //                 <div class="saved-info">
// //                     <small>Saved ${savedJob.days_since_saved || 'recently'}</small>
// //                     ${savedJob.notes ? `
// //                         <div class="saved-notes">
// //                             <strong>Notes:</strong> ${this.escapeHtml(savedJob.notes)}
// //                         </div>
// //                     ` : ''}
// //                 </div>
// //             </div>
// //         `;
// //     }

// //     async unsaveJobFromModal(jobId) {
// //         try {
// //             const response = await fetch(`/api/jobs/${jobId}/unsave`, {
// //                 method: 'DELETE',
// //                 headers: this.getAuthHeaders()
// //             });

// //             const data = await response.json();

// //             if (response.ok && data.success) {
// //                 this.savedJobs.delete(jobId);
                
// //                 // Remove from modal
// //                 const jobElement = document.querySelector(`[data-job-id="${jobId}"]`);
// //                 if (jobElement) {
// //                     jobElement.remove();
// //                 }
                
// //                 // Update counter
// //                 const modal = document.getElementById('saved-jobs-modal');
// //                 const header = modal?.querySelector('h2');
// //                 if (header) {
// //                     header.textContent = `💾 Your Saved Jobs (${this.savedJobs.size})`;
// //                 }
                
// //                 // Update main page if job is visible
// //                 const mainJobCard = document.querySelector(`.job-card[data-job-id="${jobId}"] .save-job-btn`);
// //                 if (mainJobCard) {
// //                     mainJobCard.innerHTML = '💾 Save';
// //                     mainJobCard.classList.remove('saved');
// //                 }
                
// //                 this.showNotification('Job removed from saved jobs', 'success');
// //                 this.updateSavedJobsCount();
                
// //                 // Show empty state if no more saved jobs
// //                 if (this.savedJobs.size === 0) {
// //                     const bodyElement = modal?.querySelector('.saved-jobs-body');
// //                     if (bodyElement) {
// //                         bodyElement.innerHTML = `
// //                             <div class="no-saved-jobs">
// //                                 <div class="empty-state">
// //                                     <div class="empty-icon">💾</div>
// //                                     <h3>No Saved Jobs Yet</h3>
// //                                     <p>Start saving jobs you're interested in to view them here later.</p>
// //                                     <button onclick="document.getElementById('saved-jobs-modal').remove()" class="btn-primary">
// //                                         Browse Jobs
// //                                     </button>
// //                                 </div>
// //                             </div>
// //                         `;
// //                     }
// //                 }
// //             } else {
// //                 throw new Error(data.message || 'Failed to unsave job');
// //             }
// //         } catch (error) {
// //             console.error('Error unsaving job:', error);
// //             this.showNotification('Failed to remove job: ' + error.message, 'error');
// //         }
// //     }

// //     // Quick filter functionality
// //     applyQuickFilter(filterType) {
// //         this.currentFilters = {}; // Reset filters
// //         this.currentPage = 1;
        
// //         const locationFilter = document.getElementById('location-filter');
// //         const searchInput = document.getElementById('job-search');
        
// //         switch (filterType) {
// //             case 'local':
// //                 if (locationFilter) locationFilter.value = 'local';
// //                 break;
// //             case 'remote':
// //                 if (locationFilter) locationFilter.value = 'remote';
// //                 break;
// //             case 'alumni':
// //                 this.currentFilters.alumni_only = 'true';
// //                 break;
// //             case 'recent':
// //                 this.currentFilters.posted_within = '7';
// //                 break;
// //             case 'tech':
// //                 if (searchInput) searchInput.value = 'technology software developer';
// //                 break;
// //             case 'finance':
// //                 if (searchInput) searchInput.value = 'finance analyst banking';
// //                 break;
// //             case 'healthcare':
// //                 if (searchInput) searchInput.value = 'healthcare medical nurse doctor';
// //                 break;
// //         }
        
// //         this.loadJobs();
// //     }

// //     // Search functionality
// //     searchJobs() {
// //         this.currentPage = 1;
// //         this.loadJobs();
// //     }

// //     clearJobSearch() {
// //         const searchInput = document.getElementById('job-search');
// //         const locationFilter = document.getElementById('location-filter');
// //         const salaryFilter = document.getElementById('salary-filter');
        
// //         if (searchInput) searchInput.value = '';
// //         if (locationFilter) locationFilter.value = '';
// //         if (salaryFilter) salaryFilter.value = '';
        
// //         this.currentFilters = {};
// //         this.currentPage = 1;
// //         this.loadJobs();
// //     }

// //     // Pagination
// //     renderPagination(pagination) {
// //         const container = document.getElementById('job-pagination');
// //         if (!container || !pagination) return;

// //         if (pagination.pages <= 1) {
// //             container.style.display = 'none';
// //             return;
// //         }

// //         container.style.display = 'flex';
        
// //         let html = '';
        
// //         // Previous button
// //         if (pagination.has_prev) {
// //             html += `<button onclick="jobPortal.goToPage(${pagination.page - 1})" class="pagination-btn">← Previous</button>`;
// //         }
        
// //         // Page numbers
// //         const startPage = Math.max(1, pagination.page - 2);
// //         const endPage = Math.min(pagination.pages, pagination.page + 2);
        
// //         if (startPage > 1) {
// //             html += `<button onclick="jobPortal.goToPage(1)" class="pagination-btn">1</button>`;
// //             if (startPage > 2) html += `<span class="pagination-ellipsis">...</span>`;
// //         }
        
// //         for (let i = startPage; i <= endPage; i++) {
// //             const isActive = i === pagination.page;
// //             html += `<button onclick="jobPortal.goToPage(${i})" class="pagination-btn ${isActive ? 'active' : ''}">${i}</button>`;
// //         }
        
// //         if (endPage < pagination.pages) {
// //             if (endPage < pagination.pages - 1) html += `<span class="pagination-ellipsis">...</span>`;
// //             html += `<button onclick="jobPortal.goToPage(${pagination.pages})" class="pagination-btn">${pagination.pages}</button>`;
// //         }
        
// //         // Next button
// //         if (pagination.has_next) {
// //             html += `<button onclick="jobPortal.goToPage(${pagination.page + 1})" class="pagination-btn">Next →</button>`;
// //         }
        
// //         container.innerHTML = html;
// //     }

// //     goToPage(page) {
// //         this.currentPage = page;
// //         this.loadJobs();
        
// //         // Scroll to top of jobs section
// //         const jobsSection = document.getElementById('job-listings');
// //         if (jobsSection) {
// //             jobsSection.scrollIntoView({ behavior: 'smooth' });
// //         }
// //     }

// //     // Search info display
// //     renderSearchInfo(data) {
// //         const container = document.getElementById('job-search-info');
// //         if (!container) return;

// //         const { pagination, statistics, filters_applied } = data;
        
// //         let html = `
// //             <div class="search-results-info">
// //                 <div class="results-count">
// //                     Showing ${((pagination.page - 1) * pagination.per_page) + 1} - ${Math.min(pagination.page * pagination.per_page, pagination.total)} 
// //                     of ${pagination.total} jobs
// //                 </div>
// //         `;
        
// //         if (statistics) {
// //             html += `
// //                 <div class="results-stats">
// //                     ${statistics.local_jobs ? `<span class="stat-item">📍 ${statistics.local_jobs} near you</span>` : ''}
// //                     ${statistics.remote_jobs ? `<span class="stat-item">🌐 ${statistics.remote_jobs} remote</span>` : ''}
// //                     ${statistics.alumni_jobs ? `<span class="stat-item">🎓 ${statistics.alumni_jobs} by alumni</span>` : ''}
// //                     ${this.user && statistics.saved_jobs ? `<span class="stat-item">💾 ${statistics.saved_jobs} saved</span>` : ''}
// //                 </div>
// //             `;
// //         }
        
// //         // Show active filters
// //         const activeFilters = [];
// //         if (filters_applied.search) activeFilters.push(`Search: "${filters_applied.search}"`);
// //         if (filters_applied.location) activeFilters.push(`Location: ${filters_applied.location}`);
// //         if (filters_applied.salary) activeFilters.push(`Salary: ${filters_applied.salary}`);
        
// //         if (activeFilters.length > 0) {
// //             html += `
// //                 <div class="active-filters">
// //                     <span class="filters-label">Filters:</span>
// //                     ${activeFilters.map(filter => `<span class="filter-tag">${filter}</span>`).join('')}
// //                     <button onclick="jobPortal.clearJobSearch()" class="clear-filters-btn">Clear All</button>
// //                 </div>
// //             `;
// //         }
        
// //         html += `</div>`;
// //         container.innerHTML = html;
// //     }

// //     // Utility methods
// //     renderNoJobsMessage() {
// //         return `
// //             <div class="no-jobs-message">
// //                 <div class="empty-state">
// //                     <div class="empty-icon">🔍</div>
// //                     <h3>No Jobs Found</h3>
// //                     <p>We couldn't find any jobs matching your criteria. Try adjusting your search filters.</p>
// //                     <div class="empty-state-actions">
// //                         <button onclick="jobPortal.clearJobSearch()" class="btn-primary">Clear Filters</button>
// //                         <button onclick="showPostJobModal()" class="btn-secondary">Post a Job</button>
// //                     </div>
// //                 </div>
// //             </div>
// //         `;
// //     }

// //     updateSavedJobsCount() {
// //         // Update saved jobs counter in dashboard or navigation
// //         const counters = document.querySelectorAll('.saved-jobs-count');
// //         counters.forEach(counter => {
// //             counter.textContent = this.savedJobs.size;
// //         });
// //     }

// //     showLoading() {
// //         const container = document.getElementById('job-listings');
// //         if (container) {
// //             container.innerHTML = `
// //                 <div class="loading-state">
// //                     <div class="loading-spinner"></div>
// //                     <p>Loading jobs...</p>
// //                 </div>
// //             `;
// //         }
// //     }

// //     hideLoading() {
// //         // Loading state will be replaced by renderJobs()
// //     }

// //     showError(message, details = '') {
// //         const container = document.getElementById('job-listings');
// //         if (container) {
// //             container.innerHTML = `
// //                 <div class="error-state">
// //                     <div class="error-icon">⚠️</div>
// //                     <h3>Error Loading Jobs</h3>
// //                     <p>${this.escapeHtml(message)}</p>
// //                     ${details ? `<details><summary>Technical Details</summary><p>${this.escapeHtml(details)}</p></details>` : ''}
// //                     <button onclick="jobPortal.loadJobs()" class="btn-primary">Try Again</button>
// //                 </div>
// //             `;
// //         }
// //     }

// //     showNotification(message, type = 'info') {
// //         // Create notification element
// //         const notification = document.createElement('div');
// //         notification.className = `notification notification-${type}`;
// //         notification.innerHTML = `
// //             <div class="notification-content">
// //                 <span class="notification-message">${this.escapeHtml(message)}</span>
// //                 <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
// //             </div>
// //         `;

// //         // Add to page
// //         document.body.appendChild(notification);

// //         // Auto remove after 5 seconds
// //         setTimeout(() => {
// //             if (notification.parentNode) {
// //                 notification.remove();
// //             }
// //         }, 5000);
// //     }

// //     getAuthHeaders() {
// //         const headers = {
// //             'Content-Type': 'application/json'
// //         };
        
// //         const token = localStorage.getItem('authToken');
// //         if (token) {
// //             headers['Authorization'] = `Bearer ${token}`;
// //         }
        
// //         return headers;
// //     }

// //     escapeHtml(text) {
// //         if (!text) return '';
// //         const div = document.createElement('div');
// //         div.textContent = text;
// //         return div.innerHTML;
// //     }

// //     truncateText(text, maxLength = 150) {
// //         if (!text || text.length <= maxLength) return this.escapeHtml(text);
// //         return this.escapeHtml(text.substring(0, maxLength)) + '...';
// //     }

// //     formatDescription(description) {
// //         if (!description) return '';
        
// //         // Basic formatting: convert newlines to <br> and maintain paragraphs
// //         return this.escapeHtml(description)
// //             .replace(/\n\n+/g, '</p><p>')
// //             .replace(/\n/g, '<br>')
// //             .replace(/^/, '<p>')
// //             .replace(/$/, '</p>');
// //     }

// //     debounce(func, wait) {
// //         let timeout;
// //         return function executedFunction(...args) {
// //             const later = () => {
// //                 clearTimeout(timeout);
// //                 func(...args);
// //             };
// //             clearTimeout(timeout);
// //             timeout = setTimeout(later, wait);
// //         };
// //     }

// //     // Add required CSS for modals and components
// //     addJobModalStyles() {
// //         if (document.getElementById('job-modal-styles')) return;
        
// //         const styles = `
// //             <style id="job-modal-styles">
// //                 .job-details-modal {
// //                     position: fixed;
// //                     top: 0;
// //                     left: 0;
// //                     width: 100%;
// //                     height: 100%;
// //                     background: rgba(0, 0, 0, 0.5);
// //                     display: flex;
// //                     justify-content: center;
// //                     align-items: center;
// //                     z-index: 1000;
// //                 }
                
// //                 .job-details-content {
// //                     background: white;
// //                     border-radius: 12px;
// //                     max-width: 800px;
// //                     max-height: 90vh;
// //                     overflow-y: auto;
// //                     margin: 20px;
// //                     box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
// //                 }
                
// //                 .job-details-body {
// //                     padding: 20px;
// //                 }
                
// //                 .job-company-info h3 {
// //                     margin: 0 0 10px 0;
// //                     color: #2c3e50;
// //                 }
                
// //                 .job-meta-detailed {
// //                     display: flex;
// //                     flex-wrap: wrap;
// //                     gap: 15px;
// //                     margin-bottom: 20px;
// //                     padding: 15px;
// //                     background: #f8fafc;
// //                     border-radius: 8px;
// //                 }
                
// //                 .job-meta-detailed span {
// //                     background: white;
// //                     padding: 6px 12px;
// //                     border-radius: 6px;
// //                     font-size: 0.9rem;
// //                     border: 1px solid #e1e5e9;
// //                 }
                
// //                 .description-content {
// //                     line-height: 1.6;
// //                     color: #4a5568;
// //                     margin-top: 10px;
// //                 }
                
// //                 .skills-container {
// //                     display: flex;
// //                     flex-wrap: wrap;
// //                     gap: 8px;
// //                     margin-top: 10px;
// //                 }
                
// //                 .info-grid {
// //                     display: grid;
// //                     grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
// //                     gap: 15px;
// //                     margin-top: 10px;
// //                 }
                
// //                 .info-item {
// //                     padding: 10px;
// //                     background: #f8fafc;
// //                     border-radius: 6px;
// //                 }
                
// //                 .job-details-actions {
// //                     display: flex;
// //                     gap: 10px;
// //                     padding: 20px;
// //                     border-top: 1px solid #e1e5e9;
// //                     background: #f8fafc;
// //                 }
                
// //                 .job-details-actions button {
// //                     padding: 10px 20px;
// //                     border: none;
// //                     border-radius: 6px;
// //                     cursor: pointer;
// //                     font-weight: 500;
// //                     transition: all 0.2s;
// //                 }
                
// //                 .apply-job-btn {
// //                     background: #4caf50;
// //                     color: white;
// //                 }
                
// //                 .apply-job-btn:hover {
// //                     background: #45a049;
// //                 }
                
// //                 .share-job-btn {
// //                     background: #2196f3;
// //                     color: white;
// //                 }
                
// //                 .share-job-btn:hover {
// //                     background: #1976d2;
// //                 }
                
// //                 .login-required-btn {
// //                     background: #ff9800;
// //                     color: white;
// //                 }
                
// //                 .login-required-btn:hover {
// //                     background: #f57c00;
// //                 }
// //             </style>
// //         `;
        
// //         document.head.insertAdjacentHTML('beforeend', styles);
// //     }

// //     addSavedJobsModalStyles() {
// //         if (document.getElementById('saved-jobs-modal-styles')) return;
        
// //         const styles = `
// //             <style id="saved-jobs-modal-styles">
// //                 .saved-jobs-modal {
// //                     position: fixed;
// //                     top: 0;
// //                     left: 0;
// //                     width: 100%;
// //                     height: 100%;
// //                     background: rgba(0, 0, 0, 0.5);
// //                     display: flex;
// //                     justify-content: center;
// //                     align-items: center;
// //                     z-index: 1000;
// //                 }
                
// //                 .saved-jobs-content {
// //                     background: white;
// //                     border-radius: 12px;
// //                     max-width: 900px;
// //                     max-height: 90vh;
// //                     overflow-y: auto;
// //                     margin: 20px;
// //                     box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
// //                 }
                
// //                 .saved-jobs-body {
// //                     padding: 20px;
// //                 }
                
// //                 .saved-jobs-list {
// //                     display: flex;
// //                     flex-direction: column;
// //                     gap: 15px;
// //                 }
                
// //                 .saved-job-item {
// //                     border: 1px solid #e1e5e9;
// //                     border-radius: 8px;
// //                     padding: 15px;
// //                     background: #fafbfc;
// //                 }
                
// //                 .saved-job-header {
// //                     display: flex;
// //                     justify-content: space-between;
// //                     align-items: flex-start;
// //                     margin-bottom: 10px;
// //                 }
                
// //                 .saved-job-actions {
// //                     display: flex;
// //                     gap: 8px;
// //                 }
                
// //                 .saved-job-actions button {
// //                     padding: 6px 12px;
// //                     border: 1px solid #ddd;
// //                     border-radius: 4px;
// //                     background: white;
// //                     cursor: pointer;
// //                     font-size: 0.9rem;
// //                 }
                
// //                 .view-btn:hover {
// //                     background: #e3f2fd;
// //                     border-color: #1976d2;
// //                 }
                
// //                 .unsave-btn:hover {
// //                     background: #ffebee;
// //                     border-color: #d32f2f;
// //                 }
                
// //                 .saved-info {
// //                     margin-top: 10px;
// //                     padding-top: 10px;
// //                     border-top: 1px solid #e1e5e9;
// //                 }
                
// //                 .saved-notes {
// //                     margin-top: 8px;
// //                     padding: 8px;
// //                     background: #fff3e0;
// //                     border-radius: 4px;
// //                     border-left: 3px solid #ff9800;
// //                 }
                
// //                 .no-saved-jobs {
// //                     text-align: center;
// //                     padding: 40px 20px;
// //                 }
                
// //                 .empty-state {
// //                     max-width: 300px;
// //                     margin: 0 auto;
// //                 }
                
// //                 .empty-icon {
// //                     font-size: 3rem;
// //                     margin-bottom: 15px;
// //                 }
                
// //                 .empty-state h3 {
// //                     margin: 0 0 10px 0;
// //                     color: #2c3e50;
// //                 }
                
// //                 .empty-state p {
// //                     color: #7f8c8d;
// //                     margin-bottom: 20px;
// //                 }
                
// //                 .btn-primary {
// //                     background: #4fc3f7;
// //                     color: white;
// //                     border: none;
// //                     padding: 10px 20px;
// //                     border-radius: 6px;
// //                     cursor: pointer;
// //                     font-weight: 500;
// //                 }
                
// //                 .btn-primary:hover {
// //                     background: #29b6f6;
// //                 }
// //             </style>
// //         `;
        
// //         document.head.insertAdjacentHTML('beforeend', styles);
// //     }
// // }

// // // Enhanced notification styles
// // const notificationStyles = `
// //     <style id="notification-styles">
// //         .notification {
// //             position: fixed;
// //             top: 20px;
// //             right: 20px;
// //             min-width: 300px;
// //             max-width: 500px;
// //             padding: 15px;
// //             border-radius: 8px;
// //             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
// //             z-index: 1001;
// //             animation: slideIn 0.3s ease-out;
// //         }
        
// //         .notification-success {
// //             background: #d4edda;
// //             border-left: 4px solid #28a745;
// //             color: #155724;
// //         }
        
// //         .notification-error {
// //             background: #f8d7da;
// //             border-left: 4px solid #dc3545;
// //             color: #721c24;
// //         }
        
// //         .notification-warning {
// //             background: #fff3cd;
// //             border-left: 4px solid #ffc107;
// //             color: #856404;
// //         }
        
// //         .notification-info {
// //             background: #d1ecf1;
// //             border-left: 4px solid #17a2b8;
// //             color: #0c5460;
// //         }
        
// //         .notification-content {
// //             display: flex;
// //             justify-content: space-between;
// //             align-items: center;
// //         }
        
// //         .notification-close {
// //             background: none;
// //             border: none;
// //             font-size: 1.2rem;
// //             cursor: pointer;
// //             padding: 0 0 0 10px;
// //             color: inherit;
// //         }
        
// //         @keyframes slideIn {
// //             from {
// //                 transform: translateX(100%);
// //                 opacity: 0;
// //             }
// //             to {
// //                 transform: translateX(0);
// //                 opacity: 1;
// //             }
// //         }
// //     </style>
// // `;

// // // Add notification styles to document
// // if (!document.getElementById('notification-styles')) {
// //     document.head.insertAdjacentHTML('beforeend', notificationStyles);
// // }

// // // Global instance and functions for backward compatibility
// // let jobPortal;

// // // Initialize job portal when DOM is ready
// // document.addEventListener('DOMContentLoaded', function() {
// //     jobPortal = new JobPortal();
    
// //     // Make functions globally available for onclick handlers
// //     window.jobPortal = jobPortal;
// //     window.searchJobs = () => jobPortal.searchJobs();
// //     window.clearJobSearch = () => jobPortal.clearJobSearch();
// //     window.applyQuickFilter = (filterType) => jobPortal.applyQuickFilter(filterType);
// //     window.showSavedJobs = () => jobPortal.showSavedJobs();
// // });

// // // Enhanced CSS for job cards and components
// // const jobPortalStyles = `
// //     <style id="job-portal-styles">
// //         .job-listings {
// //             display: grid;
// //             grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
// //             gap: 20px;
// //             margin-top: 20px;
// //         }
        
// //         .job-card {
// //             background: white;
// //             border: 1px solid #e1e5e9;
// //             border-radius: 12px;
// //             padding: 20px;
// //             transition: all 0.3s ease;
// //             cursor: pointer;
// //             position: relative;
// //         }
        
// //         .job-card:hover {
// //             transform: translateY(-2px);
// //             box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
// //             border-color: #4fc3f7;
// //         }
        
// //         .job-card-header {
// //             display: flex;
// //             justify-content: space-between;
// //             align-items: flex-start;
// //             margin-bottom: 15px;
// //         }
        
// //         .job-title {
// //             margin: 0 0 8px 0;
// //             color: #2c3e50;
// //             font-size: 1.2rem;
// //             font-weight: 600;
// //             line-height: 1.3;
// //         }
        
// //         .job-company {
// //             color: #4fc3f7;
// //             font-weight: 500;
// //             font-size: 0.95rem;
// //         }
        
// //         .job-actions {
// //             display: flex;
// //             gap: 8px;
// //             flex-shrink: 0;
// //         }
        
// //         .save-job-btn, .view-job-btn {
// //             padding: 8px 12px;
// //             border: 1px solid #ddd;
// //             border-radius: 6px;
// //             background: white;
// //             cursor: pointer;
// //             font-size: 0.85rem;
// //             transition: all 0.2s;
// //         }
        
// //         .save-job-btn:hover {
// //             background: #e3f2fd;
// //             border-color: #4fc3f7;
// //         }
        
// //         .save-job-btn.saved {
// //             background: #e8f5e8;
// //             border-color: #4caf50;
// //             color: #2e7d32;
// //         }
        
// //         .view-job-btn:hover {
// //             background: #f3e5f5;
// //             border-color: #9c27b0;
// //         }
        
// //         .job-meta {
// //             display: flex;
// //             flex-wrap: wrap;
// //             gap: 12px;
// //             margin-bottom: 15px;
// //             font-size: 0.9rem;
// //             color: #666;
// //         }
        
// //         .job-meta span {
// //             display: flex;
// //             align-items: center;
// //             gap: 4px;
// //         }
        
// //         .remote-badge, .salary-range {
// //             background: #e3f2fd;
// //             color: #1976d2;
// //             padding: 3px 8px;
// //             border-radius: 12px;
// //             font-size: 0.8rem;
// //         }
        
// //         .job-description {
// //             color: #4a5568;
// //             line-height: 1.5;
// //             margin-bottom: 15px;
// //         }
        
// //         .job-skills {
// //             display: flex;
// //             flex-wrap: wrap;
// //             gap: 6px;
// //             margin-bottom: 15px;
// //         }
        
// //         .skill-tag {
// //             background: #f0f4f8;
// //             color: #2d3748;
// //             padding: 4px 8px;
// //             border-radius: 4px;
// //             font-size: 0.8rem;
// //             border: 1px solid #e2e8f0;
// //         }
        
// //         .skill-more {
// //             color: #718096;
// //             font-size: 0.8rem;
// //             font-style: italic;
// //         }
        
// //         .job-footer {
// //             display: flex;
// //             justify-content: space-between;
// //             align-items: center;
// //             padding-top: 15px;
// //             border-top: 1px solid #f0f0f0;
// //         }
        
// //         .job-posted-info {
// //             display: flex;
// //             flex-wrap: wrap;
// //             gap: 10px;
// //             font-size: 0.85rem;
// //         }
        
// //         .alumni-badge {
// //             background: #fff3e0;
// //             color: #e65100;
// //             padding: 2px 6px;
// //             border-radius: 4px;
// //         }
        
// //         .featured-badge {
// //             background: #fce4ec;
// //             color: #c2185b;
// //             padding: 2px 6px;
// //             border-radius: 4px;
// //         }
        
// //         .urgent-badge {
// //             background: #ffebee;
// //             color: #d32f2f;
// //             padding: 2px 6px;
// //             border-radius: 4px;
// //             animation: pulse 2s infinite;
// //         }
        
// //         .local-badge {
// //             background: #e8f5e8;
// //             color: #2e7d32;
// //             padding: 2px 6px;
// //             border-radius: 4px;
// //         }
        
// //         .job-stats {
// //             display: flex;
// //             gap: 12px;
// //             font-size: 0.85rem;
// //             color: #666;
// //         }
        
// //         .loading-state, .error-state {
// //             text-align: center;
// //             padding: 60px 20px;
// //             color: #666;
// //         }
        
// //         .loading-spinner {
// //             width: 40px;
// //             height: 40px;
// //             border: 4px solid #f3f3f3;
// //             border-top: 4px solid #4fc3f7;
// //             border-radius: 50%;
// //             animation: spin 1s linear infinite;
// //             margin: 0 auto 20px;
// //         }
        
// //         .error-icon {
// //             font-size: 3rem;
// //             margin-bottom: 15px;
// //         }
        
// //         .pagination-btn {
// //             padding: 8px 12px;
// //             margin: 0 2px;
// //             border: 1px solid #ddd;
// //             background: white;
// //             cursor: pointer;
// //             border-radius: 4px;
// //             transition: all 0.2s;
// //         }
        
// //         .pagination-btn:hover {
// //             background: #f5f5f5;
// //         }
        
// //         .pagination-btn.active {
// //             background: #4fc3f7;
// //             color: white;
// //             border-color: #4fc3f7;
// //         }
        
// //         .pagination-ellipsis {
// //             padding: 8px 4px;
// //             color: #999;
// //         }
        
// //         .search-results-info {
// //             background: #f8fafc;
// //             padding: 15px;
// //             border-radius: 8px;
// //             margin-bottom: 20px;
// //         }
        
// //         .results-count {
// //             font-weight: 500;
// //             color: #2c3e50;
// //             margin-bottom: 10px;
// //         }
        
// //         .results-stats {
// //             display: flex;
// //             flex-wrap: wrap;
// //             gap: 15px;
// //             margin-bottom: 10px;
// //         }
        
// //         .stat-item {
// //             background: white;
// //             padding: 4px 8px;
// //             border-radius: 4px;
// //             font-size: 0.9rem;
// //             border: 1px solid #e1e5e9;
// //         }
        
// //         .active-filters {
// //             display: flex;
// //             flex-wrap: wrap;
// //             gap: 8px;
// //             align-items: center;
// //         }
        
// //         .filter-tag {
// //             background: #e3f2fd;
// //             color: #1976d2;
// //             padding: 4px 8px;
// //             border-radius: 4px;
// //             font-size: 0.85rem;
// //         }
        
// //         .clear-filters-btn {
// //             background: #f44336;
// //             color: white;
// //             border: none;
// //             padding: 4px 8px;
// //             border-radius: 4px;
// //             cursor: pointer;
// //             font-size: 0.85rem;
// //         }
        
// //         @keyframes spin {
// //             0% { transform: rotate(0deg); }
// //             100% { transform: rotate(360deg); }
// //         }
        
// //         @keyframes pulse {
// //             0% { opacity: 1; }
// //             50% { opacity: 0.7; }
// //             100% { opacity: 1; }
// //         }
        
// //         @media (max-width: 768px) {
// //             .job-listings {
// //                 grid-template-columns: 1fr;
// //                 gap: 15px;
// //             }
            
// //             .job-card-header {
// //                 flex-direction: column;
// //                 gap: 10px;
// //             }
            
// //             .job-actions {
// //                 align-self: stretch;
// //                 justify-content: space-between;
// //             }
            
// //             .job-meta {
// //                 flex-direction: column;
// //                 gap: 8px;
// //             }
            
// //             .job-footer {
// //                 flex-direction: column;
// //                 gap: 10px;
// //                 align-items: flex-start;
// //             }
// //         }
// //     </style>
// // `;

// // // Add job portal styles
// // if (!document.getElementById('job-portal-styles')) {
// //     document.head.insertAdjacentHTML('beforeend', jobPortalStyles);
// // }


// // js/enhanced-jobs-portal.js - Complete Job Portal with Save/Unsave Feature
// class JobPortal {
//     constructor() {
//         this.currentPage = 1;
//         this.jobsPerPage = 12;
//         this.totalJobs = 0;
//         this.currentFilters = {};
//         this.savedJobs = new Set();
//         this.isLoading = false;
//         this.user = null;
        
//         this.init();
//     }

//     init() {
//         this.bindEvents();
//         this.loadUserInfo();
//         this.loadJobs();
//         this.loadSavedJobsIds();
//     }

//     bindEvents() {
//         // Search and filter events
//         const searchInput = document.getElementById('job-search');
//         const locationFilter = document.getElementById('location-filter');
//         const salaryFilter = document.getElementById('salary-filter');

//         if (searchInput) {
//             searchInput.addEventListener('input', this.debounce(() => {
//                 this.currentPage = 1;
//                 this.loadJobs();
//             }, 500));
//         }

//         [locationFilter, salaryFilter].forEach(element => {
//             if (element) {
//                 element.addEventListener('change', () => {
//                     this.currentPage = 1;
//                     this.loadJobs();
//                 });
//             }
//         });

//         // Quick filter events
//         document.querySelectorAll('.quick-filter-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 e.preventDefault();
//                 const filterType = btn.getAttribute('onclick')?.match(/applyQuickFilter\('(.+?)'\)/)?.[1];
//                 if (filterType) {
//                     this.applyQuickFilter(filterType);
//                 }
//             });
//         });
//     }

//     loadUserInfo() {
//         try {
//             const userData = localStorage.getItem('currentUser');
//             if (userData) {
//                 this.user = JSON.parse(userData);
//             }
//         } catch (error) {
//             console.error('Error loading user info:', error);
//         }
//     }

//     async loadSavedJobsIds() {
//         if (!this.user) return;
        
//         try {
//             const response = await fetch('/api/saved-jobs', {
//                 headers: {
//                     'Authorization': `Bearer ${localStorage.getItem('authToken')}`
//                 }
//             });
            
//             if (response.ok) {
//                 const data = await response.json();
//                 this.savedJobs = new Set(data.saved_jobs?.map(savedJob => savedJob.job_id) || []);
//             }
//         } catch (error) {
//             console.error('Error loading saved jobs:', error);
//         }
//     }

//     async loadJobs() {
//         if (this.isLoading) return;
        
//         this.isLoading = true;
//         this.showLoading();

//         try {
//             const params = this.buildSearchParams();
//             const response = await fetch(`/api/jobs?${params}`, {
//                 headers: this.getAuthHeaders()
//             });

//             if (!response.ok) {
//                 throw new Error(`HTTP ${response.status}: ${response.statusText}`);
//             }

//             const data = await response.json();
            
//             if (data.success) {
//                 this.totalJobs = data.pagination?.total || 0;
//                 this.renderJobs(data.jobs || []);
//                 this.renderPagination(data.pagination);
//                 this.renderSearchInfo(data);
//             } else {
//                 throw new Error(data.message || 'Failed to load jobs');
//             }
//         } catch (error) {
//             console.error('Error loading jobs:', error);
//             this.showError('Failed to load jobs. Please try again.', error.message);
//         } finally {
//             this.isLoading = false;
//             this.hideLoading();
//         }
//     }

//     buildSearchParams() {
//         const params = new URLSearchParams();
        
//         // Basic pagination
//         params.append('page', this.currentPage);
//         params.append('limit', this.jobsPerPage);
        
//         // Search and filters
//         const search = document.getElementById('job-search')?.value?.trim();
//         if (search) params.append('search', search);
        
//         const location = document.getElementById('location-filter')?.value;
//         if (location) params.append('location', location);
        
//         const salary = document.getElementById('salary-filter')?.value;
//         if (salary) params.append('salary', salary);
        
//         // User location for local search
//         if (this.user?.location) {
//             params.append('user_location', this.user.location);
//         }
        
//         // Additional filters from currentFilters
//         Object.entries(this.currentFilters).forEach(([key, value]) => {
//             if (value) params.append(key, value);
//         });
        
//         return params.toString();
//     }

//     renderJobs(jobs) {
//         const container = document.getElementById('job-listings');
//         if (!container) return;

//         if (jobs.length === 0) {
//             container.innerHTML = this.renderNoJobsMessage();
//             return;
//         }

//         container.innerHTML = jobs.map(job => this.renderJobCard(job)).join('');
        
//         // Bind save/unsave events after rendering
//         this.bindJobCardEvents();
//     }

//     renderJobCard(job) {
//         const isSaved = this.savedJobs.has(job.id);
//         const saveButtonText = isSaved ? '💾 Saved' : '💾 Save';
//         const saveButtonClass = isSaved ? 'saved' : '';
//         const saveButtonTitle = isSaved ? 'Remove from saved jobs' : 'Save this job';

//         return `
//             <div class="job-card" data-job-id="${job.id}">
//                 <div class="job-card-header">
//                     <div class="job-title-section">
//                         <h3 class="job-title">${this.escapeHtml(job.title)}</h3>
//                         <div class="job-company">${this.escapeHtml(job.company)}</div>
//                     </div>
//                     <div class="job-actions">
//                         ${this.user ? `
//                             <button 
//                                 class="save-job-btn ${saveButtonClass}" 
//                                 data-job-id="${job.id}"
//                                 title="${saveButtonTitle}"
//                                 ${this.isLoading ? 'disabled' : ''}
//                             >
//                                 ${saveButtonText}
//                             </button>
//                         ` : ''}
//                         <button class="view-job-btn" data-job-id="${job.id}">
//                             👁️ View Details
//                         </button>
//                     </div>
//                 </div>
                
//                 <div class="job-meta">
//                     <span class="job-location">📍 ${this.escapeHtml(job.location || 'Location not specified')}</span>
//                     <span class="job-type">${this.escapeHtml(job.job_type || 'Full-time')}</span>
//                     ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
//                     ${job.salary_range ? `<span class="salary-range">💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
//                 </div>
                
//                 <div class="job-description">
//                     ${this.truncateText(job.description || '', 150)}
//                 </div>
                
//                 ${job.skills && job.skills.length > 0 ? `
//                     <div class="job-skills">
//                         ${job.skills.slice(0, 5).map(skill => 
//                             `<span class="skill-tag">${this.escapeHtml(skill)}</span>`
//                         ).join('')}
//                         ${job.skills.length > 5 ? `<span class="skill-more">+${job.skills.length - 5} more</span>` : ''}
//                     </div>
//                 ` : ''}
                
//                 <div class="job-footer">
//                     <div class="job-posted-info">
//                         <span class="posted-date">📅 ${job.days_since_posted || 'Recently'}</span>
//                         ${job.is_alumni_posted ? '<span class="alumni-badge">🎓 Alumni Posted</span>' : ''}
//                         ${job.featured ? '<span class="featured-badge">⭐ Featured</span>' : ''}
//                         ${job.urgency_level === 'urgent' ? '<span class="urgent-badge">🔥 Urgent</span>' : ''}
//                         ${job.is_local ? '<span class="local-badge">📍 Near You</span>' : ''}
//                     </div>
                    
//                     <div class="job-stats">
//                         <span class="view-count" title="Views">👁️ ${job.view_count || 0}</span>
//                         ${job.application_count ? `<span class="application-count" title="Applications">📝 ${job.application_count}</span>` : ''}
//                     </div>
//                 </div>
//             </div>
//         `;
//     }

//     bindJobCardEvents() {
//         // Save/Unsave job events
//         document.querySelectorAll('.save-job-btn').forEach(btn => {
//             btn.addEventListener('click', async (e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
                
//                 const jobId = parseInt(btn.dataset.jobId);
//                 const isSaved = this.savedJobs.has(jobId);
                
//                 if (isSaved) {
//                     await this.unsaveJob(jobId, btn);
//                 } else {
//                     await this.saveJob(jobId, btn);
//                 }
//             });
//         });

//         // View job details events
//         document.querySelectorAll('.view-job-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 e.preventDefault();
//                 const jobId = parseInt(btn.dataset.jobId);
//                 this.viewJobDetails(jobId);
//             });
//         });

//         // Make entire job card clickable for details
//         document.querySelectorAll('.job-card').forEach(card => {
//             card.addEventListener('click', (e) => {
//                 // Don't trigger if clicking on buttons
//                 if (e.target.closest('button')) return;
                
//                 const jobId = parseInt(card.dataset.jobId);
//                 this.viewJobDetails(jobId);
//             });
//         });
//     }

//     async saveJob(jobId, buttonElement) {
//         if (!this.user) {
//             this.showNotification('Please login to save jobs', 'warning');
//             return;
//         }

//         try {
//             buttonElement.disabled = true;
//             buttonElement.innerHTML = '⏳ Saving...';

//             const response = await fetch(`/api/jobs/${jobId}/save`, {
//                 method: 'POST',
//                 headers: {
//                     ...this.getAuthHeaders(),
//                     'Content-Type': 'application/json'
//                 },
//                 body: JSON.stringify({
//                     notes: '' // Could be enhanced to allow user notes
//                 })
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.savedJobs.add(jobId);
//                 buttonElement.innerHTML = '💾 Saved';
//                 buttonElement.classList.add('saved');
//                 buttonElement.title = 'Remove from saved jobs';
                
//                 this.showNotification('Job saved successfully!', 'success');
//                 this.updateSavedJobsCount();
//             } else {
//                 throw new Error(data.message || 'Failed to save job');
//             }
//         } catch (error) {
//             console.error('Error saving job:', error);
//             this.showNotification('Failed to save job: ' + error.message, 'error');
//         } finally {
//             buttonElement.disabled = false;
//             if (!this.savedJobs.has(jobId)) {
//                 buttonElement.innerHTML = '💾 Save';
//             }
//         }
//     }

//     async unsaveJob(jobId, buttonElement) {
//         try {
//             buttonElement.disabled = true;
//             buttonElement.innerHTML = '⏳ Removing...';

//             const response = await fetch(`/api/jobs/${jobId}/unsave`, {
//                 method: 'DELETE',
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.savedJobs.delete(jobId);
//                 buttonElement.innerHTML = '💾 Save';
//                 buttonElement.classList.remove('saved');
//                 buttonElement.title = 'Save this job';
                
//                 this.showNotification('Job removed from saved jobs', 'success');
//                 this.updateSavedJobsCount();
//             } else {
//                 throw new Error(data.message || 'Failed to unsave job');
//             }
//         } catch (error) {
//             console.error('Error unsaving job:', error);
//             this.showNotification('Failed to remove job: ' + error.message, 'error');
//         } finally {
//             buttonElement.disabled = false;
//             if (this.savedJobs.has(jobId)) {
//                 buttonElement.innerHTML = '💾 Saved';
//             }
//         }
//     }

//     async viewJobDetails(jobId) {
//         try {
//             const response = await fetch(`/api/jobs/${jobId}`, {
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.showJobDetailsModal(data.job);
//             } else {
//                 throw new Error(data.message || 'Failed to load job details');
//             }
//         } catch (error) {
//             console.error('Error loading job details:', error);
//             this.showNotification('Failed to load job details: ' + error.message, 'error');
//         }
//     }

//     showJobDetailsModal(job) {
//         const modalHtml = `
//             <div class="job-details-modal" id="job-details-modal">
//                 <div class="modal-content job-details-content">
//                     <div class="modal-header">
//                         <h2>${this.escapeHtml(job.title)}</h2>
//                         <button class="modal-close" onclick="document.getElementById('job-details-modal').remove()">×</button>
//                     </div>
                    
//                     <div class="job-details-body">
//                         <div class="job-company-info">
//                             <h3>🏢 ${this.escapeHtml(job.company)}</h3>
//                             <div class="job-meta-detailed">
//                                 <span>📍 ${this.escapeHtml(job.location)}</span>
//                                 <span>💼 ${this.escapeHtml(job.job_type)}</span>
//                                 ${job.is_remote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
//                                 ${job.salary_range ? `<span>💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
//                             </div>
//                         </div>
                        
//                         <div class="job-description-full">
//                             <h4>📋 Job Description</h4>
//                             <div class="description-content">${this.formatDescription(job.description)}</div>
//                         </div>
                        
//                         ${job.skills && job.skills.length > 0 ? `
//                             <div class="job-skills-full">
//                                 <h4>🛠️ Required Skills</h4>
//                                 <div class="skills-container">
//                                     ${job.skills.map(skill => `<span class="skill-tag">${this.escapeHtml(skill)}</span>`).join('')}
//                                 </div>
//                             </div>
//                         ` : ''}
                        
//                         ${job.experience_required ? `
//                             <div class="job-experience">
//                                 <h4>📊 Experience Required</h4>
//                                 <p>${this.escapeHtml(job.experience_required)}</p>
//                             </div>
//                         ` : ''}
                        
//                         <div class="job-additional-info">
//                             <div class="info-grid">
//                                 <div class="info-item">
//                                     <strong>Posted:</strong> ${job.days_since_posted || 'Recently'}
//                                 </div>
//                                 <div class="info-item">
//                                     <strong>Views:</strong> ${job.view_count || 0}
//                                 </div>
//                                 ${job.application_count ? `
//                                     <div class="info-item">
//                                         <strong>Applications:</strong> ${job.application_count}
//                                     </div>
//                                 ` : ''}
//                                 ${job.is_alumni_posted ? `
//                                     <div class="info-item">
//                                         <strong>Posted by:</strong> Alumni ${job.posted_by_name} (${job.posted_by_batch})
//                                     </div>
//                                 ` : ''}
//                             </div>
//                         </div>
//                     </div>
                    
//                     <div class="job-details-actions">
//                         ${this.user ? `
//                             <button 
//                                 class="save-job-btn ${this.savedJobs.has(job.id) ? 'saved' : ''}" 
//                                 onclick="jobPortal.${this.savedJobs.has(job.id) ? 'unsaveJob' : 'saveJob'}(${job.id}, this)"
//                             >
//                                 ${this.savedJobs.has(job.id) ? '💾 Saved' : '💾 Save Job'}
//                             </button>
//                             <button class="apply-job-btn" onclick="jobPortal.applyForJob(${job.id})">
//                                 📝 Apply Now
//                             </button>
//                         ` : `
//                             <button class="login-required-btn" onclick="showLoginModal()">
//                                 Login to Save & Apply
//                             </button>
//                         `}
//                         <button class="share-job-btn" onclick="jobPortal.shareJob(${job.id})">
//                             📤 Share
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         `;

//         // Remove existing modal if any
//         const existingModal = document.getElementById('job-details-modal');
//         if (existingModal) existingModal.remove();

//         // Add modal to body
//         document.body.insertAdjacentHTML('beforeend', modalHtml);
        
//         // Add modal styles if not present
//         this.addJobModalStyles();
//     }

//     applyForJob(jobId) {
//         // This would integrate with your application system
//         this.showNotification('Application feature coming soon!', 'info');
//     }

//     shareJob(jobId) {
//         const url = `${window.location.origin}/?job=${jobId}`;
        
//         if (navigator.share) {
//             navigator.share({
//                 title: 'Job Opportunity',
//                 url: url
//             });
//         } else {
//             // Fallback to clipboard
//             navigator.clipboard.writeText(url).then(() => {
//                 this.showNotification('Job link copied to clipboard!', 'success');
//             }).catch(() => {
//                 this.showNotification('Unable to copy link', 'error');
//             });
//         }
//     }

//     async showSavedJobs() {
//         if (!this.user) {
//             this.showNotification('Please login to view saved jobs', 'warning');
//             return;
//         }

//         try {
//             this.showLoading();
            
//             const response = await fetch('/api/saved-jobs', {
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.showSavedJobsModal(data.saved_jobs || []);
//             } else {
//                 throw new Error(data.message || 'Failed to load saved jobs');
//             }
//         } catch (error) {
//             console.error('Error loading saved jobs:', error);
//             this.showNotification('Failed to load saved jobs: ' + error.message, 'error');
//         } finally {
//             this.hideLoading();
//         }
//     }

//     showSavedJobsModal(savedJobs) {
//         const modalHtml = `
//             <div class="saved-jobs-modal" id="saved-jobs-modal">
//                 <div class="modal-content saved-jobs-content">
//                     <div class="modal-header">
//                         <h2>💾 Your Saved Jobs (${savedJobs.length})</h2>
//                         <button class="modal-close" onclick="document.getElementById('saved-jobs-modal').remove()">×</button>
//                     </div>
                    
//                     <div class="saved-jobs-body">
//                         ${savedJobs.length === 0 ? `
//                             <div class="no-saved-jobs">
//                                 <div class="empty-state">
//                                     <div class="empty-icon">💾</div>
//                                     <h3>No Saved Jobs Yet</h3>
//                                     <p>Start saving jobs you're interested in to view them here later.</p>
//                                     <button onclick="document.getElementById('saved-jobs-modal').remove()" class="btn-primary">
//                                         Browse Jobs
//                                     </button>
//                                 </div>
//                             </div>
//                         ` : `
//                             <div class="saved-jobs-list">
//                                 ${savedJobs.map(savedJob => this.renderSavedJobItem(savedJob)).join('')}
//                             </div>
//                         `}
//                     </div>
//                 </div>
//             </div>
//         `;

//         // Remove existing modal if any
//         const existingModal = document.getElementById('saved-jobs-modal');
//         if (existingModal) existingModal.remove();

//         // Add modal to body
//         document.body.insertAdjacentHTML('beforeend', modalHtml);
        
//         // Add modal styles
//         this.addSavedJobsModalStyles();
//     }

//     renderSavedJobItem(savedJob) {
//         const job = savedJob.job;
//         if (!job) return '';

//         return `
//             <div class="saved-job-item" data-job-id="${job.id}">
//                 <div class="saved-job-header">
//                     <div class="job-title-section">
//                         <h4 class="job-title">${this.escapeHtml(job.title)}</h4>
//                         <div class="job-company">${this.escapeHtml(job.company)}</div>
//                     </div>
//                     <div class="saved-job-actions">
//                         <button class="view-btn" onclick="jobPortal.viewJobDetails(${job.id})">
//                             👁️ View
//                         </button>
//                         <button class="unsave-btn" onclick="jobPortal.unsaveJobFromModal(${job.id})">
//                             🗑️ Remove
//                         </button>
//                     </div>
//                 </div>
                
//                 <div class="job-meta">
//                     <span>📍 ${this.escapeHtml(job.location)}</span>
//                     <span>💼 ${job.job_type}</span>
//                     ${job.salary_range ? `<span>💰 ${this.escapeHtml(job.salary_range)}</span>` : ''}
//                 </div>
                
//                 <div class="saved-info">
//                     <small>Saved ${savedJob.days_since_saved || 'recently'}</small>
//                     ${savedJob.notes ? `
//                         <div class="saved-notes">
//                             <strong>Notes:</strong> ${this.escapeHtml(savedJob.notes)}
//                         </div>
//                     ` : ''}
//                 </div>
//             </div>
//         `;
//     }

//     async unsaveJobFromModal(jobId) {
//         try {
//             const response = await fetch(`/api/jobs/${jobId}/unsave`, {
//                 method: 'DELETE',
//                 headers: this.getAuthHeaders()
//             });

//             const data = await response.json();

//             if (response.ok && data.success) {
//                 this.savedJobs.delete(jobId);
                
//                 // Remove from modal
//                 const jobElement = document.querySelector(`[data-job-id="${jobId}"]`);
//                 if (jobElement) {
//                     jobElement.remove();
//                 }
                
//                 // Update counter
//                 const modal = document.getElementById('saved-jobs-modal');
//                 const header = modal?.querySelector('h2');
//                 if (header) {
//                     header.textContent = `💾 Your Saved Jobs (${this.savedJobs.size})`;
//                 }
                
//                 // Update main page if job is visible
//                 const mainJobCard = document.querySelector(`.job-card[data-job-id="${jobId}"] .save-job-btn`);
//                 if (mainJobCard) {
//                     mainJobCard.innerHTML = '💾 Save';
//                     mainJobCard.classList.remove('saved');
//                 }
                
//                 this.showNotification('Job removed from saved jobs', 'success');
//                 this.updateSavedJobsCount();
                
//                 // Show empty state if no more saved jobs
//                 if (this.savedJobs.size === 0) {
//                     const bodyElement = modal?.querySelector('.saved-jobs-body');
//                     if (bodyElement) {
//                         bodyElement.innerHTML = `
//                             <div class="no-saved-jobs">
//                                 <div class="empty-state">
//                                     <div class="empty-icon">💾</div>
//                                     <h3>No Saved Jobs Yet</h3>
//                                     <p>Start saving jobs you're interested in to view them here later.</p>
//                                     <button onclick="document.getElementById('saved-jobs-modal').remove()" class="btn-primary">
//                                         Browse Jobs
//                                     </button>
//                                 </div>
//                             </div>
//                         `;
//                     }
//                 }
//             } else {
//                 throw new Error(data.message || 'Failed to unsave job');
//             }
//         } catch (error) {
//             console.error('Error unsaving job:', error);
//             this.showNotification('Failed to remove job: ' + error.message, 'error');
//         }
//     }

//     // Quick filter functionality
//     applyQuickFilter(filterType) {
//         this.currentFilters = {}; // Reset filters
//         this.currentPage = 1;
        
//         const locationFilter = document.getElementById('location-filter');
//         const searchInput = document.getElementById('job-search');
        
//         switch (filterType) {
//             case 'local':
//                 if (locationFilter) locationFilter.value = 'local';
//                 break;
//             case 'remote':
//                 if (locationFilter) locationFilter.value = 'remote';
//                 break;
//             case 'alumni':
//                 this.currentFilters.alumni_only = 'true';
//                 break;
//             case 'recent':
//                 this.currentFilters.posted_within = '7';
//                 break;
//             case 'tech':
//                 if (searchInput) searchInput.value = 'technology software developer';
//                 break;
//             case 'finance':
//                 if (searchInput) searchInput.value = 'finance analyst banking';
//                 break;
//             case 'healthcare':
//                 if (searchInput) searchInput.value = 'healthcare medical nurse doctor';
//                 break;
//         }
        
//         this.loadJobs();
//     }

//     // Search functionality
//     searchJobs() {
//         this.currentPage = 1;
//         this.loadJobs();
//     }

//     clearJobSearch() {
//         const searchInput = document.getElementById('job-search');
//         const locationFilter = document.getElementById('location-filter');
//         const salaryFilter = document.getElementById('salary-filter');
        
//         if (searchInput) searchInput.value = '';
//         if (locationFilter) locationFilter.value = '';
//         if (salaryFilter) salaryFilter.value = '';
        
//         this.currentFilters = {};
//         this.currentPage = 1;
//         this.loadJobs();
//     }

//     // Pagination
//     renderPagination(pagination) {
//         const container = document.getElementById('job-pagination');
//         if (!container || !pagination) return;

//         if (pagination.pages <= 1) {
//             container.style.display = 'none';
//             return;
//         }

//         container.style.display = 'flex';
        
//         let html = '';
        
//         // Previous button
//         if (pagination.has_prev) {
//             html += `<button onclick="jobPortal.goToPage(${pagination.page - 1})" class="pagination-btn">← Previous</button>`;
//         }
        
//         // Page numbers
//         const startPage = Math.max(1, pagination.page - 2);
//         const endPage = Math.min(pagination.pages, pagination.page + 2);
        
//         if (startPage > 1) {
//             html += `<button onclick="jobPortal.goToPage(1)" class="pagination-btn">1</button>`;
//             if (startPage > 2) html += `<span class="pagination-ellipsis">...</span>`;
//         }
        
//         for (let i = startPage; i <= endPage; i++) {
//             const isActive = i === pagination.page;
//             html += `<button onclick="jobPortal.goToPage(${i})" class="pagination-btn ${isActive ? 'active' : ''}">${i}</button>`;
//         }
        
//         if (endPage < pagination.pages) {
//             if (endPage < pagination.pages - 1) html += `<span class="pagination-ellipsis">...</span>`;
//             html += `<button onclick="jobPortal.goToPage(${pagination.pages})" class="pagination-btn">${pagination.pages}</button>`;
//         }
        
//         // Next button
//         if (pagination.has_next) {
//             html += `<button onclick="jobPortal.goToPage(${pagination.page + 1})" class="pagination-btn">Next →</button>`;
//         }
        
//         container.innerHTML = html;
//     }

//     goToPage(page) {
//         this.currentPage = page;
//         this.loadJobs();
        
//         // Scroll to top of jobs section
//         const jobsSection = document.getElementById('job-listings');
//         if (jobsSection) {
//             jobsSection.scrollIntoView({ behavior: 'smooth' });
//         }
//     }

//     // Search info display
//     renderSearchInfo(data) {
//         const container = document.getElementById('job-search-info');
//         if (!container) return;

//         const { pagination, statistics, filters_applied } = data;
        
//         let html = `
//             <div class="search-results-info">
//                 <div class="results-count">
//                     Showing ${((pagination.page - 1) * pagination.per_page) + 1} - ${Math.min(pagination.page * pagination.per_page, pagination.total)} 
//                     of ${pagination.total} jobs
//                 </div>
//         `;
        
//         if (statistics) {
//             html += `
//                 <div class="results-stats">
//                     ${statistics.local_jobs ? `<span class="stat-item">📍 ${statistics.local_jobs} near you</span>` : ''}
//                     ${statistics.remote_jobs ? `<span class="stat-item">🌐 ${statistics.remote_jobs} remote</span>` : ''}
//                     ${statistics.alumni_jobs ? `<span class="stat-item">🎓 ${statistics.alumni_jobs} by alumni</span>` : ''}
//                     ${this.user && statistics.saved_jobs ? `<span class="stat-item">💾 ${statistics.saved_jobs} saved</span>` : ''}
//                 </div>
//             `;
//         }
        
//         // Show active filters
//         const activeFilters = [];
//         if (filters_applied.search) activeFilters.push(`Search: "${filters_applied.search}"`);
//         if (filters_applied.location) activeFilters.push(`Location: ${filters_applied.location}`);
//         if (filters_applied.salary) activeFilters.push(`Salary: ${filters_applied.salary}`);
        
//         if (activeFilters.length > 0) {
//             html += `
//                 <div class="active-filters">
//                     <span class="filters-label">Filters:</span>
//                     ${activeFilters.map(filter => `<span class="filter-tag">${filter}</span>`).join('')}
//                     <button onclick="jobPortal.clearJobSearch()" class="clear-filters-btn">Clear All</button>
//                 </div>
//             `;
//         }
        
//         html += `</div>`;
//         container.innerHTML = html;
//     }

//     // Utility methods
//     renderNoJobsMessage() {
//         return `
//             <div class="no-jobs-message">
//                 <div class="empty-state">
//                     <div class="empty-icon">🔍</div>
//                     <h3>No Jobs Found</h3>
//                     <p>We couldn't find any jobs matching your criteria. Try adjusting your search filters.</p>
//                     <div class="empty-state-actions">
//                         <button onclick="jobPortal.clearJobSearch()" class="btn-primary">Clear Filters</button>
//                         <button onclick="showPostJobModal()" class="btn-secondary">Post a Job</button>
//                     </div>
//                 </div>
//             </div>
//         `;
//     }

//     updateSavedJobsCount() {
//         // Update saved jobs counter in dashboard or navigation
//         const counters = document.querySelectorAll('.saved-jobs-count');
//         counters.forEach(counter => {
//             counter.textContent = this.savedJobs.size;
//         });
//     }

//     showLoading() {
//         const container = document.getElementById('job-listings');
//         if (container) {
//             container.innerHTML = `
//                 <div class="loading-state">
//                     <div class="loading-spinner"></div>
//                     <p>Loading jobs...</p>
//                 </div>
//             `;
//         }
//     }

//     hideLoading() {
//         // Loading state will be replaced by renderJobs()
//     }

//     showError(message, details = '') {
//         const container = document.getElementById('job-listings');
//         if (container) {
//             container.innerHTML = `
//                 <div class="error-state">
//                     <div class="error-icon">⚠️</div>
//                     <h3>Error Loading Jobs</h3>
//                     <p>${this.escapeHtml(message)}</p>
//                     ${details ? `<details><summary>Technical Details</summary><p>${this.escapeHtml(details)}</p></details>` : ''}
//                     <button onclick="jobPortal.loadJobs()" class="btn-primary">Try Again</button>
//                 </div>
//             `;
//         }
//     }

//     showNotification(message, type = 'info') {
//         // Create notification element
//         const notification = document.createElement('div');
//         notification.className = `notification notification-${type}`;
//         notification.innerHTML = `
//             <div class="notification-content">
//                 <span class="notification-message">${this.escapeHtml(message)}</span>
//                 <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
//             </div>
//         `;

//         // Add to page
//         document.body.appendChild(notification);

//         // Auto remove after 5 seconds
//         setTimeout(() => {
//             if (notification.parentNode) {
//                 notification.remove();
//             }
//         }, 5000);
//     }

//     getAuthHeaders() {
//         const headers = {
//             'Content-Type': 'application/json'
//         };
        
//         const token = localStorage.getItem('authToken');
//         if (token) {
//             headers['Authorization'] = `Bearer ${token}`;
//         }
        
//         return headers;
//     }

//     escapeHtml(text) {
//         if (!text) return '';
//         const div = document.createElement('div');
//         div.textContent = text;
//         return div.innerHTML;
//     }

//     truncateText(text, maxLength = 150) {
//         if (!text || text.length <= maxLength) return this.escapeHtml(text);
//         return this.escapeHtml(text.substring(0, maxLength)) + '...';
//     }

//     formatDescription(description) {
//         if (!description) return '';
        
//         // Basic formatting: convert newlines to <br> and maintain paragraphs
//         return this.escapeHtml(description)
//             .replace(/\n\n+/g, '</p><p>')
//             .replace(/\n/g, '<br>')
//             .replace(/^/, '<p>')
//             .replace(/$/, '</p>');
//     }

//     debounce(func, wait) {
//         let timeout;
//         return function executedFunction(...args) {
//             const later = () => {
//                 clearTimeout(timeout);
//                 func(...args);
//             };
//             clearTimeout(timeout);
//             timeout = setTimeout(later, wait);
//         };
//     }

//     // Add required CSS for modals and components
//     addJobModalStyles() {
//         if (document.getElementById('job-modal-styles')) return;
        
//         const styles = `
//             <style id="job-modal-styles">
//                 .job-details-modal {
//                     position: fixed;
//                     top: 0;
//                     left: 0;
//                     width: 100%;
//                     height: 100%;
//                     background: rgba(0, 0, 0, 0.5);
//                     display: flex;
//                     justify-content: center;
//                     align-items: center;
//                     z-index: 1000;
//                 }
                
//                 .job-details-content {
//                     background: white;
//                     border-radius: 12px;
//                     max-width: 800px;
//                     max-height: 90vh;
//                     overflow-y: auto;
//                     margin: 20px;
//                     box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
//                 }
                
//                 .job-details-body {
//                     padding: 20px;
//                 }
                
//                 .job-company-info h3 {
//                     margin: 0 0 10px 0;
//                     color: #2c3e50;
//                 }
                
//                 .job-meta-detailed {
//                     display: flex;
//                     flex-wrap: wrap;
//                     gap: 15px;
//                     margin-bottom: 20px;
//                     padding: 15px;
//                     background: #f8fafc;
//                     border-radius: 8px;
//                 }
                
//                 .job-meta-detailed span {
//                     background: white;
//                     padding: 6px 12px;
//                     border-radius: 6px;
//                     font-size: 0.9rem;
//                     border: 1px solid #e1e5e9;
//                 }
                
//                 .description-content {
//                     line-height: 1.6;
//                     color: #4a5568;
//                     margin-top: 10px;
//                 }
                
//                 .skills-container {
//                     display: flex;
//                     flex-wrap: wrap;
//                     gap: 8px;
//                     margin-top: 10px;
//                 }
                
//                 .info-grid {
//                     display: grid;
//                     grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
//                     gap: 15px;
//                     margin-top: 10px;
//                 }
                
//                 .info-item {
//                     padding: 10px;
//                     background: #f8fafc;
//                     border-radius: 6px;
//                 }
                
//                 .job-details-actions {
//                     display: flex;
//                     gap: 10px;
//                     padding: 20px;
//                     border-top: 1px solid #e1e5e9;
//                     background: #f8fafc;
//                 }
                
//                 .job-details-actions button {
//                     padding: 10px 20px;
//                     border: none;
//                     border-radius: 6px;
//                     cursor: pointer;
//                     font-weight: 500;
//                     transition: all 0.2s;
//                 }
                
//                 .apply-job-btn {
//                     background: #4caf50;
//                     color: white;
//                 }
                
//                 .apply-job-btn:hover {
//                     background: #45a049;
//                 }
                
//                 .share-job-btn {
//                     background: #2196f3;
//                     color: white;
//                 }
                
//                 .share-job-btn:hover {
//                     background: #1976d2;
//                 }
                
//                 .login-required-btn {
//                     background: #ff9800;
//                     color: white;
//                 }
                
//                 .login-required-btn:hover {
//                     background: #f57c00;
//                 }
//             </style>
//         `;
        
//         document.head.insertAdjacentHTML('beforeend', styles);
//     }

//     addSavedJobsModalStyles() {
//         if (document.getElementById('saved-jobs-modal-styles')) return;
        
//         const styles = `
//             <style id="saved-jobs-modal-styles">
//                 .saved-jobs-modal {
//                     position: fixed;
//                     top: 0;
//                     left: 0;
//                     width: 100%;
//                     height: 100%;
//                     background: rgba(0, 0, 0, 0.5);
//                     display: flex;
//                     justify-content: center;
//                     align-items: center;
//                     z-index: 1000;
//                 }
                
//                 .saved-jobs-content {
//                     background: white;
//                     border-radius: 12px;
//                     max-width: 900px;
//                     max-height: 90vh;
//                     overflow-y: auto;
//                     margin: 20px;
//                     box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
//                 }
                
//                 .saved-jobs-body {
//                     padding: 20px;
//                 }
                
//                 .saved-jobs-list {
//                     display: flex;
//                     flex-direction: column;
//                     gap: 15px;
//                 }
                
//                 .saved-job-item {
//                     border: 1px solid #e1e5e9;
//                     border-radius: 8px;
//                     padding: 15px;
//                     background: #fafbfc;
//                 }
                
//                 .saved-job-header {
//                     display: flex;
//                     justify-content: space-between;
//                     align-items: flex-start;
//                     margin-bottom: 10px;
//                 }
                
//                 .saved-job-actions {
//                     display: flex;
//                     gap: 8px;
//                 }
                
//                 .saved-job-actions button {
//                     padding: 6px 12px;
//                     border: 1px solid #ddd;
//                     border-radius: 4px;
//                     background: white;
//                     cursor: pointer;
//                     font-size: 0.9rem;
//                 }
                
//                 .view-btn:hover {
//                     background: #e3f2fd;
//                     border-color: #1976d2;
//                 }
                
//                 .unsave-btn:hover {
//                     background: #ffebee;
//                     border-color: #d32f2f;
//                 }
                
//                 .saved-info {
//                     margin-top: 10px;
//                     padding-top: 10px;
//                     border-top: 1px solid #e1e5e9;
//                 }
                
//                 .saved-notes {
//                     margin-top: 8px;
//                     padding: 8px;
//                     background: #fff3e0;
//                     border-radius: 4px;
//                     border-left: 3px solid #ff9800;
//                 }
                
//                 .no-saved-jobs {
//                     text-align: center;
//                     padding: 40px 20px;
//                 }
                
//                 .empty-state {
//                     max-width: 300px;
//                     margin: 0 auto;
//                 }
                
//                 .empty-icon {
//                     font-size: 3rem;
//                     margin-bottom: 15px;
//                 }
                
//                 .empty-state h3 {
//                     margin: 0 0 10px 0;
//                     color: #2c3e50;
//                 }
                
//                 .empty-state p {
//                     color: #7f8c8d;
//                     margin-bottom: 20px;
//                 }
                
//                 .btn-primary {
//                     background: #4fc3f7;
//                     color: white;
//                     border: none;
//                     padding: 10px 20px;
//                     border-radius: 6px;
//                     cursor: pointer;
//                     font-weight: 500;
//                 }
                
//                 .btn-primary:hover {
//                     background: #29b6f6;
//                 }
//             </style>
//         `;
        
//         document.head.insertAdjacentHTML('beforeend', styles);
//     }
// }

// // Enhanced notification styles
// const notificationStyles = `
//     <style id="notification-styles">
//         .notification {
//             position: fixed;
//             top: 20px;
//             right: 20px;
//             min-width: 300px;
//             max-width: 500px;
//             padding: 15px;
//             border-radius: 8px;
//             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
//             z-index: 1001;
//             animation: slideIn 0.3s ease-out;
//         }
        
//         .notification-success {
//             background: #d4edda;
//             border-left: 4px solid #28a745;
//             color: #155724;
//         }
        
//         .notification-error {
//             background: #f8d7da;
//             border-left: 4px solid #dc3545;
//             color: #721c24;
//         }
        
//         .notification-warning {
//             background: #fff3cd;
//             border-left: 4px solid #ffc107;
//             color: #856404;
//         }
        
//         .notification-info {
//             background: #d1ecf1;
//             border-left: 4px solid #17a2b8;
//             color: #0c5460;
//         }
        
//         .notification-content {
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//         }
        
//         .notification-close {
//             background: none;
//             border: none;
//             font-size: 1.2rem;
//             cursor: pointer;
//             padding: 0 0 0 10px;
//             color: inherit;
//         }
        
//         @keyframes slideIn {
//             from {
//                 transform: translateX(100%);
//                 opacity: 0;
//             }
//             to {
//                 transform: translateX(0);
//                 opacity: 1;
//             }
//         }
//     </style>
// `;

// // Add notification styles to document
// if (!document.getElementById('notification-styles')) {
//     document.head.insertAdjacentHTML('beforeend', notificationStyles);
// }

// // Global instance and functions for backward compatibility
// let jobPortal;

// // Initialize job portal when DOM is ready
// document.addEventListener('DOMContentLoaded', function() {
//     jobPortal = new JobPortal();
    
//     // Make functions globally available for onclick handlers
//     window.jobPortal = jobPortal;
//     window.searchJobs = () => jobPortal.searchJobs();
//     window.clearJobSearch = () => jobPortal.clearJobSearch();
//     window.applyQuickFilter = (filterType) => jobPortal.applyQuickFilter(filterType);
//     window.showSavedJobs = () => jobPortal.showSavedJobs();
// });

// // Enhanced CSS for job cards and components
// const jobPortalStyles = `
//     <style id="job-portal-styles">
//         .job-listings {
//             display: grid;
//             grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
//             gap: 20px;
//             margin-top: 20px;
//         }
        
//         .job-card {
//             background: white;
//             border: 1px solid #e1e5e9;
//             border-radius: 12px;
//             padding: 20px;
//             transition: all 0.3s ease;
//             cursor: pointer;
//             position: relative;
//         }
        
//         .job-card:hover {
//             transform: translateY(-2px);
//             box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
//             border-color: #4fc3f7;
//         }
        
//         .job-card-header {
//             display: flex;
//             justify-content: space-between;
//             align-items: flex-start;
//             margin-bottom: 15px;
//         }
        
//         .job-title {
//             margin: 0 0 8px 0;
//             color: #2c3e50;
//             font-size: 1.2rem;
//             font-weight: 600;
//             line-height: 1.3;
//         }
        
//         .job-company {
//             color: #4fc3f7;
//             font-weight: 500;
//             font-size: 0.95rem;
//         }
        
//         .job-actions {
//             display: flex;
//             gap: 8px;
//             flex-shrink: 0;
//         }
        
//         .save-job-btn, .view-job-btn {
//             padding: 8px 12px;
//             border: 1px solid #ddd;
//             border-radius: 6px;
//             background: white;
//             cursor: pointer;
//             font-size: 0.85rem;
//             transition: all 0.2s;
//         }
        
//         .save-job-btn:hover {
//             background: #e3f2fd;
//             border-color: #4fc3f7;
//         }
        
//         .save-job-btn.saved {
//             background: #e8f5e8;
//             border-color: #4caf50;
//             color: #2e7d32;
//         }
        
//         .view-job-btn:hover {
//             background: #f3e5f5;
//             border-color: #9c27b0;
//         }
        
//         .job-meta {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 12px;
//             margin-bottom: 15px;
//             font-size: 0.9rem;
//             color: #666;
//         }
        
//         .job-meta span {
//             display: flex;
//             align-items: center;
//             gap: 4px;
//         }
        
//         .remote-badge, .salary-range {
//             background: #e3f2fd;
//             color: #1976d2;
//             padding: 3px 8px;
//             border-radius: 12px;
//             font-size: 0.8rem;
//         }
        
//         .job-description {
//             color: #4a5568;
//             line-height: 1.5;
//             margin-bottom: 15px;
//         }
        
//         .job-skills {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 6px;
//             margin-bottom: 15px;
//         }
        
//         .skill-tag {
//             background: #f0f4f8;
//             color: #2d3748;
//             padding: 4px 8px;
//             border-radius: 4px;
//             font-size: 0.8rem;
//             border: 1px solid #e2e8f0;
//         }
        
//         .skill-more {
//             color: #718096;
//             font-size: 0.8rem;
//             font-style: italic;
//         }
        
//         .job-footer {
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//             padding-top: 15px;
//             border-top: 1px solid #f0f0f0;
//         }
        
//         .job-posted-info {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 10px;
//             font-size: 0.85rem;
//         }
        
//         .alumni-badge {
//             background: #fff3e0;
//             color: #e65100;
//             padding: 2px 6px;
//             border-radius: 4px;
//         }
        
//         .featured-badge {
//             background: #fce4ec;
//             color: #c2185b;
//             padding: 2px 6px;
//             border-radius: 4px;
//         }
        
//         .urgent-badge {
//             background: #ffebee;
//             color: #d32f2f;
//             padding: 2px 6px;
//             border-radius: 4px;
//             animation: pulse 2s infinite;
//         }
        
//         .local-badge {
//             background: #e8f5e8;
//             color: #2e7d32;
//             padding: 2px 6px;
//             border-radius: 4px;
//         }
        
//         .job-stats {
//             display: flex;
//             gap: 12px;
//             font-size: 0.85rem;
//             color: #666;
//         }
        
//         .loading-state, .error-state {
//             text-align: center;
//             padding: 60px 20px;
//             color: #666;
//         }
        
//         .loading-spinner {
//             width: 40px;
//             height: 40px;
//             border: 4px solid #f3f3f3;
//             border-top: 4px solid #4fc3f7;
//             border-radius: 50%;
//             animation: spin 1s linear infinite;
//             margin: 0 auto 20px;
//         }
        
//         .error-icon {
//             font-size: 3rem;
//             margin-bottom: 15px;
//         }
        
//         .pagination-btn {
//             padding: 8px 12px;
//             margin: 0 2px;
//             border: 1px solid #ddd;
//             background: white;
//             cursor: pointer;
//             border-radius: 4px;
//             transition: all 0.2s;
//         }
        
//         .pagination-btn:hover {
//             background: #f5f5f5;
//         }
        
//         .pagination-btn.active {
//             background: #4fc3f7;
//             color: white;
//             border-color: #4fc3f7;
//         }
        
//         .pagination-ellipsis {
//             padding: 8px 4px;
//             color: #999;
//         }
        
//         .search-results-info {
//             background: #f8fafc;
//             padding: 15px;
//             border-radius: 8px;
//             margin-bottom: 20px;
//         }
        
//         .results-count {
//             font-weight: 500;
//             color: #2c3e50;
//             margin-bottom: 10px;
//         }
        
//         .results-stats {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 15px;
//             margin-bottom: 10px;
//         }
        
//         .stat-item {
//             background: white;
//             padding: 4px 8px;
//             border-radius: 4px;
//             font-size: 0.9rem;
//             border: 1px solid #e1e5e9;
//         }
        
//         .active-filters {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 8px;
//             align-items: center;
//         }
        
//         .filter-tag {
//             background: #e3f2fd;
//             color: #1976d2;
//             padding: 4px 8px;
//             border-radius: 4px;
//             font-size: 0.85rem;
//         }
        
//         .clear-filters-btn {
//             background: #f44336;
//             color: white;
//             border: none;
//             padding: 4px 8px;
//             border-radius: 4px;
//             cursor: pointer;
//             font-size: 0.85rem;
//         }
        
//         @keyframes spin {
//             0% { transform: rotate(0deg); }
//             100% { transform: rotate(360deg); }
//         }
        
//         @keyframes pulse {
//             0% { opacity: 1; }
//             50% { opacity: 0.7; }
//             100% { opacity: 1; }
//         }
        
//         @media (max-width: 768px) {
//             .job-listings {
//                 grid-template-columns: 1fr;
//                 gap: 15px;
//             }
            
//             .job-card-header {
//                 flex-direction: column;
//                 gap: 10px;
//             }
            
//             .job-actions {
//                 align-self: stretch;
//                 justify-content: space-between;
//             }
            
//             .job-meta {
//                 flex-direction: column;
//                 gap: 8px;
//             }
            
//             .job-footer {
//                 flex-direction: column;
//                 gap: 10px;
//                 align-items: flex-start;
//             }
//         }
//     </style>
// `;

// // Add job portal styles
// if (!document.getElementById('job-portal-styles')) {
//     document.head.insertAdjacentHTML('beforeend', jobPortalStyles);
// }





