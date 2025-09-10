# # test_db_connection.py
# # Simple script to test your PostgreSQL connection

# import psycopg2
# from sqlalchemy import create_engine, text
# from sqlalchemy.orm import sessionmaker
# import sys

# def test_psycopg2_connection():
#     """Test direct psycopg2 connection"""
#     try:
#         print("Testing direct psycopg2 connection...")
#         conn = psycopg2.connect(
#             host="localhost",
#             database="vimala_db",
#             user="vimala_user",
#             password="thinkpad"
#         )
#         cursor = conn.cursor()
#         cursor.execute("SELECT version();")
#         version = cursor.fetchone()
#         print(f"✓ Direct connection successful! PostgreSQL version: {version[0]}")
#         cursor.close()
#         conn.close()
#         return True
#     except Exception as e:
#         print(f"✗ Direct connection failed: {e}")
#         return False

# def test_sqlalchemy_connection():
#     """Test SQLAlchemy connection"""
#     try:
#         print("\nTesting SQLAlchemy connection...")
#         engine = create_engine('postgresql://vimala_user:thinkpad@localhost/vimala_db')
        
#         with engine.connect() as connection:
#             result = connection.execute(text("SELECT version();"))
#             version = result.fetchone()
#             print(f"✓ SQLAlchemy connection successful! PostgreSQL version: {version[0]}")
        
#         return True
#     except Exception as e:
#         print(f"✗ SQLAlchemy connection failed: {e}")
#         return False

# def check_database_exists():
#     """Check if database and user exist"""
#     try:
#         print("\nChecking database existence...")
#         # Connect to postgres database to check if vimala_db exists
#         conn = psycopg2.connect(
#             host="localhost",
#             database="postgres",
#             user="vimala_user",
#             password="thinkpad"
#         )
#         cursor = conn.cursor()
#         cursor.execute("SELECT 1 FROM pg_database WHERE datname = 'vimala_db';")
#         exists = cursor.fetchone()
        
#         if exists:
#             print("✓ Database 'vimala_db' exists")
#         else:
#             print("✗ Database 'vimala_db' does not exist")
#             print("Create it with: CREATE DATABASE vimala_db;")
        
#         cursor.close()
#         conn.close()
#         return bool(exists)
#     except Exception as e:
#         print(f"✗ Database check failed: {e}")
#         return False

# def check_tables():
#     """Check what tables exist in the database"""
#     try:
#         print("\nChecking existing tables...")
#         conn = psycopg2.connect(
#             host="localhost",
#             database="vimala_db",
#             user="vimala_user",
#             password="thinkpad"
#         )
#         cursor = conn.cursor()
#         cursor.execute("""
#             SELECT table_name 
#             FROM information_schema.tables 
#             WHERE table_schema = 'public';
#         """)
#         tables = cursor.fetchall()
        
#         if tables:
#             print("✓ Found tables:")
#             for table in tables:
#                 print(f"  - {table[0]}")
#         else:
#             print("! No tables found in database")
        
#         cursor.close()
#         conn.close()
#         return True
#     except Exception as e:
#         print(f"✗ Table check failed: {e}")
#         return False

# def main():
#     """Run all database tests"""
#     print("=" * 60)
#     print("🔍 VIMALA DATABASE CONNECTION DIAGNOSTIC")
#     print("=" * 60)
    
#     # Test 1: Direct connection
#     direct_ok = test_psycopg2_connection()
    
#     # Test 2: SQLAlchemy connection
#     sqlalchemy_ok = test_sqlalchemy_connection()
    
#     # Test 3: Check database exists
#     db_exists = check_database_exists()
    
#     # Test 4: Check tables
#     if direct_ok:
#         check_tables()
    
#     # Summary
#     print("\n" + "=" * 60)
#     print("📋 DIAGNOSTIC SUMMARY")
#     print("=" * 60)
#     print(f"Direct Connection:     {'✓ PASS' if direct_ok else '✗ FAIL'}")
#     print(f"SQLAlchemy Connection: {'✓ PASS' if sqlalchemy_ok else '✗ FAIL'}")
#     print(f"Database Exists:       {'✓ PASS' if db_exists else '✗ FAIL'}")
    
#     if all([direct_ok, sqlalchemy_ok, db_exists]):
#         print("\n🎉 All tests passed! Your database connection should work.")
#     else:
#         print("\n⚠️  Some tests failed. Please check the following:")
        
#         if not direct_ok:
#             print("  1. Is PostgreSQL running? (sudo systemctl start postgresql)")
#             print("  2. Does user 'vimala_user' exist with correct password?")
#             print("  3. Can the user connect to PostgreSQL?")
        
#         if not db_exists:
#             print("  4. Create the database: CREATE DATABASE vimala_db;")
#             print("  5. Grant permissions: GRANT ALL PRIVILEGES ON DATABASE vimala_db TO vimala_user;")

# if __name__ == "__main__":
#     try:
#         main()
#     except KeyboardInterrupt:
#         print("\n\n👋 Test interrupted by user")
#         sys.exit(0)
#     except Exception as e:
#         print(f"\n💥 Unexpected error: {e}")
#         sys.exit(1)