# #!/usr/bin/env python3
# # debug_alumni_meet.py - Complete debugging script for Alumni Meet 2025

# import traceback
# import psycopg2
# import requests
# import json
# from datetime import datetime

# def test_postgresql_connection():
#     """Test basic PostgreSQL connection"""
#     print("=" * 50)
#     print("1. TESTING POSTGRESQL CONNECTION")
#     print("=" * 50)
    
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
#         print("✓ Raw PostgreSQL connection successful")
        
#         cursor = conn.cursor()
#         cursor.execute("SELECT version();")
#         version = cursor.fetchone()
#         print(f"✓ PostgreSQL version: {version[0][:50]}...")
        
#         cursor.execute("SELECT current_database();")
#         db_name = cursor.fetchone()
#         print(f"✓ Connected to database: {db_name[0]}")
        
#         cursor.close()
#         conn.close()
#         return True
        
#     except Exception as e:
#         print(f"✗ PostgreSQL connection failed: {e}")
#         print("\nTroubleshooting PostgreSQL:")
#         print("1. Check if PostgreSQL is running: sudo systemctl status postgresql")
#         print("2. Try connecting manually: psql -U vimala_user -d vimala_db")
#         print("3. Verify database exists: sudo -u postgres psql -l")
#         return False

# def test_flask_app_connection():
#     """Test if Flask app is accessible"""
#     print("\n" + "=" * 50)
#     print("2. TESTING FLASK APP CONNECTION")
#     print("=" * 50)
    
#     try:
#         # Test health endpoint
#         response = requests.get('http://127.0.0.1:5000/api/health', timeout=5)
#         if response.status_code == 200:
#             print("✓ Flask server is running and responding")
#             data = response.json()
#             print(f"✓ Server status: {data.get('status', 'unknown')}")
#             return True
#         else:
#             print(f"✗ Flask server responded with status {response.status_code}")
#             return False
            
#     except requests.exceptions.ConnectionError:
#         print("✗ Cannot connect to Flask server at http://127.0.0.1:5000")
#         print("\nTroubleshooting Flask Server:")
#         print("1. Make sure you're running: python app.py")
#         print("2. Check if server started successfully (no error messages)")
#         print("3. Verify it's listening on port 5000")
#         print("4. Try: netstat -tlnp | grep 5000")
#         return False
#     except Exception as e:
#         print(f"✗ Error testing Flask server: {e}")
#         return False

# def test_database_users():
#     """Check if users exist in database"""
#     print("\n" + "=" * 50)
#     print("3. TESTING DATABASE USERS")
#     print("=" * 50)
    
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
        
#         cursor = conn.cursor()
        
#         # Check if users table exists
#         cursor.execute("""
#             SELECT EXISTS (
#                 SELECT FROM information_schema.tables 
#                 WHERE table_name = 'users'
#             );
#         """)
#         table_exists = cursor.fetchone()[0]
        
#         if not table_exists:
#             print("✗ Users table does not exist!")
#             print("Run: python database_setup.py")
#             return False
        
#         print("✓ Users table exists")
        
#         # Count users
#         cursor.execute("SELECT COUNT(*) FROM users")
#         user_count = cursor.fetchone()[0]
#         print(f"✓ Found {user_count} users in database")
        
#         if user_count == 0:
#             print("✗ No users found! This is why login fails.")
#             print("Run: python database_setup.py")
#             return False
        
#         # Show sample users
#         cursor.execute("SELECT username, email, full_name FROM users LIMIT 5")
#         users = cursor.fetchall()
#         print("\nSample users:")
#         for username, email, full_name in users:
#             print(f"  - {username} ({email}) - {full_name}")
        
#         cursor.close()
#         conn.close()
#         return True
        
#     except Exception as e:
#         print(f"✗ Database user check failed: {e}")
#         return False

# def test_login_endpoint():
#     """Test login endpoint directly"""
#     print("\n" + "=" * 50)
#     print("4. TESTING LOGIN ENDPOINT")
#     print("=" * 50)
    
#     try:
#         # Test with admin credentials
#         login_data = {
#             "username": "admin",
#             "password": "admin123"
#         }
        
#         print("Testing login with admin credentials...")
#         response = requests.post(
#             'http://127.0.0.1:5000/api/login',
#             json=login_data,
#             headers={'Content-Type': 'application/json'},
#             timeout=10
#         )
        
#         print(f"Response status: {response.status_code}")
#         print(f"Response headers: {dict(response.headers)}")
        
#         if response.status_code == 200:
#             data = response.json()
#             print("✓ Login successful!")
#             print(f"✓ Token received: {data.get('token', 'No token')[:50]}...")
#             return True
#         else:
#             print(f"✗ Login failed with status {response.status_code}")
#             try:
#                 error_data = response.json()
#                 print(f"Error message: {error_data.get('message', 'Unknown error')}")
#             except:
#                 print(f"Raw response: {response.text}")
#             return False
            
#     except Exception as e:
#         print(f"✗ Login endpoint test failed: {e}")
#         return False

# def test_cors_and_preflight():
#     """Test CORS configuration"""
#     print("\n" + "=" * 50)
#     print("5. TESTING CORS CONFIGURATION")
#     print("=" * 50)
    
#     try:
#         # Test OPTIONS request (preflight)
#         response = requests.options(
#             'http://127.0.0.1:5000/api/login',
#             headers={
#                 'Origin': 'http://127.0.0.1:8080',
#                 'Access-Control-Request-Method': 'POST',
#                 'Access-Control-Request-Headers': 'Content-Type'
#             },
#             timeout=5
#         )
        
#         print(f"OPTIONS response status: {response.status_code}")
#         cors_headers = {k: v for k, v in response.headers.items() if 'access-control' in k.lower()}
#         print("CORS headers:")
#         for header, value in cors_headers.items():
#             print(f"  {header}: {value}")
        
#         if response.status_code == 200 and 'access-control-allow-origin' in response.headers:
#             print("✓ CORS appears to be configured")
#             return True
#         else:
#             print("✗ CORS may not be configured properly")
#             return False
            
#     except Exception as e:
#         print(f"✗ CORS test failed: {e}")
#         return False

# def create_test_user():
#     """Create a test user if none exist"""
#     print("\n" + "=" * 50)
#     print("6. CREATING TEST USER")
#     print("=" * 50)
    
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
        
#         cursor = conn.cursor()
        
#         # Check if test user exists
#         cursor.execute("SELECT id FROM users WHERE username = 'testuser'")
#         existing_user = cursor.fetchone()
        
#         if existing_user:
#             print("✓ Test user already exists")
#             cursor.close()
#             conn.close()
#             return True
        
#         # Create test user with proper password hash
#         from werkzeug.security import generate_password_hash
#         password_hash = generate_password_hash('test123')
        
#         cursor.execute("""
#             INSERT INTO users (
#                 username, email, password_hash, full_name, 
#                 batch_year, chapter, position, company, industry,
#                 created_at, updated_at, is_active
#             ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#         """, (
#             'testuser', 'test@example.com', password_hash, 'Test User',
#             2020, 'test-chapter', 'Software Developer', 'Test Company', 'technology',
#             datetime.utcnow(), datetime.utcnow(), True
#         ))
        
#         conn.commit()
#         cursor.close()
#         conn.close()
        
#         print("✓ Test user created successfully!")
#         print("Login with: testuser / test123")
#         return True
        
#     except Exception as e:
#         print(f"✗ Failed to create test user: {e}")
#         return False

# def main():
#     """Run all debugging tests"""
#     print("ALUMNI MEET 2025 - DEBUGGING SCRIPT")
#     print("=" * 60)
    
#     results = {}
    
#     # Test 1: PostgreSQL connection
#     results['postgresql'] = test_postgresql_connection()
    
#     # Test 2: Flask app
#     results['flask'] = test_flask_app_connection()
    
#     # Test 3: Database users
#     results['users'] = test_database_users()
    
#     # Test 4: Login endpoint
#     results['login'] = test_login_endpoint()
    
#     # Test 5: CORS
#     results['cors'] = test_cors_and_preflight()
    
#     # Test 6: Create test user if needed
#     if not results['users']:
#         results['test_user'] = create_test_user()
    
#     # Summary
#     print("\n" + "=" * 60)
#     print("DEBUGGING SUMMARY")
#     print("=" * 60)
    
#     for test, passed in results.items():
#         status = "✓ PASS" if passed else "✗ FAIL"
#         print(f"{test.upper()}: {status}")
    
#     if all(results.values()):
#         print("\n🎉 ALL TESTS PASSED!")
#         print("Your application should work now.")
#         print("\nNext steps:")
#         print("1. Make sure Flask server is running: python app.py")
#         print("2. Open your frontend in browser")
#         print("3. Try logging in with: testuser / test123")
#     else:
#         print("\n❌ SOME TESTS FAILED")
#         print("Fix the failing tests before proceeding.")
        
#         if not results.get('postgresql'):
#             print("\n🔧 FIX POSTGRESQL:")
#             print("sudo systemctl start postgresql")
#             print("python database_setup.py")
        
#         if not results.get('flask'):
#             print("\n🔧 FIX FLASK SERVER:")
#             print("python app.py")
#             print("Check for error messages in terminal")
        
#         if not results.get('users'):
#             print("\n🔧 FIX DATABASE:")#!/usr/bin/env python3
# # debug_alumni_meet.py - Complete debugging script for Alumni Meet 2025

# import traceback
# import psycopg2
# import requests
# import json
# from datetime import datetime

# def test_postgresql_connection():
#     """Test basic PostgreSQL connection"""
#     print("=" * 50)
#     print("1. TESTING POSTGRESQL CONNECTION")
#     print("=" * 50)
    
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
#         print("✓ Raw PostgreSQL connection successful")
        
#         cursor = conn.cursor()
#         cursor.execute("SELECT version();")
#         version = cursor.fetchone()
#         print(f"✓ PostgreSQL version: {version[0][:50]}...")
        
#         cursor.execute("SELECT current_database();")
#         db_name = cursor.fetchone()
#         print(f"✓ Connected to database: {db_name[0]}")
        
#         cursor.close()
#         conn.close()
#         return True
        
#     except Exception as e:
#         print(f"✗ PostgreSQL connection failed: {e}")
#         print("\nTroubleshooting PostgreSQL:")
#         print("1. Check if PostgreSQL is running: sudo systemctl status postgresql")
#         print("2. Try connecting manually: psql -U vimala_user -d vimala_db")
#         print("3. Verify database exists: sudo -u postgres psql -l")
#         return False

# def test_flask_app_connection():
#     """Test if Flask app is accessible"""
#     print("\n" + "=" * 50)
#     print("2. TESTING FLASK APP CONNECTION")
#     print("=" * 50)
    
#     try:
#         # Test health endpoint
#         response = requests.get('http://127.0.0.1:5000/api/health', timeout=5)
#         if response.status_code == 200:
#             print("✓ Flask server is running and responding")
#             data = response.json()
#             print(f"✓ Server status: {data.get('status', 'unknown')}")
#             return True
#         else:
#             print(f"✗ Flask server responded with status {response.status_code}")
#             return False
            
#     except requests.exceptions.ConnectionError:
#         print("✗ Cannot connect to Flask server at http://127.0.0.1:5000")
#         print("\nTroubleshooting Flask Server:")
#         print("1. Make sure you're running: python app.py")
#         print("2. Check if server started successfully (no error messages)")
#         print("3. Verify it's listening on port 5000")
#         print("4. Try: netstat -tlnp | grep 5000")
#         return False
#     except Exception as e:
#         print(f"✗ Error testing Flask server: {e}")
#         return False

# def test_database_users():
#     """Check if users exist in database"""
#     print("\n" + "=" * 50)
#     print("3. TESTING DATABASE USERS")
#     print("=" * 50)
    
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
        
#         cursor = conn.cursor()
        
#         # Check if users table exists
#         cursor.execute("""
#             SELECT EXISTS (
#                 SELECT FROM information_schema.tables 
#                 WHERE table_name = 'users'
#             );
#         """)
#         table_exists = cursor.fetchone()[0]
        
#         if not table_exists:
#             print("✗ Users table does not exist!")
#             print("Run: python database_setup.py")
#             return False
        
#         print("✓ Users table exists")
        
#         # Count users
#         cursor.execute("SELECT COUNT(*) FROM users")
#         user_count = cursor.fetchone()[0]
#         print(f"✓ Found {user_count} users in database")
        
#         if user_count == 0:
#             print("✗ No users found! This is why login fails.")
#             print("Run: python database_setup.py")
#             return False
        
#         # Show sample users
#         cursor.execute("SELECT username, email, full_name FROM users LIMIT 5")
#         users = cursor.fetchall()
#         print("\nSample users:")
#         for username, email, full_name in users:
#             print(f"  - {username} ({email}) - {full_name}")
        
#         cursor.close()
#         conn.close()
#         return True
        
#     except Exception as e:
#         print(f"✗ Database user check failed: {e}")
#         return False

# def test_login_endpoint():
#     """Test login endpoint directly"""
#     print("\n" + "=" * 50)
#     print("4. TESTING LOGIN ENDPOINT")
#     print("=" * 50)
    
#     try:
#         # Test with admin credentials
#         login_data = {
#             "username": "admin",
#             "password": "admin123"
#         }
        
#         print("Testing login with admin credentials...")
#         response = requests.post(
#             'http://127.0.0.1:5000/api/login',
#             json=login_data,
#             headers={'Content-Type': 'application/json'},
#             timeout=10
#         )
        
#         print(f"Response status: {response.status_code}")
#         print(f"Response headers: {dict(response.headers)}")
        
#         if response.status_code == 200:
#             data = response.json()
#             print("✓ Login successful!")
#             print(f"✓ Token received: {data.get('token', 'No token')[:50]}...")
#             return True
#         else:
#             print(f"✗ Login failed with status {response.status_code}")
#             try:
#                 error_data = response.json()
#                 print(f"Error message: {error_data.get('message', 'Unknown error')}")
#             except:
#                 print(f"Raw response: {response.text}")
#             return False
            
#     except Exception as e:
#         print(f"✗ Login endpoint test failed: {e}")
#         return False

# def test_cors_and_preflight():
#     """Test CORS configuration"""
#     print("\n" + "=" * 50)
#     print("5. TESTING CORS CONFIGURATION")
#     print("=" * 50)
    
#     try:
#         # Test OPTIONS request (preflight)
#         response = requests.options(
#             'http://127.0.0.1:5000/api/login',
#             headers={
#                 'Origin': 'http://127.0.0.1:8080',
#                 'Access-Control-Request-Method': 'POST',
#                 'Access-Control-Request-Headers': 'Content-Type'
#             },
#             timeout=5
#         )
        
#         print(f"OPTIONS response status: {response.status_code}")
#         cors_headers = {k: v for k, v in response.headers.items() if 'access-control' in k.lower()}
#         print("CORS headers:")
#         for header, value in cors_headers.items():
#             print(f"  {header}: {value}")
        
#         if response.status_code == 200 and 'access-control-allow-origin' in response.headers:
#             print("✓ CORS appears to be configured")
#             return True
#         else:
#             print("✗ CORS may not be configured properly")
#             return False
            
#     except Exception as e:
#         print(f"✗ CORS test failed: {e}")
#         return False

# def create_test_user():
#     """Create a test user if none exist"""
#     print("\n" + "=" * 50)
#     print("6. CREATING TEST USER")
#     print("=" * 50)
    
#     try:
#         conn = psycopg2.connect(
#             host='localhost',
#             user='vimala_user',
#             password='thinkpad',
#             database='vimala_db',
#             port=5432
#         )
        
#         cursor = conn.cursor()
        
#         # Check if test user exists
#         cursor.execute("SELECT id FROM users WHERE username = 'testuser'")
#         existing_user = cursor.fetchone()
        
#         if existing_user:
#             print("✓ Test user already exists")
#             cursor.close()
#             conn.close()
#             return True
        
#         # Create test user with proper password hash
#         from werkzeug.security import generate_password_hash
#         password_hash = generate_password_hash('test123')
        
#         cursor.execute("""
#             INSERT INTO users (
#                 username, email, password_hash, full_name, 
#                 batch_year, chapter, position, company, industry,
#                 created_at, updated_at, is_active
#             ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
#         """, (
#             'testuser', 'test@example.com', password_hash, 'Test User',
#             2020, 'test-chapter', 'Software Developer', 'Test Company', 'technology',
#             datetime.utcnow(), datetime.utcnow(), True
#         ))
        
#         conn.commit()
#         cursor.close()
#         conn.close()
        
#         print("✓ Test user created successfully!")
#         print("Login with: testuser / test123")
#         return True
        
#     except Exception as e:
#         print(f"✗ Failed to create test user: {e}")
#         return False

# def main():
#     """Run all debugging tests"""
#     print("ALUMNI MEET 2025 - DEBUGGING SCRIPT")
#     print("=" * 60)
    
#     results = {}
    
#     # Test 1: PostgreSQL connection
#     results['postgresql'] = test_postgresql_connection()
    
#     # Test 2: Flask app
#     results['flask'] = test_flask_app_connection()
    
#     # Test 3: Database users
#     results['users'] = test_database_users()
    
#     # Test 4: Login endpoint
#     results['login'] = test_login_endpoint()
    
#     # Test 5: CORS
#     results['cors'] = test_cors_and_preflight()
    
#     # Test 6: Create test user if needed
#     if not results['users']:
#         results['test_user'] = create_test_user()
    
#     # Summary
#     print("\n" + "=" * 60)
#     print("DEBUGGING SUMMARY")
#     print("=" * 60)
    
#     for test, passed in results.items():
#         status = "✓ PASS" if passed else "✗ FAIL"
#         print(f"{test.upper()}: {status}")
    
#     if all(results.values()):
#         print("\n🎉 ALL TESTS PASSED!")
#         print("Your application should work now.")
#         print("\nNext steps:")
#         print("1. Make sure Flask server is running: python app.py")
#         print("2. Open your frontend in browser")
#         print("3. Try logging in with: testuser / test123")
#     else:
#         print("\n❌ SOME TESTS FAILED")
#         print("Fix the failing tests before proceeding.")
        
#         if not results.get('postgresql'):
#             print("\n🔧 FIX POSTGRESQL:")
#             print("sudo systemctl start postgresql")
#             print("python database_setup.py")
        
#         if not results.get('flask'):
#             print("\n🔧 FIX FLASK SERVER:")
#             print("python app.py")
#             print("Check for error messages in terminal")
        
#         if not results.get('users'):
#             print("\n🔧 FIX DATABASE:")
#             print("python database_setup.py")

# if __name__ == '__main__':
#     main()
#             print("python database_setup.py")

# if __name__ == '__main__':
#     main()