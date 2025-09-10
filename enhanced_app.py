# # enhanced_app.py - Complete Flask Backend with Save Jobs Feature
# from flask import Flask, request, jsonify, current_app
# from flask_cors import CORS
# from flask_sqlalchemy import SQLAlchemy
# from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
# from werkzeug.security import generate_password_hash, check_password_hash
# from datetime import datetime, timedelta
# from sqlalchemy import text, and_, or_, func, desc
# import logging
# import traceback
# import json
# import re
# from functools import wraps
# from typing import Optional, Dict, Any, List

# # Configure logging
# logging.basicConfig(
#     level=logging.INFO,
#     format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
# )
# logger = logging.getLogger(__name__)

# app = Flask(__name__)

# # Enhanced CORS configuration
# CORS(app, resources={
#     r"/api/*": {
#         "origins": [
#             "http://localhost:3000", "http://127.0.0.1:3000", 
#             "http://localhost:8080", "http://127.0.0.1:8080",
#             "http://localhost:5000", "http://127.0.0.1:5000",
#             "file://", "null"
#         ],
#         "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
#         "allow_headers": [
#             "Content-Type", "Authorization", "X-Requested-With",
#             "Accept", "Origin", "Access-Control-Request-Method",
#             "Access-Control-Request-Headers"
#         ],
#         "supports_credentials": True,
#         "expose_headers": ["Content-Range", "X-Content-Range"]
#     }
# })

# # Database configuration
# app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://vimala_user:thinkpad@localhost/vimala_db'
# app.config['SECRET_KEY'] = 'your-secret-key-change-this-in-production'
# app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
# app.config['JWT_SECRET_KEY'] = 'jwt-secret-change-this-in-production'
# app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)
# app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
#     'pool_timeout': 20,
#     'pool_recycle': -1,
#     'pool_pre_ping': True,
#     'connect_args': {
#         'connect_timeout': 10,
#         'application_name': 'vimala_job_portal'
#     }
# }

# db = SQLAlchemy(app)
# jwt = JWTManager(app)

# # ===============================
# # ERROR HANDLING DECORATORS
# # ===============================

# def handle_database_errors(f):
#     """Decorator to handle database errors consistently"""
#     @wraps(f)
#     def decorated_function(*args, **kwargs):
#         try:
#             return f(*args, **kwargs)
#         except Exception as e:
#             db.session.rollback()
#             logger.error(f"Database error in {f.__name__}: {str(e)}")
#             logger.error(traceback.format_exc())
            
#             # Determine error type and message
#             error_message = "An unexpected error occurred"
#             status_code = 500
            
#             if "connection" in str(e).lower():
#                 error_message = "Database connection error"
#             elif "constraint" in str(e).lower():
#                 error_message = "Data validation error"
#                 status_code = 400
#             elif "not found" in str(e).lower():
#                 error_message = "Resource not found"
#                 status_code = 404
            
#             return jsonify({
#                 'success': False,
#                 'message': error_message,
#                 'error': str(e) if app.debug else None
#             }), status_code
#     return decorated_function

# def validate_json_input(required_fields: List[str] = None):
#     """Decorator to validate JSON input"""
#     def decorator(f):
#         @wraps(f)
#         def decorated_function(*args, **kwargs):
#             if not request.is_json:
#                 return jsonify({
#                     'success': False,
#                     'message': 'Content-Type must be application/json'
#                 }), 400
            
#             data = request.get_json()
#             if not data:
#                 return jsonify({
#                     'success': False,
#                     'message': 'No JSON data provided'
#                 }), 400
            
#             if required_fields:
#                 missing_fields = [field for field in required_fields if not data.get(field)]
#                 if missing_fields:
#                     return jsonify({
#                         'success': False,
#                         'message': f'Missing required fields: {", ".join(missing_fields)}'
#                     }), 400
            
#             return f(*args, **kwargs)
#         return decorated_function
#     return decorator

# # ===============================
# # DATABASE MODELS
# # ===============================

# class User(db.Model):
#     __tablename__ = 'users'
    
#     id = db.Column(db.Integer, primary_key=True)
#     username = db.Column(db.String(80), unique=True, nullable=False)
#     email = db.Column(db.String(120), unique=True, nullable=False)
#     password_hash = db.Column(db.String(255), nullable=False)
#     full_name = db.Column(db.String(100), nullable=False)
#     batch_year = db.Column(db.Integer, nullable=False)
#     chapter = db.Column(db.String(50), nullable=False)
#     position = db.Column(db.String(100), nullable=False)
#     company = db.Column(db.String(100), nullable=False)
#     industry = db.Column(db.String(50), nullable=False)
#     location = db.Column(db.String(100))
#     bio = db.Column(db.Text)
#     phone = db.Column(db.String(20))
#     linkedin = db.Column(db.String(200))
#     website = db.Column(db.String(200))
#     experience = db.Column(db.String(20))
#     profile_completeness = db.Column(db.Integer, default=0)
#     is_active = db.Column(db.Boolean, default=True)
#     created_at = db.Column(db.DateTime, default=datetime.utcnow)
#     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
#     def set_password(self, password: str) -> None:
#         """Set user password with proper hashing"""
#         if not password or len(password) < 6:
#             raise ValueError("Password must be at least 6 characters long")
#         self.password_hash = generate_password_hash(password)
    
#     def check_password(self, password: str) -> bool:
#         """Check if provided password matches stored hash"""
#         if not password or not self.password_hash:
#             return False
#         return check_password_hash(self.password_hash, password)
    
#     def calculate_profile_completeness(self) -> int:
#         """Calculate and update profile completeness percentage"""
#         fields = {
#             'full_name': 5, 'email': 5, 'batch_year': 5, 'bio': 10, 'location': 5,
#             'position': 15, 'company': 15, 'industry': 10, 'experience': 10,
#             'phone': 7, 'linkedin': 7, 'website': 6
#         }
        
#         total_score = 0
#         max_score = sum(fields.values())
        
#         for field, score in fields.items():
#             value = getattr(self, field, None)
#             if value and str(value).strip():
#                 total_score += score
        
#         percentage = round((total_score / max_score) * 100)
#         self.profile_completeness = percentage
#         return percentage
    
#     def to_dict(self) -> Dict[str, Any]:
#         """Convert user object to dictionary"""
#         return {
#             'id': self.id,
#             'username': self.username,
#             'email': self.email,
#             'full_name': self.full_name,
#             'batch_year': self.batch_year,
#             'chapter': self.chapter,
#             'position': self.position,
#             'company': self.company,
#             'industry': self.industry,
#             'location': self.location,
#             'bio': self.bio,
#             'phone': self.phone,
#             'linkedin': self.linkedin,
#             'website': self.website,
#             'experience': self.experience,
#             'profile_completeness': self.profile_completeness,
#             'created_at': self.created_at.isoformat() if self.created_at else None
#         }

# class Job(db.Model):
#     __tablename__ = 'jobs'
    
#     id = db.Column(db.Integer, primary_key=True)
#     title = db.Column(db.String(200), nullable=False, index=True)
#     company = db.Column(db.String(100), nullable=False, index=True)
#     description = db.Column(db.Text)
#     location = db.Column(db.String(100), index=True)
#     city = db.Column(db.String(50))
#     state = db.Column(db.String(50))
#     country = db.Column(db.String(50), default='India')
#     postal_code = db.Column(db.String(20))
#     salary_range = db.Column(db.String(50))
#     salary_min = db.Column(db.Integer)
#     salary_max = db.Column(db.Integer)
#     job_type = db.Column(db.String(50), default='Full-time', index=True)
#     is_remote = db.Column(db.Boolean, default=False, index=True)
#     skills = db.Column(db.JSON)
#     experience_required = db.Column(db.String(50))
#     education_required = db.Column(db.String(100))
#     posted_by = db.Column(db.Integer, db.ForeignKey('users.id'), index=True)
#     posted_by_name = db.Column(db.String(100))
#     posted_by_batch = db.Column(db.Integer)
#     view_count = db.Column(db.Integer, default=0)
#     application_count = db.Column(db.Integer, default=0)
#     featured = db.Column(db.Boolean, default=False)
#     urgency_level = db.Column(db.String(20), default='normal')
#     created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
#     updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
#     expires_at = db.Column(db.DateTime)
#     is_active = db.Column(db.Boolean, default=True, index=True)
#     status = db.Column(db.String(20), default='open')
    
#     def to_dict(self) -> Dict[str, Any]:
#         """Convert job object to dictionary"""
#         return {
#             'id': self.id,
#             'title': self.title,
#             'company': self.company,
#             'description': self.description,
#             'location': self.location,
#             'city': self.city,
#             'state': self.state,
#             'country': self.country,
#             'salary_range': self.salary_range,
#             'salary_min': self.salary_min,
#             'salary_max': self.salary_max,
#             'job_type': self.job_type,
#             'is_remote': self.is_remote,
#             'skills': self.skills or [],
#             'experience_required': self.experience_required,
#             'posted_by': self.posted_by,
#             'posted_by_name': self.posted_by_name,
#             'posted_by_batch': self.posted_by_batch,
#             'view_count': self.view_count,
#             'application_count': self.application_count,
#             'featured': self.featured,
#             'urgency_level': self.urgency_level,
#             'created_at': self.created_at.isoformat() if self.created_at else None,
#             'expires_at': self.expires_at.isoformat() if self.expires_at else None,
#             'status': self.status
#         }

# class SavedJob(db.Model):
#     __tablename__ = 'saved_jobs'
    
#     id = db.Column(db.Integer, primary_key=True)
#     user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
#     job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=False, index=True)
#     saved_at = db.Column(db.DateTime, default=datetime.utcnow)
#     notes = db.Column(db.Text)
    
#     user = db.relationship('User', backref='saved_jobs')
#     job = db.relationship('Job', backref='saved_by_users')
    
#     __table_args__ = (db.UniqueConstraint('user_id', 'job_id', name='unique_user_job_save'),)
    
#     def to_dict(self) -> Dict[str, Any]:
#         """Convert saved job object to dictionary"""
#         return {
#             'id': self.id,
#             'user_id': self.user_id,
#             'job_id': self.job_id,
#             'saved_at': self.saved_at.isoformat() if self.saved_at else None,
#             'notes': self.notes,
#             'job': self.job.to_dict() if self.job else None
#         }

# # ===============================
# # UTILITY FUNCTIONS
# # ===============================

# def calculate_days_since_posted(created_at: datetime) -> str:
#     """Calculate human-readable time since job was posted"""
#     if not created_at:
#         return 'Recently'
    
#     now = datetime.utcnow()
#     diff = now - created_at
#     days = diff.days
    
#     if days == 0:
#         hours = diff.seconds // 3600
#         if hours == 0:
#             minutes = diff.seconds // 60
#             return f'{minutes} minute{"s" if minutes != 1 else ""} ago' if minutes > 0 else 'Just now'
#         return f'{hours} hour{"s" if hours != 1 else ""} ago'
#     elif days == 1:
#         return '1 day ago'
#     elif days < 7:
#         return f'{days} days ago'
#     elif days < 30:
#         weeks = days // 7
#         return f'{weeks} week{"s" if weeks > 1 else ""} ago'
#     else:
#         months = days // 30
#         return f'{months} month{"s" if months > 1 else ""} ago'

# def is_local_job(job: Job, user_location: str) -> bool:
#     """Check if a job is in the user's local area"""
#     if not user_location or not job.location:
#         return False
    
#     user_location_lower = user_location.lower()
#     job_location_lower = job.location.lower()
    
#     # Split locations by comma and check for matches
#     user_parts = [part.strip() for part in user_location_lower.split(',')]
#     job_parts = [part.strip() for part in job_location_lower.split(',')]
    
#     # Check if any part of user location matches job location
#     for user_part in user_parts:
#         if user_part and any(user_part in job_part for job_part in job_parts):
#             return True
    
#     # Also check city and state specifically
#     if job.city and any(job.city.lower() in user_part for user_part in user_parts):
#         return True
#     if job.state and any(job.state.lower() in user_part for user_part in user_parts):
#         return True
    
#     return False

# def validate_email(email: str) -> bool:
#     """Validate email format"""
#     pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
#     return bool(re.match(pattern, email))

# def sanitize_search_query(query: str) -> str:
#     """Sanitize search query to prevent injection attacks"""
#     if not query:
#         return ''
    
#     # Remove special characters that could cause issues
#     sanitized = re.sub(r'[^\w\s\-\.]', '', query)
#     # Limit length
#     return sanitized[:100].strip()

# # ===============================
# # API ENDPOINTS
# # ===============================

# @app.route('/api/health', methods=['GET'])
# def health_check():
#     """Comprehensive health check endpoint"""
#     try:
#         # Check database connection
#         db.session.execute(text('SELECT 1'))
        
#         # Get basic stats
#         user_count = User.query.count()
#         job_count = Job.query.filter_by(is_active=True).count()
#         saved_job_count = SavedJob.query.count()
        
#         return jsonify({
#             'success': True,
#             'message': 'Server is running',
#             'status': 'healthy',
#             'timestamp': datetime.utcnow().isoformat(),
#             'version': '2.0.0',
#             'database': 'connected',
#             'statistics': {
#                 'users': user_count,
#                 'active_jobs': job_count,
#                 'saved_jobs': saved_job_count
#             }
#         }), 200
        
#     except Exception as e:
#         logger.error(f"Health check failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': 'Server unhealthy',
#             'status': 'error',
#             'error': str(e) if app.debug else 'Internal server error'
#         }), 500

# @app.route('/api/login', methods=['POST'])
# @validate_json_input(['username', 'password'])
# @handle_database_errors
# def login():
#     """Enhanced user login with better error handling"""
#     data = request.get_json()
    
#     username_or_email = data.get('username', '').strip()
#     password = data.get('password', '')
    
#     if not username_or_email or not password:
#         return jsonify({
#             'success': False,
#             'message': 'Username/email and password are required'
#         }), 400
    
#     # Find user by username or email
#     user = User.query.filter(
#         or_(User.username == username_or_email, User.email == username_or_email)
#     ).first()
    
#     if not user:
#         return jsonify({
#             'success': False,
#             'message': 'Invalid credentials'
#         }), 401
    
#     if not user.check_password(password):
#         return jsonify({
#             'success': False,
#             'message': 'Invalid credentials'
#         }), 401
    
#     if not user.is_active:
#         return jsonify({
#             'success': False,
#             'message': 'Account is deactivated. Please contact support.'
#         }), 401
    
#     # Create access token
#     access_token = create_access_token(
#         identity=str(user.id),
#         additional_claims={'username': user.username}
#     )
    
#     # Update profile completeness
#     user.calculate_profile_completeness()
#     db.session.commit()
    
#     logger.info(f"Successful login for user: {user.username}")
    
#     return jsonify({
#         'success': True,
#         'message': 'Login successful',
#         'token': access_token,
#         'user': user.to_dict()
#     }), 200

# @app.route('/api/register', methods=['POST'])
# @validate_json_input(['username', 'email', 'password', 'full_name', 'batch_year', 'chapter', 'position', 'company', 'industry'])
# @handle_database_errors
# def register():
#     """Enhanced user registration with validation"""
#     data = request.get_json()
    
#     # Validate required fields
#     required_fields = ['username', 'email', 'password', 'full_name', 'batch_year', 'chapter', 'position', 'company', 'industry']
#     for field in required_fields:
#         if not data.get(field):
#             return jsonify({
#                 'success': False,
#                 'message': f'{field.replace("_", " ").title()} is required'
#             }), 400
    
#     # Validate email format
#     email = data['email'].strip().lower()
#     if not validate_email(email):
#         return jsonify({
#             'success': False,
#             'message': 'Invalid email format'
#         }), 400
    
#     # Validate username
#     username = data['username'].strip()
#     if len(username) < 3 or len(username) > 50:
#         return jsonify({
#             'success': False,
#             'message': 'Username must be between 3 and 50 characters'
#         }), 400
    
#     # Validate password strength
#     password = data['password']
#     if len(password) < 6:
#         return jsonify({
#             'success': False,
#             'message': 'Password must be at least 6 characters long'
#         }), 400
    
#     # Check for existing users
#     existing_user = User.query.filter(
#         or_(User.username == username, User.email == email)
#     ).first()
    
#     if existing_user:
#         if existing_user.username == username:
#             return jsonify({
#                 'success': False,
#                 'message': 'Username already exists'
#             }), 409
#         else:
#             return jsonify({
#                 'success': False,
#                 'message': 'Email already registered'
#             }), 409
    
#     # Validate batch year
#     try:
#         batch_year = int(data['batch_year'])
#         if batch_year < 1950 or batch_year > datetime.now().year + 5:
#             return jsonify({
#                 'success': False,
#                 'message': 'Invalid graduation year'
#             }), 400
#     except (ValueError, TypeError):
#         return jsonify({
#             'success': False,
#             'message': 'Graduation year must be a valid number'
#         }), 400
    
#     # Create new user
#     user = User(
#         username=username,
#         email=email,
#         full_name=data['full_name'].strip(),
#         batch_year=batch_year,
#         chapter=data['chapter'],
#         position=data['position'].strip(),
#         company=data['company'].strip(),
#         industry=data['industry'],
#         location=data.get('location', '').strip(),
#         bio=data.get('bio', '').strip(),
#         phone=data.get('phone', '').strip(),
#         linkedin=data.get('linkedin', '').strip(),
#         website=data.get('website', '').strip(),
#         experience=data.get('experience', '')
#     )
    
#     user.set_password(password)
#     user.calculate_profile_completeness()
    
#     db.session.add(user)
#     db.session.commit()
    
#     # Create access token
#     access_token = create_access_token(
#         identity=str(user.id),
#         additional_claims={'username': user.username}
#     )
    
#     logger.info(f"New user registered: {user.username}")
    
#     return jsonify({
#         'success': True,
#         'message': 'Registration successful',
#         'token': access_token,
#         'user': user.to_dict()
#     }), 201

# @app.route('/api/jobs', methods=['GET'])
# @handle_database_errors
# def get_jobs():
#     """Enhanced jobs endpoint with comprehensive filtering and saved job status"""
#     try:
#         # Get current user ID if authenticated
#         current_user_id = None
#         user_location = None
#         try:
#             current_user_id = get_jwt_identity()
#             if current_user_id:
#                 current_user_id = int(current_user_id)
#                 user = User.query.get(current_user_id)
#                 if user:
#                     user_location = user.location
#         except Exception as e:
#             logger.debug(f"No authenticated user: {e}")
        
#         # Get pagination parameters
#         page = max(1, request.args.get('page', 1, type=int))
#         per_page = min(request.args.get('limit', 12, type=int), 50)
        
#         # Get search and filter parameters
#         search = sanitize_search_query(request.args.get('search', ''))
#         location_filter = request.args.get('location', '').strip()
#         salary_filter = request.args.get('salary', '').strip()
#         job_type_filter = request.args.get('job_type', '').strip()
#         alumni_only = request.args.get('alumni_only', '').strip().lower() == 'true'
#         posted_within = request.args.get('posted_within', '').strip()
#         user_location_param = request.args.get('user_location', '').strip()
        
#         # Use provided user location or get from user profile
#         if user_location_param:
#             user_location = user_location_param
        
#         logger.info(f"Jobs search - User: {current_user_id}, search: '{search}', location: '{location_filter}'")
        
#         # Build base query - only active jobs
#         query = Job.query.filter(Job.is_active == True)
        
#         # Apply filters
#         filters = []
        
#         # TEXT SEARCH - search in title, company, description, location
#         if search:
#             search_terms = search.lower().split()
#             for term in search_terms:
#                 search_pattern = f'%{term}%'
#                 text_filter = or_(
#                     func.lower(Job.title).like(search_pattern),
#                     func.lower(Job.company).like(search_pattern),
#                     func.lower(Job.description).like(search_pattern),
#                     func.lower(Job.location).like(search_pattern)
#                 )
#                 filters.append(text_filter)
        
#         # LOCATION FILTER
#         if location_filter:
#             if location_filter == 'remote':
#                 filters.append(Job.is_remote == True)
#             elif location_filter == 'local' and user_location:
#                 # Create location search for local jobs
#                 location_parts = [part.strip().lower() for part in user_location.split(',')]
#                 location_conditions = []
#                 for part in location_parts:
#                     if part:
#                         location_conditions.extend([
#                             func.lower(Job.location).like(f'%{part}%'),
#                             func.lower(Job.city).like(f'%{part}%'),
#                             func.lower(Job.state).like(f'%{part}%')
#                         ])
#                 if location_conditions:
#                     filters.append(or_(*location_conditions))
#             else:
#                 # Generic location search
#                 filters.append(func.lower(Job.location).like(f'%{location_filter.lower()}%'))
        
#         # SALARY FILTER
#         if salary_filter and '-' in salary_filter:
#             try:
#                 if salary_filter.endswith('+'):
#                     min_salary = int(salary_filter.replace('+', '').strip()) * 100000
#                     filters.append(Job.salary_min >= min_salary)
#                 else:
#                     salary_parts = salary_filter.split('-')
#                     if len(salary_parts) == 2:
#                         min_sal, max_sal = salary_parts
#                         min_salary = int(min_sal.strip()) * 100000
#                         max_salary = int(max_sal.strip()) * 100000
#                         filters.append(and_(
#                             Job.salary_min >= min_salary,
#                             Job.salary_max <= max_salary
#                         ))
#             except (ValueError, TypeError):
#                 logger.warning(f"Invalid salary filter: {salary_filter}")
        
#         # JOB TYPE FILTER
#         if job_type_filter:
#             filters.append(Job.job_type.ilike(f'%{job_type_filter}%'))
        
#         # ALUMNI ONLY FILTER
#         if alumni_only:
#             filters.append(Job.posted_by.isnot(None))
        
#         # POSTED WITHIN FILTER
#         if posted_within:
#             try:
#                 days = int(posted_within)
#                 cutoff_date = datetime.utcnow() - timedelta(days=days)
#                 filters.append(Job.created_at >= cutoff_date)
#             except (ValueError, TypeError):
#                 logger.warning(f"Invalid posted_within filter: {posted_within}")
        
#         # Apply all filters
#         if filters:
#             query = query.filter(and_(*filters))
        
#         # Calculate total count before pagination
#         total_count = query.count()
        
#         # Apply sorting (featured first, then by creation date)
#         query = query.order_by(Job.featured.desc(), Job.created_at.desc())
        
#         # Apply pagination
#         jobs_paginated = query.paginate(
#             page=page, 
#             per_page=per_page, 
#             error_out=False
#         )
        
#         # Get saved job IDs for current user
#         saved_job_ids = set()
#         if current_user_id:
#             try:
#                 saved_jobs = SavedJob.query.filter_by(user_id=current_user_id).all()
#                 saved_job_ids = {saved_job.job_id for saved_job in saved_jobs}
#                 logger.info(f"User {current_user_id} has {len(saved_job_ids)} saved jobs")
#             except Exception as e:
#                 logger.error(f"Error fetching saved jobs for user {current_user_id}: {e}")
        
#         # Format response data with enhanced information
#         jobs_list = []
#         for job in jobs_paginated.items:
#             job_data = job.to_dict()
            
#             # Add computed fields
#             job_data['days_since_posted'] = calculate_days_since_posted(job.created_at)
#             job_data['is_local'] = is_local_job(job, user_location) if user_location else False
#             job_data['is_alumni_posted'] = bool(job.posted_by_name)
#             job_data['is_saved'] = job.id in saved_job_ids
            
#             jobs_list.append(job_data)
        
#         # Calculate statistics
#         local_jobs_count = sum(1 for job in jobs_list if job.get('is_local', False))
#         alumni_jobs_count = sum(1 for job in jobs_list if job.get('is_alumni_posted', False))
#         remote_jobs_count = sum(1 for job in jobs_list if job.get('is_remote', False))
#         saved_jobs_count = sum(1 for job in jobs_list if job.get('is_saved', False))
        
#         response = {
#             'success': True,
#             'jobs': jobs_list,
#             'pagination': {
#                 'total': jobs_paginated.total,
#                 'page': page,
#                 'per_page': per_page,
#                 'pages': jobs_paginated.pages,
#                 'has_next': jobs_paginated.has_next,
#                 'has_prev': jobs_paginated.has_prev
#             },
#             'filters_applied': {
#                 'search': search if search else None,
#                 'location': location_filter if location_filter else None,
#                 'salary': salary_filter if salary_filter else None,
#                 'job_type': job_type_filter if job_type_filter else None,
#                 'alumni_only': alumni_only if alumni_only else None,
#                 'posted_within': posted_within if posted_within else None
#             },
#             'statistics': {
#                 'total_matching': total_count,
#                 'local_jobs': local_jobs_count,
#                 'alumni_jobs': alumni_jobs_count,
#                 'remote_jobs': remote_jobs_count,
#                 'saved_jobs': saved_jobs_count
#             }
#         }
        
#         return jsonify(response), 200
        
#     except Exception as e:
#         logger.error(f"Get jobs failed: {str(e)}")
#         logger.error(traceback.format_exc())
#         return jsonify({
#             'success': False, 
#             'message': 'Failed to retrieve jobs',
#             'error': str(e) if app.debug else 'Internal server error'
#         }), 500

# @app.route('/api/jobs/<int:job_id>', methods=['GET'])
# @handle_database_errors
# def get_job_details(job_id: int):
#     """Get detailed information about a specific job with view tracking"""
#     try:
#         # Get current user ID if authenticated
#         current_user_id = None
#         try:
#             current_user_id = int(get_jwt_identity()) if get_jwt_identity() else None
#         except:
#             pass
        
#         # Find the job
#         job = Job.query.filter_by(id=job_id, is_active=True).first()
#         if not job:
#             return jsonify({
#                 'success': False,
#                 'message': 'Job not found or no longer available'
#             }), 404
        
#         # Increment view count (atomic operation)
#         try:
#             Job.query.filter_by(id=job_id).update({
#                 'view_count': Job.view_count + 1
#             })
#             db.session.commit()
#         except Exception as e:
#             logger.warning(f"Failed to increment view count for job {job_id}: {e}")
#             db.session.rollback()
        
#         # Get job data
#         job_data = job.to_dict()
        
#         # Add computed fields
#         job_data['days_since_posted'] = calculate_days_since_posted(job.created_at)
#         job_data['is_alumni_posted'] = bool(job.posted_by_name)
        
#         # Check if job is saved by current user
#         job_data['is_saved'] = False
#         if current_user_id:
#             try:
#                 saved_job = SavedJob.query.filter_by(
#                     user_id=current_user_id, 
#                     job_id=job_id
#                 ).first()
#                 job_data['is_saved'] = bool(saved_job)
#             except Exception as e:
#                 logger.error(f"Error checking saved status for job {job_id}: {e}")
        
#         return jsonify({
#             'success': True,
#             'job': job_data
#         }), 200
        
#     except Exception as e:
#         logger.error(f"Get job details failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': 'Failed to retrieve job details',
#             'error': str(e) if app.debug else 'Internal server error'
#         }), 500

# # ===============================
# # SAVED JOBS ENDPOINTS
# # ===============================

# @app.route('/api/jobs/<int:job_id>/save', methods=['POST'])
# @jwt_required()
# @handle_database_errors
# def save_job(job_id: int):
#     """Save a job for later viewing with comprehensive error handling"""
#     try:
#         user_id = int(get_jwt_identity())
        
#         # Validate job exists and is active
#         job = Job.query.filter_by(id=job_id, is_active=True).first()
#         if not job:
#             return jsonify({
#                 'success': False,
#                 'message': 'Job not found or no longer available'
#             }), 404
        
#         # Check if already saved
#         existing_saved_job = SavedJob.query.filter_by(
#             user_id=user_id, 
#             job_id=job_id
#         ).first()
        
#         if existing_saved_job:
#             return jsonify({
#                 'success': False,
#                 'message': 'Job is already saved'
#             }), 409
        
#         # Get optional notes from request
#         data = request.get_json() or {}
#         notes = data.get('notes', '').strip() or None
        
#         # Validate notes length
#         if notes and len(notes) > 1000:
#             return jsonify({
#                 'success': False,
#                 'message': 'Notes must be 1000 characters or less'
#             }), 400
        
#         # Create saved job record
#         saved_job = SavedJob(
#             user_id=user_id,
#             job_id=job_id,
#             notes=notes
#         )
        
#         db.session.add(saved_job)
#         db.session.commit()
        
#         logger.info(f"Job {job_id} saved by user {user_id}")
        
#         return jsonify({
#             'success': True,
#             'message': 'Job saved successfully',
#             'saved_job': saved_job.to_dict()
#         }), 201
        
#     except Exception as e:
#         db.session.rollback()
#         logger.error(f"Save job failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': f'Failed to save job: {str(e)}'
#         }), 500

# @app.route('/api/jobs/<int:job_id>/unsave', methods=['DELETE'])
# @jwt_required()
# @handle_database_errors
# def unsave_job(job_id: int):
#     """Remove a job from saved jobs with proper validation"""
#     try:
#         user_id = int(get_jwt_identity())
        
#         # Find the saved job record
#         saved_job = SavedJob.query.filter_by(
#             user_id=user_id, 
#             job_id=job_id
#         ).first()
        
#         if not saved_job:
#             return jsonify({
#                 'success': False,
#                 'message': 'Job not found in your saved jobs'
#             }), 404
        
#         # Delete the saved job record
#         db.session.delete(saved_job)
#         db.session.commit()
        
#         logger.info(f"Job {job_id} unsaved by user {user_id}")
        
#         return jsonify({
#             'success': True,
#             'message': 'Job removed from saved jobs successfully'
#         }), 200
        
#     except Exception as e:
#         db.session.rollback()
#         logger.error(f"Unsave job failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': f'Failed to unsave job: {str(e)}'
#         }), 500

# @app.route('/api/saved-jobs', methods=['GET'])
# @jwt_required()
# @handle_database_errors
# def get_saved_jobs():
#     """Get all saved jobs for the current user with pagination and search"""
#     try:
#         user_id = int(get_jwt_identity())
        
#         # Get pagination parameters
#         page = max(1, request.args.get('page', 1, type=int))
#         per_page = min(request.args.get('limit', 12, type=int), 50)
        
#         # Get search parameter
#         search = sanitize_search_query(request.args.get('search', ''))
        
#         # Query saved jobs with job details - join with Job table
#         query = db.session.query(SavedJob).filter_by(user_id=user_id).join(Job)
        
#         # Apply search filter if provided
#         if search:
#             search_terms = search.lower().split()
#             for term in search_terms:
#                 search_pattern = f'%{term}%'
#                 query = query.filter(
#                     or_(
#                         func.lower(Job.title).like(search_pattern),
#                         func.lower(Job.company).like(search_pattern),
#                         func.lower(Job.location).like(search_pattern)
#                     )
#                 )
        
#         # Filter only active jobs
#         query = query.filter(Job.is_active == True)
        
#         # Order by most recently saved
#         query = query.order_by(SavedJob.saved_at.desc())
        
#         # Paginate results
#         saved_jobs_paginated = query.paginate(
#             page=page, 
#             per_page=per_page, 
#             error_out=False
#         )
        
#         # Format response data with enhanced information
#         saved_jobs_list = []
#         for saved_job in saved_jobs_paginated.items:
#             saved_job_data = saved_job.to_dict()
            
#             # Add computed fields for the job
#             if saved_job.job:
#                 saved_job_data['job']['days_since_posted'] = calculate_days_since_posted(saved_job.job.created_at)
#                 saved_job_data['job']['is_saved'] = True
#                 saved_job_data['job']['is_alumni_posted'] = bool(saved_job.job.posted_by_name)
#                 saved_job_data['days_since_saved'] = calculate_days_since_posted(saved_job.saved_at)
            
#             saved_jobs_list.append(saved_job_data)
        
#         return jsonify({
#             'success': True,
#             'saved_jobs': saved_jobs_list,
#             'pagination': {
#                 'total': saved_jobs_paginated.total,
#                 'page': page,
#                 'per_page': per_page,
#                 'pages': saved_jobs_paginated.pages,
#                 'has_next': saved_jobs_paginated.has_next,
#                 'has_prev': saved_jobs_paginated.has_prev
#             },
#             'search': search if search else None
#         }), 200
        
#     except Exception as e:
#         logger.error(f"Get saved jobs failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': 'Failed to retrieve saved jobs',
#             'error': str(e) if app.debug else 'Internal server error'
#         }), 500

# @app.route('/api/saved-jobs/<int:saved_job_id>/notes', methods=['PUT'])
# @jwt_required()
# @validate_json_input(['notes'])
# @handle_database_errors
# def update_saved_job_notes(saved_job_id: int):
#     """Update notes for a saved job with validation"""
#     try:
#         user_id = int(get_jwt_identity())
#         data = request.get_json()
        
#         # Find the saved job record
#         saved_job = SavedJob.query.filter_by(
#             id=saved_job_id,
#             user_id=user_id
#         ).first()
        
#         if not saved_job:
#             return jsonify({
#                 'success': False,
#                 'message': 'Saved job not found'
#             }), 404
        
#         notes = data.get('notes', '').strip() or None
        
#         # Validate notes length
#         if notes and len(notes) > 1000:
#             return jsonify({
#                 'success': False,
#                 'message': 'Notes must be 1000 characters or less'
#             }), 400
        
#         saved_job.notes = notes
#         db.session.commit()
        
#         return jsonify({
#             'success': True,
#             'message': 'Notes updated successfully',
#             'saved_job': saved_job.to_dict()
#         }), 200
        
#     except Exception as e:
#         db.session.rollback()
#         logger.error(f"Update saved job notes failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': f'Failed to update notes: {str(e)}'
#         }), 500

# @app.route('/api/jobs', methods=['POST'])
# @jwt_required()
# @validate_json_input(['title', 'company', 'description', 'job_type', 'location'])
# @handle_database_errors
# def create_job():
#     """Create a new job posting with comprehensive validation"""
#     try:
#         user_id = int(get_jwt_identity())
#         user = User.query.get(user_id)
        
#         if not user:
#             return jsonify({
#                 'success': False,
#                 'message': 'User not found'
#             }), 404
        
#         data = request.get_json()
        
#         # Validate required fields
#         required_fields = ['title', 'company', 'description', 'job_type', 'location']
#         for field in required_fields:
#             if not data.get(field, '').strip():
#                 return jsonify({
#                     'success': False,
#                     'message': f'{field.replace("_", " ").title()} is required'
#                 }), 400
        
#         # Validate field lengths
#         if len(data['title']) > 200:
#             return jsonify({
#                 'success': False,
#                 'message': 'Job title must be 200 characters or less'
#             }), 400
        
#         if len(data['company']) > 100:
#             return jsonify({
#                 'success': False,
#                 'message': 'Company name must be 100 characters or less'
#             }), 400
        
#         if len(data['description']) > 10000:
#             return jsonify({
#                 'success': False,
#                 'message': 'Job description must be 10,000 characters or less'
#             }), 400
        
#         # Validate skills if provided
#         skills = data.get('skills', [])
#         if skills and not isinstance(skills, list):
#             return jsonify({
#                 'success': False,
#                 'message': 'Skills must be provided as a list'
#             }), 400
        
#         if len(skills) > 20:
#             return jsonify({
#                 'success': False,
#                 'message': 'Maximum 20 skills allowed'
#             }), 400
        
#         # Parse location data
#         location_full = data['location'].strip()
#         city, state, country = None, None, 'India'
        
#         location_parts = [part.strip() for part in location_full.split(',')]
#         if len(location_parts) >= 1:
#             city = location_parts[0]
#         if len(location_parts) >= 2:
#             state = location_parts[1]
#         if len(location_parts) >= 3:
#             country = location_parts[2]
        
#         # Parse salary range if provided
#         salary_min, salary_max = None, None
#         salary_range = data.get('salary_range', '').strip()
#         if salary_range:
#             # Try to extract numeric values from salary range
#             import re
#             numbers = re.findall(r'\d+', salary_range)
#             if len(numbers) >= 2:
#                 try:
#                     salary_min = int(numbers[0]) * 100000  # Assume in lakhs
#                     salary_max = int(numbers[1]) * 100000
#                 except (ValueError, IndexError):
#                     pass
        
#         # Create job
#         job = Job(
#             title=data['title'].strip(),
#             company=data['company'].strip(),
#             description=data['description'].strip(),
#             location=location_full,
#             city=city,
#             state=state,
#             country=country,
#             job_type=data['job_type'],
#             salary_range=salary_range,
#             salary_min=salary_min,
#             salary_max=salary_max,
#             is_remote=data.get('is_remote', False),
#             skills=skills,
#             experience_required=data.get('experience_required', '').strip() or None,
#             education_required=data.get('education_required', '').strip() or None,
#             posted_by=user_id,
#             posted_by_name=user.full_name,
#             posted_by_batch=user.batch_year,
#             expires_at=datetime.utcnow() + timedelta(days=30)  # Default 30 days expiry
#         )
        
#         db.session.add(job)
#         db.session.commit()
        
#         logger.info(f"Job created successfully: {job.id} by user {user.username}")
        
#         return jsonify({
#             'success': True,
#             'message': 'Job created successfully',
#             'job': job.to_dict()
#         }), 201
        
#     except Exception as e:
#         db.session.rollback()
#         logger.error(f"Create job failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': f'Failed to create job: {str(e)}'
#         }), 500

# @app.route('/api/profile', methods=['GET'])
# @jwt_required()
# @handle_database_errors
# def get_profile():
#     """Get current user profile with error handling"""
#     try:
#         user_id = int(get_jwt_identity())
#         user = User.query.get(user_id)
        
#         if not user:
#             return jsonify({
#                 'success': False,
#                 'message': 'User not found'
#             }), 404
        
#         # Update profile completeness
#         user.calculate_profile_completeness()
#         db.session.commit()
        
#         return jsonify({
#             'success': True,
#             'user': user.to_dict()
#         }), 200
        
#     except Exception as e:
#         logger.error(f"Get profile failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': 'Failed to get profile'
#         }), 500

# @app.route('/api/profile', methods=['PUT'])
# @jwt_required()
# @handle_database_errors
# def update_profile():
#     """Update user profile with comprehensive validation"""
#     try:
#         user_id = int(get_jwt_identity())
#         user = User.query.get(user_id)
        
#         if not user:
#             return jsonify({
#                 'success': False,
#                 'message': 'User not found'
#             }), 404
        
#         data = request.get_json()
#         if not data:
#             return jsonify({
#                 'success': False,
#                 'message': 'No data provided'
#             }), 400
        
#         # Define updatable fields and their validation
#         updatable_fields = {
#             'full_name': {'max_length': 100, 'required': True},
#             'batch_year': {'type': int, 'min': 1950, 'max': datetime.now().year + 5},
#             'position': {'max_length': 100, 'required': True},
#             'company': {'max_length': 100, 'required': True},
#             'industry': {'required': True},
#             'location': {'max_length': 100},
#             'bio': {'max_length': 1000},
#             'phone': {'max_length': 20},
#             'linkedin': {'max_length': 200},
#             'website': {'max_length': 200},
#             'experience': {}
#         }
        
#         # Validate and update fields
#         for field, constraints in updatable_fields.items():
#             if field in data:
#                 value = data[field]
                
#                 # Check if required field is empty
#                 if constraints.get('required') and not str(value).strip():
#                     return jsonify({
#                         'success': False,
#                         'message': f'{field.replace("_", " ").title()} is required'
#                     }), 400
                
#                 # Check string length
#                 if constraints.get('max_length') and isinstance(value, str) and len(value) > constraints['max_length']:
#                     return jsonify({
#                         'success': False,
#                         'message': f'{field.replace("_", " ").title()} must be {constraints["max_length"]} characters or less'
#                     }), 400
                
#                 # Check integer type and range
#                 if constraints.get('type') == int:
#                     try:
#                         value = int(value)
#                         if constraints.get('min') and value < constraints['min']:
#                             return jsonify({
#                                 'success': False,
#                                 'message': f'{field.replace("_", " ").title()} must be at least {constraints["min"]}'
#                             }), 400
#                         if constraints.get('max') and value > constraints['max']:
#                             return jsonify({
#                                 'success': False,
#                                 'message': f'{field.replace("_", " ").title()} must be at most {constraints["max"]}'
#                             }), 400
#                     except (ValueError, TypeError):
#                         return jsonify({
#                             'success': False,
#                             'message': f'{field.replace("_", " ").title()} must be a valid number'
#                         }), 400
                
#                 # Validate email format if it's the email field
#                 if field == 'email' and value and not validate_email(value):
#                     return jsonify({
#                         'success': False,
#                         'message': 'Invalid email format'
#                     }), 400
                
#                 # Update the field
#                 setattr(user, field, value)
        
#         # Update timestamp and recalculate profile completeness
#         user.updated_at = datetime.utcnow()
#         user.calculate_profile_completeness()
        
#         db.session.commit()
        
#         logger.info(f"Profile updated for user: {user.username}")
        
#         return jsonify({
#             'success': True,
#             'message': 'Profile updated successfully',
#             'user': user.to_dict()
#         }), 200
        
#     except Exception as e:
#         db.session.rollback()
#         logger.error(f"Update profile failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': 'Failed to update profile'
#         }), 500

# # ===============================
# # DASHBOARD AND STATISTICS
# # ===============================

# @app.route('/api/dashboard/stats', methods=['GET'])
# @jwt_required()
# @handle_database_errors
# def get_dashboard_stats():
#     """Get dashboard statistics for the current user"""
#     try:
#         user_id = int(get_jwt_identity())
        
#         # Get saved jobs count
#         saved_jobs_count = SavedJob.query.filter_by(user_id=user_id).count()
        
#         # Get recent jobs (last 7 days)
#         week_ago = datetime.utcnow() - timedelta(days=7)
#         recent_jobs_count = Job.query.filter(
#             Job.is_active == True,
#             Job.created_at >= week_ago
#         ).count()
        
#         # Get jobs in user's location (if available)
#         user = User.query.get(user_id)
#         local_jobs_count = 0
#         if user and user.location:
#             location_parts = [part.strip().lower() for part in user.location.split(',')]
#             location_conditions = []
#             for part in location_parts:
#                 if part:
#                     location_conditions.extend([
#                         func.lower(Job.location).like(f'%{part}%'),
#                         func.lower(Job.city).like(f'%{part}%'),
#                         func.lower(Job.state).like(f'%{part}%')
#                     ])
#             if location_conditions:
#                 local_jobs_count = Job.query.filter(
#                     Job.is_active == True,
#                     or_(*location_conditions)
#                 ).count()
        
#         # Get alumni-posted jobs
#         alumni_jobs_count = Job.query.filter(
#             Job.is_active == True,
#             Job.posted_by.isnot(None)
#         ).count()
        
#         return jsonify({
#             'success': True,
#             'stats': {
#                 'saved_jobs': saved_jobs_count,
#                 'recent_jobs': recent_jobs_count,
#                 'local_jobs': local_jobs_count,
#                 'alumni_jobs': alumni_jobs_count,
#                 'total_active_jobs': Job.query.filter_by(is_active=True).count()
#             }
#         }), 200
        
#     except Exception as e:
#         logger.error(f"Get dashboard stats failed: {str(e)}")
#         return jsonify({
#             'success': False,
#             'message': 'Failed to retrieve dashboard statistics'
#         }), 500

# # ===============================
# # ERROR HANDLERS
# # ===============================

# @app.errorhandler(400)
# def bad_request(error):
#     """Handle 400 Bad Request errors"""
#     return jsonify({
#         'success': False,
#         'message': 'Bad request',
#         'error': 'Invalid request data or parameters'
#     }), 400

# @app.errorhandler(401)
# def unauthorized(error):
#     """Handle 401 Unauthorized errors"""
#     return jsonify({
#         'success': False,
#         'message': 'Authentication required',
#         'error': 'Please login to access this resource'
#     }), 401

# @app.errorhandler(403)
# def forbidden(error):
#     """Handle 403 Forbidden errors"""
#     return jsonify({
#         'success': False,
#         'message': 'Access forbidden',
#         'error': 'You do not have permission to access this resource'
#     }), 403

# @app.errorhandler(404)
# def not_found(error):
#     """Handle 404 Not Found errors"""
#     return jsonify({
#         'success': False,
#         'message': 'Resource not found',
#         'error': 'The requested resource could not be found'
#     }), 404

# @app.errorhandler(405)
# def method_not_allowed(error):
#     """Handle 405 Method Not Allowed errors"""
#     return jsonify({
#         'success': False,
#         'message': 'Method not allowed',
#         'error': 'The HTTP method is not allowed for this endpoint'
#     }), 405

# @app.errorhandler(429)
# def rate_limit_exceeded(error):
#     """Handle 429 Too Many Requests errors"""
#     return jsonify({
#         'success': False,
#         'message': 'Rate limit exceeded',
#         'error': 'Too many requests. Please try again later.'
#     }), 429

# @app.errorhandler(500)
# def internal_error(error):
#     """Handle 500 Internal Server Error"""
#     db.session.rollback()
#     logger.error(f"Internal server error: {str(error)}")
#     return jsonify({
#         'success': False,
#         'message': 'Internal server error',
#         'error': 'An unexpected error occurred. Please try again later.'
#     }), 500

# @jwt.expired_token_loader
# def expired_token_callback(jwt_header, jwt_payload):
#     """Handle expired JWT tokens"""
#     return jsonify({
#         'success': False,
#         'message': 'Token has expired',
#         'error': 'Please login again'
#     }), 401

# @jwt.invalid_token_loader
# def invalid_token_callback(error):
#     """Handle invalid JWT tokens"""
#     return jsonify({
#         'success': False,
#         'message': 'Invalid token',
#         'error': 'Please login again'
#     }), 401

# @jwt.unauthorized_loader
# def missing_token_callback(error):
#     """Handle missing JWT tokens"""
#     return jsonify({
#         'success': False,
#         'message': 'Authentication required',
#         'error': 'Access token is required'
#     }), 401

# @app.after_request
# def after_request(response):
#     """Add CORS headers to all responses"""
#     response.headers.add('Access-Control-Allow-Origin', '*')
#     response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With,Accept,Origin')
#     response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
#     response.headers.add('Access-Control-Allow-Credentials', 'true')
#     return response

# # ===============================
# # DATABASE INITIALIZATION
# # ===============================

# def verify_server_startup():
#     """Comprehensive server startup verification"""
#     try:
#         logger.info("Verifying server startup...")
        
#         # Test database connection
#         with db.engine.connect() as connection:
#             connection.execute(text('SELECT 1'))
#         logger.info("✓ Database connection successful")
        
#         # Create tables if they don't exist
#         db.create_all()
#         logger.info("✓ Database tables verified")
        
#         # Check if we need to create sample data
#         user_count = User.query.count()
#         job_count = Job.query.count()
        
#         logger.info(f"✓ Current data: {user_count} users, {job_count} jobs")
        
#         # Add indexes for better performance
#         try:
#             indexes = [
#                 "CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs(location);",
#                 "CREATE INDEX IF NOT EXISTS idx_jobs_city_state ON jobs(city, state);",
#                 "CREATE INDEX IF NOT EXISTS idx_jobs_salary_range ON jobs(salary_min, salary_max);",
#                 "CREATE INDEX IF NOT EXISTS idx_jobs_featured ON jobs(featured);",
#                 "CREATE INDEX IF NOT EXISTS idx_saved_jobs_user_job ON saved_jobs(user_id, job_id);",
#                 "CREATE INDEX IF NOT EXISTS idx_users_location ON users(location);",
#             ]
            
#             with db.engine.connect() as connection:
#                 for index_sql in indexes:
#                     connection.execute(text(index_sql))
#                 connection.commit()
#             logger.info("✓ Database indexes verified")
            
#         except Exception as e:
#             logger.warning(f"Index creation warning: {e}")
        
#         logger.info("✓ Server startup verification completed successfully!")
#         return True
        
#     except Exception as e:
#         logger.error(f"✗ Server startup verification failed: {e}")
#         logger.error(traceback.format_exc())
#         return False

# # ===============================
# # MAIN EXECUTION
# # ===============================

# if __name__ == '__main__':
#     print("=" * 60)
#     print("🚀 ENHANCED VIMALA JOB PORTAL SERVER STARTING...")
#     print("=" * 60)
    
#     with app.app_context():
#         if verify_server_startup():
#             print("✅ All systems ready!")
#             print(f"🌐 Server running on: http://127.0.0.1:5000")
#             print(f"🔧 Health check: http://127.0.0.1:5000/api/health") 
#             print(f"📊 API endpoints available:")
#             print(f"   • POST /api/login - User authentication")
#             print(f"   • POST /api/register - User registration")
#             print(f"   • GET  /api/jobs - List jobs with filters")
#             print(f"   • GET  /api/jobs/<id> - Job details")
#             print(f"   • POST /api/jobs/<id>/save - Save job")
#             print(f"   • DELETE /api/jobs/<id>/unsave - Unsave job")
#             print(f"   • GET  /api/saved-jobs - List saved jobs")
#             print(f"   • GET  /api/profile - User profile")
#             print(f"   • PUT  /api/profile - Update profile")
#             print(f"   • GET  /api/dashboard/stats - Dashboard stats")
#             print("=" * 60)
            
#             # Run with debug mode for development
#             app.run(
#                 debug=True, 
#                 host='127.0.0.1', 
#                 port=5000,
#                 threaded=True
#             )
#         else:
#             print("✗ Server startup failed. Please check your database connection.")
#             print("💡 Make sure PostgreSQL is running and database 'vimala_db' exists.")
#             print("💡 Run database_setup.py first to create the database and sample data.")

# enhanced_app.py - Complete Flask Backend with Save Jobs Feature
from flask import Flask, request, jsonify, current_app
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
from sqlalchemy import text, and_, or_, func, desc
import logging
import traceback
import json
import re
from functools import wraps
from typing import Optional, Dict, Any, List

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Enhanced CORS configuration
CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:3000", "http://127.0.0.1:3000", 
            "http://localhost:8080", "http://127.0.0.1:8080",
            "http://localhost:5000", "http://127.0.0.1:5000",
            "file://", "null"
        ],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": [
            "Content-Type", "Authorization", "X-Requested-With",
            "Accept", "Origin", "Access-Control-Request-Method",
            "Access-Control-Request-Headers"
        ],
        "supports_credentials": True,
        "expose_headers": ["Content-Range", "X-Content-Range"]
    }
})

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://vimala_user:thinkpad@localhost/vimala_db'
app.config['SECRET_KEY'] = 'your-secret-key-change-this-in-production'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'jwt-secret-change-this-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)
app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
    'pool_timeout': 20,
    'pool_recycle': -1,
    'pool_pre_ping': True,
    'connect_args': {
        'connect_timeout': 10,
        'application_name': 'vimala_job_portal'
    }
}

db = SQLAlchemy(app)
jwt = JWTManager(app)

# ===============================
# ERROR HANDLING DECORATORS
# ===============================

def handle_database_errors(f):
    """Decorator to handle database errors consistently"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except Exception as e:
            db.session.rollback()
            logger.error(f"Database error in {f.__name__}: {str(e)}")
            logger.error(traceback.format_exc())
            
            # Determine error type and message
            error_message = "An unexpected error occurred"
            status_code = 500
            
            if "connection" in str(e).lower():
                error_message = "Database connection error"
            elif "constraint" in str(e).lower():
                error_message = "Data validation error"
                status_code = 400
            elif "not found" in str(e).lower():
                error_message = "Resource not found"
                status_code = 404
            
            return jsonify({
                'success': False,
                'message': error_message,
                'error': str(e) if app.debug else None
            }), status_code
    return decorated_function

def validate_json_input(required_fields: List[str] = None):
    """Decorator to validate JSON input"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not request.is_json:
                return jsonify({
                    'success': False,
                    'message': 'Content-Type must be application/json'
                }), 400
            
            data = request.get_json()
            if not data:
                return jsonify({
                    'success': False,
                    'message': 'No JSON data provided'
                }), 400
            
            if required_fields:
                missing_fields = [field for field in required_fields if not data.get(field)]
                if missing_fields:
                    return jsonify({
                        'success': False,
                        'message': f'Missing required fields: {", ".join(missing_fields)}'
                    }), 400
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator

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
    phone = db.Column(db.String(20))
    linkedin = db.Column(db.String(200))
    website = db.Column(db.String(200))
    experience = db.Column(db.String(20))
    profile_completeness = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def set_password(self, password: str) -> None:
        """Set user password with proper hashing"""
        if not password or len(password) < 6:
            raise ValueError("Password must be at least 6 characters long")
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password: str) -> bool:
        """Check if provided password matches stored hash"""
        if not password or not self.password_hash:
            return False
        return check_password_hash(self.password_hash, password)
    
    def calculate_profile_completeness(self) -> int:
        """Calculate and update profile completeness percentage"""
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
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert user object to dictionary"""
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

class Job(db.Model):
    __tablename__ = 'jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, index=True)
    company = db.Column(db.String(100), nullable=False, index=True)
    description = db.Column(db.Text)
    location = db.Column(db.String(100), index=True)
    city = db.Column(db.String(50))
    state = db.Column(db.String(50))
    country = db.Column(db.String(50), default='India')
    postal_code = db.Column(db.String(20))
    salary_range = db.Column(db.String(50))
    salary_min = db.Column(db.Integer)
    salary_max = db.Column(db.Integer)
    job_type = db.Column(db.String(50), default='Full-time', index=True)
    is_remote = db.Column(db.Boolean, default=False, index=True)
    skills = db.Column(db.JSON)
    experience_required = db.Column(db.String(50))
    education_required = db.Column(db.String(100))
    posted_by = db.Column(db.Integer, db.ForeignKey('users.id'), index=True)
    posted_by_name = db.Column(db.String(100))
    posted_by_batch = db.Column(db.Integer)
    view_count = db.Column(db.Integer, default=0)
    application_count = db.Column(db.Integer, default=0)
    featured = db.Column(db.Boolean, default=False)
    urgency_level = db.Column(db.String(20), default='normal')
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    expires_at = db.Column(db.DateTime)
    is_active = db.Column(db.Boolean, default=True, index=True)
    status = db.Column(db.String(20), default='open')
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert job object to dictionary"""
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

class SavedJob(db.Model):
    __tablename__ = 'saved_jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=False, index=True)
    saved_at = db.Column(db.DateTime, default=datetime.utcnow)
    notes = db.Column(db.Text)
    
    user = db.relationship('User', backref='saved_jobs')
    job = db.relationship('Job', backref='saved_by_users')
    
    __table_args__ = (db.UniqueConstraint('user_id', 'job_id', name='unique_user_job_save'),)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert saved job object to dictionary"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'job_id': self.job_id,
            'saved_at': self.saved_at.isoformat() if self.saved_at else None,
            'notes': self.notes,
            'job': self.job.to_dict() if self.job else None
        }

# ===============================
# UTILITY FUNCTIONS
# ===============================

def calculate_days_since_posted(created_at: datetime) -> str:
    """Calculate human-readable time since job was posted"""
    if not created_at:
        return 'Recently'
    
    now = datetime.utcnow()
    diff = now - created_at
    days = diff.days
    
    if days == 0:
        hours = diff.seconds // 3600
        if hours == 0:
            minutes = diff.seconds // 60
            return f'{minutes} minute{"s" if minutes != 1 else ""} ago' if minutes > 0 else 'Just now'
        return f'{hours} hour{"s" if hours != 1 else ""} ago'
    elif days == 1:
        return '1 day ago'
    elif days < 7:
        return f'{days} days ago'
    elif days < 30:
        weeks = days // 7
        return f'{weeks} week{"s" if weeks > 1 else ""} ago'
    else:
        months = days // 30
        return f'{months} month{"s" if months > 1 else ""} ago'

def is_local_job(job: Job, user_location: str) -> bool:
    """Check if a job is in the user's local area"""
    if not user_location or not job.location:
        return False
    
    user_location_lower = user_location.lower()
    job_location_lower = job.location.lower()
    
    # Split locations by comma and check for matches
    user_parts = [part.strip() for part in user_location_lower.split(',')]
    job_parts = [part.strip() for part in job_location_lower.split(',')]
    
    # Check if any part of user location matches job location
    for user_part in user_parts:
        if user_part and any(user_part in job_part for job_part in job_parts):
            return True
    
    # Also check city and state specifically
    if job.city and any(job.city.lower() in user_part for user_part in user_parts):
        return True
    if job.state and any(job.state.lower() in user_part for user_part in user_parts):
        return True
    
    return False

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))

def sanitize_search_query(query: str) -> str:
    """Sanitize search query to prevent injection attacks"""
    if not query:
        return ''
    
    # Remove special characters that could cause issues
    sanitized = re.sub(r'[^\w\s\-\.]', '', query)
    # Limit length
    return sanitized[:100].strip()

# ===============================
# API ENDPOINTS
# ===============================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Comprehensive health check endpoint"""
    try:
        # Check database connection
        db.session.execute(text('SELECT 1'))
        
        # Get basic stats
        user_count = User.query.count()
        job_count = Job.query.filter_by(is_active=True).count()
        saved_job_count = SavedJob.query.count()
        
        return jsonify({
            'success': True,
            'message': 'Server is running',
            'status': 'healthy',
            'timestamp': datetime.utcnow().isoformat(),
            'version': '2.0.0',
            'database': 'connected',
            'statistics': {
                'users': user_count,
                'active_jobs': job_count,
                'saved_jobs': saved_job_count
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Server unhealthy',
            'status': 'error',
            'error': str(e) if app.debug else 'Internal server error'
        }), 500

@app.route('/api/login', methods=['POST'])
@validate_json_input(['username', 'password'])
@handle_database_errors
def login():
    """Enhanced user login with better error handling"""
    data = request.get_json()
    
    username_or_email = data.get('username', '').strip()
    password = data.get('password', '')
    
    if not username_or_email or not password:
        return jsonify({
            'success': False,
            'message': 'Username/email and password are required'
        }), 400
    
    # Find user by username or email
    user = User.query.filter(
        or_(User.username == username_or_email, User.email == username_or_email)
    ).first()
    
    if not user:
        return jsonify({
            'success': False,
            'message': 'Invalid credentials'
        }), 401
    
    if not user.check_password(password):
        return jsonify({
            'success': False,
            'message': 'Invalid credentials'
        }), 401
    
    if not user.is_active:
        return jsonify({
            'success': False,
            'message': 'Account is deactivated. Please contact support.'
        }), 401
    
    # Create access token
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={'username': user.username}
    )
    
    # Update profile completeness
    user.calculate_profile_completeness()
    db.session.commit()
    
    logger.info(f"Successful login for user: {user.username}")
    
    return jsonify({
        'success': True,
        'message': 'Login successful',
        'token': access_token,
        'user': user.to_dict()
    }), 200

@app.route('/api/register', methods=['POST'])
@validate_json_input(['username', 'email', 'password', 'full_name', 'batch_year', 'chapter', 'position', 'company', 'industry'])
@handle_database_errors
def register():
    """Enhanced user registration with validation"""
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['username', 'email', 'password', 'full_name', 'batch_year', 'chapter', 'position', 'company', 'industry']
    for field in required_fields:
        if not data.get(field):
            return jsonify({
                'success': False,
                'message': f'{field.replace("_", " ").title()} is required'
            }), 400
    
    # Validate email format
    email = data['email'].strip().lower()
    if not validate_email(email):
        return jsonify({
            'success': False,
            'message': 'Invalid email format'
        }), 400
    
    # Validate username
    username = data['username'].strip()
    if len(username) < 3 or len(username) > 50:
        return jsonify({
            'success': False,
            'message': 'Username must be between 3 and 50 characters'
        }), 400
    
    # Validate password strength
    password = data['password']
    if len(password) < 6:
        return jsonify({
            'success': False,
            'message': 'Password must be at least 6 characters long'
        }), 400
    
    # Check for existing users
    existing_user = User.query.filter(
        or_(User.username == username, User.email == email)
    ).first()
    
    if existing_user:
        if existing_user.username == username:
            return jsonify({
                'success': False,
                'message': 'Username already exists'
            }), 409
        else:
            return jsonify({
                'success': False,
                'message': 'Email already registered'
            }), 409
    
    # Validate batch year
    try:
        batch_year = int(data['batch_year'])
        if batch_year < 1950 or batch_year > datetime.now().year + 5:
            return jsonify({
                'success': False,
                'message': 'Invalid graduation year'
            }), 400
    except (ValueError, TypeError):
        return jsonify({
            'success': False,
            'message': 'Graduation year must be a valid number'
        }), 400
    
    # Create new user
    user = User(
        username=username,
        email=email,
        full_name=data['full_name'].strip(),
        batch_year=batch_year,
        chapter=data['chapter'],
        position=data['position'].strip(),
        company=data['company'].strip(),
        industry=data['industry'],
        location=data.get('location', '').strip(),
        bio=data.get('bio', '').strip(),
        phone=data.get('phone', '').strip(),
        linkedin=data.get('linkedin', '').strip(),
        website=data.get('website', '').strip(),
        experience=data.get('experience', '')
    )
    
    user.set_password(password)
    user.calculate_profile_completeness()
    
    db.session.add(user)
    db.session.commit()
    
    # Create access token
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={'username': user.username}
    )
    
    logger.info(f"New user registered: {user.username}")
    
    return jsonify({
        'success': True,
        'message': 'Registration successful',
        'token': access_token,
        'user': user.to_dict()
    }), 201

@app.route('/api/jobs', methods=['GET'])
@handle_database_errors
def get_jobs():
    """Enhanced jobs endpoint with comprehensive filtering and saved job status"""
    try:
        # Get current user ID if authenticated
        current_user_id = None
        user_location = None
        try:
            current_user_id = get_jwt_identity()
            if current_user_id:
                current_user_id = int(current_user_id)
                user = User.query.get(current_user_id)
                if user:
                    user_location = user.location
        except Exception as e:
            logger.debug(f"No authenticated user: {e}")
        
        # Get pagination parameters
        page = max(1, request.args.get('page', 1, type=int))
        per_page = min(request.args.get('limit', 12, type=int), 50)
        
        # Get search and filter parameters
        search = sanitize_search_query(request.args.get('search', ''))
        location_filter = request.args.get('location', '').strip()
        salary_filter = request.args.get('salary', '').strip()
        job_type_filter = request.args.get('job_type', '').strip()
        alumni_only = request.args.get('alumni_only', '').strip().lower() == 'true'
        posted_within = request.args.get('posted_within', '').strip()
        user_location_param = request.args.get('user_location', '').strip()
        
        # Use provided user location or get from user profile
        if user_location_param:
            user_location = user_location_param
        
        logger.info(f"Jobs search - User: {current_user_id}, search: '{search}', location: '{location_filter}'")
        
        # Build base query - only active jobs
        query = Job.query.filter(Job.is_active == True)
        
        # Apply filters
        filters = []
        
        # TEXT SEARCH - search in title, company, description, location
        if search:
            search_terms = search.lower().split()
            for term in search_terms:
                search_pattern = f'%{term}%'
                text_filter = or_(
                    func.lower(Job.title).like(search_pattern),
                    func.lower(Job.company).like(search_pattern),
                    func.lower(Job.description).like(search_pattern),
                    func.lower(Job.location).like(search_pattern)
                )
                filters.append(text_filter)
        
        # LOCATION FILTER
        if location_filter:
            if location_filter == 'remote':
                filters.append(Job.is_remote == True)
            elif location_filter == 'local' and user_location:
                # Create location search for local jobs
                location_parts = [part.strip().lower() for part in user_location.split(',')]
                location_conditions = []
                for part in location_parts:
                    if part:
                        location_conditions.extend([
                            func.lower(Job.location).like(f'%{part}%'),
                            func.lower(Job.city).like(f'%{part}%'),
                            func.lower(Job.state).like(f'%{part}%')
                        ])
                if location_conditions:
                    filters.append(or_(*location_conditions))
            else:
                # Generic location search
                filters.append(func.lower(Job.location).like(f'%{location_filter.lower()}%'))
        
        # SALARY FILTER
        if salary_filter and '-' in salary_filter:
            try:
                if salary_filter.endswith('+'):
                    min_salary = int(salary_filter.replace('+', '').strip()) * 100000
                    filters.append(Job.salary_min >= min_salary)
                else:
                    salary_parts = salary_filter.split('-')
                    if len(salary_parts) == 2:
                        min_sal, max_sal = salary_parts
                        min_salary = int(min_sal.strip()) * 100000
                        max_salary = int(max_sal.strip()) * 100000
                        filters.append(and_(
                            Job.salary_min >= min_salary,
                            Job.salary_max <= max_salary
                        ))
            except (ValueError, TypeError):
                logger.warning(f"Invalid salary filter: {salary_filter}")
        
        # JOB TYPE FILTER
        if job_type_filter:
            filters.append(Job.job_type.ilike(f'%{job_type_filter}%'))
        
        # ALUMNI ONLY FILTER
        if alumni_only:
            filters.append(Job.posted_by.isnot(None))
        
        # POSTED WITHIN FILTER
        if posted_within:
            try:
                days = int(posted_within)
                cutoff_date = datetime.utcnow() - timedelta(days=days)
                filters.append(Job.created_at >= cutoff_date)
            except (ValueError, TypeError):
                logger.warning(f"Invalid posted_within filter: {posted_within}")
        
        # Apply all filters
        if filters:
            query = query.filter(and_(*filters))
        
        # Calculate total count before pagination
        total_count = query.count()
        
        # Apply sorting (featured first, then by creation date)
        query = query.order_by(Job.featured.desc(), Job.created_at.desc())
        
        # Apply pagination
        jobs_paginated = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        # Get saved job IDs for current user
        saved_job_ids = set()
        if current_user_id:
            try:
                saved_jobs = SavedJob.query.filter_by(user_id=current_user_id).all()
                saved_job_ids = {saved_job.job_id for saved_job in saved_jobs}
                logger.info(f"User {current_user_id} has {len(saved_job_ids)} saved jobs")
            except Exception as e:
                logger.error(f"Error fetching saved jobs for user {current_user_id}: {e}")
        
        # Format response data with enhanced information
        jobs_list = []
        for job in jobs_paginated.items:
            job_data = job.to_dict()
            
            # Add computed fields
            job_data['days_since_posted'] = calculate_days_since_posted(job.created_at)
            job_data['is_local'] = is_local_job(job, user_location) if user_location else False
            job_data['is_alumni_posted'] = bool(job.posted_by_name)
            job_data['is_saved'] = job.id in saved_job_ids
            
            jobs_list.append(job_data)
        
        # Calculate statistics
        local_jobs_count = sum(1 for job in jobs_list if job.get('is_local', False))
        alumni_jobs_count = sum(1 for job in jobs_list if job.get('is_alumni_posted', False))
        remote_jobs_count = sum(1 for job in jobs_list if job.get('is_remote', False))
        saved_jobs_count = sum(1 for job in jobs_list if job.get('is_saved', False))
        
        response = {
            'success': True,
            'jobs': jobs_list,
            'pagination': {
                'total': jobs_paginated.total,
                'page': page,
                'per_page': per_page,
                'pages': jobs_paginated.pages,
                'has_next': jobs_paginated.has_next,
                'has_prev': jobs_paginated.has_prev
            },
            'filters_applied': {
                'search': search if search else None,
                'location': location_filter if location_filter else None,
                'salary': salary_filter if salary_filter else None,
                'job_type': job_type_filter if job_type_filter else None,
                'alumni_only': alumni_only if alumni_only else None,
                'posted_within': posted_within if posted_within else None
            },
            'statistics': {
                'total_matching': total_count,
                'local_jobs': local_jobs_count,
                'alumni_jobs': alumni_jobs_count,
                'remote_jobs': remote_jobs_count,
                'saved_jobs': saved_jobs_count
            }
        }
        
        return jsonify(response), 200
        
    except Exception as e:
        logger.error(f"Get jobs failed: {str(e)}")
        logger.error(traceback.format_exc())
        return jsonify({
            'success': False, 
            'message': 'Failed to retrieve jobs',
            'error': str(e) if app.debug else 'Internal server error'
        }), 500

@app.route('/api/jobs/<int:job_id>', methods=['GET'])
@handle_database_errors
def get_job_details(job_id: int):
    """Get detailed information about a specific job with view tracking"""
    try:
        # Get current user ID if authenticated
        current_user_id = None
        try:
            current_user_id = int(get_jwt_identity()) if get_jwt_identity() else None
        except:
            pass
        
        # Find the job
        job = Job.query.filter_by(id=job_id, is_active=True).first()
        if not job:
            return jsonify({
                'success': False,
                'message': 'Job not found or no longer available'
            }), 404
        
        # Increment view count (atomic operation)
        try:
            Job.query.filter_by(id=job_id).update({
                'view_count': Job.view_count + 1
            })
            db.session.commit()
        except Exception as e:
            logger.warning(f"Failed to increment view count for job {job_id}: {e}")
            db.session.rollback()
        
        # Get job data
        job_data = job.to_dict()
        
        # Add computed fields
        job_data['days_since_posted'] = calculate_days_since_posted(job.created_at)
        job_data['is_alumni_posted'] = bool(job.posted_by_name)
        
        # Check if job is saved by current user
        job_data['is_saved'] = False
        if current_user_id:
            try:
                saved_job = SavedJob.query.filter_by(
                    user_id=current_user_id, 
                    job_id=job_id
                ).first()
                job_data['is_saved'] = bool(saved_job)
            except Exception as e:
                logger.error(f"Error checking saved status for job {job_id}: {e}")
        
        return jsonify({
            'success': True,
            'job': job_data
        }), 200
        
    except Exception as e:
        logger.error(f"Get job details failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Failed to retrieve job details',
            'error': str(e) if app.debug else 'Internal server error'
        }), 500

# ===============================
# SAVED JOBS ENDPOINTS
# ===============================

@app.route('/api/jobs/<int:job_id>/save', methods=['POST'])
@jwt_required()
@handle_database_errors
def save_job(job_id: int):
    """Save a job for later viewing with comprehensive error handling"""
    try:
        user_id = int(get_jwt_identity())
        
        # Validate job exists and is active
        job = Job.query.filter_by(id=job_id, is_active=True).first()
        if not job:
            return jsonify({
                'success': False,
                'message': 'Job not found or no longer available'
            }), 404
        
        # Check if already saved
        existing_saved_job = SavedJob.query.filter_by(
            user_id=user_id, 
            job_id=job_id
        ).first()
        
        if existing_saved_job:
            return jsonify({
                'success': False,
                'message': 'Job is already saved'
            }), 409
        
        # Get optional notes from request
        data = request.get_json() or {}
        notes = data.get('notes', '').strip() or None
        
        # Validate notes length
        if notes and len(notes) > 1000:
            return jsonify({
                'success': False,
                'message': 'Notes must be 1000 characters or less'
            }), 400
        
        # Create saved job record
        saved_job = SavedJob(
            user_id=user_id,
            job_id=job_id,
            notes=notes
        )
        
        db.session.add(saved_job)
        db.session.commit()
        
        logger.info(f"Job {job_id} saved by user {user_id}")
        
        return jsonify({
            'success': True,
            'message': 'Job saved successfully',
            'saved_job': saved_job.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Save job failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'Failed to save job: {str(e)}'
        }), 500

@app.route('/api/jobs/<int:job_id>/unsave', methods=['DELETE'])
@jwt_required()
@handle_database_errors
def unsave_job(job_id: int):
    """Remove a job from saved jobs with proper validation"""
    try:
        user_id = int(get_jwt_identity())
        
        # Find the saved job record
        saved_job = SavedJob.query.filter_by(
            user_id=user_id, 
            job_id=job_id
        ).first()
        
        if not saved_job:
            return jsonify({
                'success': False,
                'message': 'Job not found in your saved jobs'
            }), 404
        
        # Delete the saved job record
        db.session.delete(saved_job)
        db.session.commit()
        
        logger.info(f"Job {job_id} unsaved by user {user_id}")
        
        return jsonify({
            'success': True,
            'message': 'Job removed from saved jobs successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Unsave job failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'Failed to unsave job: {str(e)}'
        }), 500

@app.route('/api/saved-jobs', methods=['GET'])
@jwt_required()
@handle_database_errors
def get_saved_jobs():
    """Get all saved jobs for the current user with pagination and search"""
    try:
        user_id = int(get_jwt_identity())
        
        # Get pagination parameters
        page = max(1, request.args.get('page', 1, type=int))
        per_page = min(request.args.get('limit', 12, type=int), 50)
        
        # Get search parameter
        search = sanitize_search_query(request.args.get('search', ''))
        
        # Query saved jobs with job details - join with Job table
        query = db.session.query(SavedJob).filter_by(user_id=user_id).join(Job)
        
        # Apply search filter if provided
        if search:
            search_terms = search.lower().split()
            for term in search_terms:
                search_pattern = f'%{term}%'
                query = query.filter(
                    or_(
                        func.lower(Job.title).like(search_pattern),
                        func.lower(Job.company).like(search_pattern),
                        func.lower(Job.location).like(search_pattern)
                    )
                )
        
        # Filter only active jobs
        query = query.filter(Job.is_active == True)
        
        # Order by most recently saved
        query = query.order_by(SavedJob.saved_at.desc())
        
        # Paginate results
        saved_jobs_paginated = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        # Format response data with enhanced information
        saved_jobs_list = []
        for saved_job in saved_jobs_paginated.items:
            saved_job_data = saved_job.to_dict()
            
            # Add computed fields for the job
            if saved_job.job:
                saved_job_data['job']['days_since_posted'] = calculate_days_since_posted(saved_job.job.created_at)
                saved_job_data['job']['is_saved'] = True
                saved_job_data['job']['is_alumni_posted'] = bool(saved_job.job.posted_by_name)
                saved_job_data['days_since_saved'] = calculate_days_since_posted(saved_job.saved_at)
            
            saved_jobs_list.append(saved_job_data)
        
        return jsonify({
            'success': True,
            'saved_jobs': saved_jobs_list,
            'pagination': {
                'total': saved_jobs_paginated.total,
                'page': page,
                'per_page': per_page,
                'pages': saved_jobs_paginated.pages,
                'has_next': saved_jobs_paginated.has_next,
                'has_prev': saved_jobs_paginated.has_prev
            },
            'search': search if search else None
        }), 200
        
    except Exception as e:
        logger.error(f"Get saved jobs failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Failed to retrieve saved jobs',
            'error': str(e) if app.debug else 'Internal server error'
        }), 500

@app.route('/api/saved-jobs/<int:saved_job_id>/notes', methods=['PUT'])
@jwt_required()
@validate_json_input(['notes'])
@handle_database_errors
def update_saved_job_notes(saved_job_id: int):
    """Update notes for a saved job with validation"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Find the saved job record
        saved_job = SavedJob.query.filter_by(
            id=saved_job_id,
            user_id=user_id
        ).first()
        
        if not saved_job:
            return jsonify({
                'success': False,
                'message': 'Saved job not found'
            }), 404
        
        notes = data.get('notes', '').strip() or None
        
        # Validate notes length
        if notes and len(notes) > 1000:
            return jsonify({
                'success': False,
                'message': 'Notes must be 1000 characters or less'
            }), 400
        
        saved_job.notes = notes
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Notes updated successfully',
            'saved_job': saved_job.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Update saved job notes failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'Failed to update notes: {str(e)}'
        }), 500

@app.route('/api/jobs', methods=['POST'])
@jwt_required()
@validate_json_input(['title', 'company', 'description', 'job_type', 'location'])
@handle_database_errors
def create_job():
    """Create a new job posting with comprehensive validation"""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['title', 'company', 'description', 'job_type', 'location']
        for field in required_fields:
            if not data.get(field, '').strip():
                return jsonify({
                    'success': False,
                    'message': f'{field.replace("_", " ").title()} is required'
                }), 400
        
        # Validate field lengths
        if len(data['title']) > 200:
            return jsonify({
                'success': False,
                'message': 'Job title must be 200 characters or less'
            }), 400
        
        if len(data['company']) > 100:
            return jsonify({
                'success': False,
                'message': 'Company name must be 100 characters or less'
            }), 400
        
        if len(data['description']) > 10000:
            return jsonify({
                'success': False,
                'message': 'Job description must be 10,000 characters or less'
            }), 400
        
        # Validate skills if provided
        skills = data.get('skills', [])
        if skills and not isinstance(skills, list):
            return jsonify({
                'success': False,
                'message': 'Skills must be provided as a list'
            }), 400
        
        if len(skills) > 20:
            return jsonify({
                'success': False,
                'message': 'Maximum 20 skills allowed'
            }), 400
        
        # Parse location data
        location_full = data['location'].strip()
        city, state, country = None, None, 'India'
        
        location_parts = [part.strip() for part in location_full.split(',')]
        if len(location_parts) >= 1:
            city = location_parts[0]
        if len(location_parts) >= 2:
            state = location_parts[1]
        if len(location_parts) >= 3:
            country = location_parts[2]
        
        # Parse salary range if provided
        salary_min, salary_max = None, None
        salary_range = data.get('salary_range', '').strip()
        if salary_range:
            # Try to extract numeric values from salary range
            import re
            numbers = re.findall(r'\d+', salary_range)
            if len(numbers) >= 2:
                try:
                    salary_min = int(numbers[0]) * 100000  # Assume in lakhs
                    salary_max = int(numbers[1]) * 100000
                except (ValueError, IndexError):
                    pass
        
        # Create job
        job = Job(
            title=data['title'].strip(),
            company=data['company'].strip(),
            description=data['description'].strip(),
            location=location_full,
            city=city,
            state=state,
            country=country,
            job_type=data['job_type'],
            salary_range=salary_range,
            salary_min=salary_min,
            salary_max=salary_max,
            is_remote=data.get('is_remote', False),
            skills=skills,
            experience_required=data.get('experience_required', '').strip() or None,
            education_required=data.get('education_required', '').strip() or None,
            posted_by=user_id,
            posted_by_name=user.full_name,
            posted_by_batch=user.batch_year,
            expires_at=datetime.utcnow() + timedelta(days=30)  # Default 30 days expiry
        )
        
        db.session.add(job)
        db.session.commit()
        
        logger.info(f"Job created successfully: {job.id} by user {user.username}")
        
        return jsonify({
            'success': True,
            'message': 'Job created successfully',
            'job': job.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Create job failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'Failed to create job: {str(e)}'
        }), 500

@app.route('/api/profile', methods=['GET'])
@jwt_required()
@handle_database_errors
def get_profile():
    """Get current user profile with error handling"""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        # Update profile completeness
        user.calculate_profile_completeness()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        logger.error(f"Get profile failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Failed to get profile'
        }), 500

@app.route('/api/profile', methods=['PUT'])
@jwt_required()
@handle_database_errors
def update_profile():
    """Update user profile with comprehensive validation"""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400
        
        # Define updatable fields and their validation
        updatable_fields = {
            'full_name': {'max_length': 100, 'required': True},
            'batch_year': {'type': int, 'min': 1950, 'max': datetime.now().year + 5},
            'position': {'max_length': 100, 'required': True},
            'company': {'max_length': 100, 'required': True},
            'industry': {'required': True},
            'location': {'max_length': 100},
            'bio': {'max_length': 1000},
            'phone': {'max_length': 20},
            'linkedin': {'max_length': 200},
            'website': {'max_length': 200},
            'experience': {}
        }
        
        # Validate and update fields
        for field, constraints in updatable_fields.items():
            if field in data:
                value = data[field]
                
                # Check if required field is empty
                if constraints.get('required') and not str(value).strip():
                    return jsonify({
                        'success': False,
                        'message': f'{field.replace("_", " ").title()} is required'
                    }), 400
                
                # Check string length
                if constraints.get('max_length') and isinstance(value, str) and len(value) > constraints['max_length']:
                    return jsonify({
                        'success': False,
                        'message': f'{field.replace("_", " ").title()} must be {constraints["max_length"]} characters or less'
                    }), 400
                
                # Check integer type and range
                if constraints.get('type') == int:
                    try:
                        value = int(value)
                        if constraints.get('min') and value < constraints['min']:
                            return jsonify({
                                'success': False,
                                'message': f'{field.replace("_", " ").title()} must be at least {constraints["min"]}'
                            }), 400
                        if constraints.get('max') and value > constraints['max']:
                            return jsonify({
                                'success': False,
                                'message': f'{field.replace("_", " ").title()} must be at most {constraints["max"]}'
                            }), 400
                    except (ValueError, TypeError):
                        return jsonify({
                            'success': False,
                            'message': f'{field.replace("_", " ").title()} must be a valid number'
                        }), 400
                
                # Validate email format if it's the email field
                if field == 'email' and value and not validate_email(value):
                    return jsonify({
                        'success': False,
                        'message': 'Invalid email format'
                    }), 400
                
                # Update the field
                setattr(user, field, value)
        
        # Update timestamp and recalculate profile completeness
        user.updated_at = datetime.utcnow()
        user.calculate_profile_completeness()
        
        db.session.commit()
        
        logger.info(f"Profile updated for user: {user.username}")
        
        return jsonify({
            'success': True,
            'message': 'Profile updated successfully',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Update profile failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Failed to update profile'
        }), 500

# ===============================
# DASHBOARD AND STATISTICS
# ===============================

@app.route('/api/dashboard/stats', methods=['GET'])
@jwt_required()
@handle_database_errors
def get_dashboard_stats():
    """Get dashboard statistics for the current user"""
    try:
        user_id = int(get_jwt_identity())
        
        # Get saved jobs count
        saved_jobs_count = SavedJob.query.filter_by(user_id=user_id).count()
        
        # Get recent jobs (last 7 days)
        week_ago = datetime.utcnow() - timedelta(days=7)
        recent_jobs_count = Job.query.filter(
            Job.is_active == True,
            Job.created_at >= week_ago
        ).count()
        
        # Get jobs in user's location (if available)
        user = User.query.get(user_id)
        local_jobs_count = 0
        if user and user.location:
            location_parts = [part.strip().lower() for part in user.location.split(',')]
            location_conditions = []
            for part in location_parts:
                if part:
                    location_conditions.extend([
                        func.lower(Job.location).like(f'%{part}%'),
                        func.lower(Job.city).like(f'%{part}%'),
                        func.lower(Job.state).like(f'%{part}%')
                    ])
            if location_conditions:
                local_jobs_count = Job.query.filter(
                    Job.is_active == True,
                    or_(*location_conditions)
                ).count()
        
        # Get alumni-posted jobs
        alumni_jobs_count = Job.query.filter(
            Job.is_active == True,
            Job.posted_by.isnot(None)
        ).count()
        
        return jsonify({
            'success': True,
            'stats': {
                'saved_jobs': saved_jobs_count,
                'recent_jobs': recent_jobs_count,
                'local_jobs': local_jobs_count,
                'alumni_jobs': alumni_jobs_count,
                'total_active_jobs': Job.query.filter_by(is_active=True).count()
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get dashboard stats failed: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Failed to retrieve dashboard statistics'
        }), 500

# ===============================
# ERROR HANDLERS
# ===============================

@app.errorhandler(400)
def bad_request(error):
    """Handle 400 Bad Request errors"""
    return jsonify({
        'success': False,
        'message': 'Bad request',
        'error': 'Invalid request data or parameters'
    }), 400

@app.errorhandler(401)
def unauthorized(error):
    """Handle 401 Unauthorized errors"""
    return jsonify({
        'success': False,
        'message': 'Authentication required',
        'error': 'Please login to access this resource'
    }), 401

@app.errorhandler(403)
def forbidden(error):
    """Handle 403 Forbidden errors"""
    return jsonify({
        'success': False,
        'message': 'Access forbidden',
        'error': 'You do not have permission to access this resource'
    }), 403

@app.errorhandler(404)
def not_found(error):
    """Handle 404 Not Found errors"""
    return jsonify({
        'success': False,
        'message': 'Resource not found',
        'error': 'The requested resource could not be found'
    }), 404

@app.errorhandler(405)
def method_not_allowed(error):
    """Handle 405 Method Not Allowed errors"""
    return jsonify({
        'success': False,
        'message': 'Method not allowed',
        'error': 'The HTTP method is not allowed for this endpoint'
    }), 405

@app.errorhandler(429)
def rate_limit_exceeded(error):
    """Handle 429 Too Many Requests errors"""
    return jsonify({
        'success': False,
        'message': 'Rate limit exceeded',
        'error': 'Too many requests. Please try again later.'
    }), 429

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 Internal Server Error"""
    db.session.rollback()
    logger.error(f"Internal server error: {str(error)}")
    return jsonify({
        'success': False,
        'message': 'Internal server error',
        'error': 'An unexpected error occurred. Please try again later.'
    }), 500

@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    """Handle expired JWT tokens"""
    return jsonify({
        'success': False,
        'message': 'Token has expired',
        'error': 'Please login again'
    }), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    """Handle invalid JWT tokens"""
    return jsonify({
        'success': False,
        'message': 'Invalid token',
        'error': 'Please login again'
    }), 401

@jwt.unauthorized_loader
def missing_token_callback(error):
    """Handle missing JWT tokens"""
    return jsonify({
        'success': False,
        'message': 'Authentication required',
        'error': 'Access token is required'
    }), 401

@app.after_request
def after_request(response):
    """Add CORS headers to all responses"""
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With,Accept,Origin')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response

# ===============================
# DATABASE INITIALIZATION
# ===============================

def verify_server_startup():
    """Comprehensive server startup verification"""
    try:
        logger.info("Verifying server startup...")
        
        # Test database connection
        with db.engine.connect() as connection:
            connection.execute(text('SELECT 1'))
        logger.info("✓ Database connection successful")
        
        # Create tables if they don't exist
        db.create_all()
        logger.info("✓ Database tables verified")
        
        # Check if we need to create sample data
        user_count = User.query.count()
        job_count = Job.query.count()
        
        logger.info(f"✓ Current data: {user_count} users, {job_count} jobs")
        
        # Add indexes for better performance
        try:
            indexes = [
                "CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs(location);",
                "CREATE INDEX IF NOT EXISTS idx_jobs_city_state ON jobs(city, state);",
                "CREATE INDEX IF NOT EXISTS idx_jobs_salary_range ON jobs(salary_min, salary_max);",
                "CREATE INDEX IF NOT EXISTS idx_jobs_featured ON jobs(featured);",
                "CREATE INDEX IF NOT EXISTS idx_saved_jobs_user_job ON saved_jobs(user_id, job_id);",
                "CREATE INDEX IF NOT EXISTS idx_users_location ON users(location);",
            ]
            
            with db.engine.connect() as connection:
                for index_sql in indexes:
                    connection.execute(text(index_sql))
                connection.commit()
            logger.info("✓ Database indexes verified")
            
        except Exception as e:
            logger.warning(f"Index creation warning: {e}")
        
        logger.info("✓ Server startup verification completed successfully!")
        return True
        
    except Exception as e:
        logger.error(f"✗ Server startup verification failed: {e}")
        logger.error(traceback.format_exc())
        return False

# ===============================
# MAIN EXECUTION
# ===============================

if __name__ == '__main__':
    print("=" * 60)
    print("🚀 ENHANCED VIMALA JOB PORTAL SERVER STARTING...")
    print("=" * 60)
    
    with app.app_context():
        if verify_server_startup():
            print("✅ All systems ready!")
            print(f"🌐 Server running on: http://127.0.0.1:5000")
            print(f"🔧 Health check: http://127.0.0.1:5000/api/health") 
            print(f"📊 API endpoints available:")
            print(f"   • POST /api/login - User authentication")
            print(f"   • POST /api/register - User registration")
            print(f"   • GET  /api/jobs - List jobs with filters")
            print(f"   • GET  /api/jobs/<id> - Job details")
            print(f"   • POST /api/jobs/<id>/save - Save job")
            print(f"   • DELETE /api/jobs/<id>/unsave - Unsave job")
            print(f"   • GET  /api/saved-jobs - List saved jobs")
            print(f"   • GET  /api/profile - User profile")
            print(f"   • PUT  /api/profile - Update profile")
            print(f"   • GET  /api/dashboard/stats - Dashboard stats")
            print("=" * 60)
            
            # Run with debug mode for development
            app.run(
                debug=True, 
                host='127.0.0.1', 
                port=5000,
                threaded=True
            )
        else:
            print("✗ Server startup failed. Please check your database connection.")
            print("💡 Make sure PostgreSQL is running and database 'vimala_db' exists.")
            print("💡 Run database_setup.py first to create the database and sample data.")