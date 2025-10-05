import requests
import sys
import json
from datetime import datetime, timedelta

class ECommerceAPITester:
    def __init__(self, base_url="https://stylish-ecom-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected: {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f" - {response.text[:100]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"status": "success"}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_root_endpoint(self):
        """Test root endpoint"""
        try:
            response = requests.get(self.base_url, timeout=10)
            success = response.status_code == 200
            self.log_test("Root Endpoint", success, f"Status: {response.status_code}")
            return success
        except Exception as e:
            self.log_test("Root Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_user_registration(self):
        """Test user registration"""
        user_data = {
            "email": f"testuser_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "full_name": "Test User",
            "phone": "1234567890"
        }
        
        result = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if result:
            self.test_user_email = user_data["email"]
            self.test_user_password = user_data["password"]
            return True
        return False

    def test_user_login(self):
        """Test user login"""
        if not hasattr(self, 'test_user_email'):
            self.log_test("User Login", False, "No test user available")
            return False
            
        login_data = {
            "email": self.test_user_email,
            "password": self.test_user_password
        }
        
        result = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if result and 'access_token' in result:
            self.token = result['access_token']
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        admin_data = {
            "email": "admin@shuklasstore.com",
            "password": "admin123"
        }
        
        result = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=admin_data
        )
        
        if result and 'access_token' in result:
            self.admin_token = result['access_token']
            return True
        return False

    def test_get_current_user(self):
        """Test get current user endpoint"""
        if not self.token:
            self.log_test("Get Current User", False, "No user token available")
            return False
            
        headers = {'Authorization': f'Bearer {self.token}'}
        result = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200,
            headers=headers
        )
        return result is not None

    def test_get_products(self):
        """Test get products endpoint"""
        result = self.run_test(
            "Get Products",
            "GET",
            "products",
            200
        )
        
        if result and isinstance(result, list):
            self.products = result
            print(f"   Found {len(result)} products")
            return True
        return False

    def test_create_product(self):
        """Test create product (admin only)"""
        if not self.admin_token:
            self.log_test("Create Product", False, "No admin token available")
            return False
            
        product_data = {
            "name": f"Test Product {datetime.now().strftime('%H%M%S')}",
            "description": "A test product for API testing",
            "price": 29.99,
            "category": "Test Category",
            "stock_quantity": 100,
            "image_urls": ["https://via.placeholder.com/300x200"],
            "tags": ["test", "api"]
        }
        
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        result = self.run_test(
            "Create Product",
            "POST",
            "products",
            200,
            data=product_data,
            headers=headers
        )
        
        if result and 'id' in result:
            self.test_product_id = result['id']
            return True
        return False

    def test_get_single_product(self):
        """Test get single product"""
        if not hasattr(self, 'products') or not self.products:
            self.log_test("Get Single Product", False, "No products available")
            return False
            
        product_id = self.products[0]['id']
        result = self.run_test(
            "Get Single Product",
            "GET",
            f"products/{product_id}",
            200
        )
        return result is not None

    def test_add_to_cart(self):
        """Test add to cart"""
        if not self.token:
            self.log_test("Add to Cart", False, "No user token available")
            return False
            
        if not hasattr(self, 'products') or not self.products:
            self.log_test("Add to Cart", False, "No products available")
            return False
            
        product_id = self.products[0]['id']
        headers = {'Authorization': f'Bearer {self.token}'}
        
        # Using params as per the backend implementation
        try:
            url = f"{self.api_url}/cart/add?product_id={product_id}&quantity=2"
            response = requests.post(url, headers=headers, timeout=10)
            success = response.status_code == 200
            
            details = f"Status: {response.status_code}"
            if not success:
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f" - {response.text[:100]}"
            
            self.log_test("Add to Cart", success, details)
            return success
            
        except Exception as e:
            self.log_test("Add to Cart", False, f"Exception: {str(e)}")
            return False

    def test_get_cart(self):
        """Test get cart"""
        if not self.token:
            self.log_test("Get Cart", False, "No user token available")
            return False
            
        headers = {'Authorization': f'Bearer {self.token}'}
        result = self.run_test(
            "Get Cart",
            "GET",
            "cart",
            200,
            headers=headers
        )
        
        if result:
            self.cart = result
            return True
        return False

    def test_create_order(self):
        """Test create order"""
        if not self.token:
            self.log_test("Create Order", False, "No user token available")
            return False
            
        order_data = {
            "shipping_address": {
                "street": "123 Test Street",
                "city": "Test City",
                "state": "Test State",
                "postal_code": "12345",
                "country": "Test Country"
            }
        }
        
        headers = {'Authorization': f'Bearer {self.token}'}
        result = self.run_test(
            "Create Order",
            "POST",
            "orders",
            200,
            data=order_data,
            headers=headers
        )
        
        if result and 'id' in result:
            self.test_order_id = result['id']
            return True
        return False

    def test_get_user_orders(self):
        """Test get user orders"""
        if not self.token:
            self.log_test("Get User Orders", False, "No user token available")
            return False
            
        headers = {'Authorization': f'Bearer {self.token}'}
        result = self.run_test(
            "Get User Orders",
            "GET",
            "orders",
            200,
            headers=headers
        )
        return result is not None

    def test_admin_get_all_orders(self):
        """Test admin get all orders"""
        if not self.admin_token:
            self.log_test("Admin Get All Orders", False, "No admin token available")
            return False
            
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        result = self.run_test(
            "Admin Get All Orders",
            "GET",
            "admin/orders",
            200,
            headers=headers
        )
        return result is not None

    def test_admin_get_users(self):
        """Test admin get all users"""
        if not self.admin_token:
            self.log_test("Admin Get Users", False, "No admin token available")
            return False
            
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        result = self.run_test(
            "Admin Get Users",
            "GET",
            "admin/users",
            200,
            headers=headers
        )
        return result is not None

    def test_create_coupon(self):
        """Test create coupon (admin only)"""
        if not self.admin_token:
            self.log_test("Create Coupon", False, "No admin token available")
            return False
            
        coupon_data = {
            "code": f"TEST{datetime.now().strftime('%H%M%S')}",
            "discount_type": "percentage",
            "discount_value": 10.0,
            "min_order_amount": 50.0,
            "max_uses": 100,
            "expiry_date": (datetime.now() + timedelta(days=30)).isoformat()
        }
        
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        result = self.run_test(
            "Create Coupon",
            "POST",
            "admin/coupons",
            200,
            data=coupon_data,
            headers=headers
        )
        
        if result and 'id' in result:
            self.test_coupon_code = result['code']
            return True
        return False

    def test_get_coupons(self):
        """Test get all coupons (admin only)"""
        if not self.admin_token:
            self.log_test("Get Coupons", False, "No admin token available")
            return False
            
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        result = self.run_test(
            "Get Coupons",
            "GET",
            "admin/coupons",
            200,
            headers=headers
        )
        return result is not None

    def test_validate_coupon(self):
        """Test validate coupon"""
        if not self.token or not hasattr(self, 'test_coupon_code'):
            self.log_test("Validate Coupon", False, "No token or coupon available")
            return False
            
        headers = {'Authorization': f'Bearer {self.token}'}
        result = self.run_test(
            "Validate Coupon",
            "GET",
            f"coupons/validate/{self.test_coupon_code}?order_amount=100",
            200,
            headers=headers
        )
        return result is not None

    def test_admin_analytics(self):
        """Test admin analytics"""
        if not self.admin_token:
            self.log_test("Admin Analytics", False, "No admin token available")
            return False
            
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        result = self.run_test(
            "Admin Analytics",
            "GET",
            "admin/analytics",
            200,
            headers=headers
        )
        return result is not None

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting E-commerce Backend API Tests")
        print("=" * 50)
        
        # Basic connectivity
        self.test_root_endpoint()
        
        # Authentication tests
        self.test_user_registration()
        self.test_user_login()
        self.test_admin_login()
        self.test_get_current_user()
        
        # Product tests
        self.test_get_products()
        self.test_get_single_product()
        self.test_create_product()
        
        # Cart tests
        self.test_add_to_cart()
        self.test_get_cart()
        
        # Order tests
        self.test_create_order()
        self.test_get_user_orders()
        
        # Admin tests
        self.test_admin_get_all_orders()
        self.test_admin_get_users()
        self.test_admin_analytics()
        
        # Coupon tests
        self.test_create_coupon()
        self.test_get_coupons()
        self.test_validate_coupon()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return 1

def main():
    tester = ECommerceAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())