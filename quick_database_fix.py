# #!/usr/bin/env python3
# # quick_database_fix.py - Quick setup for Alumni Meet 2025

# import psycopg2
# from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
# from werkzeug.security import generate_password_hash
# from datetime import datetime
# import json

# def create_database_and_user():
#     """Create database and admin user"""
#     print("Creating database and admin user...")
    
#     # First, connect to postgres database to create vimala_db
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='postgres',
#             port=5432
#         )
#         conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
#         cursor = conn.cursor()
        
#         # Check if database exists
#         cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'vimala_db'")
#         exists = cursor.fetchone()
        
#         if not exists:
#             cursor.execute('CREATE DATABASE vimala_db')
#             print("✓ Database 'vimala_db' created")
#         else:
#             print("✓ Database 'vimala_db' already exists")
            
#         cursor.close()
#         conn.close()
        
#     except Exception as e:
#         print(f"Database creation error: {e}")
#         return False
    
#     # Now connect to vimala_db and create tables
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
#         cursor = conn.cursor()
        
#         # Create users table
#         cursor.execute("""
#             CREATE TABLE IF NOT EXISTS users (
#                 id SERIAL PRIMARY KEY,
#                 username VARCHAR(80) UNIQUE NOT NULL,
#                 email VARCHAR(120) UNIQUE NOT NULL,
#                 password_hash VARCHAR(255) NOT NULL,
#                 full_name VARCHAR(100) NOT NULL,
#                 batch_year INTEGER NOT NULL,
#                 chapter VARCHAR(50) NOT NULL,
#                 position VARCHAR(100) NOT NULL,
#                 company VARCHAR(100) NOT NULL,
#                 industry VARCHAR(50) NOT NULL,
#                 location VARCHAR(100),
#                 bio TEXT,
#                 phone VARCHAR(20),
#                 linkedin VARCHAR(200),
#                 website VARCHAR(200),
#                 experience VARCHAR(20),
#                 profile_completeness INTEGER DEFAULT 0,
#                 is_active BOOLEAN DEFAULT TRUE,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#             )
#         """)
        
#         # Create jobs table
#         cursor.execute("""
#             CREATE TABLE IF NOT EXISTS jobs (
#                 id SERIAL PRIMARY KEY,
#                 title VARCHAR(200) NOT NULL,
#                 company VARCHAR(100) NOT NULL,
#                 description TEXT,
#                 location VARCHAR(100),
#                 city VARCHAR(50),
#                 state VARCHAR(50),
#                 country VARCHAR(50) DEFAULT 'India',
#                 postal_code VARCHAR(20),
#                 salary_range VARCHAR(50),
#                 salary_min INTEGER,
#                 salary_max INTEGER,
#                 job_type VARCHAR(50) DEFAULT 'Full-time',
#                 is_remote BOOLEAN DEFAULT FALSE,
#                 skills JSON,
#                 experience_required VARCHAR(50),
#                 education_required VARCHAR(100),
#                 posted_by INTEGER REFERENCES users(id),
#                 posted_by_name VARCHAR(100),
#                 posted_by_batch INTEGER,
#                 view_count INTEGER DEFAULT 0,
#                 application_count INTEGER DEFAULT 0,
#                 featured BOOLEAN DEFAULT FALSE,
#                 urgency_level VARCHAR(20) DEFAULT 'normal',
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 expires_at TIMESTAMP,
#                 is_active BOOLEAN DEFAULT TRUE,
#                 status VARCHAR(20) DEFAULT 'open'
#             )
#         """)
        
#         # Create saved_jobs table
#         cursor.execute("""
#             CREATE TABLE IF NOT EXISTS saved_jobs (
#                 id SERIAL PRIMARY KEY,
#                 user_id INTEGER REFERENCES users(id) NOT NULL,
#                 job_id INTEGER REFERENCES jobs(id) NOT NULL,
#                 saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 notes TEXT,
#                 UNIQUE(user_id, job_id)
#             )
#         """)
        
#         print("✓ Tables created successfully")
        
#         # Check if admin user exists
#         cursor.execute("SELECT id FROM users WHERE username = 'admin'")
#         admin_exists = cursor.fetchone()
        
#         if not admin_exists:
#             # Create admin user
#             admin_password = generate_password_hash('admin123')
#             cursor.execute("""
#                 INSERT INTO users (
#                     username, email, password_hash, full_name, 
#                     batch_year, chapter, position, company, industry,
#                     location, bio, is_active, created_at, updated_at
#                 ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#             """, (
#                 'admin', 'admin@alumnimeet.com', admin_password, 'Admin User',
#                 2020, 'global', 'System Administrator', 'Alumni Meet', 'technology',
#                 'Global', 'System administrator for Alumni Meet platform', 
#                 True, datetime.utcnow(), datetime.utcnow()
#             ))
#             print("✓ Admin user created (username: admin, password: admin123)")
#         else:
#             print("✓ Admin user already exists")
        
#         # Create a test user
#         cursor.execute("SELECT id FROM users WHERE username = 'testuser'")
#         test_exists = cursor.fetchone()
        
#         if not test_exists:
#             test_password = generate_password_hash('test123')
#             cursor.execute("""
#                 INSERT INTO users (
#                     username, email, password_hash, full_name, 
#                     batch_year, chapter, position, company, industry,
#                     is_active, created_at, updated_at
#                 ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#             """, (
#                 'testuser', 'test@example.com', test_password, 'Test User',
#                 2020, 'test-chapter', 'Software Developer', 'Test Company', 'technology',
#                 True, datetime.utcnow(), datetime.utcnow()
#             ))
#             print("✓ Test user created (username: testuser, password: test123)")
#         else:
#             print("✓ Test user already exists")
        
#         # Create some sample jobs
#         cursor.execute("SELECT COUNT(*) FROM jobs")
#         job_count = cursor.fetchone()[0]
        
#         if job_count == 0:
#             sample_jobs = [
#                 ('Software Developer', 'TechCorp', 'Great opportunity for developers', 
#                  'Mumbai, India', 'Mumbai', 'Maharashtra', '₹8L - ₹12L', 800000, 1200000, 
#                  'Full-time', False, '["Python", "JavaScript", "React"]'),
#                 ('Data Analyst', 'DataCorp', 'Analyze data and create insights', 
#                  'Bangalore, India', 'Bangalore', 'Karnataka', '₹6L - ₹10L', 600000, 1000000,
#                  'Full-time', True, '["SQL", "Python", "Excel"]'),
#                 ('Content Writer', 'ContentPro', 'Write engaging content', 
#                  'Chennai, India', 'Chennai', 'Tamil Nadu', '₹3L - ₹5L', 300000, 500000,
#                  'Part-time', True, '["Writing", "SEO", "Research"]')
#             ]
            
#             for job_data in sample_jobs:
#                 cursor.execute("""
#                     INSERT INTO jobs (
#                         title, company, description, location, city, state, 
#                         salary_range, salary_min, salary_max, job_type, is_remote, skills,
#                         posted_by_name, is_active, status, created_at
#                     ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#                 """, (
#                     job_data[0], job_data[1], job_data[2], job_data[3], job_data[4], job_data[5],
#                     job_data[6], job_data[7], job_data[8], job_data[9], job_data[10], job_data[11],
#                     'Alumni Network', True, 'open', datetime.utcnow()
#                 ))
            
#             print(f"✓ Created {len(sample_jobs)} sample jobs")
#         else:
#             print(f"✓ Found {job_count} existing jobs")
        
#         conn.commit()
#         cursor.close()
#         conn.close()
        
#         print("\n" + "="*50)
#         print("DATABASE SETUP COMPLETE!")
#         print("="*50)
#         print("Login credentials:")
#         print("  Admin: admin / admin123")
#         print("  Test User: testuser / test123")
#         print("\nNext steps:")
#         print("1. Run: python app.py")
#         print("2. Open browser to your frontend")
#         print("3. Try logging in!")
        
#         return True
        
#     except Exception as e:
#         print(f"Database setup error: {e}")
#         return False

# def test_connection():
#     """Test the database connection"""
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
#         cursor = conn.cursor()
#         cursor.execute("SELECT COUNT(*) FROM users")
#         user_count = cursor.fetchone()[0]
#         print(f"✓ Database connected successfully. Found {user_count} users.")
#         cursor.close()
#         conn.close()
#         return True
#     except Exception as e:
#         print(f"✗ Database connection failed: {e}")
#         return False

# if __name__ == '__main__':
#     print("QUICK DATABASE SETUP FOR ALUMNI MEET 2025")
#     print("="*50)
    
#     if create_database_and_user():
#         test_connection()
#     else:
#         print("Setup failed. Che#!/usr/bin/env python3
# # quick_database_fix.py - Quick setup for Alumni Meet 2025

# import psycopg2
# from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
# from werkzeug.security import generate_password_hash
# from datetime import datetime
# import json

# def create_database_and_user():
#     """Create database and admin user"""
#     print("Creating database and admin user...")
    
#     # First, connect to postgres database to create vimala_db
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='postgres',
#             port=5432
#         )
#         conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
#         cursor = conn.cursor()
        
#         # Check if database exists
#         cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'vimala_db'")
#         exists = cursor.fetchone()
        
#         if not exists:
#             cursor.execute('CREATE DATABASE vimala_db')
#             print("✓ Database 'vimala_db' created")
#         else:
#             print("✓ Database 'vimala_db' already exists")
            
#         cursor.close()
#         conn.close()
        
#     except Exception as e:
#         print(f"Database creation error: {e}")
#         return False
    
#     # Now connect to vimala_db and create tables
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
#         cursor = conn.cursor()
        
#         # Create users table
#         cursor.execute("""
#             CREATE TABLE IF NOT EXISTS users (
#                 id SERIAL PRIMARY KEY,
#                 username VARCHAR(80) UNIQUE NOT NULL,
#                 email VARCHAR(120) UNIQUE NOT NULL,
#                 password_hash VARCHAR(255) NOT NULL,
#                 full_name VARCHAR(100) NOT NULL,
#                 batch_year INTEGER NOT NULL,
#                 chapter VARCHAR(50) NOT NULL,
#                 position VARCHAR(100) NOT NULL,
#                 company VARCHAR(100) NOT NULL,
#                 industry VARCHAR(50) NOT NULL,
#                 location VARCHAR(100),
#                 bio TEXT,
#                 phone VARCHAR(20),
#                 linkedin VARCHAR(200),
#                 website VARCHAR(200),
#                 experience VARCHAR(20),
#                 profile_completeness INTEGER DEFAULT 0,
#                 is_active BOOLEAN DEFAULT TRUE,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#             )
#         """)
        
#         # Create jobs table
#         cursor.execute("""
#             CREATE TABLE IF NOT EXISTS jobs (
#                 id SERIAL PRIMARY KEY,
#                 title VARCHAR(200) NOT NULL,
#                 company VARCHAR(100) NOT NULL,
#                 description TEXT,
#                 location VARCHAR(100),
#                 city VARCHAR(50),
#                 state VARCHAR(50),
#                 country VARCHAR(50) DEFAULT 'India',
#                 postal_code VARCHAR(20),
#                 salary_range VARCHAR(50),
#                 salary_min INTEGER,
#                 salary_max INTEGER,
#                 job_type VARCHAR(50) DEFAULT 'Full-time',
#                 is_remote BOOLEAN DEFAULT FALSE,
#                 skills JSON,
#                 experience_required VARCHAR(50),
#                 education_required VARCHAR(100),
#                 posted_by INTEGER REFERENCES users(id),
#                 posted_by_name VARCHAR(100),
#                 posted_by_batch INTEGER,
#                 view_count INTEGER DEFAULT 0,
#                 application_count INTEGER DEFAULT 0,
#                 featured BOOLEAN DEFAULT FALSE,
#                 urgency_level VARCHAR(20) DEFAULT 'normal',
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 expires_at TIMESTAMP,
#                 is_active BOOLEAN DEFAULT TRUE,
#                 status VARCHAR(20) DEFAULT 'open'
#             )
#         """)
        
#         # Create saved_jobs table
#         cursor.execute("""
#             CREATE TABLE IF NOT EXISTS saved_jobs (
#                 id SERIAL PRIMARY KEY,
#                 user_id INTEGER REFERENCES users(id) NOT NULL,
#                 job_id INTEGER REFERENCES jobs(id) NOT NULL,
#                 saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 notes TEXT,
#                 UNIQUE(user_id, job_id)
#             )
#         """)
        
#         print("✓ Tables created successfully")
        
#         # Check if admin user exists
#         cursor.execute("SELECT id FROM users WHERE username = 'admin'")
#         admin_exists = cursor.fetchone()
        
#         if not admin_exists:
#             # Create admin user
#             admin_password = generate_password_hash('admin123')
#             cursor.execute("""
#                 INSERT INTO users (
#                     username, email, password_hash, full_name, 
#                     batch_year, chapter, position, company, industry,
#                     location, bio, is_active, created_at, updated_at
#                 ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#             """, (
#                 'admin', 'admin@alumnimeet.com', admin_password, 'Admin User',
#                 2020, 'global', 'System Administrator', 'Alumni Meet', 'technology',
#                 'Global', 'System administrator for Alumni Meet platform', 
#                 True, datetime.utcnow(), datetime.utcnow()
#             ))
#             print("✓ Admin user created (username: admin, password: admin123)")
#         else:
#             print("✓ Admin user already exists")
        
#         # Create a test user
#         cursor.execute("SELECT id FROM users WHERE username = 'testuser'")
#         test_exists = cursor.fetchone()
        
#         if not test_exists:
#             test_password = generate_password_hash('test123')
#             cursor.execute("""
#                 INSERT INTO users (
#                     username, email, password_hash, full_name, 
#                     batch_year, chapter, position, company, industry,
#                     is_active, created_at, updated_at
#                 ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#             """, (
#                 'testuser', 'test@example.com', test_password, 'Test User',
#                 2020, 'test-chapter', 'Software Developer', 'Test Company', 'technology',
#                 True, datetime.utcnow(), datetime.utcnow()
#             ))
#             print("✓ Test user created (username: testuser, password: test123)")
#         else:
#             print("✓ Test user already exists")
        
#         # Create some sample jobs
#         cursor.execute("SELECT COUNT(*) FROM jobs")
#         job_count = cursor.fetchone()[0]
        
#         if job_count == 0:
#             sample_jobs = [
#                 ('Software Developer', 'TechCorp', 'Great opportunity for developers', 
#                  'Mumbai, India', 'Mumbai', 'Maharashtra', '₹8L - ₹12L', 800000, 1200000, 
#                  'Full-time', False, '["Python", "JavaScript", "React"]'),
#                 ('Data Analyst', 'DataCorp', 'Analyze data and create insights', 
#                  'Bangalore, India', 'Bangalore', 'Karnataka', '₹6L - ₹10L', 600000, 1000000,
#                  'Full-time', True, '["SQL", "Python", "Excel"]'),
#                 ('Content Writer', 'ContentPro', 'Write engaging content', 
#                  'Chennai, India', 'Chennai', 'Tamil Nadu', '₹3L - ₹5L', 300000, 500000,
#                  'Part-time', True, '["Writing", "SEO", "Research"]')
#             ]
            
#             for job_data in sample_jobs:
#                 cursor.execute("""
#                     INSERT INTO jobs (
#                         title, company, description, location, city, state, 
#                         salary_range, salary_min, salary_max, job_type, is_remote, skills,
#                         posted_by_name, is_active, status, created_at
#                     ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#                 """, (
#                     job_data[0], job_data[1], job_data[2], job_data[3], job_data[4], job_data[5],
#                     job_data[6], job_data[7], job_data[8], job_data[9], job_data[10], job_data[11],
#                     'Alumni Network', True, 'open', datetime.utcnow()
#                 ))
            
#             print(f"✓ Created {len(sample_jobs)} sample jobs")
#         else:
#             print(f"✓ Found {job_count} existing jobs")
        
#         conn.commit()
#         cursor.close()
#         conn.close()
        
#         print("\n" + "="*50)
#         print("DATABASE SETUP COMPLETE!")
#         print("="*50)
#         print("Login credentials:")
#         print("  Admin: admin / admin123")
#         print("  Test User: testuser / test123")
#         print("\nNext steps:")
#         print("1. Run: python app.py")
#         print("2. Open browser to your frontend")
#         print("3. Try logging in!")
        
#         return True
        
#     except Exception as e:
#         print(f"Database setup error: {e}")
#         return False

# def test_connection():
#     """Test the database connection"""
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
#         cursor = conn.cursor()
#         cursor.execute("SELECT COUNT(*) FROM users")
#         user_count = cursor.fetchone()[0]
#         print(f"✓ Database connected successfully. Found {user_count} users.")
#         cursor.close()
#         conn.close()
#         return True
#     except Exception as e:
#         print(f"✗ Database connection failed: {e}")
#         return False

# if __name__ == '__main__':
#     print("QUICK DATABASE SETUP FOR ALUMNI MEET 2025")
#     print("="*50)
    
#     if create_database_and_user():
#         test_connection()
#     else:
#         print("Setup failed. Check PostgreSQL is running and credentials are correct.")ck PostgreSQL is running and credentials are correct.")