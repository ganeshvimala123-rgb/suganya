
# setup.py - Database initialization script
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import os
from dotenv import load_dotenv

load_dotenv()

def create_database():
    """Create the alumni network database if it doesn't exist"""
    
    # Connection parameters
    conn_params = {
        'host': os.getenv('DB_HOST', 'localhost'),
        'user': os.getenv('DB_USER', 'postgres'),
        'password': os.getenv('DB_PASSWORD', 'password'),
        'port': os.getenv('DB_PORT', 5432)
    }
    
    db_name = os.getenv('DB_NAME', 'alumni_network')
    
    try:
        # Connect to PostgreSQL server
        conn = psycopg2.connect(**conn_params)
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Check if database exists
        cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
        exists = cursor.fetchone()
        
        if not exists:
            cursor.execute(f'CREATE DATABASE "{db_name}"')
            print(f"Database '{db_name}' created successfully")
        else:
            print(f"Database '{db_name}' already exists")
            
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error creating database: {e}")
        return False
    
    return True

def initialize_tables():
    """Initialize all database tables"""
    
    # Connection parameters with database
    conn_params = {
        'host': os.getenv('DB_HOST', 'localhost'),
        'database': os.getenv('DB_NAME', 'alumni_network'),
        'user': os.getenv('DB_USER', 'postgres'),
        'password': os.getenv('DB_PASSWORD', 'password'),
        'port': os.getenv('DB_PORT', 5432)
    }
    
    # SQL for creating tables
    create_tables_sql = """
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        position VARCHAR(255),
        company VARCHAR(255),
        industry VARCHAR(100),
        batch_year INTEGER,
        chapter VARCHAR(100),
        location VARCHAR(255),
        bio TEXT,
        profile_photo_url VARCHAR(500),
        linkedin_url VARCHAR(500),
        website_url VARCHAR(500),
        phone VARCHAR(20),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Connection requests table
    CREATE TABLE IF NOT EXISTS connection_requests (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        message TEXT,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(sender_id, recipient_id)
    );

    -- Connections table
    CREATE TABLE IF NOT EXISTS connections (
        id SERIAL PRIMARY KEY,
        user1_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        user2_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user1_id, user2_id)
    );

    -- Messages table
    CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Conversations table
    CREATE TABLE IF NOT EXISTS conversations (
        id SERIAL PRIMARY KEY,
        user1_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        user2_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        last_message_id INTEGER REFERENCES messages(id) ON DELETE SET NULL,
        last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user1_id, user2_id)
    );

    -- Activity log table
    CREATE TABLE IF NOT EXISTS activity_log (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        action VARCHAR(100) NOT NULL,
        target_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        details JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Create indexes for better performance
    CREATE INDEX IF NOT EXISTS idx_users_industry ON users(industry);
    CREATE INDEX IF NOT EXISTS idx_users_batch ON users(batch_year);
    CREATE INDEX IF NOT EXISTS idx_users_chapter ON users(chapter);
    CREATE INDEX IF NOT EXISTS idx_connection_requests_status ON connection_requests(status);
    CREATE INDEX IF NOT EXISTS idx_connections_user1 ON connections(user1_id);
    CREATE INDEX IF NOT EXISTS idx_connections_user2 ON connections(user2_id);
    CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(sender_id, recipient_id);
    CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(is_read);
    CREATE INDEX IF NOT EXISTS idx_activity_log_user ON activity_log(user_id);
    
    -- Create trigger to update updated_at timestamp
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
    END;
    $$ language 'plpgsql';

    DROP TRIGGER IF EXISTS update_users_updated_at ON users;
    CREATE TRIGGER update_users_updated_at 
        BEFORE UPDATE ON users 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

    DROP TRIGGER IF EXISTS update_connection_requests_updated_at ON connection_requests;
    CREATE TRIGGER update_connection_requests_updated_at 
        BEFORE UPDATE ON connection_requests 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    """
    
    try:
        conn = psycopg2.connect(**conn_params)
        cursor = conn.cursor()
        
        cursor.execute(create_tables_sql)
        conn.commit()
        
        print("Database tables created successfully")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error creating tables: {e}")
        return False
    
    return True

def insert_sample_data():
    """Insert sample data for testing"""
    
    from werkzeug.security import generate_password_hash
    
    conn_params = {
        'host': os.getenv('DB_HOST', 'localhost'),
        'database': os.getenv('DB_NAME', 'alumni_network'),
        'user': os.getenv('DB_USER', 'postgres'),
        'password': os.getenv('DB_PASSWORD', 'password'),
        'port': os.getenv('DB_PORT', 5432)
    }
    
    sample_users = [
        {
            'username': 'john.doe',
            'email': 'john.doe@email.com',
            'password': 'password123',
            'full_name': 'John Doe',
            'position': 'Software Engineer',
            'company': 'Tech Corp',
            'industry': 'technology',
            'batch_year': 2020,
            'chapter': 'usa-west',
            'location': 'San Francisco, CA',
            'bio': 'Specializing in tech IPOs and M&A transactions. Alumni mentor and angel investor.'
        },
        {
            'username': 'emily.rodriguez',
            'email': 'emily.r@email.com',
            'password': 'password123',
            'full_name': 'Dr. Emily Rodriguez',
            'position': 'Cardiologist',
            'company': 'Mayo Clinic',
            'industry': 'healthcare',
            'batch_year': 2017,
            'chapter': 'usa-east',
            'location': 'Rochester, MN',
            'bio': 'Focused on preventive cardiology and patient education. Research in heart disease prevention.'
        },
        {
            'username': 'david.kim',
            'email': 'david.k@email.com',
            'password': 'password123',
            'full_name': 'David Kim',
            'position': 'Strategy Consultant',
            'company': 'McKinsey & Company',
            'industry': 'consulting',
            'batch_year': 2021,
            'chapter': 'usa-west',
            'location': 'San Francisco, CA',
            'bio': 'Helping Fortune 500 companies with digital transformation and operational excellence.'
        },
        {
            'username': 'priya.sharma',
            'email': 'priya.s@email.com',
            'password': 'password123',
            'full_name': 'Priya Sharma',
            'position': 'Data Scientist',
            'company': 'Microsoft',
            'industry': 'technology',
            'batch_year': 2020,
            'chapter': 'india-bangalore',
            'location': 'Bangalore, India',
            'bio': 'AI/ML researcher working on natural language processing and computer vision applications.'
        }
    ]
    
    try:
        conn = psycopg2.connect(**conn_params)
        cursor = conn.cursor()
        
        # Insert sample users
        for user in sample_users:
            password_hash = generate_password_hash(user['password'])
            
            cursor.execute("""
                INSERT INTO users (username, email, password_hash, full_name, position, company, 
                                 industry, batch_year, chapter, location, bio)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (email) DO NOTHING
            """, (
                user['username'], user['email'], password_hash, user['full_name'],
                user['position'], user['company'], user['industry'], user['batch_year'],
                user['chapter'], user['location'], user['bio']
            ))
        
        # Insert sample connections
        cursor.execute("""
            INSERT INTO connections (user1_id, user2_id)
            SELECT u1.id, u2.id
            FROM users u1, users u2
            WHERE u1.email = 'john.doe@email.com' AND u2.email = 'sarah.j@email.com'
            ON CONFLICT DO NOTHING
        """)
        
        cursor.execute("""
            INSERT INTO connections (user1_id, user2_id)
            SELECT u1.id, u2.id
            FROM users u1, users u2
            WHERE u1.email = 'john.doe@email.com' AND u2.email = 'priya.s@email.com'
            ON CONFLICT DO NOTHING
        """)
        
        # Insert sample connection requests
        cursor.execute("""
            INSERT INTO connection_requests (sender_id, recipient_id, message, status)
            SELECT u1.id, u2.id, 'Hi! Would love to connect with a fellow alum!', 'pending'
            FROM users u1, users u2
            WHERE u1.email = 'michael.chen@email.com' AND u2.email = 'john.doe@email.com'
            ON CONFLICT DO NOTHING
        """)
        
        cursor.execute("""
            INSERT INTO connection_requests (sender_id, recipient_id, message, status)
            SELECT u1.id, u2.id, 'Hello! Noticed we are in similar fields. Let''s connect!', 'pending'
            FROM users u1, users u2
            WHERE u1.email = 'david.k@email.com' AND u2.email = 'john.doe@email.com'
            ON CONFLICT DO NOTHING
        """)
        
        # Insert sample messages
        cursor.execute("""
            INSERT INTO messages (sender_id, recipient_id, message)
            SELECT u1.id, u2.id, 'Hey Sarah! Great to connect with you here!'
            FROM users u1, users u2
            WHERE u1.email = 'john.doe@email.com' AND u2.email = 'sarah.j@email.com'
        """)
        
        cursor.execute("""
            INSERT INTO messages (sender_id, recipient_id, message)
            SELECT u1.id, u2.id, 'Hi John! Thanks for connecting. How have you been?'
            FROM users u1, users u2
            WHERE u1.email = 'sarah.j@email.com' AND u2.email = 'john.doe@email.com'
        """)
        
        conn.commit()
        print("Sample data inserted successfully")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error inserting sample data: {e}")
        return False
    
    return True

def main():
    """Main setup function"""
    print("Setting up Alumni Network Database...")
    
    if create_database():
        print("✓ Database creation completed")
    else:
        print("✗ Database creation failed")
        return
    
    if initialize_tables():
        print("✓ Table initialization completed")
    else:
        print("✗ Table initialization failed")
        return
    
    if insert_sample_data():
        print("✓ Sample data insertion completed")
    else:
        print("✗ Sample data insertion failed")
        return
    
    print("\n🎉 Alumni Network Database setup completed successfully!")
    print("\nNext steps:")
    print("1. Create a .env file with your database credentials")
    print("2. Install Python dependencies: pip install -r requirements.txt")
    print("3. Run the Flask application: python app.py")
    print("4. Access your alumni network at http://localhost:5000")

if __name__ == "__main__":
    main()

# .env.example
"""
DB_HOST=localhost
DB_NAME=alumni_network
DB_USER=postgres
DB_PASSWORD=your_password
DB_PORT=5432
SECRET_KEY=your_secret_key_here
FLASK_ENV=development
"""

# config.py - Configuration management
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base configuration"""
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    
    # Database
    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_NAME = os.getenv('DB_NAME', 'alumni_network')
    DB_USER = os.getenv('DB_USER', 'postgres')
    DB_PASSWORD = os.getenv('DB_PASSWORD', 'password')
    DB_PORT = int(os.getenv('DB_PORT', 5432))
    
    # JWT
    JWT_SECRET_KEY = SECRET_KEY
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours
    
    # File uploads
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size
    UPLOAD_FOLDER = 'uploads'
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    TESTING = False

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    TESTING = False

class TestingConfig(Config):
    """Testing configuration"""
    DEBUG = True
    TESTING = True
    DB_NAME = 'alumni_network_test'

# Get configuration based on environment
config_by_name = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig
}

def get_config():
    """Get configuration based on FLASK_ENV"""
    env = os.getenv('FLASK_ENV', 'development')
    return config_by_name.get(env, DevelopmentConfig)

# auth.py - Authentication utilities
import jwt
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
from flask import request, jsonify, current_app, g
import psycopg2
import psycopg2.extras

def generate_token(user_id):
    """Generate JWT token for user"""
    try:
        payload = {
            'user_id': user_id,
            'exp': datetime.utcnow() + timedelta(seconds=current_app.config['JWT_ACCESS_TOKEN_EXPIRES']),
            'iat': datetime.utcnow()
        }
        
        token = jwt.encode(
            payload,
            current_app.config['JWT_SECRET_KEY'],
            algorithm='HS256'
        )
        
        return token
    except Exception as e:
        return None

def verify_token(token):
    """Verify JWT token"""
    try:
        payload = jwt.decode(
            token,
            current_app.config['JWT_SECRET_KEY'],
            algorithms=['HS256']
        )
        return payload['user_id']
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def hash_password(password):
    """Hash password using werkzeug"""
    return generate_password_hash(password)

def verify_password(password_hash, password):
    """Verify password against hash"""
    return check_password_hash(password_hash, password)

# utils.py - Utility functions
import re
from datetime import datetime
import hashlib
import secrets

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}Passionate about building scalable web applications and mentoring junior developers.'
        },
        {
            'username': 'sarah.johnson',
            'email': 'sarah.j@email.com',
            'password': 'password123',
            'full_name': 'Sarah Johnson',
            'position': 'Product Manager',
            'company': 'Google',
            'industry': 'technology',
            'batch_year': 2019,
            'chapter': 'usa-west',
            'location': 'Mountain View, CA',
            'bio': 'Product strategy and user experience enthusiast with 5+ years in tech.'
        },
        {
            'username': 'michael.chen',
            'email': 'mike.chen@email.com',
            'password': 'password123',
            'full_name': 'Michael Chen',
            'position': 'Investment Banker',
            'company': 'Goldman Sachs',
            'industry': 'finance',
            'batch_year': 2018,
            'chapter': 'usa-east',
            'location': 'New York, NY',
            'bio': '
    return re.match(pattern, email) is not None

def validate_password(password):
    """Validate password strength"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r'\d', password):
        return False, "Password must contain at least one digit"
    
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False, "Password must contain at least one special character"
    
    return True, "Password is strong"

def sanitize_input(text, max_length=None):
    """Sanitize user input"""
    if not text:
        return ""
    
    # Remove HTML tags and trim whitespace
    text = re.sub(r'<[^>]+>', '', str(text)).strip()
    
    if max_length:
        text = text[:max_length]
    
    return text

def generate_avatar_url(name):
    """Generate avatar URL based on name"""
    # Create hash of name for consistent avatar
    name_hash = hashlib.md5(name.lower().encode()).hexdigest()
    return f"https://www.gravatar.com/avatar/{name_hash}?d=identicon&s=200"

def format_time_ago(timestamp):
    """Format timestamp as time ago"""
    now = datetime.now()
    if isinstance(timestamp, str):
        timestamp = datetime.fromisoformat(timestamp.replace('Z', '+00:00'))
    
    diff = now - timestamp
    seconds = diff.total_seconds()
    
    if seconds < 60:
        return "just now"
    elif seconds < 3600:
        minutes = int(seconds // 60)
        return f"{minutes}m ago"
    elif seconds < 86400:
        hours = int(seconds // 3600)
        return f"{hours}h ago"
    elif seconds < 604800:
        days = int(seconds // 86400)
        return f"{days}d ago"
    else:
        return timestamp.strftime("%b %d, %Y")

def paginate_query(query, page=1, per_page=20):
    """Add pagination to SQL query"""
    offset = (page - 1) * per_page
    return f"{query} LIMIT {per_page} OFFSET {offset}"

def get_connection_status(user1_id, user2_id, cursor):
    """Get connection status between two users"""
    # Check if connected
    cursor.execute("""
        SELECT 1 FROM connections 
        WHERE (user1_id = %s AND user2_id = %s) 
        OR (user1_id = %s AND user2_id = %s)
    """, (min(user1_id, user2_id), max(user1_id, user2_id), 
          min(user1_id, user2_id), max(user1_id, user2_id)))
    
    if cursor.fetchone():
        return 'connected'
    
    # Check for pending request
    cursor.execute("""
        SELECT sender_id FROM connection_requests 
        WHERE sender_id = %s AND recipient_id = %s AND status = 'pending'
    """, (user1_id, user2_id))
    
    if cursor.fetchone():
        return 'pending'
    
    # Check for received request
    cursor.execute("""
        SELECT sender_id FROM connection_requests 
        WHERE sender_id = %s AND recipient_id = %s AND status = 'pending'
    """, (user2_id, user1_id))
    
    if cursor.fetchone():
        return 'received'
    
    return 'not_connected'

def generate_secure_filename(filename):
    """Generate secure filename for uploads"""
    if not filename:
        return None
    
    # Extract extension
    ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
    
    # Generate secure random name
    secure_name = secrets.token_hex(16)
    
    return f"{secure_name}.{ext}" if ext else secure_namePassionate about building scalable web applications and mentoring junior developers.'
        },
        {
            'username': 'sarah.johnson',
            'email': 'sarah.j@email.com',
            'password': 'password123',
            'full_name': 'Sarah Johnson',
            'position': 'Product Manager',
            'company': 'Google',
            'industry': 'technology',
            'batch_year': 2019,
            'chapter': 'usa-west',
            'location': 'Mountain View, CA',
            'bio': 'Product strategy and user experience enthusiast with 5+ years in tech.'
        },
        {
            'username': 'michael.chen',
            'email': 'mike.chen@email.com',
            'password': 'password123',
            'full_name': 'Michael Chen',
            'position': 'Investment Banker',
            'company': 'Goldman Sachs',
            'industry': 'finance',
            'batch_year': 2018,
            'chapter': 'usa-east',
            'location': 'New York, NY',
            'bio': '}
        }