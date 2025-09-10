
# database_setup.py - Complete Database Setup for Alumni Meet 2025 with Save Jobs Feature
import sys
import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash
from datetime import datetime, timedelta
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://vimala_user:thinkpad@localhost/vimala_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ===============================
# DATABASE MODELS
# ===============================

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    batch_year = db.Column(db.Integer, nullable=False)
    chapter = db.Column(db.String(50), nullable=False)
    position = db.Column(db.String(100), nullable=False)
    company = db.Column(db.String(100), nullable=False)
    industry = db.Column(db.String(50), nullable=False)
    location = db.Column(db.String(100))
    bio = db.Column(db.Text)
    
    # Enhanced profile fields
    phone = db.Column(db.String(20))
    linkedin = db.Column(db.String(200))
    website = db.Column(db.String(200))
    experience = db.Column(db.String(20))
    profile_completeness = db.Column(db.Integer, default=0)
    
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def calculate_profile_completeness(self):
        fields = {
            'full_name': 5, 'email': 5, 'batch_year': 5, 'bio': 10, 'location': 5,
            'position': 15, 'company': 15, 'industry': 10, 'experience': 10,
            'phone': 7, 'linkedin': 7, 'website': 6
        }
        
        total_score = 0
        max_score = sum(fields.values())
        
        for field, score in fields.items():
            value = getattr(self, field, None)
            if value and str(value).strip():
                total_score += score
        
        percentage = round((total_score / max_score) * 100)
        self.profile_completeness = percentage
        return percentage
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'batch_year': self.batch_year,
            'chapter': self.chapter,
            'position': self.position,
            'company': self.company,
            'industry': self.industry,
            'location': self.location,
            'bio': self.bio,
            'phone': self.phone,
            'linkedin': self.linkedin,
            'website': self.website,
            'experience': self.experience,
            'profile_completeness': self.profile_completeness,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class LoginSession(db.Model):
    __tablename__ = 'login_sessions'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    login_time = db.Column(db.DateTime, default=datetime.utcnow)
    logout_time = db.Column(db.DateTime)
    ip_address = db.Column(db.String(45))
    user_agent = db.Column(db.String(500))
    is_active = db.Column(db.Boolean, default=True)

class Job(db.Model):
    __tablename__ = 'jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, index=True)
    company = db.Column(db.String(100), nullable=False, index=True)
    description = db.Column(db.Text)
    location = db.Column(db.String(100), index=True)
    
    # Enhanced location fields
    city = db.Column(db.String(50))
    state = db.Column(db.String(50))
    country = db.Column(db.String(50), default='India')
    postal_code = db.Column(db.String(20))
    
    # Job details
    salary_range = db.Column(db.String(50))
    salary_min = db.Column(db.Integer)
    salary_max = db.Column(db.Integer)
    job_type = db.Column(db.String(50), default='Full-time', index=True)
    is_remote = db.Column(db.Boolean, default=False, index=True)
    
    # Skills and requirements
    skills = db.Column(db.JSON)
    experience_required = db.Column(db.String(50))
    education_required = db.Column(db.String(100))
    
    # Job metadata
    posted_by = db.Column(db.Integer, db.ForeignKey('users.id'), index=True)
    posted_by_name = db.Column(db.String(100))
    posted_by_batch = db.Column(db.Integer)
    
    # Enhanced tracking fields
    view_count = db.Column(db.Integer, default=0)
    application_count = db.Column(db.Integer, default=0)
    featured = db.Column(db.Boolean, default=False)
    urgency_level = db.Column(db.String(20), default='normal')
    
    # Dates
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    expires_at = db.Column(db.DateTime)
    
    # Status
    is_active = db.Column(db.Boolean, default=True, index=True)
    status = db.Column(db.String(20), default='open')
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'company': self.company,
            'description': self.description,
            'location': self.location,
            'city': self.city,
            'state': self.state,
            'country': self.country,
            'salary_range': self.salary_range,
            'salary_min': self.salary_min,
            'salary_max': self.salary_max,
            'job_type': self.job_type,
            'is_remote': self.is_remote,
            'skills': self.skills or [],
            'experience_required': self.experience_required,
            'posted_by': self.posted_by,
            'posted_by_name': self.posted_by_name,
            'posted_by_batch': self.posted_by_batch,
            'view_count': self.view_count,
            'application_count': self.application_count,
            'featured': self.featured,
            'urgency_level': self.urgency_level,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'expires_at': self.expires_at.isoformat() if self.expires_at else None,
            'status': self.status
        }

# SAVED JOBS MODEL - This was missing in your original file
class SavedJob(db.Model):
    __tablename__ = 'saved_jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=False, index=True)
    saved_at = db.Column(db.DateTime, default=datetime.utcnow)
    notes = db.Column(db.Text)  # User can add personal notes
    
    # Relationships
    user = db.relationship('User', backref='saved_jobs')
    job = db.relationship('Job', backref='saved_by_users')
    
    # Ensure unique combination (user can't save same job twice)
    __table_args__ = (db.UniqueConstraint('user_id', 'job_id', name='unique_user_job_save'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'job_id': self.job_id,
            'saved_at': self.saved_at.isoformat() if self.saved_at else None,
            'notes': self.notes,
            'job': self.job.to_dict() if self.job else None
        }

class Business(db.Model):
    __tablename__ = 'businesses'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    industry = db.Column(db.String(100))
    location = db.Column(db.String(100))
    website = db.Column(db.String(200))
    services = db.Column(db.JSON)
    owner_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    owner_name = db.Column(db.String(100))
    owner_batch = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

class Event(db.Model):
    __tablename__ = 'events'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    event_date = db.Column(db.DateTime, nullable=False)
    location = db.Column(db.String(200))
    chapter = db.Column(db.String(50), default='global')
    organizer_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    organizer_name = db.Column(db.String(100))
    max_attendees = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

# ===============================
# DATABASE CREATION FUNCTIONS
# ===============================

def create_database():
    """Create the PostgreSQL database if it doesn't exist"""
    # Fixed connection parameters - connect to postgres database first
    db_params = {
        'host': 'localhost',
        'user': 'vimala_user', 
        'password': 'thinkpad',
        'port': 5432,
        'database': 'postgres'  # Connect to default postgres database first
    }
    
    try:
        conn = psycopg2.connect(**db_params)
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'vimala_db'")
        exists = cursor.fetchone()
        if not exists:
            cursor.execute('CREATE DATABASE vimala_db')
            logger.info("Database 'vimala_db' created successfully!")
        else:
            logger.info("Database 'vimala_db' already exists.")
            
        cursor.close()
        conn.close()
        return True
    except Exception as e:
        logger.error(f"Error creating database: {e}")
        return False

def setup_database():
    """Setup database tables and initial data"""
    with app.app_context():
        try:
            # Create all tables
            logger.info("Creating database tables...")
            db.create_all()
            logger.info("Database tables created successfully!")
            
            # Create admin user
            admin_user = User.query.filter_by(username='admin').first()
            if not admin_user:
                admin = User(
                    username='admin',
                    email='admin@alumnimeet.com',
                    full_name='Admin User',
                    batch_year=2020,
                    chapter='global',
                    position='System Administrator',
                    company='Alumni Meet',
                    industry='technology',
                    location='Global',
                    bio='System administrator for Alumni Meet 2025 platform',
                    phone='+1-555-0123',
                    linkedin='https://linkedin.com/in/admin',
                    website='https://alumnimeet.com',
                    experience='10+'
                )
                admin.set_password('admin123')
                admin.calculate_profile_completeness()
                db.session.add(admin)
                logger.info("Admin user created (username: admin, password: admin123)")
            
            # Create sample users
            sample_users = [
                {
                    'username': 'john_doe',
                    'email': 'john@example.com',
                    'full_name': 'John Doe',
                    'batch_year': 2018,
                    'chapter': 'usa-west',
                    'position': 'Senior Software Engineer',
                    'company': 'Tech Corp',
                    'industry': 'technology',
                    'location': 'San Francisco, CA',
                    'bio': 'Passionate software engineer with 6 years of experience in full-stack development',
                    'phone': '+1-555-0124',
                    'linkedin': 'https://linkedin.com/in/johndoe',
                    'website': 'https://johndoe.dev',
                    'experience': '6-10',
                    'password': 'password123'
                },
                {
                    'username': 'sarah_johnson',
                    'email': 'sarah@example.com',
                    'full_name': 'Sarah Johnson',
                    'batch_year': 2019,
                    'chapter': 'uk-london',
                    'position': 'Product Manager',
                    'company': 'Innovation Labs',
                    'industry': 'consulting',
                    'location': 'London, UK',
                    'bio': 'Product strategist focused on user experience and business growth',
                    'phone': '+44-20-7946-0958',
                    'linkedin': 'https://linkedin.com/in/sarahjohnson',
                    'experience': '2-5',
                    'password': 'password123'
                },
                {
                    'username': 'mike_chen',
                    'email': 'mike@example.com',
                    'full_name': 'Mike Chen',
                    'batch_year': 2017,
                    'chapter': 'singapore',
                    'position': 'Financial Analyst',
                    'company': 'Global Finance',
                    'industry': 'finance',
                    'location': 'Singapore',
                    'bio': 'Finance professional specializing in market analysis and investment strategies',
                    'phone': '+65-6123-4567',
                    'linkedin': 'https://linkedin.com/in/mikechen',
                    'experience': '6-10',
                    'password': 'password123'
                },
                {
                    'username': 'ravi_kumar',
                    'email': 'ravi@example.com',
                    'full_name': 'Ravi Kumar',
                    'batch_year': 2020,
                    'chapter': 'india-mumbai',
                    'position': 'Data Scientist',
                    'company': 'Analytics Pro',
                    'industry': 'technology',
                    'location': 'Madurai, Tamil Nadu, India',
                    'bio': 'Data scientist passionate about machine learning and AI applications',
                    'phone': '+91-9876543210',
                    'linkedin': 'https://linkedin.com/in/ravikumar',
                    'experience': '2-5',
                    'password': 'password123'
                }
            ]
            
            for user_data in sample_users:
                existing_user = User.query.filter_by(username=user_data['username']).first()
                if not existing_user:
                    password = user_data.pop('password')
                    user = User(**user_data)
                    user.set_password(password)
                    user.calculate_profile_completeness()
                    db.session.add(user)
            
            # Create enhanced sample jobs with proper location data
            if Job.query.count() == 0:
                sample_jobs = [
                    {
                        'title': 'Senior Full-Stack Developer',
                        'company': 'TechCorp Solutions',
                        'description': 'We are looking for an experienced full-stack developer to join our dynamic team. Work with modern technologies like React, Node.js, and cloud platforms. This role offers excellent growth opportunities and flexible work arrangements.',
                        'location': 'Mumbai, Maharashtra, India',
                        'city': 'Mumbai',
                        'state': 'Maharashtra',
                        'country': 'India',
                        'postal_code': '400001',
                        'salary_range': '₹12L - ₹18L',
                        'salary_min': 1200000,
                        'salary_max': 1800000,
                        'job_type': 'Full-time',
                        'is_remote': True,
                        'skills': ['React', 'Node.js', 'JavaScript', 'Python', 'AWS', 'MongoDB'],
                        'experience_required': '3-5 years',
                        'urgency_level': 'urgent',
                        'featured': True,
                        'posted_by_name': 'John Doe',
                        'posted_by_batch': 2018
                    },
                    {
                        'title': 'Business Development Executive',
                        'company': 'GrowthMax Consulting',
                        'description': 'Drive business growth through strategic partnerships and client relationships. Excellent communication skills and business acumen required. Join our expanding team in Bangalore.',
                        'location': 'Bangalore, Karnataka, India',
                        'city': 'Bangalore',
                        'state': 'Karnataka',
                        'country': 'India',
                        'postal_code': '560001',
                        'salary_range': '₹5L - ₹8L',
                        'salary_min': 500000,
                        'salary_max': 800000,
                        'job_type': 'Full-time',
                        'is_remote': False,
                        'skills': ['Sales', 'Business Development', 'Communication', 'CRM', 'Market Research'],
                        'experience_required': '1-3 years',
                        'urgency_level': 'normal',
                        'featured': False
                    },
                    {
                        'title': 'Content Writer & Marketing Specialist',
                        'company': 'WordCraft Media',
                        'description': 'Create engaging content for websites, blogs, and social media. Strong writing skills and creativity essential. Remote work with flexible hours available.',
                        'location': 'Chennai, Tamil Nadu, India',
                        'city': 'Chennai',
                        'state': 'Tamil Nadu',
                        'country': 'India',
                        'postal_code': '600001',
                        'salary_range': '₹4L - ₹7L',
                        'salary_min': 400000,
                        'salary_max': 700000,
                        'job_type': 'Part-time',
                        'is_remote': True,
                        'skills': ['Content Writing', 'SEO', 'Research', 'Social Media', 'Blogging'],
                        'experience_required': '1-2 years',
                        'urgency_level': 'flexible',
                        'featured': False
                    },
                    {
                        'title': 'Python Developer - AI/ML Focus',
                        'company': 'AI Solutions Ltd',
                        'description': 'Work on AI and machine learning projects using Python. Great opportunity to work with cutting-edge technology and passionate team members.',
                        'location': 'Delhi, Delhi, India',
                        'city': 'Delhi',
                        'state': 'Delhi',
                        'country': 'India',
                        'postal_code': '110001',
                        'salary_range': '₹9L - ₹14L',
                        'salary_min': 900000,
                        'salary_max': 1400000,
                        'job_type': 'Full-time',
                        'is_remote': True,
                        'skills': ['Python', 'Machine Learning', 'TensorFlow', 'Django', 'Data Science', 'AI'],
                        'experience_required': '2-4 years',
                        'urgency_level': 'urgent',
                        'featured': True,
                        'posted_by_name': 'Sarah Johnson',
                        'posted_by_batch': 2019
                    },
                    {
                        'title': 'Junior Developer - Local Opportunity',
                        'company': 'TechStart Ramnad',
                        'description': 'Perfect opportunity for a junior developer in the Ramnad area. We are a local startup looking for passionate developers to join our team. Flexible hours and mentorship provided.',
                        'location': 'Ramnad, Tamil Nadu, India',
                        'city': 'Ramnad',
                        'state': 'Tamil Nadu',
                        'country': 'India',
                        'postal_code': '623501',
                        'salary_range': '₹2.5L - ₹4L',
                        'salary_min': 250000,
                        'salary_max': 400000,
                        'job_type': 'Full-time',
                        'is_remote': False,
                        'skills': ['HTML', 'CSS', 'JavaScript', 'Basic Programming', 'Learning Attitude'],
                        'experience_required': '0-1 years',
                        'urgency_level': 'urgent',
                        'featured': True,
                        'posted_by_name': 'Ravi Kumar',
                        'posted_by_batch': 2020
                    },
                    {
                        'title': 'Digital Marketing Specialist',
                        'company': 'Marketing Pro',
                        'description': 'Lead digital marketing campaigns across multiple channels. Experience with Google Ads and social media required. Remote work available.',
                        'location': 'Pune, Maharashtra, India',
                        'city': 'Pune',
                        'state': 'Maharashtra',
                        'country': 'India',
                        'postal_code': '411001',
                        'salary_range': '₹6L - ₹10L',
                        'salary_min': 600000,
                        'salary_max': 1000000,
                        'job_type': 'Full-time',
                        'is_remote': True,
                        'skills': ['Digital Marketing', 'Google Ads', 'SEO', 'Social Media', 'Analytics'],
                        'experience_required': '2-4 years',
                        'urgency_level': 'normal',
                        'featured': False
                    },
                    {
                        'title': 'Data Analyst - Healthcare',
                        'company': 'DataInsights Corp',
                        'description': 'Analyze healthcare data to provide actionable insights. Experience with SQL and Python preferred. Work with cutting-edge medical technologies.',
                        'location': 'Hyderabad, Telangana, India',
                        'city': 'Hyderabad',
                        'state': 'Telangana',
                        'country': 'India',
                        'postal_code': '500001',
                        'salary_range': '₹7L - ₹12L',
                        'salary_min': 700000,
                        'salary_max': 1200000,
                        'job_type': 'Full-time',
                        'is_remote': False,
                        'skills': ['SQL', 'Python', 'Excel', 'Data Visualization', 'Healthcare Analytics'],
                        'experience_required': '1-3 years',
                        'urgency_level': 'normal',
                        'featured': False
                    },
                    {
                        'title': 'Software Engineer - Tamil Nadu Local',
                        'company': 'Innovation Hub Madurai',
                        'description': 'Join our growing tech hub in Madurai! Work on exciting projects with modern technologies. Great opportunity for professionals in Tamil Nadu.',
                        'location': 'Madurai, Tamil Nadu, India',
                        'city': 'Madurai',
                        'state': 'Tamil Nadu',
                        'country': 'India',
                        'postal_code': '625001',
                        'salary_range': '₹5L - ₹9L',
                        'salary_min': 500000,
                        'salary_max': 900000,
                        'job_type': 'Full-time',
                        'is_remote': False,
                        'skills': ['Java', 'Spring Boot', 'MySQL', 'React', 'Git'],
                        'experience_required': '1-3 years',
                        'urgency_level': 'urgent',
                        'featured': True,
                        'posted_by_name': 'Mike Chen',
                        'posted_by_batch': 2017
                    }
                ]
                
                created_jobs = 0
                for job_data in sample_jobs:
                    job = Job(
                        title=job_data['title'],
                        company=job_data['company'],
                        description=job_data['description'],
                        location=job_data['location'],
                        city=job_data.get('city'),
                        state=job_data.get('state'),
                        country=job_data.get('country', 'India'),
                        postal_code=job_data.get('postal_code'),
                        salary_range=job_data['salary_range'],
                        salary_min=job_data.get('salary_min'),
                        salary_max=job_data.get('salary_max'),
                        job_type=job_data['job_type'],
                        is_remote=job_data['is_remote'],
                        skills=job_data['skills'],
                        experience_required=job_data['experience_required'],
                        urgency_level=job_data.get('urgency_level', 'normal'),
                        featured=job_data.get('featured', False),
                        expires_at=datetime.utcnow() + timedelta(days=30),
                        posted_by_name=job_data.get('posted_by_name', 'Alumni Network'),
                        posted_by_batch=job_data.get('posted_by_batch', 2020),
                        is_active=True,
                        status='open'
                    )
                    db.session.add(job)
                    created_jobs += 1
                
                logger.info(f"Created {created_jobs} sample jobs")
            
            # Create sample businesses
            if Business.query.count() == 0:
                sample_businesses = [
                    Business(
                        name='Alumni Tech Solutions',
                        description='Full-service software development and digital transformation consultancy specializing in modern web and mobile applications.',
                        industry='technology',
                        location='San Francisco, CA',
                        website='https://alumnitecsolutions.com',
                        services=['Web Development', 'Mobile Apps', 'Cloud Migration', 'DevOps'],
                        owner_name='John Doe',
                        owner_batch=2018,
                        owner_id=2
                    ),
                    Business(
                        name='Strategic Consulting Group',
                        description='Business strategy and management consulting firm helping companies optimize operations and accelerate growth.',
                        industry='consulting',
                        location='London, UK',
                        website='https://strategicconsulting.co.uk',
                        services=['Business Strategy', 'Process Optimization', 'Change Management', 'Digital Transformation'],
                        owner_name='Sarah Johnson',
                        owner_batch=2019,
                        owner_id=3
                    ),
                    Business(
                        name='FinTech Advisors',
                        description='Financial technology consulting and investment advisory services for startups and established companies.',
                        industry='finance',
                        location='Singapore',
                        website='https://fintechadvisors.sg',
                        services=['Investment Analysis', 'FinTech Consulting', 'Risk Assessment', 'Market Research'],
                        owner_name='Mike Chen',
                        owner_batch=2017,
                        owner_id=4
                    )
                ]
                
                for business in sample_businesses:
                    db.session.add(business)
                
                logger.info(f"Created {len(sample_businesses)} sample businesses")
            
            # Create sample events
            if Event.query.count() == 0:
                sample_events = [
                    Event(
                        title='Global Alumni Networking Summit 2025',
                        description='Join alumni from around the world for our biggest networking event of the year. Features keynote speakers, workshops, and networking sessions.',
                        event_date=datetime.utcnow() + timedelta(days=45),
                        location='Marriott Hotel, San Francisco, CA',
                        chapter='global',
                        organizer_name='Alumni Committee',
                        organizer_id=1,
                        max_attendees=500
                    ),
                    Event(
                        title='Tech Talk: Future of AI in Business',
                        description='Expert panel discussion on artificial intelligence trends and their impact on various industries. Q&A session included.',
                        event_date=datetime.utcnow() + timedelta(days=20),
                        location='Virtual Event (Zoom)',
                        chapter='global',
                        organizer_name='Tech Chapter',
                        organizer_id=1,
                        max_attendees=200
                    ),
                    Event(
                        title='Tamil Nadu Chapter Meetup',
                        description='Regional meetup for Tamil Nadu-based alumni. Networking dinner and career discussion panel in Madurai.',
                        event_date=datetime.utcnow() + timedelta(days=15),
                        location='Hotel Royal Court, Madurai, Tamil Nadu',
                        chapter='india-mumbai',
                        organizer_name='Ravi Kumar',
                        organizer_id=5,
                        max_attendees=50
                    ),
                    Event(
                        title='Startup Pitch Competition',
                        description='Alumni entrepreneurs pitch their startups to a panel of investors and fellow alumni. Prizes and networking opportunities.',
                        event_date=datetime.utcnow() + timedelta(days=60),
                        location='Innovation Hub, Singapore',
                        chapter='singapore',
                        organizer_name='Mike Chen',
                        organizer_id=4,
                        max_attendees=100
                    )
                ]
                
                for event in sample_events:
                    db.session.add(event)
                
                logger.info(f"Created {len(sample_events)} sample events")
            
            # Create some sample saved jobs to demonstrate the feature
            if SavedJob.query.count() == 0:
                # Get some users and jobs to create sample saved jobs
                users = User.query.limit(3).all()
                jobs = Job.query.limit(5).all()
                
                if users and jobs:
                    sample_saved_jobs = [
                        SavedJob(
                            user_id=users[0].id,
                            job_id=jobs[0].id,
                            notes='Interesting company, good salary range. Need to research more about company culture.'
                        ),
                        SavedJob(
                            user_id=users[0].id,
                            job_id=jobs[2].id,
                            notes='Perfect remote opportunity, matches my skillset perfectly.'
                        ),
                        SavedJob(
                            user_id=users[1].id,
                            job_id=jobs[1].id,
                            notes='Local opportunity, good for career growth.'
                        )
                    ]
                    
                    for saved_job in sample_saved_jobs:
                        db.session.add(saved_job)
                    
                    logger.info(f"Created {len(sample_saved_jobs)} sample saved jobs")
            
            db.session.commit()
            logger.info("Sample data created successfully!")
            
            # Print summary
            print("\n" + "="*60)
            print("✅ DATABASE SETUP COMPLETED SUCCESSFULLY!")
            print("="*60)
            print(f"Users created: {User.query.count()}")
            print(f"Jobs created: {Job.query.count()}")
            print(f"Businesses created: {Business.query.count()}")
            print(f"Events created: {Event.query.count()}")
            print(f"Saved jobs created: {SavedJob.query.count()}")
            print(f"Login sessions table created: {LoginSession.query.count()}")
            
            print("\n" + "="*60)
            print("🔑 SAMPLE LOGIN CREDENTIALS:")
            print("="*60)
            print("Admin: admin / admin123")
            print("User 1: john_doe / password123")
            print("User 2: sarah_johnson / password123")
            print("User 3: mike_chen / password123")
            print("User 4: ravi_kumar / password123")
            
            print("\n" + "="*60)
            print("🎯 FEATURES AVAILABLE:")
            print("="*60)
            print("✓ User Registration & Login")
            print("✓ Job Portal with Save/Unsave functionality")
            print("✓ Location-based job search")
            print("✓ Alumni job posting")
            print("✓ Personal notes for saved jobs")
            print("✓ Business Directory")
            print("✓ Events Management")
            print("✓ Alumni Network")
            print("✓ Enhanced Profile Management")
            
            print("\n" + "="*60)
            print("🚀 NEXT STEPS:")
            print("="*60)
            print("1. Run your Flask app: python app.py")
            print("2. Open browser: http://127.0.0.1:5000")
            print("3. Login with sample credentials")
            print("4. Test the save jobs functionality!")
            print("="*60)
            
        except Exception as e:
            logger.error(f"Error setting up database: {e}")
            db.session.rollback()
            raise

def verify_database_setup():
    """Verify that all tables and relationships are working correctly"""
    with app.app_context():
        try:
            logger.info("Verifying database setup...")
            
            # Test basic queries
            user_count = User.query.count()
            job_count = Job.query.count()
            saved_job_count = SavedJob.query.count()
            business_count = Business.query.count()
            event_count = Event.query.count()
            
            logger.info(f"✓ Users: {user_count}")
            logger.info(f"✓ Jobs: {job_count}")
            logger.info(f"✓ Saved Jobs: {saved_job_count}")
            logger.info(f"✓ Businesses: {business_count}")
            logger.info(f"✓ Events: {event_count}")
            
            # Test relationships
            if saved_job_count > 0:
                saved_job = SavedJob.query.first()
                if saved_job and saved_job.user and saved_job.job:
                    logger.info(f"✓ SavedJob relationships working: User {saved_job.user.username} saved job '{saved_job.job.title}'")
                else:
                    logger.error("✗ SavedJob relationships not working properly")
                    return False
            
            # Test job location queries
            tamil_nadu_jobs = Job.query.filter(Job.state == 'Tamil Nadu').count()
            logger.info(f"✓ Tamil Nadu jobs: {tamil_nadu_jobs}")
            
            # Test enhanced job fields
            jobs_with_salary = Job.query.filter(Job.salary_min.isnot(None)).count()
            logger.info(f"✓ Jobs with salary data: {jobs_with_salary}")
            
            logger.info("✅ Database verification completed successfully!")
            return True
            
        except Exception as e:
            logger.error(f"✗ Database verification failed: {e}")
            return False

def reset_database():
    """Reset database - drop and recreate all tables"""
    with app.app_context():
        try:
            logger.info("Resetting database...")
            db.drop_all()
            logger.info("All tables dropped")
            
            db.create_all()
            logger.info("All tables recreated")
            
            logger.info("✅ Database reset completed!")
            return True
            
        except Exception as e:
            logger.error(f"✗ Database reset failed: {e}")
            return False

def add_indexes():
    """Add database indexes for better performance"""
    with app.app_context():
        try:
            logger.info("Adding database indexes...")
            
            # Add indexes using raw SQL for better performance
            indexes = [
                "CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs(location);",
                "CREATE INDEX IF NOT EXISTS idx_jobs_city_state ON jobs(city, state);",
                "CREATE INDEX IF NOT EXISTS idx_jobs_salary_range ON jobs(salary_min, salary_max);",
                "CREATE INDEX IF NOT EXISTS idx_jobs_featured ON jobs(featured);",
                "CREATE INDEX IF NOT EXISTS idx_jobs_urgency ON jobs(urgency_level);",
                "CREATE INDEX IF NOT EXISTS idx_saved_jobs_user_job ON saved_jobs(user_id, job_id);",
                "CREATE INDEX IF NOT EXISTS idx_saved_jobs_saved_at ON saved_jobs(saved_at);",
                "CREATE INDEX IF NOT EXISTS idx_users_location ON users(location);",
                "CREATE INDEX IF NOT EXISTS idx_users_industry_batch ON users(industry, batch_year);",
            ]
            
            for index_sql in indexes:
                db.session.execute(db.text(index_sql))
            
            db.session.commit()
            logger.info("✅ Database indexes added successfully!")
            
        except Exception as e:
            logger.error(f"✗ Failed to add indexes: {e}")
            db.session.rollback()

# ===============================
# MAIN EXECUTION
# ===============================

def main():
    """Main setup function"""
    print("=" * 60)
    print("ALUMNI MEET 2025 - DATABASE SETUP")
    print("=" * 60)
    
    try:
        # Step 1: Create database
        logger.info("Step 1: Creating database...")
        if not create_database():
            logger.error("Failed to create database")
            return False
        
        # Step 2: Setup tables and data
        logger.info("Step 2: Setting up tables and sample data...")
        setup_database()
        
        # Step 3: Add performance indexes
        logger.info("Step 3: Adding database indexes...")
        add_indexes()
        
        # Step 4: Verify setup
        logger.info("Step 4: Verifying database setup...")
        if not verify_database_setup():
            logger.error("Database verification failed")
            return False
        
        return True
        
    except Exception as e:
        logger.error(f"Database setup failed: {str(e)}")
        return False

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == 'reset':
        print("Resetting database...")
        reset_database()
        print("Database reset completed. Run again without 'reset' to setup fresh data.")
    else:
        if main():
            print("\n🎉 Setup completed successfully!")
            print("Your Alumni Meet 2025 platform is ready to use!")
        else:
            print("\n❌ Setup failed. Please check the logs and try again.")
            sys.exit(1)
