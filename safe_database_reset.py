# # #!/usr/bin/env python3
# # # safe_database_reset.py - Safe database reset without superuser privileges

# # import sys
# # import os
# # import psycopg2
# # from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
# # from werkzeug.security import generate_password_hash
# # from datetime import datetime, timedelta
# # import logging
# # import json

# # # Configure logging
# # logging.basicConfig(level=logging.INFO)
# # logger = logging.getLogger(__name__)

# # # Database configuration
# # DB_CONFIG = {
# #     'host': 'localhost',
# #     'user': 'vimala_user',
# #     'password': 'thinkpad',
# #     'database': 'vimala_db',
# #     'port': 5432
# # }

# # def safe_reset_tables():
# #     """Safely reset tables without dropping the database"""
# #     try:
# #         conn = psycopg2.connect(**DB_CONFIG)
# #         cursor = conn.cursor()
        
# #         logger.info("Dropping existing tables safely...")
        
# #         # Drop tables in correct order (reverse dependency order)
# #         drop_tables_sql = """
# #         -- Drop tables in dependency order
# #         DROP TABLE IF EXISTS skill_endorsements CASCADE;
# #         DROP TABLE IF EXISTS user_skills CASCADE;
# #         DROP TABLE IF EXISTS profile_views CASCADE;
# #         DROP TABLE IF EXISTS user_activity_logs CASCADE;
# #         DROP TABLE IF EXISTS search_history CASCADE;
# #         DROP TABLE IF EXISTS file_uploads CASCADE;
# #         DROP TABLE IF EXISTS login_sessions CASCADE;
# #         DROP TABLE IF EXISTS system_settings CASCADE;
# #         DROP TABLE IF EXISTS event_feedback CASCADE;
# #         DROP TABLE IF EXISTS event_registrations CASCADE;
# #         DROP TABLE IF EXISTS events CASCADE;
# #         DROP TABLE IF EXISTS business_reviews CASCADE;
# #         DROP TABLE IF EXISTS business_services CASCADE;
# #         DROP TABLE IF EXISTS businesses CASCADE;
# #         DROP TABLE IF EXISTS notifications CASCADE;
# #         DROP TABLE IF EXISTS messages CASCADE;
# #         DROP TABLE IF EXISTS conversations CASCADE;
# #         DROP TABLE IF EXISTS alumni_connections CASCADE;
# #         DROP TABLE IF EXISTS saved_jobs CASCADE;
# #         DROP TABLE IF EXISTS jobs CASCADE;
# #         DROP TABLE IF EXISTS users CASCADE;
        
# #         -- Drop any existing functions
# #         DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
# #         """
        
# #         cursor.execute(drop_tables_sql)
# #         conn.commit()
# #         logger.info("All existing tables dropped successfully")
        
# #         cursor.close()
# #         conn.close()
# #         return True
        
# #     except Exception as e:
# #         logger.error(f"Error dropping tables: {e}")
# #         return False

# # def create_all_tables():
# #     """Create all tables with proper structure"""
    
# #     create_tables_sql = """
# #     -- Create users table with all required columns
# #     CREATE TABLE users (
# #         id SERIAL PRIMARY KEY,
# #         username VARCHAR(80) UNIQUE NOT NULL,
# #         email VARCHAR(120) UNIQUE NOT NULL,
# #         password_hash VARCHAR(255) NOT NULL,
# #         full_name VARCHAR(100) NOT NULL,
        
# #         -- Academic Information
# #         batch_year INTEGER NOT NULL,
# #         chapter VARCHAR(50) NOT NULL,
# #         degree VARCHAR(100),
# #         major VARCHAR(100),
        
# #         -- Professional Information
# #         position VARCHAR(100) NOT NULL,
# #         company VARCHAR(100) NOT NULL,
# #         industry VARCHAR(50) NOT NULL,
# #         experience VARCHAR(20),
        
# #         -- Contact Information
# #         location VARCHAR(100),
# #         phone VARCHAR(20),
# #         linkedin VARCHAR(200),
# #         website VARCHAR(200),
        
# #         -- Profile Information
# #         bio TEXT,
# #         profile_completeness INTEGER DEFAULT 0,
# #         profile_photo_url VARCHAR(255),
        
# #         -- Privacy Settings
# #         profile_visibility VARCHAR(20) DEFAULT 'public',
# #         contact_visibility VARCHAR(20) DEFAULT 'alumni-only',
        
# #         -- System Fields
# #         is_active BOOLEAN DEFAULT true,
# #         is_verified BOOLEAN DEFAULT false,
# #         email_verified_at TIMESTAMP,
# #         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         last_login TIMESTAMP
# #     );
    
# #     -- Create jobs table with ALL columns your model expects
# #     CREATE TABLE jobs (
# #         id SERIAL PRIMARY KEY,
# #         title VARCHAR(200) NOT NULL,
# #         company VARCHAR(100) NOT NULL,
# #         description TEXT,
# #         location VARCHAR(100),
        
# #         -- Enhanced location fields
# #         city VARCHAR(50),
# #         state VARCHAR(50),
# #         country VARCHAR(50) DEFAULT 'India',
# #         postal_code VARCHAR(20),
        
# #         -- Salary information - INCLUDING salary_range that was missing!
# #         salary_range VARCHAR(50),
# #         salary_min INTEGER,
# #         salary_max INTEGER,
# #         salary_currency VARCHAR(3) DEFAULT 'INR',
        
# #         -- Job details
# #         job_type VARCHAR(50) DEFAULT 'Full-time',
# #         is_remote BOOLEAN DEFAULT false,
# #         work_type VARCHAR(20) DEFAULT 'office',
        
# #         -- Skills and requirements (stored as JSON)
# #         skills JSON,
# #         experience_required VARCHAR(50),
# #         education_required VARCHAR(100),
# #         requirements TEXT,
        
# #         -- Job metadata
# #         posted_by INTEGER REFERENCES users(id),
# #         posted_by_name VARCHAR(100),
# #         posted_by_batch INTEGER,
        
# #         -- Tracking fields
# #         view_count INTEGER DEFAULT 0,
# #         application_count INTEGER DEFAULT 0,
# #         featured BOOLEAN DEFAULT false,
# #         urgency_level VARCHAR(20) DEFAULT 'normal',
        
# #         -- Contact information
# #         contact_email VARCHAR(100),
# #         contact_phone VARCHAR(20),
# #         contact_instructions TEXT,
        
# #         -- Status and dates
# #         status VARCHAR(20) DEFAULT 'open',
# #         is_active BOOLEAN DEFAULT true,
# #         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         expires_at TIMESTAMP
# #     );
    
# #     -- Create saved_jobs table
# #     CREATE TABLE saved_jobs (
# #         id SERIAL PRIMARY KEY,
# #         user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
# #         job_id INTEGER REFERENCES jobs(id) ON DELETE CASCADE,
# #         notes TEXT,
# #         saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
# #         UNIQUE(user_id, job_id)
# #     );
    
# #     -- Create businesses table
# #     CREATE TABLE businesses (
# #         id SERIAL PRIMARY KEY,
# #         name VARCHAR(200) NOT NULL,
# #         description TEXT,
# #         industry VARCHAR(100),
# #         location VARCHAR(100),
# #         city VARCHAR(50),
# #         state VARCHAR(50),
# #         country VARCHAR(50) DEFAULT 'India',
        
# #         -- Contact information
# #         website VARCHAR(200),
# #         email VARCHAR(100),
# #         phone VARCHAR(20),
# #         address TEXT,
# #         postal_code VARCHAR(20),
        
# #         -- Business details
# #         founded_year INTEGER,
# #         employee_count VARCHAR(20),
# #         business_type VARCHAR(50),
# #         logo_url VARCHAR(255),
        
# #         -- Services (stored as JSON array)
# #         services JSON,
        
# #         -- Social media
# #         linkedin_url VARCHAR(255),
# #         twitter_url VARCHAR(255),
# #         facebook_url VARCHAR(255),
        
# #         -- Owner information
# #         owner_id INTEGER REFERENCES users(id),
# #         owner_name VARCHAR(100),
# #         owner_batch INTEGER,
        
# #         -- Status
# #         status VARCHAR(20) DEFAULT 'active',
# #         featured BOOLEAN DEFAULT false,
# #         verified BOOLEAN DEFAULT false,
        
# #         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         is_active BOOLEAN DEFAULT true
# #     );
    
# #     -- Create events table
# #     CREATE TABLE events (
# #         id SERIAL PRIMARY KEY,
# #         title VARCHAR(200) NOT NULL,
# #         description TEXT,
# #         event_type VARCHAR(50),
# #         banner_image_url VARCHAR(255),
        
# #         -- Event timing
# #         event_date TIMESTAMP NOT NULL,
# #         start_datetime TIMESTAMP,
# #         end_datetime TIMESTAMP,
# #         timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
        
# #         -- Location
# #         location VARCHAR(200),
# #         venue_name VARCHAR(100),
# #         venue_address TEXT,
# #         city VARCHAR(50),
# #         state VARCHAR(50),
# #         country VARCHAR(50) DEFAULT 'India',
# #         is_virtual BOOLEAN DEFAULT false,
# #         meeting_url VARCHAR(255),
        
# #         -- Event management
# #         chapter VARCHAR(50) DEFAULT 'global',
# #         organizer_id INTEGER REFERENCES users(id),
# #         organizer_name VARCHAR(100),
# #         max_attendees INTEGER,
# #         current_attendees INTEGER DEFAULT 0,
        
# #         -- Registration
# #         registration_fee DECIMAL(10,2) DEFAULT 0,
# #         registration_required BOOLEAN DEFAULT true,
# #         registration_deadline TIMESTAMP,
        
# #         -- Status
# #         status VARCHAR(20) DEFAULT 'upcoming',
# #         featured BOOLEAN DEFAULT false,
        
# #         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         is_active BOOLEAN DEFAULT true
# #     );
    
# #     -- Create login_sessions table
# #     CREATE TABLE login_sessions (
# #         id SERIAL PRIMARY KEY,
# #         user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
# #         session_token VARCHAR(255) UNIQUE,
# #         login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
# #         logout_time TIMESTAMP,
# #         ip_address VARCHAR(45),
# #         user_agent TEXT,
# #         expires_at TIMESTAMP,
# #         is_active BOOLEAN DEFAULT true
# #     );
    
# #     -- Create system_settings table
# #     CREATE TABLE system_settings (
# #         id SERIAL PRIMARY KEY,
# #         setting_key VARCHAR(100) UNIQUE NOT NULL,
# #         setting_value TEXT,
# #         setting_description TEXT,
# #         setting_type VARCHAR(20) DEFAULT 'string',
# #         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
# #     );
    
# #     -- Create indexes for better performance
# #     CREATE INDEX idx_users_email ON users(email);
# #     CREATE INDEX idx_users_username ON users(username);
# #     CREATE INDEX idx_users_batch_year ON users(batch_year);
# #     CREATE INDEX idx_users_chapter ON users(chapter);
# #     CREATE INDEX idx_users_industry ON users(industry);
# #     CREATE INDEX idx_users_location ON users(location);
# #     CREATE INDEX idx_users_is_active ON users(is_active);
    
# #     CREATE INDEX idx_jobs_title ON jobs(title);
# #     CREATE INDEX idx_jobs_company ON jobs(company);
# #     CREATE INDEX idx_jobs_location ON jobs(location);
# #     CREATE INDEX idx_jobs_city ON jobs(city);
# #     CREATE INDEX idx_jobs_state ON jobs(state);
# #     CREATE INDEX idx_jobs_posted_by ON jobs(posted_by);
# #     CREATE INDEX idx_jobs_status ON jobs(status);
# #     CREATE INDEX idx_jobs_is_active ON jobs(is_active);
# #     CREATE INDEX idx_jobs_featured ON jobs(featured);
# #     CREATE INDEX idx_jobs_job_type ON jobs(job_type);
# #     CREATE INDEX idx_jobs_is_remote ON jobs(is_remote);
# #     CREATE INDEX idx_jobs_created_at ON jobs(created_at);
    
# #     CREATE INDEX idx_saved_jobs_user_id ON saved_jobs(user_id);
# #     CREATE INDEX idx_saved_jobs_job_id ON saved_jobs(job_id);
# #     CREATE INDEX idx_saved_jobs_saved_at ON saved_jobs(saved_at);
    
# #     CREATE INDEX idx_businesses_industry ON businesses(industry);
# #     CREATE INDEX idx_businesses_city ON businesses(city);
# #     CREATE INDEX idx_businesses_owner_id ON businesses(owner_id);
    
# #     CREATE INDEX idx_events_event_date ON events(event_date);
# #     CREATE INDEX idx_events_city ON events(city);
# #     CREATE INDEX idx_events_organizer_id ON events(organizer_id);
    
# #     CREATE INDEX idx_login_sessions_user_id ON login_sessions(user_id);
# #     CREATE INDEX idx_login_sessions_session_token ON login_sessions(session_token);
    
# #     -- Create trigger function for updating updated_at timestamps
# #     CREATE OR REPLACE FUNCTION update_updated_at_column()
# #     RETURNS TRIGGER AS $$
# #     BEGIN
# #         NEW.updated_at = CURRENT_TIMESTAMP;
# #         RETURN NEW;
# #     END;
# #     $$ language 'plpgsql';
    
# #     -- Create triggers for updated_at columns
# #     CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
# #         FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
# #     CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs
# #         FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
# #     CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
# #         FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
# #     CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
# #         FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
# #     """
    
# #     try:
# #         conn = psycopg2.connect(**DB_CONFIG)
# #         cursor = conn.cursor()
        
# #         logger.info("Creating all tables with proper structure...")
# #         cursor.execute(create_tables_sql)
# #         conn.commit()
        
# #         logger.info("All tables created successfully!")
        
# #         cursor.close()
# #         conn.close()
# #         return True
        
# #     except Exception as e:
# #         logger.error(f"Error creating tables: {e}")
# #         return False

# # def insert_essential_data():
# #     """Insert essential sample data"""
# #     try:
# #         conn = psycopg2.connect(**DB_CONFIG)
# #         cursor = conn.cursor()
        
# #         logger.info("Inserting essential sample data...")
        
# #         # Insert system settings
# #         cursor.execute("""
# #             INSERT INTO system_settings (setting_key, setting_value, setting_description, setting_type) 
# #             VALUES 
# #                 ('site_name', 'Alumni Meet 2025', 'Name of the application', 'string'),
# #                 ('max_file_size', '5242880', 'Maximum file upload size in bytes (5MB)', 'integer'),
# #                 ('session_timeout', '86400', 'Session timeout in seconds (24 hours)', 'integer'),
# #                 ('enable_notifications', 'true', 'Enable real-time notifications', 'boolean')
# #         """)
        
# #         # Insert admin user
# #         admin_password_hash = generate_password_hash('admin123')
# #         cursor.execute("""
# #             INSERT INTO users (username, email, password_hash, full_name, batch_year, chapter, 
# #                              position, company, industry, location, bio, profile_completeness, is_verified)
# #             VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
# #         """, ('admin', 'admin@alumnimeet.com', admin_password_hash, 'System Administrator', 
# #               2020, 'global', 'System Administrator', 'Alumni Meet Platform', 'technology',
# #               'Global', 'System administrator for Alumni Meet 2025 platform', 95, True))
        
# #         # Insert sample users
# #         sample_users = [
# #             ('john_doe', 'john@example.com', 'John Doe', 2018, 'usa-west', 'Senior Software Engineer', 
# #              'Tech Corp', 'technology', 'San Francisco, CA', 
# #              'Passionate software engineer with 6 years of experience', 90),
            
# #             ('sarah_johnson', 'sarah@example.com', 'Sarah Johnson', 2019, 'uk-london', 'Product Manager',
# #              'Innovation Labs', 'consulting', 'London, UK',
# #              'Product strategist focused on user experience', 85),
            
# #             ('ravi_kumar', 'ravi@example.com', 'Ravi Kumar', 2020, 'india-mumbai', 'Data Scientist',
# #              'Analytics Pro', 'technology', 'Madurai, Tamil Nadu, India',
# #              'Data scientist passionate about machine learning', 92),
# #         ]
        
# #         for user_data in sample_users:
# #             password_hash = generate_password_hash('password123')
# #             cursor.execute("""
# #                 INSERT INTO users (username, email, full_name, batch_year, chapter, position, 
# #                                  company, industry, location, bio, profile_completeness, password_hash)
# #                 VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
# #             """, user_data + (password_hash,))
        
# #         # Insert sample jobs with ALL required fields including salary_range
# #         sample_jobs = [
# #             ('Senior Full-Stack Developer', 'TechCorp Solutions', 
# #              'We are seeking an experienced full-stack developer to join our team. Work with React, Node.js, Python, and cloud platforms.',
# #              'Mumbai, Maharashtra, India', 'Mumbai', 'Maharashtra', 'India',
# #              '₹12L - ₹18L', 1200000, 1800000, 'Full-time', True,
# #              json.dumps(['React', 'Node.js', 'JavaScript', 'Python', 'AWS']),
# #              '3-5 years', True, 'John Doe', 2018),
             
# #             ('Business Development Executive', 'GrowthMax Consulting',
# #              'Drive business growth through strategic partnerships and client relationships.',
# #              'Bangalore, Karnataka, India', 'Bangalore', 'Karnataka', 'India',
# #              '₹5L - ₹8L', 500000, 800000, 'Full-time', False,
# #              json.dumps(['Sales', 'Business Development', 'Communication']),
# #              '1-3 years', False, 'Sarah Johnson', 2019),
             
# #             ('Data Scientist - AI/ML', 'AI Solutions Ltd',
# #              'Work on cutting-edge AI and machine learning projects using Python.',
# #              'Delhi, Delhi, India', 'Delhi', 'Delhi', 'India',
# #              '₹9L - ₹14L', 900000, 1400000, 'Full-time', True,
# #              json.dumps(['Python', 'Machine Learning', 'TensorFlow', 'Data Science']),
# #              '2-4 years', True, 'Ravi Kumar', 2020),
# #         ]
        
# #         for job_data in sample_jobs:
# #             expires_at = datetime.utcnow() + timedelta(days=30)
# #             cursor.execute("""
# #                 INSERT INTO jobs (title, company, description, location, city, state, country,
# #                                 salary_range, salary_min, salary_max, job_type, is_remote,
# #                                 skills, experience_required, featured, posted_by_name, posted_by_batch, expires_at)
# #                 VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
# #             """, job_data + (expires_at,))
        
# #         # Insert sample saved jobs
# #         cursor.execute("""
# #             INSERT INTO saved_jobs (user_id, job_id, notes)
# #             VALUES 
# #                 (2, 1, 'Interesting opportunity, good salary range'),
# #                 (3, 2, 'Local opportunity in Bangalore'),
# #                 (4, 3, 'Perfect match for my AI/ML skills')
# #         """)
        
# #         conn.commit()
# #         cursor.close()
# #         conn.close()
        
# #         logger.info("Essential sample data inserted successfully!")
# #         return True
        
# #     except Exception as e:
# #         logger.error(f"Error inserting sample data: {e}")
# #         return False

# # def verify_setup():
# #     """Verify the database setup"""
# #     try:
# #         conn = psycopg2.connect(**DB_CONFIG)
# #         cursor = conn.cursor()
        
# #         # Check table counts
# #         cursor.execute("SELECT COUNT(*) FROM users")
# #         user_count = cursor.fetchone()[0]
        
# #         cursor.execute("SELECT COUNT(*) FROM jobs")
# #         job_count = cursor.fetchone()[0]
        
# #         cursor.execute("SELECT COUNT(*) FROM saved_jobs")
# #         saved_job_count = cursor.fetchone()[0]
        
# #         # Verify salary_range column exists and has data
# #         cursor.execute("SELECT title, company, salary_range FROM jobs WHERE salary_range IS NOT NULL LIMIT 1")
# #         sample_job = cursor.fetchone()
        
# #         print("\nDatabase Verification Results:")
# #         print("=" * 40)
# #         print(f"Users: {user_count}")
# #         print(f"Jobs: {job_count}")
# #         print(f"Saved Jobs: {saved_job_count}")
        
# #         if sample_job:
# #             print(f"Sample job with salary_range: {sample_job[0]} at {sample_job[1]} ({sample_job[2]})")
# #             print("✓ salary_range column working correctly!")
        
# #         cursor.close()
# #         conn.close()
# #         return True
        
# #     except Exception as e:
# #         logger.error(f"Verification failed: {e}")
# #         return False

# # def main():
# #     """Main function - safe reset without superuser privileges"""
# #     print("=" * 60)
# #     print("ALUMNI MEET 2025 - SAFE DATABASE RESET")
# #     print("=" * 60)
    
# #     print("\nStep 1: Safely dropping existing tables...")
# #     if not safe_reset_tables():
# #         print("✗ Table reset failed!")
# #         return False
    
# #     print("\nStep 2: Creating tables with proper structure...")
# #     if not create_all_tables():
# #         print("✗ Table creation failed!")
# #         return False
    
# #     print("\nStep 3: Inserting essential sample data...")
# #     if not insert_essential_data():
# #         print("✗ Data insertion failed!")
# #         return False
    
# #     print("\nStep 4: Verifying setup...")
# #     if not verify_setup():
# #         print("✗ Verification failed!")
# #         return False
    
# #     print("\n" + "=" * 60)
# #     print("✅ DATABASE RESET COMPLETED SUCCESSFULLY!")
# #     print("=" * 60)
    
# #     print("\n🔑 LOGIN CREDENTIALS:")
# #     print("Admin:        admin / admin123")
# #     print("User 1:       john_doe / password123")
# #     print("User 2:       sarah_johnson / password123") 
# #     print("User 3:       ravi_kumar / password123")
    
# #     print("\n✅ KEY FIXES:")
# #     print("• Added missing salary_range column to jobs table")
# #     print("• Fixed all column mismatches")
# #     print("• Created proper table structure")
# #     print("• Added essential sample data")
# #     print("• No superuser privileges required")
    
# #     print("\n🚀 NEXT STEPS:")
# #     print("1. Run: python app.py")
# #     print("2. Your app should start without column errors!")
    
# #     return True

# # if __name__ == '__main__':
# #     if main():
# #         print("\n🎉 Success! Your database is ready.")
# #     else:
# #         print("\n❌ Setup failed. Check the logs above.")
# #         sys.exit(1)


# # database_setup.py - Database initialization and sample data
# import os
# from flask import Flask
# from flask_sqlalchemy import SQLAlchemy
# from werkzeug.security import generate_password_hash
# from datetime import datetime, timedelta
# app = Flask(__name__)
# app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL','postgresql+psycopg2://vimala_user:thinkpad@localhost:5432/vimala_db')
# app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
# db = SQLAlchemy(app)
# def create_database():
#     """Create the PostgreSQL database if it doesn't exist"""
#     import psycopg2
#     from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
#     db_params = {
#         'host': 'localhost',
#         'user': 'vimala_user',
#         'password': 'alumni123',
#         'port': 5432
#     }
    
#     try:
#         conn = psycopg2.connect(**db_params)
#         conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
#         cursor = conn.cursor()
#         cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'alumni_meet'")
#         exists = cursor.fetchone()
#         if not exists:
#             cursor.execute('CREATE DATABASE alumni_meet')
#             print("Database 'alumni_meet' created successfully!")
#         else:
#             print("Database 'alumni_meet' already exists.")
#         cursor.close()
#         conn.close()
#     except Exception as e:
#         print(f"Error creating database: {e}")
# def setup_database():
#     """Setup database tables and initial data"""
#     with app.app_context():
#         try:
#             db.create_all()
#             print("Database tables created successfully!")
#             from app_without_error import User
            
#             admin_user = User.query.filter_by(username='admin').first()
#             if not admin_user:
#                 admin = User(
#                     username='admin',
#                     email='admin@alumnimeet.com',
#                     full_name='Admin User',
#                     batch_year=2020,
#                     chapter='global',
#                     position='System Administrator',
#                     company='Alumni Meet',
#                     industry='technology'
#                 )
#                 admin.set_password('admin123')
#                 db.session.add(admin)
#                 db.session.commit()
#                 print("Admin user created (username: admin, password: admin123)")
            
#             print("Database setup completed successfully!")
#         except Exception as e:
#             print(f"Error setting up database: {e}")
#             db.session.rollback()
# if __name__ == '__main__':
#     create_database()
#     setup_database()