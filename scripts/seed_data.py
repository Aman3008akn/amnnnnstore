#!/usr/bin/env python3
"""
Seed script to populate Shukla's Store with initial data
"""
import asyncio
import os
import sys
from datetime import datetime, timezone

# Add backend to path
sys.path.append('/app/backend')

from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
import uuid
from passlib.context import CryptContext

# Load environment
ROOT_DIR = Path('/app/backend')
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_admin_user():
    """Create admin user"""
    print("Creating admin user...")
    
    # Check if admin already exists
    existing_admin = await db.users.find_one({"email": "admin@shuklasstore.com"})
    if existing_admin:
        print("Admin user already exists!")
        return existing_admin["id"]
    
    admin_data = {
        "id": str(uuid.uuid4()),
        "email": "admin@shuklasstore.com",
        "full_name": "Store Admin",
        "phone": "+1-555-0100",
        "role": "admin",
        "hashed_password": pwd_context.hash("admin123"[:72]),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "is_active": True
    }
    
    await db.users.insert_one(admin_data)
    print(f"Admin user created: {admin_data['email']} / password: admin123")
    return admin_data["id"]

async def create_sample_products():
    """Create sample products"""
    print("Creating sample products...")
    
    # Check if products already exist
    existing_count = await db.products.count_documents({})
    if existing_count > 0:
        print(f"Found {existing_count} existing products. Skipping product creation.")
        return
    
    sample_products = [
        {
            "id": str(uuid.uuid4()),
            "name": "Premium Wireless Headphones",
            "description": "High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
            "price": 299.99,
            "category": "Electronics",
            "stock_quantity": 50,
            "image_urls": [
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500&h=400&fit=crop"
            ],
            "tags": ["wireless", "headphones", "premium", "noise-cancelling"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Smart Fitness Watch",
            "description": "Advanced fitness tracking with heart rate monitor, GPS, and smartphone connectivity. Track your health goals effortlessly.",
            "price": 199.99,
            "category": "Electronics",
            "stock_quantity": 35,
            "image_urls": [
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=500&h=400&fit=crop"
            ],
            "tags": ["fitness", "smartwatch", "health", "gps"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Organic Cotton T-Shirt",
            "description": "Comfortable and sustainable organic cotton t-shirt. Available in multiple colors and sizes. Perfect for everyday wear.",
            "price": 29.99,
            "category": "Clothing",
            "stock_quantity": 100,
            "image_urls": [
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=500&h=400&fit=crop"
            ],
            "tags": ["organic", "cotton", "sustainable", "casual"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Professional Camera Lens",
            "description": "High-performance 50mm f/1.8 lens for professional photography. Sharp images with beautiful bokeh effect.",
            "price": 399.99,
            "category": "Photography",
            "stock_quantity": 15,
            "image_urls": [
                "https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&h=400&fit=crop"
            ],
            "tags": ["camera", "lens", "professional", "photography"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Minimalist Desk Lamp",
            "description": "Modern LED desk lamp with adjustable brightness and color temperature. Perfect for home office or study space.",
            "price": 79.99,
            "category": "Home & Office",
            "stock_quantity": 25,
            "image_urls": [
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&h=400&fit=crop"
            ],
            "tags": ["lamp", "led", "office", "minimalist"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Artisan Coffee Beans",
            "description": "Premium single-origin coffee beans, medium roast. Ethically sourced with rich flavor notes of chocolate and caramel.",
            "price": 24.99,
            "category": "Food & Beverages",
            "stock_quantity": 75,
            "image_urls": [
                "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=500&h=400&fit=crop"
            ],
            "tags": ["coffee", "organic", "artisan", "medium-roast"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Yoga Mat Pro",
            "description": "Premium non-slip yoga mat with extra cushioning. Perfect for all types of yoga practice and exercise routines.",
            "price": 49.99,
            "category": "Sports & Fitness",
            "stock_quantity": 40,
            "image_urls": [
                "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1506629905607-0b1eb247e5b6?w=500&h=400&fit=crop"
            ],
            "tags": ["yoga", "fitness", "mat", "exercise"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Bluetooth Speaker",
            "description": "Portable Bluetooth speaker with 360-degree sound and 12-hour battery life. Waterproof design for outdoor adventures.",
            "price": 89.99,
            "category": "Electronics",
            "stock_quantity": 60,
            "image_urls": [
                "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=400&fit=crop",
                "https://images.unsplash.com/photo-1589003077984-894e133dabab?w=500&h=400&fit=crop"
            ],
            "tags": ["bluetooth", "speaker", "portable", "waterproof"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        }
    ]
    
    await db.products.insert_many(sample_products)
    print(f"Created {len(sample_products)} sample products")

async def create_sample_coupons():
    """Create sample coupons"""
    print("Creating sample coupons...")
    
    # Check if coupons already exist
    existing_count = await db.coupons.count_documents({})
    if existing_count > 0:
        print(f"Found {existing_count} existing coupons. Skipping coupon creation.")
        return
    
    sample_coupons = [
        {
            "id": str(uuid.uuid4()),
            "code": "WELCOME10",
            "discount_type": "percentage",
            "discount_value": 10.0,
            "min_order_amount": 50.0,
            "max_uses": 100,
            "used_count": 0,
            "expiry_date": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "code": "SAVE25",
            "discount_type": "fixed",
            "discount_value": 25.0,
            "min_order_amount": 100.0,
            "max_uses": 50,
            "used_count": 0,
            "expiry_date": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        },
        {
            "id": str(uuid.uuid4()),
            "code": "FREESHIP",
            "discount_type": "fixed",
            "discount_value": 9.99,
            "min_order_amount": 0.0,
            "max_uses": None,
            "used_count": 0,
            "expiry_date": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True
        }
    ]
    
    await db.coupons.insert_many(sample_coupons)
    print(f"Created {len(sample_coupons)} sample coupons")

async def main():
    """Main function"""
    print("🌱 Seeding Shukla's Store with initial data...")
    print("=" * 50)
    
    try:
        admin_id = await create_admin_user()
        await create_sample_products()
        await create_sample_coupons()
        
        print("=" * 50)
        print("✅ Database seeding completed successfully!")
        print("\n📋 Summary:")
        print(f"👤 Admin user: admin@shuklasstore.com / admin123")
        print(f"📦 Products created: 8 sample products")
        print(f"🏷️  Coupons created: WELCOME10, SAVE25, FREESHIP")
        print("\nYou can now:")
        print("- Login as admin to manage the store")
        print("- Browse products as a customer")
        print("- Test the complete e-commerce flow")
        
    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(main())