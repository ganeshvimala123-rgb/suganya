# # populate_jobs.py - Add sample jobs to database
# import sys
# import os
# from datetime import datetime, timedelta

# # Add the current directory to Python path
# sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# from app import app, db, Job, User

# def create_sample_jobs():
#     """Create sample jobs for testing"""
#     with app.app_context():# populate_jobs.py - Add sample jobs to database
# import sys
# import os
# from datetime import datetime, timedelta

# # Add the current directory to Python path
# sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# from app import app, db, Job, User

# def create_sample_jobs():
#     """Create sample jobs for testing"""
#     with app.app_context():
#         try:
#             # Check if we already have jobs
#             existing_jobs = Job.query.count()
#             print(f"Current job count: {existing_jobs}")
            
#             if existing_jobs > 0:
#                 print("Jobs already exist. Do you want to add more? (y/n)")
#                 response = input().lower()
#                 if response != 'y':
#                     return
            
#             # Get a user to assign as job poster (or create anonymous jobs)
#             sample_user = User.query.first()
#             poster_id = sample_user.id if sample_user else None
#             poster_name = sample_user.full_name if sample_user else "Alumni Network"
            
#             sample_jobs = [
#                 {
#                     'title': 'Senior Full-Stack Developer',
#                     'company': 'TechCorp Solutions',
#                     'description': 'We are looking for an experienced full-stack developer to join our dynamic team. Work with modern technologies like React, Node.js, and cloud platforms.',
#                     'location': 'Mumbai, Maharashtra, India',
#                     'city': 'Mumbai',
#                     'state': 'Maharashtra',
#                     'country': 'India',
#                     'postal_code': '400001',
#                     'salary_range': '₹12L - ₹18L',
#                     'salary_min': 1200000,
#                     'salary_max': 1800000,
#                     'job_type': 'Full-time',
#                     'is_remote': True,
#                     'skills': ['React', 'Node.js', 'JavaScript', 'Python', 'AWS', 'MongoDB'],
#                     'experience_required': '3-5 years',
#                     'urgency_level': 'urgent',
#                     'featured': True,
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 },
#                 {
#                     'title': 'Business Development Executive',
#                     'company': 'GrowthMax Consulting',
#                     'description': 'Drive business growth through strategic partnerships and client relationships. Excellent communication skills required.',
#                     'location': 'Bangalore, Karnataka, India',
#                     'city': 'Bangalore',
#                     'state': 'Karnataka',
#                     'country': 'India',
#                     'postal_code': '560001',
#                     'salary_range': '₹5L - ₹8L',
#                     'salary_min': 500000,
#                     'salary_max': 800000,
#                     'job_type': 'Full-time',
#                     'is_remote': False,
#                     'skills': ['Sales', 'Business Development', 'Communication', 'CRM'],
#                     'experience_required': '1-3 years',
#                     'urgency_level': 'normal',
#                     'expires_at': datetime.utcnow() + timedelta(days=45)
#                 },
#                 {
#                     'title': 'Content Writer',
#                     'company': 'WordCraft Media',
#                     'description': 'Create engaging content for websites, blogs, and social media. Strong writing skills essential.',
#                     'location': 'Chennai, Tamil Nadu, India',
#                     'city': 'Chennai',
#                     'state': 'Tamil Nadu',
#                     'country': 'India',
#                     'postal_code': '600001',
#                     'salary_range': '₹4L - ₹7L',
#                     'salary_min': 400000,
#                     'salary_max': 700000,
#                     'job_type': 'Part-time',
#                     'is_remote': True,
#                     'skills': ['Content Writing', 'SEO', 'Research', 'Social Media'],
#                     'experience_required': '1-2 years',
#                     'urgency_level': 'flexible',
#                     'expires_at': datetime.utcnow() + timedelta(days=60)
#                 },
#                 {
#                     'title': 'Python Developer',
#                     'company': 'AI Solutions Ltd',
#                     'description': 'Work on AI and machine learning projects using Python. Great opportunity for tech enthusiasts.',
#                     'location': 'Delhi, Delhi, India',
#                     'city': 'Delhi',
#                     'state': 'Delhi',
#                     'country': 'India',
#                     'postal_code': '110001',
#                     'salary_range': '₹9L - ₹14L',
#                     'salary_min': 900000,
#                     'salary_max': 1400000,
#                     'job_type': 'Full-time',
#                     'is_remote': True,
#                     'skills': ['Python', 'Machine Learning', 'TensorFlow', 'Django'],
#                     'experience_required': '2-4 years',
#                     'urgency_level': 'urgent',
#                     'featured': True,
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 },
#                 {
#                     'title': 'Junior Developer - Local Opportunity',
#                     'company': 'TechStart Ramnad',
#                     'description': 'Perfect opportunity for a junior developer in the Ramnad area. Local startup looking for passionate developers.',
#                     'location': 'Ramnad, Tamil Nadu, India',
#                     'city': 'Ramnad',
#                     'state': 'Tamil Nadu',
#                     'country': 'India',
#                     'postal_code': '623501',
#                     'salary_range': '₹2.5L - ₹4L',
#                     'salary_min': 250000,
#                     'salary_max': 400000,
#                     'job_type': 'Full-time',
#                     'is_remote': False,
#                     'skills': ['HTML', 'CSS', 'JavaScript', 'Basic Programming'],
#                     'experience_required': '0-1 years',
#                     'urgency_level': 'urgent',
#                     'featured': True,
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 },
#                 {
#                     'title': 'Digital Marketing Specialist',
#                     'company': 'Marketing Pro',
#                     'description': 'Lead digital marketing campaigns across multiple channels. Experience with Google Ads and social media required.',
#                     'location': 'Pune, Maharashtra, India',
#                     'city': 'Pune',
#                     'state': 'Maharashtra',
#                     'country': 'India',
#                     'postal_code': '411001',
#                     'salary_range': '₹6L - ₹10L',
#                     'salary_min': 600000,
#                     'salary_max': 1000000,
#                     'job_type': 'Full-time',
#                     'is_remote': True,
#                     'skills': ['Digital Marketing', 'Google Ads', 'SEO', 'Social Media'],
#                     'experience_required': '2-4 years',
#                     'urgency_level': 'normal',
#                     'expires_at': datetime.utcnow() + timedelta(days=45)
#                 },
#                 {
#                     'title': 'Data Analyst',
#                     'company': 'DataInsights Corp',
#                     'description': 'Analyze business data to provide actionable insights. Experience with SQL and Python preferred.',
#                     'location': 'Hyderabad, Telangana, India',
#                     'city': 'Hyderabad',
#                     'state': 'Telangana',
#                     'country': 'India',
#                     'postal_code': '500001',
#                     'salary_range': '₹7L - ₹12L',
#                     'salary_min': 700000,
#                     'salary_max': 1200000,
#                     'job_type': 'Full-time',
#                     'is_remote': False,
#                     'skills': ['SQL', 'Python', 'Excel', 'Data Visualization'],
#                     'experience_required': '1-3 years',
#                     'urgency_level': 'normal',
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 }
#             ]
            
#             created_jobs = 0
#             for job_data in sample_jobs:
#                 job = Job(
#                     title=job_data['title'],
#                     company=job_data['company'],
#                     description=job_data['description'],
#                     location=job_data['location'],
#                     city=job_data.get('city'),
#                     state=job_data.get('state'),
#                     country=job_data.get('country', 'India'),
#                     postal_code=job_data.get('postal_code'),
#                     salary_range=job_data['salary_range'],
#                     salary_min=job_data.get('salary_min'),
#                     salary_max=job_data.get('salary_max'),
#                     job_type=job_data['job_type'],
#                     is_remote=job_data['is_remote'],
#                     skills=job_data['skills'],
#                     experience_required=job_data['experience_required'],
#                     urgency_level=job_data.get('urgency_level', 'normal'),
#                     featured=job_data.get('featured', False),
#                     expires_at=job_data.get('expires_at'),
#                     posted_by=poster_id,
#                     posted_by_name=poster_name,
#                     posted_by_batch=2020 if sample_user else None,
#                     is_active=True,
#                     status='open'
#                 )
                
#                 db.session.add(job)
#                 created_jobs += 1
            
#             db.session.commit()
#             print(f"Successfully created {created_jobs} sample jobs!")
            
#             # Print summary
#             total_jobs = Job.query.count()
#             print(f"Total jobs in database: {total_jobs}")
#             print("\nSample jobs created:")
#             for job in Job.query.order_by(Job.created_at.desc()).limit(5):
#                 print(f"- {job.title} at {job.company} ({job.location})")
            
#         except Exception as e:
#             print(f"Error creating sample jobs: {str(e)}")
#             db.session.rollback()
#             raise

# if __name__ == '__main__':
#     print("Creating sample jobs...")
#     create_sample_jobs()
#     print("Done!")
#         try:
#             # Check if we already have jobs
#             existing_jobs = Job.query.count()
#             print(f"Current job count: {existing_jobs}")
            
#             if existing_jobs > 0:
#                 print("Jobs already exist. Do you want to add more? (y/n)")
#                 response = input().lower()
#                 if response != 'y':
#                     return
            
#             # Get a user to assign as job poster (or create anonymous jobs)
#             sample_user = User.query.first()
#             poster_id = sample_user.id if sample_user else None
#             poster_name = sample_user.full_name if sample_user else "Alumni Network"
            
#             sample_jobs = [
#                 {
#                     'title': 'Senior Full-Stack Developer',
#                     'company': 'TechCorp Solutions',
#                     'description': 'We are looking for an experienced full-stack developer to join our dynamic team. Work with modern technologies like React, Node.js, and cloud platforms.',
#                     'location': 'Mumbai, Maharashtra, India',
#                     'city': 'Mumbai',
#                     'state': 'Maharashtra',
#                     'country': 'India',
#                     'postal_code': '400001',
#                     'salary_range': '₹12L - ₹18L',
#                     'salary_min': 1200000,
#                     'salary_max': 1800000,
#                     'job_type': 'Full-time',
#                     'is_remote': True,
#                     'skills': ['React', 'Node.js', 'JavaScript', 'Python', 'AWS', 'MongoDB'],
#                     'experience_required': '3-5 years',
#                     'urgency_level': 'urgent',
#                     'featured': True,
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 },
#                 {
#                     'title': 'Business Development Executive',
#                     'company': 'GrowthMax Consulting',
#                     'description': 'Drive business growth through strategic partnerships and client relationships. Excellent communication skills required.',
#                     'location': 'Bangalore, Karnataka, India',
#                     'city': 'Bangalore',
#                     'state': 'Karnataka',
#                     'country': 'India',
#                     'postal_code': '560001',
#                     'salary_range': '₹5L - ₹8L',
#                     'salary_min': 500000,
#                     'salary_max': 800000,
#                     'job_type': 'Full-time',
#                     'is_remote': False,
#                     'skills': ['Sales', 'Business Development', 'Communication', 'CRM'],
#                     'experience_required': '1-3 years',
#                     'urgency_level': 'normal',
#                     'expires_at': datetime.utcnow() + timedelta(days=45)
#                 },
#                 {
#                     'title': 'Content Writer',
#                     'company': 'WordCraft Media',
#                     'description': 'Create engaging content for websites, blogs, and social media. Strong writing skills essential.',
#                     'location': 'Chennai, Tamil Nadu, India',
#                     'city': 'Chennai',
#                     'state': 'Tamil Nadu',
#                     'country': 'India',
#                     'postal_code': '600001',
#                     'salary_range': '₹4L - ₹7L',
#                     'salary_min': 400000,
#                     'salary_max': 700000,
#                     'job_type': 'Part-time',
#                     'is_remote': True,
#                     'skills': ['Content Writing', 'SEO', 'Research', 'Social Media'],
#                     'experience_required': '1-2 years',
#                     'urgency_level': 'flexible',
#                     'expires_at': datetime.utcnow() + timedelta(days=60)
#                 },
#                 {
#                     'title': 'Python Developer',
#                     'company': 'AI Solutions Ltd',
#                     'description': 'Work on AI and machine learning projects using Python. Great opportunity for tech enthusiasts.',
#                     'location': 'Delhi, Delhi, India',
#                     'city': 'Delhi',
#                     'state': 'Delhi',
#                     'country': 'India',
#                     'postal_code': '110001',
#                     'salary_range': '₹9L - ₹14L',
#                     'salary_min': 900000,
#                     'salary_max': 1400000,
#                     'job_type': 'Full-time',
#                     'is_remote': True,
#                     'skills': ['Python', 'Machine Learning', 'TensorFlow', 'Django'],
#                     'experience_required': '2-4 years',
#                     'urgency_level': 'urgent',
#                     'featured': True,
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 },
#                 {
#                     'title': 'Junior Developer - Local Opportunity',
#                     'company': 'TechStart Ramnad',
#                     'description': 'Perfect opportunity for a junior developer in the Ramnad area. Local startup looking for passionate developers.',
#                     'location': 'Ramnad, Tamil Nadu, India',
#                     'city': 'Ramnad',
#                     'state': 'Tamil Nadu',
#                     'country': 'India',
#                     'postal_code': '623501',
#                     'salary_range': '₹2.5L - ₹4L',
#                     'salary_min': 250000,
#                     'salary_max': 400000,
#                     'job_type': 'Full-time',
#                     'is_remote': False,
#                     'skills': ['HTML', 'CSS', 'JavaScript', 'Basic Programming'],
#                     'experience_required': '0-1 years',
#                     'urgency_level': 'urgent',
#                     'featured': True,
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 },
#                 {
#                     'title': 'Digital Marketing Specialist',
#                     'company': 'Marketing Pro',
#                     'description': 'Lead digital marketing campaigns across multiple channels. Experience with Google Ads and social media required.',
#                     'location': 'Pune, Maharashtra, India',
#                     'city': 'Pune',
#                     'state': 'Maharashtra',
#                     'country': 'India',
#                     'postal_code': '411001',
#                     'salary_range': '₹6L - ₹10L',
#                     'salary_min': 600000,
#                     'salary_max': 1000000,
#                     'job_type': 'Full-time',
#                     'is_remote': True,
#                     'skills': ['Digital Marketing', 'Google Ads', 'SEO', 'Social Media'],
#                     'experience_required': '2-4 years',
#                     'urgency_level': 'normal',
#                     'expires_at': datetime.utcnow() + timedelta(days=45)
#                 },
#                 {
#                     'title': 'Data Analyst',
#                     'company': 'DataInsights Corp',
#                     'description': 'Analyze business data to provide actionable insights. Experience with SQL and Python preferred.',
#                     'location': 'Hyderabad, Telangana, India',
#                     'city': 'Hyderabad',
#                     'state': 'Telangana',
#                     'country': 'India',
#                     'postal_code': '500001',
#                     'salary_range': '₹7L - ₹12L',
#                     'salary_min': 700000,
#                     'salary_max': 1200000,
#                     'job_type': 'Full-time',
#                     'is_remote': False,
#                     'skills': ['SQL', 'Python', 'Excel', 'Data Visualization'],
#                     'experience_required': '1-3 years',
#                     'urgency_level': 'normal',
#                     'expires_at': datetime.utcnow() + timedelta(days=30)
#                 }
#             ]
            
#             created_jobs = 0
#             for job_data in sample_jobs:
#                 job = Job(
#                     title=job_data['title'],
#                     company=job_data['company'],
#                     description=job_data['description'],
#                     location=job_data['location'],
#                     city=job_data.get('city'),
#                     state=job_data.get('state'),
#                     country=job_data.get('country', 'India'),
#                     postal_code=job_data.get('postal_code'),
#                     salary_range=job_data['salary_range'],
#                     salary_min=job_data.get('salary_min'),
#                     salary_max=job_data.get('salary_max'),
#                     job_type=job_data['job_type'],
#                     is_remote=job_data['is_remote'],
#                     skills=job_data['skills'],
#                     experience_required=job_data['experience_required'],
#                     urgency_level=job_data.get('urgency_level', 'normal'),
#                     featured=job_data.get('featured', False),
#                     expires_at=job_data.get('expires_at'),
#                     posted_by=poster_id,
#                     posted_by_name=poster_name,
#                     posted_by_batch=2020 if sample_user else None,
#                     is_active=True,
#                     status='open'
#                 )
                
#                 db.session.add(job)
#                 created_jobs += 1
            
#             db.session.commit()
#             print(f"Successfully created {created_jobs} sample jobs!")
            
#             # Print summary
#             total_jobs = Job.query.count()
#             print(f"Total jobs in database: {total_jobs}")
#             print("\nSample jobs created:")
#             for job in Job.query.order_by(Job.created_at.desc()).limit(5):
#                 print(f"- {job.title} at {job.company} ({job.location})")
            
#         except Exception as e:
#             print(f"Error creating sample jobs: {str(e)}")
#             db.session.rollback()
#             raise

# if __name__ == '__main__':
#     print("Creating sample jobs...")
#     create_sample_jobs()
#     print("Done!")

# populate_jobs.py - Add sample jobs to database
import sys
import os
from datetime import datetime, timedelta

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app_main import app, db, Job, User

def create_sample_jobs():
    """Create sample jobs for testing"""
    with app.app_context():
        try:
            # Check if we already have jobs
            existing_jobs = Job.query.count()
            print(f"Current job count: {existing_jobs}")
            
            if existing_jobs > 0:
                print("Jobs already exist. Do you want to add more? (y/n)")
                response = input().lower()
                if response != 'y':
                    return
            
            # Get a user to assign as job poster (or create anonymous jobs)
            sample_user = User.query.first()
            poster_id = sample_user.id if sample_user else None
            poster_name = sample_user.full_name if sample_user else "Alumni Network"
            
            sample_jobs = [
                {
                    'title': 'Senior Full-Stack Developer',
                    'company': 'TechCorp Solutions',
                    'description': 'We are looking for an experienced full-stack developer to join our dynamic team. Work with modern technologies like React, Node.js, and cloud platforms.',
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
                    'expires_at': datetime.utcnow() + timedelta(days=30)
                },
                {
                    'title': 'Business Development Executive',
                    'company': 'GrowthMax Consulting',
                    'description': 'Drive business growth through strategic partnerships and client relationships. Excellent communication skills required.',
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
                    'skills': ['Sales', 'Business Development', 'Communication', 'CRM'],
                    'experience_required': '1-3 years',
                    'urgency_level': 'normal',
                    'expires_at': datetime.utcnow() + timedelta(days=45)
                },
                {
                    'title': 'Content Writer',
                    'company': 'WordCraft Media',
                    'description': 'Create engaging content for websites, blogs, and social media. Strong writing skills essential.',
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
                    'skills': ['Content Writing', 'SEO', 'Research', 'Social Media'],
                    'experience_required': '1-2 years',
                    'urgency_level': 'flexible',
                    'expires_at': datetime.utcnow() + timedelta(days=60)
                },
                {
                    'title': 'Python Developer',
                    'company': 'AI Solutions Ltd',
                    'description': 'Work on AI and machine learning projects using Python. Great opportunity for tech enthusiasts.',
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
                    'skills': ['Python', 'Machine Learning', 'TensorFlow', 'Django'],
                    'experience_required': '2-4 years',
                    'urgency_level': 'urgent',
                    'featured': True,
                    'expires_at': datetime.utcnow() + timedelta(days=30)
                },
                {
                    'title': 'Junior Developer - Local Opportunity',
                    'company': 'TechStart Ramnad',
                    'description': 'Perfect opportunity for a junior developer in the Ramnad area. Local startup looking for passionate developers.',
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
                    'skills': ['HTML', 'CSS', 'JavaScript', 'Basic Programming'],
                    'experience_required': '0-1 years',
                    'urgency_level': 'urgent',
                    'featured': True,
                    'expires_at': datetime.utcnow() + timedelta(days=30)
                },
                {
                    'title': 'Digital Marketing Specialist',
                    'company': 'Marketing Pro',
                    'description': 'Lead digital marketing campaigns across multiple channels. Experience with Google Ads and social media required.',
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
                    'skills': ['Digital Marketing', 'Google Ads', 'SEO', 'Social Media'],
                    'experience_required': '2-4 years',
                    'urgency_level': 'normal',
                    'expires_at': datetime.utcnow() + timedelta(days=45)
                },
                {
                    'title': 'Data Analyst',
                    'company': 'DataInsights Corp',
                    'description': 'Analyze business data to provide actionable insights. Experience with SQL and Python preferred.',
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
                    'skills': ['SQL', 'Python', 'Excel', 'Data Visualization'],
                    'experience_required': '1-3 years',
                    'urgency_level': 'normal',
                    'expires_at': datetime.utcnow() + timedelta(days=30)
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
                    expires_at=job_data.get('expires_at'),
                    posted_by=poster_id,
                    posted_by_name=poster_name,
                    posted_by_batch=2020 if sample_user else None,
                    is_active=True,
                    status='open'
                )
                
                db.session.add(job)
                created_jobs += 1
            
            db.session.commit()
            print(f"Successfully created {created_jobs} sample jobs!")
            
            # Print summary
            total_jobs = Job.query.count()
            print(f"Total jobs in database: {total_jobs}")
            print("\nSample jobs created:")
            for job in Job.query.order_by(Job.created_at.desc()).limit(5):
                print(f"- {job.title} at {job.company} ({job.location})")
            
        except Exception as e:
            print(f"Error creating sample jobs: {str(e)}")
            db.session.rollback()
            raise

if __name__ == '__main__':
    print("Creating sample jobs...")
    create_sample_jobs()
    print("Done!")