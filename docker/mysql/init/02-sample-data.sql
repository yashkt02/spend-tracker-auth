-- Sample data for spend_tracker database (Auth Service)
USE spend_tracker;

-- Create users table if not exists
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample users
INSERT INTO users (username, email, password, first_name, last_name) VALUES
('john_doe', 'john@example.com', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy7MSAI', 'John', 'Doe'),
('jane_smith', 'jane@example.com', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy7MSAI', 'Jane', 'Smith'),
('bob_wilson', 'bob@example.com', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy7MSAI', 'Bob', 'Wilson'),
('alice_johnson', 'alice@example.com', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy7MSAI', 'Alice', 'Johnson'),
('charlie_brown', 'charlie@example.com', '$2a$10$slYQmyNdGzin7olVN3p5Be7DlH.PKZbv5H8KnzzVgXXbVxzy7MSAI', 'Charlie', 'Brown');

-- Sample data for userservice database (User Service)
USE userservice;

CREATE TABLE IF NOT EXISTS user_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    phone_number VARCHAR(20),
    address VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100),
    avatar_url VARCHAR(500),
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO user_profiles (user_id, phone_number, address, city, state, zip_code, country, bio) VALUES
(1, '+1-555-0101', '123 Main St', 'New York', 'NY', '10001', 'USA', 'Software Engineer'),
(2, '+1-555-0102', '456 Oak Ave', 'Los Angeles', 'CA', '90001', 'USA', 'Product Manager'),
(3, '+1-555-0103', '789 Pine Rd', 'Chicago', 'IL', '60601', 'USA', 'Data Analyst'),
(4, '+1-555-0104', '321 Elm St', 'Houston', 'TX', '77001', 'USA', 'UX Designer'),
(5, '+1-555-0105', '654 Maple Dr', 'Phoenix', 'AZ', '85001', 'USA', 'DevOps Engineer');

-- Sample data for expense_service database (Expense Service)
USE expense_service;

CREATE TABLE IF NOT EXISTS expenses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category VARCHAR(100) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description VARCHAR(255),
    expense_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample expenses
INSERT INTO expenses (user_id, category, amount, description, expense_date) VALUES
(1, 'Food', 45.50, 'Lunch at restaurant', '2026-06-01'),
(1, 'Transportation', 25.00, 'Taxi ride', '2026-06-02'),
(1, 'Entertainment', 15.99, 'Movie ticket', '2026-06-03'),
(2, 'Groceries', 120.00, 'Weekly grocery shopping', '2026-06-01'),
(2, 'Utilities', 85.50, 'Electricity bill', '2026-06-04'),
(2, 'Food', 32.00, 'Dinner delivery', '2026-06-05'),
(3, 'Fitness', 50.00, 'Gym membership', '2026-06-01'),
(3, 'Books', 24.99, 'Programming books', '2026-06-02'),
(3, 'Clothing', 89.99, 'New shoes', '2026-06-03'),
(4, 'Travel', 200.00, 'Hotel booking', '2026-06-01'),
(4, 'Food', 65.00, 'Restaurant dinner', '2026-06-04'),
(5, 'Healthcare', 150.00, 'Doctor visit', '2026-06-02'),
(5, 'Software', 99.99, 'Annual subscription', '2026-06-03'),
(5, 'Groceries', 95.00, 'Weekly shopping', '2026-06-05');

CREATE TABLE IF NOT EXISTS expense_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description VARCHAR(255),
    color VARCHAR(20),
    icon VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO expense_categories (name, description, color, icon) VALUES
('Food', 'Food and dining expenses', '#FF6B6B', 'utensils'),
('Transportation', 'Travel and transportation', '#4ECDC4', 'car'),
('Entertainment', 'Entertainment and recreation', '#FFE66D', 'smile'),
('Groceries', 'Grocery shopping', '#95E1D3', 'shopping-cart'),
('Utilities', 'Bills and utilities', '#F38181', 'lightbulb'),
('Fitness', 'Fitness and health', '#AA96DA', 'heart'),
('Books', 'Books and reading', '#FCBAD3', 'book'),
('Clothing', 'Clothing and fashion', '#A8D8EA', 'shirt'),
('Travel', 'Travel and accommodation', '#AA96DA', 'plane'),
('Healthcare', 'Medical expenses', '#F38181', 'pills'),
('Software', 'Software subscriptions', '#4ECDC4', 'code'),
('Other', 'Miscellaneous expenses', '#C7CEEA', 'inbox');
