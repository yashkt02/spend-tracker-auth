#!/usr/bin/env python3
"""
Sample Data Generator for Spend Tracker
Generates realistic sample data for testing and deployment
"""

import requests
import json
import random
from datetime import datetime, timedelta
from typing import Dict, List
import sys

# Configuration
BASE_URL = "http://localhost:8080"
AUTH_SERVICE_URL = "http://localhost:8080"
USER_SERVICE_URL = "http://localhost:9810"
EXPENSE_SERVICE_URL = "http://localhost:9820"

# Sample data
FIRST_NAMES = ["John", "Jane", "Bob", "Alice", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry"]
LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"]
CITIES = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose"]
STATES = ["NY", "CA", "IL", "TX", "AZ", "PA", "TX", "CA", "TX", "CA"]

EXPENSE_CATEGORIES = ["Food", "Transportation", "Entertainment", "Groceries", "Utilities", "Fitness", "Books", "Clothing", "Travel", "Healthcare", "Software"]

EXPENSE_DESCRIPTIONS = {
    "Food": ["Lunch", "Dinner", "Coffee", "Snacks", "Food delivery"],
    "Transportation": ["Taxi", "Bus fare", "Parking", "Gas", "Car maintenance"],
    "Entertainment": ["Movie", "Concert", "Game", "Streaming service", "Amusement park"],
    "Groceries": ["Weekly shopping", "Farmers market", "Grocery store", "Bulk items"],
    "Utilities": ["Electric bill", "Water bill", "Internet", "Phone bill", "Gas bill"],
    "Fitness": ["Gym membership", "Personal trainer", "Yoga class", "Sports equipment"],
    "Books": ["Textbook", "Novel", "E-book", "Magazine subscription"],
    "Clothing": ["Shoes", "Jeans", "T-shirt", "Jacket", "Accessories"],
    "Travel": ["Hotel", "Flight", "Train ticket", "Vacation rental"],
    "Healthcare": ["Doctor visit", "Medicine", "Dental checkup", "Eye exam"],
    "Software": ["App subscription", "SaaS tool", "Cloud storage", "Development tool"]
}

class DataGenerator:
    def __init__(self):
        self.auth_token = None
        self.users = []
        
    def generate_email(self, first_name: str, last_name: str, index: int) -> str:
        """Generate unique email"""
        return f"{first_name.lower()}.{last_name.lower()}{index}@example.com"
    
    def generate_phone(self) -> str:
        """Generate random phone number"""
        return f"+1-555-{random.randint(100, 9999):04d}"
    
    def generate_address(self) -> tuple:
        """Generate random address"""
        street_num = random.randint(1, 999)
        street_names = ["Main St", "Oak Ave", "Pine Rd", "Elm St", "Maple Dr", "Birch Ln", "Cedar Way", "Park Blvd"]
        city_idx = random.randint(0, len(CITIES) - 1)
        return f"{street_num} {random.choice(street_names)}", CITIES[city_idx], STATES[city_idx]
    
    def generate_users(self, count: int = 10) -> List[Dict]:
        """Generate sample users"""
        users = []
        for i in range(count):
            first_name = random.choice(FIRST_NAMES)
            last_name = random.choice(LAST_NAMES)
            users.append({
                "username": f"{first_name.lower()}_{last_name.lower()}{i}",
                "email": self.generate_email(first_name, last_name, i),
                "password": "Test@123456",
                "first_name": first_name,
                "last_name": last_name
            })
        return users
    
    def generate_expenses(self, user_count: int = 10, expenses_per_user: int = 15) -> List[Dict]:
        """Generate sample expenses"""
        expenses = []
        base_date = datetime.now() - timedelta(days=90)
        
        for user_id in range(1, user_count + 1):
            for _ in range(expenses_per_user):
                category = random.choice(EXPENSE_CATEGORIES)
                amount = round(random.uniform(5, 500), 2)
                days_ago = random.randint(0, 90)
                expense_date = (base_date + timedelta(days=days_ago)).strftime("%Y-%m-%d")
                
                expenses.append({
                    "user_id": user_id,
                    "category": category,
                    "amount": amount,
                    "description": random.choice(EXPENSE_DESCRIPTIONS.get(category, ["Expense"])),
                    "expense_date": expense_date
                })
        
        return expenses
    
    def test_connectivity(self) -> bool:
        """Test if services are reachable"""
        services = {
            "Auth Service": f"{AUTH_SERVICE_URL}/health",
            "Expense Service": f"{EXPENSE_SERVICE_URL}/health"
        }
        
        print("Testing service connectivity...")
        all_healthy = True
        
        for service_name, url in services.items():
            try:
                response = requests.get(url, timeout=5)
                if response.status_code == 200:
                    print(f"✓ {service_name} is reachable")
                else:
                    print(f"✗ {service_name} returned status {response.status_code}")
                    all_healthy = False
            except Exception as e:
                print(f"✗ {service_name} is not reachable: {str(e)}")
                all_healthy = False
        
        return all_healthy
    
    def display_sample_data(self):
        """Display sample data in JSON format"""
        print("\n" + "="*60)
        print("SAMPLE DATA GENERATED")
        print("="*60)
        
        users = self.generate_users(5)
        print("\nSample Users:")
        print(json.dumps(users, indent=2))
        
        expenses = self.generate_expenses(5, 3)
        print("\nSample Expenses (first 5):")
        print(json.dumps(expenses[:5], indent=2))
        
        print(f"\nTotal: {len(users)} users, {len(expenses)} expenses")
        print("="*60 + "\n")

def main():
    print("\n" + "="*60)
    print("SPEND TRACKER - SAMPLE DATA GENERATOR")
    print("="*60 + "\n")
    
    generator = DataGenerator()
    
    # Display sample data
    generator.display_sample_data()
    
    # Test connectivity
    print("Note: For full deployment, ensure all services are running.")
    print("The SQL sample data has been created in docker/mysql/init/02-sample-data.sql")
    print("It will be automatically loaded when Docker containers start.\n")
    
    generator.test_connectivity()

if __name__ == "__main__":
    main()
