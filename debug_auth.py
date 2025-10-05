import requests
import json

base_url = "https://stylish-ecom-1.preview.emergentagent.com"
api_url = f"{base_url}/api"

# Test user registration and immediate login
from datetime import datetime
test_email = f"debug_test_{datetime.now().strftime('%H%M%S')}@test.com"
test_password = "TestPass123!"

print("Testing user registration and login...")

# Register user
register_data = {
    "email": test_email,
    "password": test_password,
    "full_name": "Debug Test User",
    "phone": "1234567890"
}

print(f"1. Registering user: {test_email}")
register_response = requests.post(f"{api_url}/auth/register", json=register_data)
print(f"   Registration Status: {register_response.status_code}")
if register_response.status_code != 200:
    print(f"   Registration Error: {register_response.text}")
    exit(1)

print(f"   Registration Success: {register_response.json()}")

# Try to login immediately
print(f"\n2. Logging in with: {test_email}")
login_data = {
    "email": test_email,
    "password": test_password
}

login_response = requests.post(f"{api_url}/auth/login", json=login_data)
print(f"   Login Status: {login_response.status_code}")
if login_response.status_code != 200:
    print(f"   Login Error: {login_response.text}")
else:
    print(f"   Login Success: {login_response.json()}")

# Test admin login
print(f"\n3. Testing admin login...")
admin_data = {
    "email": "admin@shuklasstore.com",
    "password": "admin123"
}

admin_response = requests.post(f"{api_url}/auth/login", json=admin_data)
print(f"   Admin Login Status: {admin_response.status_code}")
if admin_response.status_code != 200:
    print(f"   Admin Login Error: {admin_response.text}")
else:
    print(f"   Admin Login Success!")