
# app.py - CORRECTED to match frontend exactly
# from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
from sqlalchemy import text, and_, or_, func, desc
import logging
import traceback

app = Flask(__name__)

# CORS configuration
CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:3000", 
            "http://127.0.0.1:3000", 
            "http://localhost:8080", 
            "http://127.0.0.1:8080",
            "http://localhost:5000",
            "http://127.0.0.1:5000",
            "file://",
            "null"
        ],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": [
            "Content-Type", 
            "Authorization", 
            "X-Requested-With",
            "Accept",
            "Origin",
            "Access-Control-Request-Method",
            "Access-Control-Request-Headers"
        ],
        "supports_credentials": True,
        "expose_headers": ["Content-Range", "X-Content-Range"]
    }
})

app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://vimala_user:thinkpad@localhost/vimala_db'
app.config['SECRET_KEY'] = 'your-secret-key-change-this'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'jwt-secret-change-this'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)

db = SQLAlchemy(app)
jwt = JWTManager(app)

# Logging configuration
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ===============================
# DATABASE MODELS - CORRECTED
# ===============================

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    batch = db.Column(db.Integer, nullable=False)  # Database has 'batch'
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
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'batch_year': self.batch,  # Frontend expects 'batch_year'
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

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'industry': self.industry,
            'location': self.location,
            'website': self.website,
            'services': self.services or [],
            'owner_id': self.owner_id,
            'owner_name': self.owner_name,
            'owner_batch': self.owner_batch,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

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

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'event_date': self.event_date.isoformat() if self.event_date else None,
            'location': self.location,
            'chapter': self.chapter,
            'organizer_id': self.organizer_id,
            'organizer_name': self.organizer_name,
            'max_attendees': self.max_attendees,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# ===============================
# API ENDPOINTS - CORRECTED
# ===============================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'message': 'Server is running',
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'version': '1.0.0'
    }), 200

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400
        
        username_or_email = data.get('username', '').strip()
        password = data.get('password', '')
        
        if not username_or_email or not password:
            return jsonify({'success': False, 'message': 'Username and password required'}), 400
        
        user = User.query.filter(
            (User.username == username_or_email) | (User.email == username_or_email)
        ).first()
        
        if not user or not user.check_password(password):
            return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
        
        if not user.is_active:
            return jsonify({'success': False, 'message': 'Account is deactivated'}), 401
        
        access_token = create_access_token(identity=str(user.id))
        
        return jsonify({
            'success': True,
            'message': 'Login successful',
            'token': access_token,
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        logger.error(f"Login failed: {str(e)}")
        return jsonify({'success': False, 'message': f'Login failed: {str(e)}'}), 500

@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400
        
        logger.info(f"Registration data received: {list(data.keys())}")
        
        # CORRECTED: Match frontend field names exactly
        required_fields = ['username', 'email', 'password', 'batch', 'chapter', 'position', 'company', 'industry']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'success': False, 'message': f'{field} is required'}), 400
        
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'success': False, 'message': 'Username already exists'}), 409
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'success': False, 'message': 'Email already exists'}), 409
        
        # CORRECTED: Use 'username' for full_name and 'batch' (not 'full_name' and 'batch_year')
        user = User(
            username=data['username'],
            email=data['email'],
            full_name=data['username'],  # Frontend sends username as the name
            batch=int(data['batch']),    # Frontend sends 'batch', database has 'batch'
            chapter=data['chapter'],
            position=data['position'],
            company=data['company'],
            industry=data['industry'],
            location=data.get('location', ''),
            bio=data.get('bio', ''),
            phone=data.get('phone', ''),
            linkedin=data.get('linkedin', ''),
            website=data.get('website', ''),
            experience=data.get('experience', '')
        )
        
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        access_token = create_access_token(identity=str(user.id))
        
        return jsonify({
            'success': True,
            'message': 'Registration successful',
            'token': access_token,
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Registration failed: {str(e)}")
        return jsonify({'success': False, 'message': f'Registration failed: {str(e)}'}), 500

@app.route('/api/profile', methods=['GET'])
@jwt_required()
def get_profile():
    """Get current user profile"""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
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
def update_profile():
    """Update user profile"""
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
        
        # CORRECTED: Handle both 'batch' and 'batch_year' from frontend
        updatable_fields = [
            'full_name', 'chapter', 'position', 
            'company', 'industry', 'location', 'bio', 'phone', 
            'linkedin', 'website', 'experience'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(user, field, data[field])
        
        # Handle batch_year -> batch conversion
        if 'batch_year' in data:
            user.batch = int(data['batch_year'])
        elif 'batch' in data:
            user.batch = int(data['batch'])
        
        user.updated_at = datetime.utcnow()
        db.session.commit()
        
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

@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    """Get jobs with pagination and search"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('limit', 12, type=int), 50)
        search = request.args.get('search', '').strip()
        
        query = Job.query.filter(Job.is_active == True)
        
        if search:
            search_pattern = f'%{search}%'
            query = query.filter(
                or_(
                    Job.title.ilike(search_pattern),
                    Job.company.ilike(search_pattern),
                    Job.description.ilike(search_pattern),
                    Job.location.ilike(search_pattern)
                )
            )
        
        jobs = query.order_by(Job.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'jobs': [job.to_dict() for job in jobs.items],
            'pagination': {
                'total': jobs.total,
                'page': page,
                'per_page': per_page,
                'pages': jobs.pages,
                'has_next': jobs.has_next,
                'has_prev': jobs.has_prev
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get jobs failed: {str(e)}")
        return jsonify({
            'success': False, 
            'message': 'Failed to retrieve jobs'
        }), 500

@app.route('/api/alumni', methods=['GET'])
def get_alumni():
    """Get alumni with pagination and search"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('limit', 12, type=int), 50)
        search = request.args.get('search', '').strip()
        batch = request.args.get('batch', '').strip()
        industry = request.args.get('industry', '').strip()
        
        query = User.query.filter(User.is_active == True)
        
        if search:
            search_pattern = f'%{search}%'
            query = query.filter(
                or_(
                    User.full_name.ilike(search_pattern),
                    User.username.ilike(search_pattern),
                    User.company.ilike(search_pattern),
                    User.position.ilike(search_pattern)
                )
            )
        
        if batch:
            query = query.filter(User.batch == int(batch))
        
        if industry:
            query = query.filter(User.industry.ilike(f'%{industry}%'))
        
        alumni = query.order_by(User.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'alumni': [user.to_dict() for user in alumni.items],
            'pagination': {
                'total': alumni.total,
                'page': page,
                'per_page': per_page,
                'pages': alumni.pages,
                'has_next': alumni.has_next,
                'has_prev': alumni.has_prev
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get alumni failed: {str(e)}")
        return jsonify({
            'success': False, 
            'message': 'Failed to retrieve alumni'
        }), 500

@app.route('/api/businesses', methods=['GET'])
def get_businesses():
    """Get businesses with pagination and search"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('limit', 12, type=int), 50)
        search = request.args.get('search', '').strip()
        
        query = Business.query.filter(Business.is_active == True)
        
        if search:
            search_pattern = f'%{search}%'
            query = query.filter(
                or_(
                    Business.name.ilike(search_pattern),
                    Business.description.ilike(search_pattern),
                    Business.owner_name.ilike(search_pattern)
                )
            )
        
        businesses = query.order_by(Business.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'businesses': [business.to_dict() for business in businesses.items],
            'pagination': {
                'total': businesses.total,
                'page': page,
                'per_page': per_page,
                'pages': businesses.pages,
                'has_next': businesses.has_next,
                'has_prev': businesses.has_prev
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get businesses failed: {str(e)}")
        return jsonify({
            'success': False, 
            'message': 'Failed to retrieve businesses'
        }), 500

@app.route('/api/events', methods=['GET'])
def get_events():
    """Get events with pagination"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('limit', 12, type=int), 50)
        
        query = Event.query.filter(
            Event.is_active == True,
            Event.event_date >= datetime.utcnow()
        )
        
        events = query.order_by(Event.event_date.asc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'events': [event.to_dict() for event in events.items],
            'pagination': {
                'total': events.total,
                'page': page,
                'per_page': per_page,
                'pages': events.pages,
                'has_next': events.has_next,
                'has_prev': events.has_prev
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get events failed: {str(e)}")
        return jsonify({
            'success': False, 
            'message': 'Failed to retrieve events'
        }), 500

# ===============================
# ERROR HANDLERS
# ===============================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'success': False, 'message': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'success': False, 'message': 'Internal server error'}), 500

@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# ===============================
# MAIN EXECUTION
# ===============================

if __name__ == '__main__':
    print("=" * 50)
    print("🚀 CORRECTED FLASK SERVER STARTING...")
    print("=" * 50)
    
    with app.app_context():
        try:
            # Test database connection
            with db.engine.connect() as connection:
                connection.execute(text('SELECT 1'))
            print("✓ Database connection successful")
            
            # Create tables if they don't exist
            db.create_all()
            print("✓ Database tables verified")
            
            print("✓ All systems ready!")
            print(f"🌐 Server will run on: http://127.0.0.1:5000")
            print("=" * 50)
            
            app.run(debug=True, host='127.0.0.1', port=5000)
        except Exception as e:
            print(f"✗ Server startup failed: {e}")
            print("💡 Make sure PostgreSQL is running and database exists.")