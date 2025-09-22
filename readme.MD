# 💳 Wallet SQL API (Node.js + Express + Passport + MySQL)

A simple wallet system built with **Node.js, Express, Passport.js, JWT, bcrypt, and MySQL** using raw SQL queries (via `mysql2`).  
Supports **user registration, login, funding wallet, withdrawing funds, and viewing transaction history**.  

---

## 🚀 Features
- 🔐 User authentication (JWT + Passport.js)
- 🛡️ Secure password hashing with bcrypt
- 💰 Wallet system with balance tracking
- ➕ Fund wallet (credit transactions)
- ➖ Withdraw wallet (debit transactions)
- 📜 Transaction history (paginated)
- ✅ Input validation & sufficient balance checks
- 🗄️ MySQL used with **raw SQL queries** (no ORM)

---

## 📂 Project Structure

wallet-sql/
├─ config/
│ ├─ db.js # MySQL connection pool
│ └─ passport.js # Passport strategies (Local + JWT)
├─ routes/
│ ├─ auth.js # Register & Login
│ ├─ wallet.js # Balance, Fund, Withdraw
│ └─ transactions.js# Transaction history
├─ .env # Environment variables
├─ server.js # Entry point
├─ package.json
└─ README.md

yaml


---

## ⚙️ Setup & Installation

### 1️⃣ Clone project & install dependencies
```bash
git clone https://github.com/your-username/wallet-sql.git
cd wallet-sql
npm install
2️⃣ Configure environment
Create a .env file:

env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=wallet_app_sql
DB_USER=root
DB_PASS=your_password_here
JWT_SECRET=super_secret_key
SALT_ROUNDS=10
3️⃣ Setup MySQL database
Run this SQL script:

sql

CREATE DATABASE wallet_app_sql CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE wallet_app_sql;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  wallet_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('credit','debit') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  description VARCHAR(255),
  date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  balance_after DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
4️⃣ Run server
bash

npm run dev   # if nodemon is installed
# or
node server.js
Server should start at:
👉 http://localhost:5000

🔑 API Endpoints
Auth
POST /api/auth/register → Register new user

POST /api/auth/login → Login user (returns JWT)

Wallet
GET /api/wallet/balance → Get wallet balance

POST /api/wallet/fund → Fund wallet

json
{ "amount": 100.50, "description": "Top-up" }
POST /api/wallet/withdraw → Withdraw funds

json
{ "amount": 40.00, "description": "Cashout" }
Transactions
GET /api/transactions/history?page=1&limit=20 → List user transactions (paginated)

Passwords are hashed with bcrypt before storing

Minimum password length: 6

Email must be unique

Withdrawal checks balance before processing

All wallet updates use transactions + row locking to prevent race conditions


