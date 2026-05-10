# 🍕 PizzaCraft

![PizzaCraft Hero](https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop)

**PizzaCraft** is an industry-grade, full-stack MERN (MongoDB, Express, React, Node.js) application designed to provide a premium pizza ordering experience. It features an interactive custom pizza builder, secure role-based authentication, real-time order tracking via Socket.IO, and a comprehensive Admin Dashboard with automated inventory alerts.

---

## ✨ Features

### 👤 User Experience
- **Advanced Authentication:** Secure JWT-based login, registration, email verification, and password reset functionalities.
- **Interactive Pizza Builder:** Build your masterpiece step-by-step (Base, Sauce, Cheese, Veggies, Meats) with live dynamic pricing.
- **Real-Time Order Tracking:** Watch your pizza transition from *"In Kitchen"* to *"Delivered"* live without refreshing the page (Powered by Socket.IO).
- **Secure Payments:** Integrated with Razorpay for seamless and secure checkout experiences.

### 🛡️ Admin Experience
- **Role-Based Access Control:** Dedicated, protected routes strictly reserved for administrators.
- **Comprehensive Dashboard:** View KPIs including Total Revenue, Total Orders, Order Status Breakdown, and Low Stock Alerts.
- **Inventory Management:** Full CRUD capabilities for ingredients. Includes quick stock adjustments (+10, -10), minimum threshold alerts, and availability toggling.
- **Order Management:** Update order statuses seamlessly. Updates are instantly broadcasted to the respective users via WebSockets.
- **Automated Alerts:** A background cron job checks inventory every 30 minutes and dispatches low-stock email warnings via the Resend API.

---

## 🛠️ Tech Stack

**Frontend**
- React 18 (Vite)
- Redux Toolkit (State Management)
- Tailwind CSS v4 & Framer Motion (Styling & Animations)
- Socket.IO Client (Real-time events)
- Axios (API Client)
- React Router DOM

**Backend**
- Node.js & Express.js
- MongoDB & Mongoose (Database & ODM)
- Socket.IO (WebSocket Server)
- JSONWebToken & bcryptjs (Auth & Security)
- Razorpay (Payment Gateway)
- Resend (Transactional Emails)
- Node-cron (Background Task Scheduling)

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Cluster (e.g., MongoDB Atlas)
- Razorpay Account (Test Keys)
- Resend Account (API Key)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/pizzacraft.git
cd pizzacraft
```

### 2. Environment Variables
Create a `.env` file in the `backend/` directory and configure the following variables:

```env
# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/pizzaapp

# Authentication
JWT_SECRET=YourSuperSecretKeyGoesHere

# Payments (Razorpay)
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_SECRET=your_razorpay_test_secret

# Emails (Resend API)
RESEND_API_KEY=your_resend_api_key

# Admin Configuration
ADMIN_EMAIL=admin@yourdomain.com
```

### 3. Install Dependencies
You will need to install dependencies for both the frontend and backend.

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 4. Running the Application
The application uses two separate development servers.

**Start the Backend Server (Terminal 1):**
```bash
cd backend
npm run dev
```

**Start the Frontend Server (Terminal 2):**
```bash
cd frontend
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## 🔐 Default Admin Account
Upon starting the backend server, the application automatically seeds the database with a master admin account using the email specified in `ADMIN_EMAIL`.

- **Email:** `mohanrajmcse2024@gmail.com` (or your configured `.env` email)
- **Password:** `Admin@123`

---

## 📁 Project Structure

```text
pizzacraft/
├── backend/
│   ├── config/          # Database & third-party configs
│   ├── controllers/     # Route logic (auth, inventory, orders, payment)
│   ├── middleware/      # Auth protect, rate limiter, error handling
│   ├── models/          # Mongoose Schemas (User, Pizza, Cart, Order, Inventory)
│   ├── routes/          # Express API routes
│   ├── socket/          # Socket.IO configuration & event handlers
│   ├── utils/           # Resend email templates, Cron jobs, Seeders
│   └── server.js        # Backend entry point
│
└── frontend/
    ├── src/
    │   ├── api/         # Axios instance setup
    │   ├── components/  # Reusable UI components & ProtectedRoutes
    │   ├── pages/       # Application views (Auth, User Dashboard, Admin Dashboard)
    │   ├── redux/       # Redux slices (auth, cart, inventory, order, pizza)
    │   ├── socket.js    # Socket.IO client initialization
    │   └── App.jsx      # Frontend routing
    ├── index.html
    └── tailwind.css     # Global styles & Tailwind directives
```

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](#) if you want to contribute.

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
