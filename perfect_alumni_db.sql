-- -- -- Perfect Alumni Meet 2025 Database Schema
-- -- -- Clean, focused schema that matches your frontend exactly
-- -- -- Drop existing database and create fresh

-- -- -- ===============================
-- -- -- STEP 1: CLEAN START
-- -- -- ===============================

-- -- -- Drop all existing tables to start fresh
-- -- DROP DATABASE IF EXISTS vimala_db;
-- -- CREATE DATABASE vimala_db;

-- -- -- Connect to the new database
-- -- \c vimala_db;

-- -- -- ===============================
-- -- -- CORE TABLES - ESSENTIAL ONLY
-- -- -- ===============================

-- -- -- USERS TABLE - Complete user profile storage
-- -- CREATE TABLE users (
-- --     id SERIAL PRIMARY KEY,
    
-- --     -- Authentication
-- --     username VARCHAR(80) UNIQUE NOT NULL,
-- --     email VARCHAR(120) UNIQUE NOT NULL,
-- --     password_hash VARCHAR(255) NOT NULL,
    
-- --     -- Personal Information
-- --     full_name VARCHAR(100) NOT NULL,
-- --     batch_year INTEGER NOT NULL,
-- --     chapter VARCHAR(50) NOT NULL,
-- --     bio TEXT,
-- --     location VARCHAR(100),
-- --     phone VARCHAR(20),
    
-- --     -- Professional Information
-- --     position VARCHAR(100) NOT NULL,
-- --     company VARCHAR(100) NOT NULL,
-- --     industry VARCHAR(50) NOT NULL,
-- --     experience VARCHAR(20), -- '0-1', '2-5', '6-10', '10+'
    
-- --     -- Social Links
-- --     linkedin VARCHAR(200),
-- --     website VARCHAR(200),
    
-- --     -- Profile Management
-- --     profile_completeness INTEGER DEFAULT 0,
-- --     profile_picture_url VARCHAR(500),
    
-- --     -- Privacy Settings
-- --     show_phone BOOLEAN DEFAULT FALSE,
-- --     show_email BOOLEAN DEFAULT TRUE,
-- --     show_linkedin BOOLEAN DEFAULT TRUE,
-- --     profile_visibility VARCHAR(20) DEFAULT 'public', -- 'public', 'alumni_only', 'private'
    
-- --     -- Status and Verification
-- --     is_active BOOLEAN DEFAULT TRUE,
-- --     is_verified BOOLEAN DEFAULT FALSE,
-- --     email_verified BOOLEAN DEFAULT FALSE,
    
-- --     -- Timestamps
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     last_login TIMESTAMP,
    
-- --     -- Search optimization
-- --     search_vector TSVECTOR
-- -- );

-- -- -- JOBS TABLE - Complete job posting storage
-- -- CREATE TABLE jobs (
-- --     id SERIAL PRIMARY KEY,
    
-- --     -- Basic Job Information
-- --     title VARCHAR(200) NOT NULL,
-- --     company VARCHAR(100) NOT NULL,
-- --     description TEXT NOT NULL,
-- --     requirements TEXT,
-- --     responsibilities TEXT,
    
-- --     -- Location Information (structured for search)
-- --     location VARCHAR(100) NOT NULL, -- Full location string for display
-- --     city VARCHAR(50),
-- --     state VARCHAR(50),
-- --     country VARCHAR(50) DEFAULT 'India',
-- --     postal_code VARCHAR(20),
    
-- --     -- Job Details
-- --     job_type VARCHAR(50) DEFAULT 'Full-time', -- 'Full-time', 'Part-time', 'Contract', 'Internship'
-- --     employment_type VARCHAR(50), -- 'Permanent', 'Temporary', 'Freelance'
-- --     industry_sector VARCHAR(100),
    
-- --     -- Remote Work
-- --     is_remote BOOLEAN DEFAULT FALSE,
-- --     remote_type VARCHAR(30), -- 'fully-remote', 'hybrid', 'on-site'
    
-- --     -- Compensation
-- --     salary_range VARCHAR(50),
-- --     salary_min INTEGER,
-- --     salary_max INTEGER,
-- --     currency VARCHAR(10) DEFAULT 'INR',
    
-- --     -- Requirements
-- --     skills TEXT[], -- Array of skills as text array for easier handling
-- --     experience_required VARCHAR(50),
-- --     education_required VARCHAR(100),
    
-- --     -- Posting Information
-- --     posted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
-- --     posted_by_name VARCHAR(100),
-- --     posted_by_batch INTEGER,
-- --     posted_by_contact VARCHAR(200),
    
-- --     -- Application Process
-- --     application_url VARCHAR(500),
-- --     application_email VARCHAR(200),
-- --     application_instructions TEXT,
    
-- --     -- Job Metrics
-- --     view_count INTEGER DEFAULT 0,
-- --     application_count INTEGER DEFAULT 0,
-- --     save_count INTEGER DEFAULT 0,
    
-- --     -- Job Status
-- --     is_active BOOLEAN DEFAULT TRUE,
-- --     status VARCHAR(20) DEFAULT 'open', -- 'open', 'closed', 'paused', 'filled'
-- --     featured BOOLEAN DEFAULT FALSE,
-- --     urgency_level VARCHAR(20) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
    
-- --     -- Dates
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 days'),
-- --     filled_at TIMESTAMP,
    
-- --     -- SEO
-- --     slug VARCHAR(300) UNIQUE,
    
-- --     -- Search optimization
-- --     search_vector TSVECTOR
-- -- );

-- -- -- SAVED_JOBS TABLE - User job bookmarks
-- -- CREATE TABLE saved_jobs (
-- --     id SERIAL PRIMARY KEY,
-- --     user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
-- --     job_id INTEGER REFERENCES jobs(id) ON DELETE CASCADE,
    
-- --     -- Save Details
-- --     saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     notes TEXT, -- User's personal notes
-- --     priority INTEGER DEFAULT 0, -- User priority (0-5)
    
-- --     -- Application Tracking
-- --     applied BOOLEAN DEFAULT FALSE,
-- --     applied_at TIMESTAMP,
-- --     application_status VARCHAR(50), -- 'pending', 'reviewed', 'interviewed', 'rejected', 'accepted'
    
-- --     -- Reminders
-- --     reminder_set BOOLEAN DEFAULT FALSE,
-- --     reminder_date TIMESTAMP,
-- --     follow_up_date DATE,
    
-- --     -- Unique constraint
-- --     UNIQUE(user_id, job_id)
-- -- );

-- -- -- BUSINESSES TABLE - Alumni business directory
-- -- CREATE TABLE businesses (
-- --     id SERIAL PRIMARY KEY,
    
-- --     -- Basic Information
-- --     name VARCHAR(200) NOT NULL,
-- --     description TEXT,
-- --     tagline VARCHAR(500),
    
-- --     -- Business Classification
-- --     industry VARCHAR(100),
-- --     business_type VARCHAR(50), -- 'startup', 'small_business', 'corporation'
-- --     size VARCHAR(50), -- '1-10', '11-50', '51-200', '200+'
-- --     founded_year INTEGER,
    
-- --     -- Location
-- --     location VARCHAR(100),
-- --     city VARCHAR(50),
-- --     state VARCHAR(50),
-- --     country VARCHAR(50) DEFAULT 'India',
    
-- --     -- Contact Information
-- --     website VARCHAR(200),
-- --     email VARCHAR(200),
-- --     phone VARCHAR(20),
    
-- --     -- Social Media
-- --     linkedin VARCHAR(200),
-- --     facebook VARCHAR(200),
-- --     twitter VARCHAR(200),
-- --     instagram VARCHAR(200),
    
-- --     -- Business Offerings
-- --     services TEXT[], -- Array of services
-- --     products TEXT[], -- Array of products
-- --     target_market VARCHAR(200),
    
-- --     -- Media
-- --     logo_url VARCHAR(500),
-- --     cover_image_url VARCHAR(500),
-- --     gallery_images TEXT[], -- Array of image URLs
    
-- --     -- Owner Information
-- --     owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
-- --     owner_name VARCHAR(100),
-- --     owner_batch INTEGER,
    
-- --     -- Business Metrics
-- --     view_count INTEGER DEFAULT 0,
-- --     contact_count INTEGER DEFAULT 0,
-- --     rating DECIMAL(3,2) DEFAULT 0.0,
-- --     review_count INTEGER DEFAULT 0,
    
-- --     -- Status
-- --     is_active BOOLEAN DEFAULT TRUE,
-- --     is_verified BOOLEAN DEFAULT FALSE,
-- --     verification_date TIMESTAMP,
    
-- --     -- SEO
-- --     slug VARCHAR(300) UNIQUE,
-- --     keywords TEXT[],
    
-- --     -- Timestamps
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
-- --     -- Search optimization
-- --     search_vector TSVECTOR
-- -- );

-- -- -- EVENTS TABLE - Alumni events and meetups
-- -- CREATE TABLE events (
-- --     id SERIAL PRIMARY KEY,
    
-- --     -- Basic Event Information
-- --     title VARCHAR(200) NOT NULL,
-- --     description TEXT,
-- --     agenda TEXT,
    
-- --     -- Event Classification
-- --     event_type VARCHAR(50), -- 'networking', 'workshop', 'conference', 'social'
-- --     category VARCHAR(100),
-- --     tags TEXT[], -- Event tags
    
-- --     -- Date and Time
-- --     event_date TIMESTAMP NOT NULL,
-- --     end_date TIMESTAMP,
-- --     duration_hours DECIMAL(4,2),
-- --     timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
    
-- --     -- Location
-- --     location VARCHAR(200),
-- --     venue_name VARCHAR(200),
-- --     address TEXT,
-- --     city VARCHAR(50),
-- --     state VARCHAR(50),
-- --     country VARCHAR(50) DEFAULT 'India',
    
-- --     -- Virtual Event Support
-- --     is_virtual BOOLEAN DEFAULT FALSE,
-- --     virtual_platform VARCHAR(100), -- 'zoom', 'teams', 'meet'
-- --     meeting_url VARCHAR(500),
-- --     meeting_id VARCHAR(100),
-- --     meeting_password VARCHAR(100),
    
-- --     -- Event Organization
-- --     organizer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
-- --     organizer_name VARCHAR(100),
-- --     chapter VARCHAR(50) DEFAULT 'global',
    
-- --     -- Attendance
-- --     max_attendees INTEGER,
-- --     current_attendees INTEGER DEFAULT 0,
-- --     registration_required BOOLEAN DEFAULT TRUE,
-- --     registration_deadline TIMESTAMP,
    
-- --     -- Pricing
-- --     is_paid_event BOOLEAN DEFAULT FALSE,
-- --     ticket_price DECIMAL(10,2),
-- --     currency VARCHAR(10) DEFAULT 'INR',
    
-- --     -- Event Media
-- --     image_url VARCHAR(500),
-- --     attachments TEXT[], -- Array of document URLs
    
-- --     -- Event Status
-- --     status VARCHAR(30) DEFAULT 'scheduled', -- 'draft', 'scheduled', 'ongoing', 'completed', 'cancelled'
-- --     is_active BOOLEAN DEFAULT TRUE,
-- --     is_featured BOOLEAN DEFAULT FALSE,
    
-- --     -- SEO
-- --     slug VARCHAR(300) UNIQUE,
    
-- --     -- Timestamps
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- -- );

-- -- -- LOGIN_SESSIONS TABLE - Session management
-- -- CREATE TABLE login_sessions (
-- --     id SERIAL PRIMARY KEY,
-- --     user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
-- --     -- Session Details
-- --     login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     logout_time TIMESTAMP,
-- --     ip_address VARCHAR(45),
-- --     user_agent TEXT,
-- --     device_type VARCHAR(50),
    
-- --     -- Session Status
-- --     is_active BOOLEAN DEFAULT TRUE,
-- --     expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 days')
-- -- );

-- -- -- USER_PREFERENCES TABLE - User settings
-- -- CREATE TABLE user_preferences (
-- --     id SERIAL PRIMARY KEY,
-- --     user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    
-- --     -- Notification Preferences
-- --     email_notifications BOOLEAN DEFAULT TRUE,
-- --     job_alerts BOOLEAN DEFAULT TRUE,
-- --     event_reminders BOOLEAN DEFAULT TRUE,
-- --     connection_requests BOOLEAN DEFAULT TRUE,
-- --     newsletter BOOLEAN DEFAULT TRUE,
    
-- --     -- Privacy Preferences
-- --     allow_messages_from VARCHAR(20) DEFAULT 'everyone', -- 'everyone', 'connections_only', 'nobody'
-- --     appear_in_search BOOLEAN DEFAULT TRUE,
-- --     show_recent_activity BOOLEAN DEFAULT TRUE,
    
-- --     -- Email Settings
-- --     email_frequency VARCHAR(20) DEFAULT 'immediate', -- 'immediate', 'daily', 'weekly', 'never'
    
-- --     -- Timestamps
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- -- );

-- -- -- JOB_ALERTS TABLE - Saved job search criteria
-- -- CREATE TABLE job_alerts (
-- --     id SERIAL PRIMARY KEY,
-- --     user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
-- --     -- Alert Details
-- --     name VARCHAR(200) NOT NULL,
-- --     search_keywords VARCHAR(500),
-- --     location_filter VARCHAR(100),
-- --     industry_filter VARCHAR(100),
-- --     salary_min INTEGER,
-- --     salary_max INTEGER,
-- --     job_type_filter VARCHAR(50),
-- --     remote_only BOOLEAN DEFAULT FALSE,
    
-- --     -- Alert Settings
-- --     frequency VARCHAR(20) DEFAULT 'daily', -- 'immediate', 'daily', 'weekly'
-- --     is_active BOOLEAN DEFAULT TRUE,
-- --     email_enabled BOOLEAN DEFAULT TRUE,
    
-- --     -- Tracking
-- --     last_sent TIMESTAMP,
-- --     jobs_found_count INTEGER DEFAULT 0,
    
-- --     -- Timestamps
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- -- );

-- -- -- NOTIFICATIONS TABLE - System notifications
-- -- CREATE TABLE notifications (
-- --     id SERIAL PRIMARY KEY,
-- --     user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
-- --     -- Notification Content
-- --     type VARCHAR(50) NOT NULL, -- 'job_alert', 'event_reminder', 'connection_request', 'message'
-- --     title VARCHAR(200) NOT NULL,
-- --     message TEXT NOT NULL,
    
-- --     -- Notification Context
-- --     related_id INTEGER, -- ID of related entity
-- --     related_type VARCHAR(50), -- 'job', 'event', 'user', 'business'
-- --     action_url VARCHAR(500), -- URL to take action
    
-- --     -- Status
-- --     is_read BOOLEAN DEFAULT FALSE,
-- --     read_at TIMESTAMP,
    
-- --     -- Timestamps
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 days')
-- -- );

-- -- -- BUSINESS_REVIEWS TABLE - Business reviews and ratings
-- -- CREATE TABLE business_reviews (
-- --     id SERIAL PRIMARY KEY,
-- --     business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
-- --     reviewer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
-- --     -- Review Content
-- --     rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
-- --     title VARCHAR(200),
-- --     review_text TEXT,
    
-- --     -- Review Settings
-- --     is_anonymous BOOLEAN DEFAULT FALSE,
-- --     is_verified_purchase BOOLEAN DEFAULT FALSE,
    
-- --     -- Status
-- --     is_active BOOLEAN DEFAULT TRUE,
-- --     is_approved BOOLEAN DEFAULT TRUE,
    
-- --     -- Timestamps
-- --     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
-- --     -- Unique constraint
-- --     UNIQUE(business_id, reviewer_id)
-- -- );

-- -- -- EVENT_REGISTRATIONS TABLE - Event attendance tracking
-- -- CREATE TABLE event_registrations (
-- --     id SERIAL PRIMARY KEY,
-- --     event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
-- --     user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
-- --     -- Registration Details
-- --     registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
-- --     status VARCHAR(30) DEFAULT 'registered', -- 'registered', 'confirmed', 'attended', 'cancelled'
    
-- --     -- Payment (for paid events)
-- --     payment_status VARCHAR(30), -- 'pending', 'completed', 'failed'
-- --     amount_paid DECIMAL(10,2),
-- --     transaction_id VARCHAR(100),
    
-- --     -- Attendance
-- --     checked_in BOOLEAN DEFAULT FALSE,
-- --     check_in_time TIMESTAMP,
    
-- --     -- Additional Info
-- --     dietary_requirements TEXT,
-- --     accessibility_needs TEXT,
-- --     special_requests TEXT,
    
-- --     -- Unique constraint
-- --     UNIQUE(event_id, user_id)
-- -- );

-- -- -- ===============================
-- -- -- INDEXES FOR PERFORMANCE
-- -- -- ===============================

-- -- -- Users table indexes
-- -- CREATE INDEX idx_users_email ON users(email);
-- -- CREATE INDEX idx_users_username ON users(username);
-- -- CREATE INDEX idx_users_batch_year ON users(batch_year);
-- -- CREATE INDEX idx_users_industry ON users(industry);
-- -- CREATE INDEX idx_users_location ON users(location);
-- -- CREATE INDEX idx_users_chapter ON users(chapter);
-- -- CREATE INDEX idx_users_is_active ON users(is_active) WHERE is_active = true;
-- -- CREATE INDEX idx_users_search ON users USING GIN(search_vector);

-- -- -- Jobs table indexes
-- -- CREATE INDEX idx_jobs_title ON jobs(title);
-- -- CREATE INDEX idx_jobs_company ON jobs(company);
-- -- CREATE INDEX idx_jobs_location ON jobs(location);
-- -- CREATE INDEX idx_jobs_city_state ON jobs(city, state);
-- -- CREATE INDEX idx_jobs_is_remote ON jobs(is_remote);
-- -- CREATE INDEX idx_jobs_job_type ON jobs(job_type);
-- -- CREATE INDEX idx_jobs_salary_range ON jobs(salary_min, salary_max);
-- -- CREATE INDEX idx_jobs_posted_by ON jobs(posted_by);
-- -- CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);
-- -- CREATE INDEX idx_jobs_is_active ON jobs(is_active) WHERE is_active = true;
-- -- CREATE INDEX idx_jobs_featured ON jobs(featured DESC) WHERE featured = true;
-- -- CREATE INDEX idx_jobs_skills ON jobs USING GIN(skills);
-- -- CREATE INDEX idx_jobs_search ON jobs USING GIN(search_vector);

-- -- -- Saved jobs indexes
-- -- CREATE INDEX idx_saved_jobs_user_id ON saved_jobs(user_id);
-- -- CREATE INDEX idx_saved_jobs_job_id ON saved_jobs(job_id);
-- -- CREATE INDEX idx_saved_jobs_saved_at ON saved_jobs(saved_at DESC);
-- -- CREATE INDEX idx_saved_jobs_priority ON saved_jobs(user_id, priority DESC);

-- -- -- Businesses indexes
-- -- CREATE INDEX idx_businesses_name ON businesses(name);
-- -- CREATE INDEX idx_businesses_industry ON businesses(industry);
-- -- CREATE INDEX idx_businesses_location ON businesses(location);
-- -- CREATE INDEX idx_businesses_owner_id ON businesses(owner_id);
-- -- CREATE INDEX idx_businesses_is_active ON businesses(is_active) WHERE is_active = true;
-- -- CREATE INDEX idx_businesses_services ON businesses USING GIN(services);
-- -- CREATE INDEX idx_businesses_search ON businesses USING GIN(search_vector);

-- -- -- Events indexes
-- -- CREATE INDEX idx_events_event_date ON events(event_date);
-- -- CREATE INDEX idx_events_chapter ON events(chapter);
-- -- CREATE INDEX idx_events_organizer_id ON events(organizer_id);
-- -- CREATE INDEX idx_events_is_active ON events(is_active) WHERE is_active = true;
-- -- CREATE INDEX idx_events_status ON events(status);

-- -- -- Other indexes
-- -- CREATE INDEX idx_login_sessions_user_id ON login_sessions(user_id);
-- -- CREATE INDEX idx_login_sessions_active ON login_sessions(is_active) WHERE is_active = true;
-- -- CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = false;
-- -- CREATE INDEX idx_job_alerts_user_active ON job_alerts(user_id) WHERE is_active = true;

-- -- -- ===============================
-- -- -- TRIGGERS FOR UPDATED_AT
-- -- -- ===============================

-- -- -- Function to update updated_at timestamp
-- -- CREATE OR REPLACE FUNCTION update_updated_at_column()
-- -- RETURNS TRIGGER AS $$
-- -- BEGIN
-- --     NEW.updated_at = CURRENT_TIMESTAMP;
-- --     RETURN NEW;
-- -- END;
-- -- $$ language 'plpgsql';

-- -- -- Create triggers
-- -- CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
-- --     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -- CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs
-- --     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -- CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
-- --     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -- CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
-- --     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -- CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
-- --     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -- -- ===============================
-- -- -- SEARCH VECTOR FUNCTIONS
-- -- -- ===============================

-- -- -- Function to update search vector for users
-- -- CREATE OR REPLACE FUNCTION update_users_search_vector()
-- -- RETURNS TRIGGER AS $$
-- -- BEGIN
-- --     NEW.search_vector = to_tsvector('english', 
-- --         COALESCE(NEW.full_name, '') || ' ' ||
-- --         COALESCE(NEW.username, '') || ' ' ||
-- --         COALESCE(NEW.company, '') || ' ' ||
-- --         COALESCE(NEW.position, '') || ' ' ||
-- --         COALESCE(NEW.industry, '') || ' ' ||
-- --         COALESCE(NEW.location, '')
-- --     );
-- --     RETURN NEW;
-- -- END;
-- -- $$ LANGUAGE plpgsql;

-- -- -- Function to update search vector for jobs
-- -- CREATE OR REPLACE FUNCTION update_jobs_search_vector()
-- -- RETURNS TRIGGER AS $$
-- -- BEGIN
-- --     NEW.search_vector = to_tsvector('english',
-- --         COALESCE(NEW.title, '') || ' ' ||
-- --         COALESCE(NEW.company, '') || ' ' ||
-- --         COALESCE(NEW.description, '') || ' ' ||
-- --         COALESCE(NEW.location, '') || ' ' ||
-- --         COALESCE(array_to_string(NEW.skills, ' '), '')
-- --     );
-- --     RETURN NEW;
-- -- END;
-- -- $$ LANGUAGE plpgsql;

-- -- -- Function to update search vector for businesses
-- -- CREATE OR REPLACE FUNCTION update_businesses_search_vector()
-- -- RETURNS TRIGGER AS $$
-- -- BEGIN
-- --     NEW.search_vector = to_tsvector('english',
-- --         COALESCE(NEW.name, '') || ' ' ||
-- --         COALESCE(NEW.description, '') || ' ' ||
-- --         COALESCE(NEW.industry, '') || ' ' ||
-- --         COALESCE(NEW.location, '') || ' ' ||
-- --         COALESCE(array_to_string(NEW.services, ' '), '')
-- --     );
-- --     RETURN NEW;
-- -- END;
-- -- $$ LANGUAGE plpgsql;

-- -- -- Create search vector triggers
-- -- CREATE TRIGGER trigger_users_search_vector_update 
-- --     BEFORE INSERT OR UPDATE ON users
-- --     FOR EACH ROW EXECUTE FUNCTION update_users_search_vector();

-- -- CREATE TRIGGER trigger_jobs_search_vector_update 
-- --     BEFORE INSERT OR UPDATE ON jobs
-- --     FOR EACH ROW EXECUTE FUNCTION update_jobs_search_vector();

-- -- CREATE TRIGGER trigger_businesses_search_vector_update 
-- --     BEFORE INSERT OR UPDATE ON businesses
-- --     FOR EACH ROW EXECUTE FUNCTION update_businesses_search_vector();

-- -- -- ===============================
-- -- -- VIEWS FOR COMMON QUERIES
-- -- -- ===============================

-- -- -- View for active jobs with poster information
-- -- CREATE VIEW active_jobs_view AS
-- -- SELECT 
-- --     j.*,
-- --     u.full_name as poster_full_name,
-- --     u.chapter as poster_chapter,
-- --     u.profile_picture_url as poster_avatar,
-- --     CASE 
-- --         WHEN j.expires_at > CURRENT_TIMESTAMP THEN 'active'
-- --         WHEN j.expires_at <= CURRENT_TIMESTAMP THEN 'expired'
-- --         ELSE 'active'
-- --     END as expiry_status,
-- --     EXTRACT(DAYS FROM (j.expires_at - CURRENT_TIMESTAMP))::INTEGER as days_until_expiry,
-- --     EXTRACT(DAYS FROM (CURRENT_TIMESTAMP - j.created_at))::INTEGER as days_since_posted
-- -- FROM jobs j
-- -- LEFT JOIN users u ON j.posted_by = u.id
-- -- WHERE j.is_active = true;

-- -- -- View for user profiles with stats
-- -- CREATE VIEW user_profiles_view AS
-- -- SELECT 
-- --     u.*,
-- --     COALESCE(job_stats.jobs_posted, 0) as jobs_posted,
-- --     COALESCE(saved_stats.jobs_saved, 0) as jobs_saved,
-- --     COALESCE(event_stats.events_organized, 0) as events_organized,
-- --     COALESCE(business_stats.businesses_owned, 0) as businesses_owned
-- -- FROM users u
-- -- LEFT JOIN (
-- --     SELECT posted_by, COUNT(*) as jobs_posted 
-- --     FROM jobs 
-- --     WHERE is_active = true 
-- --     GROUP BY posted_by
-- -- ) job_stats ON u.id = job_stats.posted_by
-- -- LEFT JOIN (
-- --     SELECT user_id, COUNT(*) as jobs_saved 
-- --     FROM saved_jobs 
-- --     GROUP BY user_id
-- -- ) saved_stats ON u.id = saved_stats.user_id
-- -- LEFT JOIN (
-- --     SELECT organizer_id, COUNT(*) as events_organized 
-- --     FROM events 
-- --     WHERE is_active = true 
-- --     GROUP BY organizer_id
-- -- ) event_stats ON u.id = event_stats.organizer_id
-- -- LEFT JOIN (
-- --     SELECT owner_id, COUNT(*) as businesses_owned 
-- --     FROM businesses 
-- --     WHERE is_active = true 
-- --     GROUP BY owner_id
-- -- ) business_stats ON u.id = business_stats.owner_id
-- -- WHERE u.is_active = true;

-- -- -- ===============================
-- -- -- SAMPLE DATA INSERTION
-- -- -- ===============================

-- -- -- Insert sample users
-- -- INSERT INTO users (username, email, password_hash, full_name, batch_year, chapter, position, company, industry, location, bio, phone, linkedin, experience) VALUES
-- -- ('admin', 'admin@alumnimeet.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMUzEaBkE8.wRAn4eHwE', 'Admin User', 2020, 'global', 'System Administrator', 'Alumni Meet', 'technology', 'Global', 'Platform administrator', '+1-555-0123', 'https://linkedin.com/in/admin', '10+'),
-- -- ('john_doe', 'john@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMUzEaBkE8.wRAn4eHwE', 'John Doe', 2018, 'usa-west', 'Senior Software Engineer', 'Tech Corp', 'technology', 'San Francisco, CA, USA', 'Passionate software engineer', '+1-555-0124', 'https://linkedin.com/in/johndoe', '6-10'),
-- -- ('sarah_johnson', 'sarah@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMUzEaBkE8.wRAn4eHwE', 'Sarah Johnson', 2019, 'uk-london', 'Product Manager', 'Innovation Labs', 'consulting', 'London, UK', 'Product strategist', '+44-20-7946-0958', 'https://linkedin.com/in/sarahjohnson', '2-5'),
-- -- ('ravi_kumar', 'ravi@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMUzEaBkE8.wRAn4eHwE', 'Ravi Kumar', 2020, 'india-mumbai', 'Data Scientist', 'Analytics Pro', 'technology', 'Madurai, Tamil Nadu, India', 'AI and ML enthusiast', '+91-9876543210', 'https://linkedin.com/in/ravikumar', '2-5');

-- -- -- Insert sample jobs
-- -- INSERT INTO jobs (title, company, description, location, city, state, country, job_type, is_remote, skills, experience_required, salary_range, salary_min, salary_max, posted_by_name, posted_by_batch, featured, urgency_level) VALUES
-- -- ('Senior Full-Stack Developer', 'TechCorp Solutions', 'Looking for experienced developer with React and Node.js skills', 'Mumbai, Maharashtra, India', 'Mumbai', 'Maharashtra', 'India', 'Full-time', true, ARRAY['React', 'Node.js', 'JavaScript', 'Python'], '3-5 years', '₹12L - ₹18L', 1200000, 1800000, 'John Doe', 2018, true, 'urgent'),
-- -- ('Business Development Executive', 'GrowthMax Consulting', 'Drive business growth through strategic partnerships', 'Bangalore, Karnataka, India', 'Bangalore', 'Karnataka', 'India', 'Full-time', false, ARRAY['Sales', 'Business Development', 'Communication'], '1-3 years', '₹5L - ₹8L', 500000, 800000, 'Sarah Johnson', 2019, false, 'normal'),
-- -- ('Python Developer - AI/ML', 'AI Solutions Ltd', 'Work on cutting-edge AI and machine learning projects', 'Delhi, Delhi, India', 'Delhi', 'Delhi', 'India', 'Full-time', true, ARRAY['Python', 'Machine Learning', 'TensorFlow'], '2-4 years', '₹9L - ₹14L', 900000, 1400000, 'Ravi Kumar', 2020, true, 'urgent'),
-- -- ('Data Analyst', 'DataInsights Corp', 'Analyze data to provide actionable business insights', 'Chennai, Tamil Nadu, India', 'Chennai', 'Tamil Nadu', 'India', 'Full-time', false, ARRAY['SQL', 'Python', 'Excel', 'Tableau'], '1-3 years', '₹6L - ₹10L', 600000, 1000000, 'Admin User', 2020, false, 'normal');

-- -- -- Insert sample businesses
-- -- INSERT INTO businesses (name, description, industry, location, city, state, country, website, services, owner_name, owner_batch, owner_id) VALUES
-- -- ('Tech Solutions Pro', 'Full-service software development company', 'technology', 'Mumbai, Maharashtra, India', 'Mumbai', 'Maharashtra', 'India', 'https://techsolutionspro.com', ARRAY['Web Development', 'Mobile Apps', 'Cloud Solutions'], 'John Doe', 2018, 2),
-- -- ('Strategic Consulting Group', 'Business strategy and management consulting', 'consulting', 'London, UK', 'London', '', 'UK', 'https://strategicconsulting.co.uk', ARRAY['Business Strategy', 'Process Optimization', 'Digital Transformation'], 'Sarah Johnson', 2019, 3),
-- -- ('Data Analytics Hub', 'Advanced data analytics and AI solutions', 'technology', 'Madurai, Tamil Nadu, India', 'Madurai', 'Tamil Nadu', 'India', 'https://dataanalyticshub.in', ARRAY['Data Analysis', 'Machine Learning', 'Business Intelligence'], 'Ravi Kumar', 2020, 4);

-- -- -- Insert sample events
-- -- INSERT INTO events (title, description, event_date, location, venue_name, organizer_name, organizer_id, chapter, max_attendees, is_virtual) VALUES
-- -- ('Global Alumni Networking Summit 2025', 'Annual networking event for alumni worldwide', '2025-10-15 10:00:00', 'Mumbai, Maharashtra, India', 'Grand Ballroom, Hotel Taj', 'Admin User', 1, 'global', 500, false),
-- -- ('Tech Career Fair 2025', 'Connect with top tech companies and explore career opportunities', '2025-09-20 09:00:00', 'Virtual Event', 'Zoom Platform', 'John Doe', 2, 'usa-west', 200, true),
-- -- ('Tamil Nadu Chapter Meetup', 'Regional meetup for Tamil Nadu alumni', '2025-09-15 18:00:00', 'Madurai, Tamil Nadu, India', 'Hotel Royal Court', 'Ravi Kumar', 4, 'india-mumbai', 50, false),
-- -- ('Business Pitch Competition', 'Alumni entrepreneurs pitch their startups', '2025-11-01 14:00:00', 'London, UK', 'Innovation Hub London', 'Sarah Johnson', 3, 'uk-london', 100, false);

-- -- -- Insert sample saved jobs
-- -- INSERT INTO saved_jobs (user_id, job_id, notes, priority) VALUES
-- -- (1, 1, 'Interesting company culture and good growth opportunities', 3),
-- -- (1, 3, 'Perfect match for my AI/ML background', 5),
-- -- (2, 2, 'Local opportunity with flexible work arrangements', 4);

-- -- -- Update profile completeness for all users
-- -- UPDATE users SET profile_completeness = 85 WHERE id IN (1, 2, 3, 4);

-- -- -- ===============================
-- -- -- FINAL OPTIMIZATION
-- -- -- ===============================

-- -- -- Analyze tables for query optimization
-- -- ANALYZE users;
-- -- ANALYZE jobs; 
-- -- ANALYZE saved_jobs;
-- -- ANALYZE businesses;
-- -- ANALYZE events;

-- -- -- Grant permissions to vimala_user
-- -- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vimala_user;
-- -- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vimala_user;
-- -- GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO vimala_user;

-- -- -- Create summary for verification
-- -- DO $
-- -- BEGIN
-- --     RAISE NOTICE '';
-- --     RAISE NOTICE '===============================';
-- --     RAISE NOTICE 'PERFECT ALUMNI MEET 2025 DATABASE CREATED';
-- --     RAISE NOTICE '===============================';
-- --     RAISE NOTICE 'Core Tables Created:';
-- --     RAISE NOTICE '• users - Complete user profiles with all features';
-- --     RAISE NOTICE '• jobs - Enhanced job postings with location & skills';
-- --     RAISE NOTICE '• saved_jobs - Job bookmarking with notes & tracking';
-- --     RAISE NOTICE '• businesses - Alumni business directory';
-- --     RAISE NOTICE '• events - Event management system';
-- --     RAISE NOTICE '• login_sessions - Session management';
-- --     RAISE NOTICE '• user_preferences - User settings & privacy';
-- --     RAISE NOTICE '• job_alerts - Saved job search criteria';
-- --     RAISE NOTICE '• notifications - System notifications';
-- --     RAISE NOTICE '• business_reviews - Business ratings & reviews';
-- --     RAISE NOTICE '• event_registrations - Event attendance tracking';
-- --     RAISE NOTICE '';
-- --     RAISE NOTICE 'Features Enabled:';
-- --     RAISE NOTICE '✓ Full-text search across all entities';
-- --     RAISE NOTICE '✓ Location-based job filtering';
-- --     RAISE NOTICE '✓ Skills-based job matching';
-- --     RAISE NOTICE '✓ Job saving with personal notes';
-- --     RAISE NOTICE '✓ Alumni network with advanced search';
-- --     RAISE NOTICE '✓ Business directory with reviews';
-- --     RAISE NOTICE '✓ Event management with registration';
-- --     RAISE NOTICE '✓ User preferences & privacy controls';
-- --     RAISE NOTICE '✓ Notification system';
-- --     RAISE NOTICE '✓ Session management';
-- --     RAISE NOTICE '';
-- --     RAISE NOTICE 'Sample Data Inserted:';
-- --     RAISE NOTICE '• 4 sample users with complete profiles';
-- --     RAISE NOTICE '• 4 sample jobs with different types';
-- --     RAISE NOTICE '• 3 sample businesses across industries';
-- --     RAISE NOTICE '• 4 sample events (virtual & physical)';
-- --     RAISE NOTICE '• 3 sample saved jobs with notes';
-- --     RAISE NOTICE '';
-- --     RAISE NOTICE 'Database is ready for your Alumni Meet 2025 platform!';
-- --     RAISE NOTICE '===============================';
-- -- END $;

-- # database_setup.py - Database initialization and sample data
-- import os
-- from flask import Flask
-- from flask_sqlalchemy import SQLAlchemy
-- from werkzeug.security import generate_password_hash
-- from datetime import datetime, timedelta
-- app = Flask(__name__)
-- app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL','postgresql+psycopg2://vimala_user:thinkpad@localhost:5432/vimala_db')
-- app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
-- db = SQLAlchemy(app)
-- def create_database():
--     """Create the PostgreSQL database if it doesn't exist"""
--     import psycopg2
--     from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
--     db_params = {
--         'host': 'localhost',
--         'user': 'vimala_user',
--         'password': 'alumni123',
--         'port': 5432
--     }
    
--     try:
--         conn = psycopg2.connect(**db_params)
--         conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
--         cursor = conn.cursor()
--         cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'alumni_meet'")
--         exists = cursor.fetchone()
--         if not exists:
--             cursor.execute('CREATE DATABASE alumni_meet')
--             print("Database 'alumni_meet' created successfully!")
--         else:
--             print("Database 'alumni_meet' already exists.")
--         cursor.close()
--         conn.close()
--     except Exception as e:
--         print(f"Error creating database: {e}")
-- def setup_database():
--     """Setup database tables and initial data"""
--     with app.app_context():
--         try:
--             db.create_all()
--             print("Database tables created successfully!")
--             from app_without_error import User
            
--             admin_user = User.query.filter_by(username='admin').first()
--             if not admin_user:
--                 admin = User(
--                     username='admin',
--                     email='admin@alumnimeet.com',
--                     full_name='Admin User',
--                     batch_year=2020,
--                     chapter='global',
--                     position='System Administrator',
--                     company='Alumni Meet',
--                     industry='technology'
--                 )
--                 admin.set_password('admin123')
--                 db.session.add(admin)
--                 db.session.commit()
--                 print("Admin user created (username: admin, password: admin123)")
            
--             print("Database setup completed successfully!")
--         except Exception as e:
--             print(f"Error setting up database: {e}")
--             db.session.rollback()
-- if __name__ == '__main__':
--     create_database()
--     setup_database()
