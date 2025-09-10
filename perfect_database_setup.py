# # # # Perfect Database Setup for Alumni Meet 2025 Platform
# # # # Clean, error-free setup that matches frontend exactly

# # # import sys
# # # import os
# # # from flask import Flask
# # # from flask_sqlalchemy import SQLAlchemy
# # # from werkzeug.security import generate_password_hash
# # # from datetime import datetime, timedelta
# # # import psycopg2
# # # from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
# # # import logging

# # # # Configure logging
# # # logging.basicConfig(level=logging.INFO)
# # # logger = logging.getLogger(__name__)

# # # app = Flask(__name__)
# # # app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://vimala_user:thinkpad@localhost/vimala_db'
# # # app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# # # db = SQLAlchemy(app)

# # # # ===============================
# # # # PERFECT DATABASE MODELS - MATCHES FRONTEND EXACTLY
# # # # ===============================

# # # class User(db.Model):
# # #     __tablename__ = 'users'
    
# # #     # Primary key
# # #     id = db.Column(db.Integer, primary_key=True)
    
# # #     # Authentication fields
# # #     username = db.Column(db.String(80), unique=True, nullable=False)
# # #     email = db.Column(db.String(120), unique=True, nullable=False)
# # #     password_hash = db.Column(db.String(255), nullable=False)
    
# # #     # Basic profile information - EXACT MATCH TO FRONTEND
# # #     full_name = db.Column(db.String(100), nullable=False)
# # #     batch_year = db.Column(db.Integer, nullable=False)  # NOT 'batch' - this was the error!
# # #     chapter = db.Column(db.String(50), nullable=False)
# # #     bio = db.Column(db.Text)
# # #     location = db.Column(db.String(100))
    
# # #     # Professional information
# # #     position = db.Column(db.String(100), nullable=False)
# # #     company = db.Column(db.String(100), nullable=False)
# # #     industry = db.Column(db.String(50), nullable=False)
# # #     experience = db.Column(db.String(20))  # '0-1', '2-5', '6-10', '10+'
    
# # #     # Contact information
# # #     phone = db.Column(db.String(20))
# # #     linkedin = db.Column(db.String(200))
# # #     website = db.Column(db.String(200))
    
# # #     # Profile management
# # #     profile_completeness = db.Column(db.Integer, default=0)
# # #     profile_picture_url = db.Column(db.String(500))
    
# # #     # Privacy settings
# # #     show_phone = db.Column(db.Boolean, default=False)
# # #     show_email = db.Column(db.Boolean, default=True)
# # #     show_linkedin = db.Column(db.Boolean, default=True)
# # #     profile_visibility = db.Column(db.String(20), default='public')
    
# # #     # Status and verification
# # #     is_active = db.Column(db.Boolean, default=True)
# # #     is_verified = db.Column(db.Boolean, default=False)
# # #     email_verified = db.Column(db.Boolean, default=False)
    
# # #     # Timestamps
# # #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# # #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
# # #     last_login = db.Column(db.DateTime)
    
# # #     def set_password(self, password):
# # #         self.password_hash = generate_password_hash(password)
    
# # #     def calculate_profile_completeness(self):
# # #         fields = {
# # #             'full_name': 5, 'email': 5, 'batch_year': 5, 'bio': 10, 'location': 5,
# # #             'position': 15, 'company': 15, 'industry': 10, 'experience': 10,
# # #             'phone': 7, 'linkedin': 7, 'website': 6
# # #         }
        
# # #         total_score = 0
# # #         max_score = sum(fields.values())
        
# # #         for field, score in fields.items():
# # #             value = getattr(self, field, None)
# # #             if value and str(value).strip():
# # #                 total_score += score
        
# # #         percentage = round((total_score / max_score) * 100)
# # #         self.profile_completeness = percentage
# # #         return percentage
    
# # #     def to_dict(self):
# # #         return {
# # #             'id': self.id,
# # #             'username': self.username,
# # #             'email': self.email,
# # #             'full_name': self.full_name,
# # #             'batch_year': self.batch_year,  # Consistent naming
# # #             'chapter': self.chapter,
# # #             'position': self.position,
# # #             'company': self.company,
# # #             'industry': self.industry,
# # #             'location': self.location,
# # #             'bio': self.bio,
# # #             'phone': self.phone,
# # #             'linkedin': self.linkedin,
# # #             'website': self.website,
# # #             'experience': self.experience,
# # #             'profile_completeness': self.profile_completeness,
# # #             'profile_picture_url': self.profile_picture_url,
# # #             'created_at': self.created_at.isoformat() if self.created_at else None
# # #         }

# # # class Job(db.Model):
# # #     __tablename__ = 'jobs'
    
# # #     # Primary key
# # #     id = db.Column(db.Integer, primary_key=True)
    
# # #     # Basic job information
# # #     title = db.Column(db.String(200), nullable=False)
# # #     company = db.Column(db.String(100), nullable=False)
# # #     description = db.Column(db.Text, nullable=False)
# # #     requirements = db.Column(db.Text)
# # #     responsibilities = db.Column(db.Text)
    
# # #     # Location information - STRUCTURED FOR PERFECT SEARCH
# # #     location = db.Column(db.String(100), nullable=False)  # Full location string for display
# # #     city = db.Column(db.String(50))
# # #     state = db.Column(db.String(50))
# # #     country = db.Column(db.String(50), default='India')
# # #     postal_code = db.Column(db.String(20))
    
# # #     # Job classification
# # #     job_type = db.Column(db.String(50), default='Full-time')
# # #     employment_type = db.Column(db.String(50))  # 'Permanent', 'Temporary', 'Freelance'
# # #     industry_sector = db.Column(db.String(100))
    
# # #     # Remote work options
# # #     is_remote = db.Column(db.Boolean, default=False)
# # #     remote_type = db.Column(db.String(30))  # 'fully-remote', 'hybrid', 'on-site'
    
# # #     # Compensation - PERFECT FOR FRONTEND FILTERS
# # #     salary_range = db.Column(db.String(50))
# # #     salary_min = db.Column(db.Integer)
# # #     salary_max = db.Column(db.Integer)
# # #     currency = db.Column(db.String(10), default='INR')
# # #     salary_frequency = db.Column(db.String(20), default='annual')
    
# # #     # Requirements - USING TEXT ARRAYS (NOT JSON - AVOIDS ERRORS)
# # #     skills = db.Column(db.Text)  # Store as comma-separated string, parse in app
# # #     experience_required = db.Column(db.String(50))
# # #     education_required = db.Column(db.String(100))
    
# # #     # Posting information
# # #     posted_by = db.Column(db.Integer, db.ForeignKey('users.id'))
# # #     posted_by_name = db.Column(db.String(100))
# # #     posted_by_batch = db.Column(db.Integer)  # Consistent with batch_year
# # #     posted_by_contact = db.Column(db.String(200))
    
# # #     # Application process
# # #     application_url = db.Column(db.String(500))
# # #     application_email = db.Column(db.String(200))
# # #     application_instructions = db.Column(db.Text)
    
# # #     # Job metrics and tracking
# # #     view_count = db.Column(db.Integer, default=0)
# # #     application_count = db.Column(db.Integer, default=0)
# # #     save_count = db.Column(db.Integer, default=0)  # Track how many users saved this job
    
# # #     # Job status and features
# # #     is_active = db.Column(db.Boolean, default=True)
# # #     status = db.Column(db.String(20), default='open')
# # #     featured = db.Column(db.Boolean, default=False)
# # #     urgency_level = db.Column(db.String(20), default='normal')
    
# # #     # Approval system
# # #     is_approved = db.Column(db.Boolean, default=True)
# # #     rejection_reason = db.Column(db.Text)
    
# # #     # Dates
# # #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# # #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
# # #     expires_at = db.Column(db.DateTime, default=lambda: datetime.utcnow() + timedelta(days=30))
# # #     filled_at = db.Column(db.DateTime)
    
# # #     # SEO and categorization
# # #     slug = db.Column(db.String(300))
    
# # #     def get_skills_list(self):
# # #         """Convert comma-separated skills to list"""
# # #         if self.skills:
# # #             return [skill.strip() for skill in self.skills.split(',') if skill.strip()]
# # #         return []
    
# # #     def set_skills_list(self, skills_list):
# # #         """Convert list to comma-separated string"""
# # #         if skills_list and isinstance(skills_list, list):
# # #             self.skills = ', '.join(skills_list)
# # #         else:
# # #             self.skills = ''
    
# # #     def to_dict(self):
# # #         return {
# # #             'id': self.id,
# # #             'title': self.title,
# # #             'company': self.company,
# # #             'description': self.description,
# # #             'requirements': self.requirements,
# # #             'responsibilities': self.responsibilities,
# # #             'location': self.location,
# # #             'city': self.city,
# # #             'state': self.state,
# # #             'country': self.country,
# # #             'job_type': self.job_type,
# # #             'employment_type': self.employment_type,
# # #             'is_remote': self.is_remote,
# # #             'remote_type': self.remote_type,
# # #             'salary_range': self.salary_range,
# # #             'salary_min': self.salary_min,
# # #             'salary_max': self.salary_max,
# # #             'currency': self.currency,
# # #             'skills': self.get_skills_list(),
# # #             'experience_required': self.experience_required,
# # #             'education_required': self.education_required,
# # #             'posted_by': self.posted_by,
# # #             'posted_by_name': self.posted_by_name,
# # #             'posted_by_batch': self.posted_by_batch,
# # #             'view_count': self.view_count,
# # #             'application_count': self.application_count,
# # #             'save_count': self.save_count,
# # #             'featured': self.featured,
# # #             'urgency_level': self.urgency_level,
# # #             'is_active': self.is_active,
# # #             'status': self.status,
# # #             'created_at': self.created_at.isoformat() if self.created_at else None,
# # #             'expires_at': self.expires_at.isoformat() if self.expires_at else None
# # #         }

# # # class SavedJob(db.Model):
# # #     __tablename__ = 'saved_jobs'
    
# # #     # Primary key
# # #     id = db.Column(db.Integer, primary_key=True)
    
# # #     # Foreign keys
# # #     user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
# # #     job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=False)
    
# # #     # Save metadata
# # #     saved_at = db.Column(db.DateTime, default=datetime.utcnow)
# # #     notes = db.Column(db.Text)  # User's personal notes about the job
# # #     priority = db.Column(db.Integer, default=0)  # User can prioritize saved jobs (1-5)
    
# # #     # Application tracking
# # #     applied = db.Column(db.Boolean, default=False)
# # #     applied_at = db.Column(db.DateTime)
# # #     application_status = db.Column(db.String(50))  # 'pending', 'reviewed', 'interviewed', etc.
    
# # #     # Reminders and follow-ups
# # #     reminder_set = db.Column(db.Boolean, default=False)
# # #     reminder_date = db.Column(db.DateTime)
# # #     follow_up_date = db.Column(db.Date)
# # #     notification_sent = db.Column(db.Boolean, default=False)
    
# # #     # Relationships
# # #     user = db.relationship('User', backref='saved_jobs')
# # #     job = db.relationship('Job', backref='saved_by_users')
    
# # #     # Unique constraint - user can't save same job twice
# # #     __table_args__ = (db.UniqueConstraint('user_id', 'job_id', name='unique_user_job_save'),)
    
# # #     def to_dict(self):
# # #         return {
# # #             'id': self.id,
# # #             'user_id': self.user_id,
# # #             'job_id': self.job_id,
# # #             'saved_at': self.saved_at.isoformat() if self.saved_at else None,
# # #             'notes': self.notes,
# # #             'priority': self.priority,
# # #             'applied': self.applied,
# # #             'applied_at': self.applied_at.isoformat() if self.applied_at else None,
# # #             'application_status': self.application_status,
# # #             'job': self.job.to_dict() if self.job else None
# # #         }

# # # class Business(db.Model):
# # #     __tablename__ = 'businesses'
    
# # #     # Primary key
# # #     id = db.Column(db.Integer, primary_key=True)
    
# # #     # Basic information
# # #     name = db.Column(db.String(200), nullable=False)
# # #     description = db.Column(db.Text)
# # #     tagline = db.Column(db.String(500))
    
# # #     # Business classification
# # #     industry = db.Column(db.String(100))
# # #     business_type = db.Column(db.String(50))  # 'startup', 'small_business', etc.
# # #     size = db.Column(db.String(50))  # '1-10', '11-50', etc.
# # #     founded_year = db.Column(db.Integer)
    
# # #     # Location
# # #     location = db.Column(db.String(100))
# # #     city = db.Column(db.String(50))
# # #     state = db.Column(db.String(50))
# # #     country = db.Column(db.String(50), default='India')
    
# # #     # Contact information
# # #     website = db.Column(db.String(200))
# # #     email = db.Column(db.String(200))
# # #     phone = db.Column(db.String(20))
    
# # #     # Social media
# # #     linkedin = db.Column(db.String(200))
# # #     facebook = db.Column(db.String(200))
# # #     twitter = db.Column(db.String(200))
# # #     instagram = db.Column(db.String(200))
    
# # #     # Business offerings - USING TEXT FOR SIMPLICITY
# # #     services = db.Column(db.Text)  # Comma-separated services
# # #     products = db.Column(db.Text)  # Comma-separated products
# # #     target_market = db.Column(db.String(200))
    
# # #     # Media
# # #     logo_url = db.Column(db.String(500))
# # #     cover_image_url = db.Column(db.String(500))
    
# # #     # Owner information
# # #     owner_id = db.Column(db.Integer, db.ForeignKey('users.id'))
# # #     owner_name = db.Column(db.String(100))
# # #     owner_batch = db.Column(db.Integer)  # Consistent with batch_year
    
# # #     # Business metrics
# # #     view_count = db.Column(db.Integer, default=0)
# # #     contact_count = db.Column(db.Integer, default=0)
# # #     rating = db.Column(db.Numeric(3,2), default=0.0)
# # #     review_count = db.Column(db.Integer, default=0)
    
# # #     # Status
# # #     is_active = db.Column(db.Boolean, default=True)
# # #     is_verified = db.Column(db.Boolean, default=False)
# # #     verification_date = db.Column(db.DateTime)
    
# # #     # SEO
# # #     slug = db.Column(db.String(300))
    
# # #     # Timestamps
# # #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# # #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
# # #     def get_services_list(self):
# # #         """Convert comma-separated services to list"""
# # #         if self.services:
# # #             return [service.strip() for service in self.services.split(',') if service.strip()]
# # #         return []
    
# # #     def to_dict(self):
# # #         return {
# # #             'id': self.id,
# # #             'name': self.name,
# # #             'description': self.description,
# # #             'tagline': self.tagline,
# # #             'industry': self.industry,
# # #             'business_type': self.business_type,
# # #             'size': self.size,
# # #             'founded_year': self.founded_year,
# # #             'location': self.location,
# # #             'city': self.city,
# # #             'state': self.state,
# # #             'country': self.country,
# # #             'website': self.website,
# # #             'email': self.email,
# # #             'phone': self.phone,
# # #             'services': self.get_services_list(),
# # #             'owner_id': self.owner_id,
# # #             'owner_name': self.owner_name,
# # #             'owner_batch': self.owner_batch,
# # #             'view_count': self.view_count,
# # #             'rating': float(self.rating) if self.rating else 0.0,
# # #             'review_count': self.review_count,
# # #             'is_verified': self.is_verified,
# # #             'created_at': self.created_at.isoformat() if self.created_at else None
# # #         }

# # # class Event(db.Model):
# # #     __tablename__ = 'events'
    
# # #     # Primary key
# # #     id = db.Column(db.Integer, primary_key=True)
    
# # #     # Basic event information
# # #     title = db.Column(db.String(200), nullable=False)
# # #     description = db.Column(db.Text)
# # #     agenda = db.Column(db.Text)
    
# # #     # Event classification
# # #     event_type = db.Column(db.String(50))  # 'networking', 'workshop', etc.
# # #     category = db.Column(db.String(100))
    
# # #     # Date and time
# # #     event_date = db.Column(db.DateTime, nullable=False)
# # #     end_date = db.Column(db.DateTime)
# # #     duration_hours = db.Column(db.Numeric(4,2))
# # #     timezone = db.Column(db.String(50), default='Asia/Kolkata')
    
# # #     # Location
# # #     location = db.Column(db.String(200))
# # #     venue_name = db.Column(db.String(200))
# # #     address = db.Column(db.Text)
# # #     city = db.Column(db.String(50))
# # #     state = db.Column(db.String(50))
# # #     country = db.Column(db.String(50), default='India')
    
# # #     # Virtual event support
# # #     is_virtual = db.Column(db.Boolean, default=False)
# # #     virtual_platform = db.Column(db.String(100))  # 'zoom', 'teams', etc.
# # #     meeting_url = db.Column(db.String(500))
# # #     meeting_id = db.Column(db.String(100))
# # #     meeting_password = db.Column(db.String(100))
    
# # #     # Event organization
# # #     organizer_id = db.Column(db.Integer, db.ForeignKey('users.id'))
# # #     organizer_name = db.Column(db.String(100))
# # #     chapter = db.Column(db.String(50), default='global')
    
# # #     # Attendance
# # #     max_attendees = db.Column(db.Integer)
# # #     current_attendees = db.Column(db.Integer, default=0)
# # #     registration_required = db.Column(db.Boolean, default=True)
# # #     registration_deadline = db.Column(db.DateTime)
    
# # #     # Pricing
# # #     is_paid_event = db.Column(db.Boolean, default=False)
# # #     ticket_price = db.Column(db.Numeric(10,2))
# # #     currency = db.Column(db.String(10), default='INR')
    
# # #     # Event media
# # #     image_url = db.Column(db.String(500))
    
# # #     # Event status
# # #     status = db.Column(db.String(30), default='scheduled')
# # #     is_active = db.Column(db.Boolean, default=True)
# # #     is_featured = db.Column(db.Boolean, default=False)
    
# # #     # SEO
# # #     slug = db.Column(db.String(300))
    
# # #     # Timestamps
# # #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# # #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
# # #     def to_dict(self):
# # #         return {
# # #             'id': self.id,
# # #             'title': self.title,
# # #             'description': self.description,
# # #             'event_type': self.event_type,
# # #             'category': self.category,
# # #             'event_date': self.event_date.isoformat() if self.event_date else None,
# # #             'end_date': self.end_date.isoformat() if self.end_date else None,
# # #             'location': self.location,
# # #             'venue_name': self.venue_name,
# # #             'is_virtual': self.is_virtual,
# # #             'virtual_platform': self.virtual_platform,
# # #             'meeting_url': self.meeting_url,
# # #             'organizer_id': self.organizer_id,
# # #             'organizer_name': self.organizer_name,
# # #             'chapter': self.chapter,
# # #             'max_attendees': self.max_attendees,
# # #             'current_attendees': self.current_attendees,
# # #             'is_paid_event': self.is_paid_event,
# # #             'ticket_price': float(self.ticket_price) if self.ticket_price else None,
# # #             'status': self.status,
# # #             'is_featured': self.is_featured,
# # #             'created_at': self.created_at.isoformat() if self.created_at else None
# # #         }

# # # class LoginSession(db.Model):
# # #     __tablename__ = 'login_sessions'
    
# # #     id = db.Column(db.Integer, primary_key=True)
# # #     user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
# # #     login_time = db.Column(db.DateTime, default=datetime.utcnow)
# # #     logout_time = db.Column(db.DateTime)
# # #     ip_address = db.Column(db.String(45))
# # #     user_agent = db.Column(db.String(500))
# # #     device_type = db.Column(db.String(50))
# # #     is_active = db.Column(db.Boolean, default=True)
# # #     expires_at = db.Column(db.DateTime, default=lambda: datetime.utcnow() + timedelta(days=7))

# # # class UserPreferences(db.Model):
# # #     __tablename__ = 'user_preferences'
    
# # #     id = db.Column(db.Integer, primary_key=True)
# # #     user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    
# # #     # Notification preferences
# # #     email_notifications = db.Column(db.Boolean, default=True)
# # #     job_alerts = db.Column(db.Boolean, default=True)
# # #     event_reminders = db.Column(db.Boolean, default=True)
# # #     connection_requests = db.Column(db.Boolean, default=True)
# # #     newsletter = db.Column(db.Boolean, default=True)
    
# # #     # Privacy preferences
# # #     allow_messages_from = db.Column(db.String(20), default='everyone')
# # #     appear_in_search = db.Column(db.Boolean, default=True)
    
# # #     # Email settings
# # #     email_frequency = db.Column(db.String(20), default='immediate')
    
# # #     # Timestamps
# # #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# # #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# # # # ===============================
# # # # DATABASE CREATION FUNCTIONS - ERROR-FREE
# # # # ===============================

# # # def create_database():
# # #     """Create PostgreSQL database if it doesn't exist"""
# # #     db_params = {
# # #         'host': 'localhost',
# # #         'user': 'vimala_user',
# # #         'password': 'thinkpad',
# # #         'port': 5432,
# # #         'database': 'postgres'
# # #     }
    
# # #     try:
# # #         conn = psycopg2.connect(**db_params)
# # #         conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
# # #         cursor = conn.cursor()
        
# # #         # Check if database exists
# # #         cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'vimala_db'")
# # #         exists = cursor.fetchone()
        
# # #         if not exists:
# # #             cursor.execute('CREATE DATABASE vimala_db')
# # #             logger.info("✓ Database 'vimala_db' created successfully!")
# # #         else:
# # #             logger.info("✓ Database 'vimala_db' already exists")
        
# # #         cursor.close()
# # #         conn.close()
# # #         return True
        
# # #     except Exception as e:
# # #         logger.error(f"✗ Error creating database: {e}")
# # #         return False

# # # def setup_database():
# # #     """Setup database tables and sample data - PERFECT ALIGNMENT"""
# # #     with app.app_context():
# # #         try:
# # #             logger.info("Creating database tables...")
            
# # #             # Drop all existing tables to start fresh
# # #             db.drop_all()
# # #             logger.info("✓ Dropped all existing tables")
            
# # #             # Create all tables with perfect structure
# # #             db.create_all()
# # #             logger.info("✓ Created all database tables successfully!")
            
# # #             # Create admin user with consistent field names
# # #             admin = User(
# # #                 username='admin',
# # #                 email='admin@alumnimeet.com',
# # #                 full_name='Admin User',
# # #                 batch_year=2020,  # Using batch_year consistently
# # #                 chapter='global',
# # #                 position='System Administrator',
# # #                 company='Alumni Meet',
# # #                 industry='technology',
# # #                 location='Global',
# # #                 bio='System administrator for Alumni Meet 2025 platform',
# # #                 phone='+1-555-0123',
# # #                 linkedin='https://linkedin.com/in/admin',
# # #                 website='https://alumnimeet.com',
# # #                 experience='10+'
# # #             )
# # #             admin.set_password('admin123')
# # #             admin.calculate_profile_completeness()
# # #             db.session.add(admin)
            
# # #             # Create sample users - ALL FIELD NAMES MATCH
# # #             sample_users = [
# # #                 {
# # #                     'username': 'john_doe',
# # #                     'email': 'john@example.com',
# # #                     'full_name': 'John Doe',
# # #                     'batch_year': 2018,
# # #                     'chapter': 'usa-west',
# # #                     'position': 'Senior Software Engineer',
# # #                     'company': 'Tech Corp',
# # #                     'industry': 'technology',
# # #                     'location': 'San Francisco, CA, USA',
# # #                     'bio': 'Passionate software engineer with 6+ years experience',
# # #                     'phone': '+1-555-0124',
# # #                     'linkedin': 'https://linkedin.com/in/johndoe',
# # #                     'website': 'https://johndoe.dev',
# # #                     'experience': '6-10',
# # #                     'password': 'password123'
# # #                 },
# # #                 {
# # #                     'username': 'sarah_johnson',
# # #                     'email': 'sarah@example.com',
# # #                     'full_name': 'Sarah Johnson',
# # #                     'batch_year': 2019,
# # #                     'chapter': 'uk-london',
# # #                     'position': 'Product Manager',
# # #                     'company': 'Innovation Labs',
# # #                     'industry': 'consulting',
# # #                     'location': 'London, UK',
# # #                     'bio': 'Product strategist focused on user experience',
# # #                     'phone': '+44-20-7946-0958',
# # #                     'linkedin': 'https://linkedin.com/in/sarahjohnson',
# # #                     'experience': '2-5',
# # #                     'password': 'password123'
# # #                 },
# # #                 {
# # #                     'username': 'ravi_kumar',
# # #                     'email': 'ravi@example.com',
# # #                     'full_name': 'Ravi Kumar',
# # #                     'batch_year': 2020,
# # #                     'chapter': 'india-mumbai',
# # #                     'position': 'Data Scientist',
# # #                     'company': 'Analytics Pro',
# # #                     'industry': 'technology',
# # #                     'location': 'Madurai, Tamil Nadu, India',
# # #                     'bio': 'AI and machine learning enthusiast',
# # #                     'phone': '+91-9876543210',
# # #                     'linkedin': 'https://linkedin.com/in/ravikumar',
# # #                     'experience': '2-5',
# # #                     'password': 'password123'
# # #                 },
# # #                 {
# # #                     'username': 'mike_chen',
# # #                     'email': 'mike@example.com',
# # #                     'full_name': 'Mike Chen',
# # #                     'batch_year': 2017,
# # #                     'chapter': 'singapore',
# # #                     'position': 'Financial Analyst',
# # #                     'company': 'Global Finance',
# # #                     'industry': 'finance',
# # #                     'location': 'Singapore',
# # #                     'bio': 'Finance professional specializing in market analysis',
# # #                     'phone': '+65-6123-4567',
# # #                     'linkedin': 'https://linkedin.com/in/mikechen',
# # #                     'experience': '6-10',
# # #                     'password': 'password123'
# # #                 }
# # #             ]
            
# # #             for user_data in sample_users:
# # #                 password = user_data.pop('password')
# # #                 user = User(**user_data)
# # #                 user.set_password(password)
# # #                 user.calculate_profile_completeness()
# # #                 db.session.add(user)
            
# # #             # Create sample jobs - PERFECT DATA STRUCTURE
# # #             sample_jobs = [
# # #                 {
# # #                     'title': 'Senior Full-Stack Developer',
# # #                     'company': 'TechCorp Solutions',
# # #                     'description': 'We are looking for an experienced full-stack developer to join our dynamic team. Work with modern technologies like React, Node.js, and cloud platforms.',
# # #                     'location': 'Mumbai, Maharashtra, India',
# # #                     'city': 'Mumbai',
# # #                     'state': 'Maharashtra',
# # #                     'country': 'India',
# # #                     'job_type': 'Full-time',
# # #                     'is_remote': True,
# # #                     'salary_range': '₹12L - ₹18L',
# # #                     'salary_min': 1200000,
# # #                     'salary_max': 1800000,
# # #                     'skills': 'React, Node.js, JavaScript, Python, AWS, MongoDB',
# # #                     'experience_required': '3-5 years',
# # #                     'urgency_level': 'urgent',
# # #                     'featured': True,
# # #                     'posted_by_name': 'John Doe',
# # #                     'posted_by_batch': 2018
# # #                 },
# # #                 {
# # #                     'title': 'Business Development Executive',
# # #                     'company': 'GrowthMax Consulting',
# # #                     'description': 'Drive business growth through strategic partnerships and client relationships. Excellent communication skills required.',
# # #                     'location': 'Bangalore, Karnataka, India',
# # #                     'city': 'Bangalore',
# # #                     'state': 'Karnataka',
# # #                     'country': 'India',
# # #                     'job_type': 'Full-time',
# # #                     'is_remote': False,
# # #                     'salary_range': '₹5L - ₹8L',
# # #                     'salary_min': 500000,
# # #                     'salary_max': 800000,
# # #                     'skills': 'Sales, Business Development, Communication, CRM',
# # #                     'experience_required': '1-3 years',
# # #                     'urgency_level': 'normal',
# # #                     'featured': False,
# # #                     'posted_by_name': 'Sarah Johnson',
# # #                     'posted_by_batch': 2019
# # #                 },
# # #                 {
# # #                     'title': 'Python Developer - AI/ML',
# # #                     'company': 'AI Solutions Ltd',
# # #                     'description': 'Work on cutting-edge AI and machine learning projects using Python. Great opportunity for growth.',
# # #                     'location': 'Delhi, Delhi, India',
# # #                     'city': 'Delhi',
# # #                     'state': 'Delhi',
# # #                     'country': 'India',
# # #                     'job_type': 'Full-time',
# # #                     'is_remote': True,
# # #                     'salary_range': '₹9L - ₹14L',
# # #                     'salary_min': 900000,
# # #                     'salary_max': 1400000,
# # #                     'skills': 'Python, Machine Learning, TensorFlow, Django, AI',
# # #                     'experience_required': '2-4 years',
# # #                     'urgency_level': 'urgent',
# # #                     'featured': True,
# # #                     'posted_by_name': 'Ravi Kumar',
# # #                     'posted_by_batch': 2020
# # #                 },
# # #                 {
# # #                     'title': 'Data Analyst',
# # #                     'company': 'DataInsights Corp',
# # #                     'description': 'Analyze data to provide actionable business insights. Experience with SQL and Python preferred.',
# # #                     'location': 'Chennai, Tamil Nadu, India',
# # #                     'city': 'Chennai',
# # #                     'state': 'Tamil Nadu',
# # #                     'country': 'India',
# # #                     'job_type': 'Full-time',
# # #                     'is_remote': False,
# # #                     'salary_range': '₹6L - ₹10L',
# # #                     'salary_min': 600000,
# # #                     'salary_max': 1000000,
# # #                     'skills': 'SQL, Python, Excel, Data Visualization',
# # #                     'experience_required': '1-3 years',
# # #                     'urgency_level': 'normal',
# # #                     'featured': False,
# # #                     'posted_by_name': 'Mike Chen',
# # #                     'posted_by_batch': 2017
# # #                 },
# # #                 {
# # #                     'title': 'Junior Developer - Tamil Nadu',
# # #                     'company': 'TechStart Madurai',
# # #                     'description': 'Perfect opportunity for junior developers in Tamil Nadu. Local startup with great mentorship.',
# # #                     'location': 'Madurai, Tamil Nadu, India',
# # #                     'city': 'Madurai',
# # #                     'state': 'Tamil Nadu',
# # #                     'country': 'India',
# # #                     'job_type': 'Full-time',
# # #                     'is_remote': False,
# # #                     'salary_range': '₹3L - ₹5L',
# # #                     'salary_min': 300000,
# # #                     'salary_max': 500000,
# # #                     'skills': 'HTML, CSS, JavaScript, React, Learning Attitude',
# # #                     'experience_required': '0-1 years',
# # #                     'urgency_level': 'urgent',
# # #                     'featured': True,
# # #                     'posted_by_name': 'Admin User',
# # #                     'posted_by_batch': 2020
# # #                 }
# # #             ]
            
# # #             for job_data in sample_jobs:
# # #                 # Extract skills for the method
# # #                 skills = job_data.pop('skills', '')
# # #                 posted_by_name = job_data.pop('posted_by_name', 'Alumni Network')
# # #                 posted_by_batch = job_data.pop('posted_by_batch', 2020)
                
# # #                 job = Job(
# # #                     **job_data,
# # #                     posted_by_name=posted_by_name,
# # #                     posted_by_batch=posted_by_batch
# # #                 )
# # #                 job.set_skills_list(skills.split(', ') if skills else [])
# # #                 db.session.add(job)
            
# # #             # Create sample businesses
# # #             sample_businesses = [
# # #                 {
# # #                     'name': 'Alumni Tech Solutions',
# # #                     'description': 'Full-service software development and digital transformation consultancy.',
# # #                     'industry': 'technology',
# # #                     'location': 'Mumbai, Maharashtra, India',
# # #                     'city': 'Mumbai',
# # #                     'state': 'Maharashtra',
# # #                     'website': 'https://alumnitecsolutions.com',
# # #                     'services': 'Web Development, Mobile Apps, Cloud Solutions, DevOps',
# # #                     'owner_name': 'John Doe',
# # #                     'owner_batch': 2018,
# # #                     'owner_id': 2
# # #                 },
# # #                 {
# # #                     'name': 'Strategic Consulting Group',
# # #                     'description': 'Business strategy and management consulting firm.',
# # #                     'industry': 'consulting',
# # #                     'location': 'London, UK',
# # #                     'city': 'London',
# # #                     'country': 'UK',
# # #                     'website': 'https://strategicconsulting.co.uk',
# # #                     'services': 'Business Strategy, Process Optimization, Digital Transformation',
# # #                     'owner_name': 'Sarah Johnson',
# # #                     'owner_batch': 2019,
# # #                     'owner_id': 3
# # #                 },
# # #                 {
# # #                     'name': 'Data Analytics Hub',
# # #                     'description': 'Advanced data analytics and AI solutions provider.',
# # #                     'industry': 'technology',
# # #                     'location': 'Madurai, Tamil Nadu, India',
# # #                     'city': 'Madurai',
# # #                     'state': 'Tamil Nadu',
# # #                     'website': 'https://dataanalyticshub.in',
# # #                     'services': 'Data Analysis, Machine Learning, Business Intelligence',
# # #                     'owner_name': 'Ravi Kumar',
# # #                     'owner_batch': 2020,
# # #                     'owner_id': 4
# # #                 }
# # #             ]
            
# # #             for business_data in sample_businesses:
# # #                 services = business_data.pop('services', '')
# # #                 business = Business(**business_data)
# # #                 business.services = services  # Set services as comma-separated string
# # #                 db.session.add(business)
            
# # #             # Create sample events
# # #             sample_events = [
# # #                 {
# # #                     'title': 'Global Alumni Networking Summit 2025',
# # #                     'description': 'Join alumni worldwide for our biggest networking event of the year.',
# # #                     'event_date': datetime.utcnow() + timedelta(days=45),
# # #                     'location': 'Mumbai, Maharashtra, India',
# # #                     'venue_name': 'Grand Ballroom, Hotel Taj',
# # #                     'city': 'Mumbai',
# # #                     'state': 'Maharashtra',
# # #                     'chapter': 'global',
# # #                     'organizer_name': 'Admin User',
# # #                     'organizer_id': 1,
# # #                     'max_attendees': 500,
# # #                     'is_virtual': False,
# # #                     'event_type': 'networking',
# # #                     'is_featured': True
# # #                 },
# # #                 {
# # #                     'title': 'Tech Career Fair 2025',
# # #                     'description': 'Connect with top tech companies and explore career opportunities.',
# # #                     'event_date': datetime.utcnow() + timedelta(days=20),
# # #                     'location': 'Virtual Event',
# # #                     'venue_name': 'Zoom Platform',
# # #                     'chapter': 'global',
# # #                     'organizer_name': 'John Doe',
# # #                     'organizer_id': 2,
# # #                     'max_attendees': 200,
# # #                     'is_virtual': True,
# # #                     'virtual_platform': 'zoom',
# # #                     'event_type': 'career_fair',
# # #                     'is_featured': True
# # #                 },
# # #                 {
# # #                     'title': 'Tamil Nadu Alumni Meetup',
# # #                     'description': 'Regional meetup for Tamil Nadu-based alumni with networking dinner.',
# # #                     'event_date': datetime.utcnow() + timedelta(days=15),
# # #                     'location': 'Madurai, Tamil Nadu, India',
# # #                     'venue_name': 'Hotel Royal Court',
# # #                     'city': 'Madurai',
# # #                     'state': 'Tamil Nadu',
# # #                     'chapter': 'india-mumbai',
# # #                     'organizer_name': 'Ravi Kumar',
# # #                     'organizer_id': 4,
# # #                     'max_attendees': 50,
# # #                     'is_virtual': False,
# # #                     'event_type': 'networking'
# # #                 }
# # #             ]
            
# # #             for event_data in sample_events:
# # #                 event = Event(**event_data)
# # #                 db.session.add(event)
            
# # #             # Create sample saved jobs
# # #             users = User.query.all()
# # #             jobs = Job.query.all()
            
# # #             if users and jobs:
# # #                 sample_saved_jobs = [
# # #                     {
# # #                         'user_id': users[0].id,
# # #                         'job_id': jobs[0].id,
# # #                         'notes': 'Great company culture and salary range. Need to prepare portfolio.',
# # #                         'priority': 5
# # #                     },
# # #                     {
# # #                         'user_id': users[0].id,
# # #                         'job_id': jobs[2].id,
# # #                         'notes': 'Perfect remote opportunity, matches my AI/ML background.',
# # #                         'priority': 4
# # #                     },
# # #                     {
# # #                         'user_id': users[1].id,
# # #                         'job_id': jobs[1].id,
# # #                         'notes': 'Local opportunity in Bangalore, good for networking.',
# # #                         'priority': 3
# # #                     }
# # #                 ]
                
# # #                 for saved_job_data in sample_saved_jobs:
# # #                     saved_job = SavedJob(**saved_job_data)
# # #                     db.session.add(saved_job)
            
# # #             # Create user preferences for all users
# # #             for user in users:
# # #                 preferences = UserPreferences(user_id=user.id)
# # #                 db.session.add(preferences)
            
# # #             # Commit all changes
# # #             db.session.commit()
            
# # #             print("\n" + "="*70)
# # #             print("✅ PERFECT DATABASE SETUP COMPLETED!")
# # #             print("="*70)
# # #             print(f"📊 Data Summary:")
# # #             print(f"   • Users: {User.query.count()}")
# # #             print(f"   • Jobs: {Job.query.count()}")
# # #             print(f"   • Saved Jobs: {SavedJob.query.count()}")
# # #             print(f"   • Businesses: {Business.query.count()}")
# # #             print(f"   • Events: {Event.query.count()}")
# # #             print(f"   • User Preferences: {UserPreferences.query.count()}")
            
# # #             print(f"\n🔑 Login Credentials:")
# # #             print(f"   • admin / admin123")
# # #             print(f"   • john_doe / password123")
# # #             print(f"   • sarah_johnson / password123")
# # #             print(f"   • ravi_kumar / password123")
# # #             print(f"   • mike_chen / password123")
            
# # #             print(f"\n🎯 Perfect Features:")
# # #             print(f"   ✓ Consistent field naming (batch_year, not batch)")
# # #             print(f"   ✓ No JSON/JSONB conflicts")
# # #             print(f"   ✓ Complete save jobs functionality")
# # #             print(f"   ✓ Location-based job search")
# # #             print(f"   ✓ Alumni network with profiles")
# # #             print(f"   ✓ Business directory")
# # #             print(f"   ✓ Event management")
# # #             print(f"   ✓ User preferences")
            
# # #             print(f"\n🚀 Next Steps:")
# # #             print(f"   1. python app.py")
# # #             print(f"   2. http://127.0.0.1:5000")
# # #             print(f"   3. Test all features!")
# # #             print("="*70)
            
# # #         except Exception as e:
# # #             logger.error(f"✗ Database setup failed: {e}")
# # #             db.session.rollback()
# # #             raise

# # # def add_perfect_indexes():
# # #     """Add performance indexes - NO CONFLICTS"""
# # #     with app.app_context():
# # #         try:
# # #             logger.info("Adding performance indexes...")
            
# # #             # Safe index creation - IF NOT EXISTS prevents conflicts
# # #             indexes = [
# # #                 "CREATE INDEX IF NOT EXISTS idx_users_batch_year ON users(batch_year);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_users_industry ON users(industry);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_users_location ON users(location);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_users_chapter ON users(chapter);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active) WHERE is_active = true;",
                
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_title ON jobs(title);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs(location);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_city_state ON jobs(city, state);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_remote ON jobs(is_remote);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_type ON jobs(job_type);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_salary ON jobs(salary_min, salary_max);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_featured ON jobs(featured) WHERE featured = true;",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_active ON jobs(is_active) WHERE is_active = true;",
# # #                 "CREATE INDEX IF NOT EXISTS idx_jobs_created ON jobs(created_at DESC);",
                
# # #                 "CREATE INDEX IF NOT EXISTS idx_saved_jobs_user ON saved_jobs(user_id);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_saved_jobs_job ON saved_jobs(job_id);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_saved_jobs_saved_at ON saved_jobs(saved_at DESC);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_saved_jobs_priority ON saved_jobs(user_id, priority DESC);",
                
# # #                 "CREATE INDEX IF NOT EXISTS idx_businesses_industry ON businesses(industry);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_businesses_location ON businesses(location);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_businesses_active ON businesses(is_active) WHERE is_active = true;",
                
# # #                 "CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_events_chapter ON events(chapter);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_events_active ON events(is_active) WHERE is_active = true;",
                
# # #                 "CREATE INDEX IF NOT EXISTS idx_login_sessions_user ON login_sessions(user_id);",
# # #                 "CREATE INDEX IF NOT EXISTS idx_login_sessions_active ON login_sessions(is_active) WHERE is_active = true;",
# # #             ]
            
# # #             with db.engine.connect() as connection:
# # #                 for index_sql in indexes:
# # #                     connection.execute(db.text(index_sql))
# # #                 connection.commit()
            
# # #             logger.info("✅ Performance indexes added successfully!")
            
# # #         except Exception as e:
# # #             logger.error(f"✗ Index creation error: {e}")

# # # def verify_perfect_setup():
# # #     """Verify database is working perfectly"""
# # #     with app.app_context():
# # #         try:
# # #             logger.info("Verifying perfect setup...")
            
# # #             # Test all models
# # #             user_count = User.query.count()
# # #             job_count = Job.query.count()
# # #             saved_count = SavedJob.query.count()
# # #             business_count = Business.query.count()
# # #             event_count = Event.query.count()
            
# # #             # Test relationships
# # #             saved_job = SavedJob.query.first()
# # #             if saved_job and saved_job.user and saved_job.job:
# # #                 logger.info(f"✓ SavedJob relationship: User '{saved_job.user.username}' saved '{saved_job.job.title}'")
            
# # #             # Test location queries
# # #             tamil_nadu_jobs = Job.query.filter(Job.state == 'Tamil Nadu').count()
# # #             logger.info(f"✓ Tamil Nadu jobs: {tamil_nadu_jobs}")
            
# # #             # Test skills functionality
# # #             job_with_skills = Job.query.filter(Job.skills.isnot(None)).first()
# # #             if job_with_skills:
# # #                 skills_list = job_with_skills.get_skills_list()
# # #                 logger.info(f"✓ Skills parsing works: {len(skills_list)} skills found")
            
# # #             # Test consistency
# # #             batch_year_users = User.query.filter(User.batch_year.isnot(None)).count()
# # #             logger.info(f"✓ Consistent batch_year field: {batch_year_users} users")
            
# # #             logger.info("✅ Database verification completed - PERFECT!")
# # #             return True
            
# # #         except Exception as e:
# # #             logger.error(f"✗ Verification failed: {e}")
# # #             return False

# # # def main():
# # #     """Main execution - PERFECT SETUP"""
# # #     print("="*70)
# # #     print("🚀 ALUMNI MEET 2025 - PERFECT DATABASE SETUP")
# # #     print("="*70)
    
# # #     try:
# # #         # Step 1: Create database
# # #         logger.info("Step 1: Creating database...")
# # #         if not create_database():
# # #             return False
        
# # #         # Step 2: Setup tables and data
# # #         logger.info("Step 2: Setting up perfect tables and data...")
# # #         setup_database()
        
# # #         # Step 3: Add indexes
# # #         logger.info("Step 3: Adding performance indexes...")
# # #         add_perfect_indexes()
        
# # #         # Step 4: Verify everything
# # #         logger.info("Step 4: Verifying setup...")
# # #         if not verify_perfect_setup():
# # #             return False
        
# # #         return True
        
# # #     except Exception as e:
# # #         logger.error(f"Setup failed: {e}")
# # #         return False

# # # if __name__ == '__main__':
# # #     if main():
# # #         print("\n🎉 PERFECT SETUP COMPLETED!")
# # #         print("Your Alumni Meet 2025 platform is ready with:")
# # #         print("• Zero field name conflicts")
# # #         print("• Perfect save jobs functionality") 
# # #         print("• Complete location-based search")
# # #         print("• All features working perfectly")
# # #         print("\nRun: python app.py")
# # #     else:
# # #         print("\n❌ Setup failed - check logs")
# # #         sys.exit(1)


# # # Perfect Database Setup for Alumni Meet 2025 Platform
# # # FIXED VERSION - Handles all dependency issues

# # import sys
# # import os
# # from flask import Flask
# # from flask_sqlalchemy import SQLAlchemy
# # from werkzeug.security import generate_password_hash
# # from datetime import datetime, timedelta
# # import psycopg2
# # from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
# # import logging

# # # Configure logging
# # logging.basicConfig(level=logging.INFO)
# # logger = logging.getLogger(__name__)

# # app = Flask(__name__)
# # app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://vimala_user:thinkpad@localhost/vimala_db'
# # app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# # db = SQLAlchemy(app)

# # # ===============================
# # # PERFECT DATABASE MODELS
# # # ===============================

# # class User(db.Model):
# #     __tablename__ = 'users'
    
# #     id = db.Column(db.Integer, primary_key=True)
# #     username = db.Column(db.String(80), unique=True, nullable=False)
# #     email = db.Column(db.String(120), unique=True, nullable=False)
# #     password_hash = db.Column(db.String(255), nullable=False)
    
# #     # Profile information
# #     full_name = db.Column(db.String(100), nullable=False)
# #     batch_year = db.Column(db.Integer, nullable=False)
# #     chapter = db.Column(db.String(50), nullable=False)
# #     bio = db.Column(db.Text)
# #     location = db.Column(db.String(100))
    
# #     # Professional information
# #     position = db.Column(db.String(100), nullable=False)
# #     company = db.Column(db.String(100), nullable=False)
# #     industry = db.Column(db.String(50), nullable=False)
# #     experience = db.Column(db.String(20))
    
# #     # Contact information
# #     phone = db.Column(db.String(20))
# #     linkedin = db.Column(db.String(200))
# #     website = db.Column(db.String(200))
    
# #     # Profile management
# #     profile_completeness = db.Column(db.Integer, default=0)
# #     profile_picture_url = db.Column(db.String(500))
    
# #     # Privacy settings
# #     show_phone = db.Column(db.Boolean, default=False)
# #     show_email = db.Column(db.Boolean, default=True)
# #     show_linkedin = db.Column(db.Boolean, default=True)
# #     profile_visibility = db.Column(db.String(20), default='public')
    
# #     # Status and verification
# #     is_active = db.Column(db.Boolean, default=True)
# #     is_verified = db.Column(db.Boolean, default=False)
# #     email_verified = db.Column(db.Boolean, default=False)
    
# #     # Timestamps
# #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
# #     last_login = db.Column(db.DateTime)
    
# #     def set_password(self, password):
# #         self.password_hash = generate_password_hash(password)
    
# #     def calculate_profile_completeness(self):
# #         fields = {
# #             'full_name': 5, 'email': 5, 'batch_year': 5, 'bio': 10, 'location': 5,
# #             'position': 15, 'company': 15, 'industry': 10, 'experience': 10,
# #             'phone': 7, 'linkedin': 7, 'website': 6
# #         }
        
# #         total_score = 0
# #         max_score = sum(fields.values())
        
# #         for field, score in fields.items():
# #             value = getattr(self, field, None)
# #             if value and str(value).strip():
# #                 total_score += score
        
# #         percentage = round((total_score / max_score) * 100)
# #         self.profile_completeness = percentage
# #         return percentage

# # class Job(db.Model):
# #     __tablename__ = 'jobs'
    
# #     id = db.Column(db.Integer, primary_key=True)
# #     title = db.Column(db.String(200), nullable=False)
# #     company = db.Column(db.String(100), nullable=False)
# #     description = db.Column(db.Text, nullable=False)
# #     requirements = db.Column(db.Text)
# #     responsibilities = db.Column(db.Text)
    
# #     # Location information
# #     location = db.Column(db.String(100), nullable=False)
# #     city = db.Column(db.String(50))
# #     state = db.Column(db.String(50))
# #     country = db.Column(db.String(50), default='India')
# #     postal_code = db.Column(db.String(20))
    
# #     # Job classification
# #     job_type = db.Column(db.String(50), default='Full-time')
# #     employment_type = db.Column(db.String(50))
# #     industry_sector = db.Column(db.String(100))
    
# #     # Remote work options
# #     is_remote = db.Column(db.Boolean, default=False)
# #     remote_type = db.Column(db.String(30))
    
# #     # Compensation
# #     salary_range = db.Column(db.String(50))
# #     salary_min = db.Column(db.Integer)
# #     salary_max = db.Column(db.Integer)
# #     currency = db.Column(db.String(10), default='INR')
# #     salary_frequency = db.Column(db.String(20), default='annual')
    
# #     # Requirements - Store as comma-separated string
# #     skills = db.Column(db.Text)
# #     experience_required = db.Column(db.String(50))
# #     education_required = db.Column(db.String(100))
    
# #     # Posting information
# #     posted_by = db.Column(db.Integer, db.ForeignKey('users.id'))
# #     posted_by_name = db.Column(db.String(100))
# #     posted_by_batch = db.Column(db.Integer)
# #     posted_by_contact = db.Column(db.String(200))
    
# #     # Application process
# #     application_url = db.Column(db.String(500))
# #     application_email = db.Column(db.String(200))
# #     application_instructions = db.Column(db.Text)
    
# #     # Job metrics
# #     view_count = db.Column(db.Integer, default=0)
# #     application_count = db.Column(db.Integer, default=0)
# #     save_count = db.Column(db.Integer, default=0)
    
# #     # Job status
# #     is_active = db.Column(db.Boolean, default=True)
# #     status = db.Column(db.String(20), default='open')
# #     featured = db.Column(db.Boolean, default=False)
# #     urgency_level = db.Column(db.String(20), default='normal')
    
# #     # Approval system
# #     is_approved = db.Column(db.Boolean, default=True)
# #     rejection_reason = db.Column(db.Text)
    
# #     # Dates
# #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
# #     expires_at = db.Column(db.DateTime, default=lambda: datetime.utcnow() + timedelta(days=30))
# #     filled_at = db.Column(db.DateTime)
    
# #     # SEO
# #     slug = db.Column(db.String(300))
    
# #     def get_skills_list(self):
# #         if self.skills:
# #             return [skill.strip() for skill in self.skills.split(',') if skill.strip()]
# #         return []
    
# #     def set_skills_list(self, skills_list):
# #         if skills_list and isinstance(skills_list, list):
# #             self.skills = ', '.join(skills_list)
# #         else:
# #             self.skills = ''

# # class SavedJob(db.Model):
# #     __tablename__ = 'saved_jobs'
    
# #     id = db.Column(db.Integer, primary_key=True)
# #     user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
# #     job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=False)
    
# #     # Save metadata
# #     saved_at = db.Column(db.DateTime, default=datetime.utcnow)
# #     notes = db.Column(db.Text)
# #     priority = db.Column(db.Integer, default=0)
    
# #     # Application tracking
# #     applied = db.Column(db.Boolean, default=False)
# #     applied_at = db.Column(db.DateTime)
# #     application_status = db.Column(db.String(50))
    
# #     # Reminders
# #     reminder_set = db.Column(db.Boolean, default=False)
# #     reminder_date = db.Column(db.DateTime)
# #     follow_up_date = db.Column(db.Date)
# #     notification_sent = db.Column(db.Boolean, default=False)
    
# #     # Relationships
# #     user = db.relationship('User', backref='saved_jobs')
# #     job = db.relationship('Job', backref='saved_by_users')
    
# #     # Unique constraint
# #     __table_args__ = (db.UniqueConstraint('user_id', 'job_id', name='unique_user_job_save'),)

# # class Business(db.Model):
# #     __tablename__ = 'businesses'
    
# #     id = db.Column(db.Integer, primary_key=True)
# #     name = db.Column(db.String(200), nullable=False)
# #     description = db.Column(db.Text)
# #     tagline = db.Column(db.String(500))
    
# #     # Business classification
# #     industry = db.Column(db.String(100))
# #     business_type = db.Column(db.String(50))
# #     size = db.Column(db.String(50))
# #     founded_year = db.Column(db.Integer)
    
# #     # Location
# #     location = db.Column(db.String(100))
# #     city = db.Column(db.String(50))
# #     state = db.Column(db.String(50))
# #     country = db.Column(db.String(50), default='India')
    
# #     # Contact information
# #     website = db.Column(db.String(200))
# #     email = db.Column(db.String(200))
# #     phone = db.Column(db.String(20))
    
# #     # Social media
# #     linkedin = db.Column(db.String(200))
# #     facebook = db.Column(db.String(200))
# #     twitter = db.Column(db.String(200))
# #     instagram = db.Column(db.String(200))
    
# #     # Business offerings
# #     services = db.Column(db.Text)
# #     products = db.Column(db.Text)
# #     target_market = db.Column(db.String(200))
    
# #     # Media
# #     logo_url = db.Column(db.String(500))
# #     cover_image_url = db.Column(db.String(500))
    
# #     # Owner information
# #     owner_id = db.Column(db.Integer, db.ForeignKey('users.id'))
# #     owner_name = db.Column(db.String(100))
# #     owner_batch = db.Column(db.Integer)
    
# #     # Business metrics
# #     view_count = db.Column(db.Integer, default=0)
# #     contact_count = db.Column(db.Integer, default=0)
# #     rating = db.Column(db.Numeric(3,2), default=0.0)
# #     review_count = db.Column(db.Integer, default=0)
    
# #     # Status
# #     is_active = db.Column(db.Boolean, default=True)
# #     is_verified = db.Column(db.Boolean, default=False)
# #     verification_date = db.Column(db.DateTime)
    
# #     # SEO
# #     slug = db.Column(db.String(300))
    
# #     # Timestamps
# #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# # class Event(db.Model):
# #     __tablename__ = 'events'
    
# #     id = db.Column(db.Integer, primary_key=True)
# #     title = db.Column(db.String(200), nullable=False)
# #     description = db.Column(db.Text)
# #     agenda = db.Column(db.Text)
    
# #     # Event classification
# #     event_type = db.Column(db.String(50))
# #     category = db.Column(db.String(100))
    
# #     # Date and time
# #     event_date = db.Column(db.DateTime, nullable=False)
# #     end_date = db.Column(db.DateTime)
# #     duration_hours = db.Column(db.Numeric(4,2))
# #     timezone = db.Column(db.String(50), default='Asia/Kolkata')
    
# #     # Location
# #     location = db.Column(db.String(200))
# #     venue_name = db.Column(db.String(200))
# #     address = db.Column(db.Text)
# #     city = db.Column(db.String(50))
# #     state = db.Column(db.String(50))
# #     country = db.Column(db.String(50), default='India')
    
# #     # Virtual event support
# #     is_virtual = db.Column(db.Boolean, default=False)
# #     virtual_platform = db.Column(db.String(100))
# #     meeting_url = db.Column(db.String(500))
# #     meeting_id = db.Column(db.String(100))
# #     meeting_password = db.Column(db.String(100))
    
# #     # Event organization
# #     organizer_id = db.Column(db.Integer, db.ForeignKey('users.id'))
# #     organizer_name = db.Column(db.String(100))
# #     chapter = db.Column(db.String(50), default='global')
    
# #     # Attendance
# #     max_attendees = db.Column(db.Integer)
# #     current_attendees = db.Column(db.Integer, default=0)
# #     registration_required = db.Column(db.Boolean, default=True)
# #     registration_deadline = db.Column(db.DateTime)
    
# #     # Pricing
# #     is_paid_event = db.Column(db.Boolean, default=False)
# #     ticket_price = db.Column(db.Numeric(10,2))
# #     currency = db.Column(db.String(10), default='INR')
    
# #     # Event media
# #     image_url = db.Column(db.String(500))
    
# #     # Event status
# #     status = db.Column(db.String(30), default='scheduled')
# #     is_active = db.Column(db.Boolean, default=True)
# #     is_featured = db.Column(db.Boolean, default=False)
    
# #     # SEO
# #     slug = db.Column(db.String(300))
    
# #     # Timestamps
# #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# # class LoginSession(db.Model):
# #     __tablename__ = 'login_sessions'
    
# #     id = db.Column(db.Integer, primary_key=True)
# #     user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
# #     login_time = db.Column(db.DateTime, default=datetime.utcnow)
# #     logout_time = db.Column(db.DateTime)
# #     ip_address = db.Column(db.String(45))
# #     user_agent = db.Column(db.String(500))
# #     device_type = db.Column(db.String(50))
# #     is_active = db.Column(db.Boolean, default=True)
# #     expires_at = db.Column(db.DateTime, default=lambda: datetime.utcnow() + timedelta(days=7))

# # class UserPreferences(db.Model):
# #     __tablename__ = 'user_preferences'
    
# #     id = db.Column(db.Integer, primary_key=True)
# #     user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    
# #     # Notification preferences
# #     email_notifications = db.Column(db.Boolean, default=True)
# #     job_alerts = db.Column(db.Boolean, default=True)
# #     event_reminders = db.Column(db.Boolean, default=True)
# #     connection_requests = db.Column(db.Boolean, default=True)
# #     newsletter = db.Column(db.Boolean, default=True)
    
# #     # Privacy preferences
# #     allow_messages_from = db.Column(db.String(20), default='everyone')
# #     appear_in_search = db.Column(db.Boolean, default=True)
    
# #     # Email settings
# #     email_frequency = db.Column(db.String(20), default='immediate')
    
# #     # Timestamps
# #     created_at = db.Column(db.DateTime, default=datetime.utcnow)
# #     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# # # ===============================
# # # FIXED DATABASE FUNCTIONS
# # # ===============================

# # def clean_database():
# #     """Completely clean database - handles all dependencies"""
# #     with app.app_context():
# #         try:
# #             logger.info("Cleaning existing database completely...")
            
# #             # Use raw SQL to handle complex dependencies
# #             with db.engine.connect() as connection:
# #                 # Drop all views first (they depend on tables)
# #                 connection.execute(db.text("DROP VIEW IF EXISTS user_profiles_view CASCADE;"))
# #                 connection.execute(db.text("DROP VIEW IF EXISTS job_listings_view CASCADE;"))
# #                 connection.execute(db.text("DROP VIEW IF EXISTS business_listings_view CASCADE;"))
                
# #                 # Drop all functions and triggers
# #                 connection.execute(db.text("DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;"))
# #                 connection.execute(db.text("DROP FUNCTION IF EXISTS update_users_search_vector() CASCADE;"))
# #                 connection.execute(db.text("DROP FUNCTION IF EXISTS update_jobs_search_vector() CASCADE;"))
# #                 connection.execute(db.text("DROP FUNCTION IF EXISTS update_businesses_search_vector() CASCADE;"))
# #                 connection.execute(db.text("DROP FUNCTION IF EXISTS update_business_rating() CASCADE;"))
                
# #                 # Drop all tables in correct dependency order
# #                 tables_to_drop = [
# #                     'user_preferences',
# #                     'login_sessions', 
# #                     'saved_jobs',
# #                     'business_reviews',
# #                     'event_registrations',
# #                     'notifications',
# #                     'job_alerts',
# #                     'events',
# #                     'businesses', 
# #                     'jobs',
# #                     'users'
# #                 ]
                
# #                 for table in tables_to_drop:
# #                     connection.execute(db.text(f"DROP TABLE IF EXISTS {table} CASCADE;"))
                
# #                 connection.commit()
                
# #             logger.info("✅ Database cleaned successfully!")
# #             return True
            
# #         except Exception as e:
# #             logger.error(f"✗ Database cleaning failed: {e}")
# #             return False

# # def create_database():
# #     """Create PostgreSQL database if it doesn't exist"""
# #     db_params = {
# #         'host': 'localhost',
# #         'user': 'vimala_user',
# #         'password': 'thinkpad',
# #         'port': 5432,
# #         'database': 'postgres'
# #     }
    
# #     try:
# #         conn = psycopg2.connect(**db_params)
# #         conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
# #         cursor = conn.cursor()
        
# #         cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'vimala_db'")
# #         exists = cursor.fetchone()
        
# #         if not exists:
# #             cursor.execute('CREATE DATABASE vimala_db')
# #             logger.info("✅ Database 'vimala_db' created successfully!")
# #         else:
# #             logger.info("✅ Database 'vimala_db' already exists")
        
# #         cursor.close()
# #         conn.close()
# #         return True
        
# #     except Exception as e:
# #         logger.error(f"✗ Error creating database: {e}")
# #         return False

# # def setup_database():
# #     """Setup database tables and sample data"""
# #     with app.app_context():
# #         try:
# #             logger.info("Creating fresh database tables...")
            
# #             # Create all tables
# #             db.create_all()
# #             logger.info("✅ Created all database tables successfully!")
            
# #             # Create admin user
# #             admin = User(
# #                 username='admin',
# #                 email='admin@alumnimeet.com',
# #                 full_name='Admin User',
# #                 batch_year=2020,
# #                 chapter='global',
# #                 position='System Administrator',
# #                 company='Alumni Meet',
# #                 industry='technology',
# #                 location='Global',
# #                 bio='System administrator for Alumni Meet 2025 platform',
# #                 phone='+1-555-0123',
# #                 linkedin='https://linkedin.com/in/admin',
# #                 website='https://alumnimeet.com',
# #                 experience='10+'
# #             )
# #             admin.set_password('admin123')
# #             admin.calculate_profile_completeness()
# #             db.session.add(admin)
            
# #             # Create sample users
# #             sample_users = [
# #                 {
# #                     'username': 'john_doe',
# #                     'email': 'john@example.com',
# #                     'full_name': 'John Doe',
# #                     'batch_year': 2018,
# #                     'chapter': 'usa-west',
# #                     'position': 'Senior Software Engineer',
# #                     'company': 'Tech Corp',
# #                     'industry': 'technology',
# #                     'location': 'San Francisco, CA, USA',
# #                     'bio': 'Passionate software engineer with 6+ years experience',
# #                     'phone': '+1-555-0124',
# #                     'linkedin': 'https://linkedin.com/in/johndoe',
# #                     'website': 'https://johndoe.dev',
# #                     'experience': '6-10',
# #                     'password': 'password123'
# #                 },
# #                 {
# #                     'username': 'sarah_johnson',
# #                     'email': 'sarah@example.com',
# #                     'full_name': 'Sarah Johnson',
# #                     'batch_year': 2019,
# #                     'chapter': 'uk-london',
# #                     'position': 'Product Manager',
# #                     'company': 'Innovation Labs',
# #                     'industry': 'consulting',
# #                     'location': 'London, UK',
# #                     'bio': 'Product strategist focused on user experience',
# #                     'phone': '+44-20-7946-0958',
# #                     'linkedin': 'https://linkedin.com/in/sarahjohnson',
# #                     'experience': '2-5',
# #                     'password': 'password123'
# #                 },
# #                 {
# #                     'username': 'ravi_kumar',
# #                     'email': 'ravi@example.com',
# #                     'full_name': 'Ravi Kumar',
# #                     'batch_year': 2020,
# #                     'chapter': 'india-mumbai',
# #                     'position': 'Data Scientist',
# #                     'company': 'Analytics Pro',
# #                     'industry': 'technology',
# #                     'location': 'Madurai, Tamil Nadu, India',
# #                     'bio': 'AI and machine learning enthusiast',
# #                     'phone': '+91-9876543210',
# #                     'linkedin': 'https://linkedin.com/in/ravikumar',
# #                     'experience': '2-5',
# #                     'password': 'password123'
# #                 }
# #             ]
            
# #             for user_data in sample_users:
# #                 password = user_data.pop('password')
# #                 user = User(**user_data)
# #                 user.set_password(password)
# #                 user.calculate_profile_completeness()
# #                 db.session.add(user)
            
# #             # Create sample jobs
# #             sample_jobs = [
# #                 {
# #                     'title': 'Senior Full-Stack Developer',
# #                     'company': 'TechCorp Solutions',
# #                     'description': 'We are looking for an experienced full-stack developer to join our dynamic team.',
# #                     'location': 'Mumbai, Maharashtra, India',
# #                     'city': 'Mumbai',
# #                     'state': 'Maharashtra',
# #                     'job_type': 'Full-time',
# #                     'is_remote': True,
# #                     'salary_range': '₹12L - ₹18L',
# #                     'salary_min': 1200000,
# #                     'salary_max': 1800000,
# #                     'skills': 'React, Node.js, JavaScript, Python, AWS, MongoDB',
# #                     'experience_required': '3-5 years',
# #                     'urgency_level': 'urgent',
# #                     'featured': True,
# #                     'posted_by_name': 'John Doe',
# #                     'posted_by_batch': 2018
# #                 },
# #                 {
# #                     'title': 'Junior Developer - Tamil Nadu',
# #                     'company': 'TechStart Madurai',
# #                     'description': 'Perfect opportunity for junior developers in Tamil Nadu.',
# #                     'location': 'Madurai, Tamil Nadu, India',
# #                     'city': 'Madurai',
# #                     'state': 'Tamil Nadu',
# #                     'job_type': 'Full-time',
# #                     'is_remote': False,
# #                     'salary_range': '₹3L - ₹5L',
# #                     'salary_min': 300000,
# #                     'salary_max': 500000,
# #                     'skills': 'HTML, CSS, JavaScript, React',
# #                     'experience_required': '0-1 years',
# #                     'urgency_level': 'urgent',
# #                     'featured': True,
# #                     'posted_by_name': 'Admin User',
# #                     'posted_by_batch': 2020
# #                 }
# #             ]
            
# #             for job_data in sample_jobs:
# #                 skills = job_data.pop('skills', '')
# #                 job = Job(**job_data)
# #                 job.set_skills_list(skills.split(', ') if skills else [])
# #                 db.session.add(job)
            
# #             # Create sample businesses
# #             sample_businesses = [
# #                 {
# #                     'name': 'Alumni Tech Solutions',
# #                     'description': 'Full-service software development consultancy.',
# #                     'industry': 'technology',
# #                     'location': 'Mumbai, Maharashtra, India',
# #                     'city': 'Mumbai',
# #                     'state': 'Maharashtra',
# #                     'website': 'https://alumnitecsolutions.com',
# #                     'services': 'Web Development, Mobile Apps, Cloud Solutions',
# #                     'owner_name': 'John Doe',
# #                     'owner_batch': 2018,
# #                     'owner_id': 2
# #                 }
# #             ]
            
# #             for business_data in sample_businesses:
# #                 business = Business(**business_data)
# #                 db.session.add(business)
            
# #             # Create sample events
# #             sample_events = [
# #                 {
# #                     'title': 'Tamil Nadu Alumni Meetup',
# #                     'description': 'Regional meetup for Tamil Nadu-based alumni.',
# #                     'event_date': datetime.utcnow() + timedelta(days=15),
# #                     'location': 'Madurai, Tamil Nadu, India',
# #                     'venue_name': 'Hotel Royal Court',
# #                     'city': 'Madurai',
# #                     'state': 'Tamil Nadu',
# #                     'chapter': 'india-mumbai',
# #                     'organizer_name': 'Ravi Kumar',
# #                     'organizer_id': 4,
# #                     'max_attendees': 50,
# #                     'is_virtual': False,
# #                     'event_type': 'networking'
# #                 }
# #             ]
            
# #             for event_data in sample_events:
# #                 event = Event(**event_data)
# #                 db.session.add(event)
            
# #             # Create saved jobs after users and jobs are created
# #             db.session.commit()  # Commit first to get IDs
            
# #             users = User.query.all()
# #             jobs = Job.query.all()
            
# #             if users and jobs:
# #                 saved_job = SavedJob(
# #                     user_id=users[0].id,
# #                     job_id=jobs[0].id,
# #                     notes='Great company culture and salary range.',
# #                     priority=5
# #                 )
# #                 db.session.add(saved_job)
            
# #             # Create user preferences
# #             for user in users:
# #                 preferences = UserPreferences(user_id=user.id)
# #                 db.session.add(preferences)
            
# #             db.session.commit()
            
# #             print("\n" + "="*70)
# #             print("✅ PERFECT DATABASE SETUP COMPLETED!")
# #             print("="*70)
# #             print(f"📊 Data Summary:")
# #             print(f"   • Users: {User.query.count()}")
# #             print(f"   • Jobs: {Job.query.count()}")
# #             print(f"   • Saved Jobs: {SavedJob.query.count()}")
# #             print(f"   • Businesses: {Business.query.count()}")
# #             print(f"   • Events: {Event.query.count()}")
            
# #             print(f"\n🔑 Login Credentials:")
# #             print(f"   • admin / admin123")
# #             print(f"   • john_doe / password123")
# #             print(f"   • ravi_kumar / password123")
            
# #             print(f"\n🎯 Ready Features:")
# #             print(f"   ✓ No dependency conflicts")
# #             print(f"   ✓ Save jobs functionality")
# #             print(f"   ✓ Location-based search")
# #             print(f"   ✓ Tamil Nadu jobs included")
# #             print("="*70)
            
# #         except Exception as e:
# #             logger.error(f"✗ Database setup failed: {e}")
# #             db.session.rollback()
# #             raise

# # def main():
# #     """Main execution - FIXED VERSION"""
# #     print("="*70)
# #     print("🚀 ALUMNI MEET 2025 - FIXED DATABASE SETUP")
# #     print("="*70)
    
# #     try:
# #         # Step 1: Clean existing database completely
# #         logger.info("Step 1: Cleaning existing database...")
# #         if not clean_database():
# #             return False
        
# #         # Step 2: Create database
# #         logger.info("Step 2: Creating database...")
# #         if not create_database():
# #             return False
        
# #         # Step 3: Setup tables and data
# #         logger.info("Step 3: Setting up fresh database...")
# #         setup_database()
        
# #         return True
        
# #     except Exception as e:
# #         logger.error(f"Setup failed: {e}")
# #         return False

# # if __name__ == '__main__':
# #     if main():
# #         print("\n🎉 FIXED SETUP COMPLETED!")
# #         print("Your Alumni Meet 2025 platform is ready!")
# #         print("\nNext steps:")
# #         print("1. Run: python app.py")
# #         print("2. Visit: http://127.0.0.1:5000")
# #     else:
# #         print("\n❌ Setup failed - check logs")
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