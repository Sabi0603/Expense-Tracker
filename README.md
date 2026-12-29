# Expense Tracker

A minimal, responsive MERN stack demo application for tracking personal income and expenses with authentication, interactive charts, and light/dark themes.

## Technology Stack

**Frontend**
- React + Vite
- Tailwind CSS (v4)
- React Router DOM
- Axios
- Recharts
- Lucide React

**Backend**
- Node.js & Express.js (v5)
- MongoDB & Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs`
- `dotenv` & `cors`

## Main Features

- **Authentication**: Register, login, session persistence across page refreshes, protected routes, and logout using JWT.
- **Dashboard**: Current month summary cards (Total Balance, Total Income, Total Expenses) with all-time totals, monthly income vs. expenses bar chart, expense category pie/donut chart, and the latest five transactions.
- **Transactions**: Add, edit, and delete transactions with predefined income/expense categories, search by title/category/description, and type filtering.
- **Profile**: View authenticated user details, toggle theme preferences, and log out.
- **Themes**: Light and dark mode persisted via `localStorage`.
- **Responsive UI**: Works on desktop and mobile with a collapsible sidebar drawer.

## Project Structure

```text
Expense Tracker/
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Sidebar.jsx
│       │   ├── SummaryCard.jsx
│       │   ├── ThemeToggle.jsx
│       │   ├── TransactionForm.jsx
│       │   └── TransactionList.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ThemeContext.jsx
│       ├── pages/
│       │   ├── AddTransaction.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Login.jsx
│       │   ├── Profile.jsx
│       │   ├── Register.jsx
│       │   └── Transactions.jsx
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/
    │   └── db.js
    ├── middleware/
    │   └── auth.js
    ├── models/
    │   ├── Transaction.js
    │   └── User.js
    └── routes/
        ├── auth.js
        ├── dashboard.js
        └── transactions.js
```

## Installation

Install dependencies for both the backend and frontend:

```powershell
cd server
npm install

cd ..\client
npm install
```

## Environment Configuration

Copy the example environment files and configure your values (`.env` files are ignored by Git):

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

**`server/.env`**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/expense-tracker
JWT_SECRET=replace_with_a_long_random_secret
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

Make sure MongoDB is running, then start the backend and frontend in separate terminals:

**Backend (Terminal 1):**
```powershell
cd server
npm run dev
```
Runs at `http://localhost:5000` (health check: `GET /api/health`).

**Frontend (Terminal 2):**
```powershell
cd client
npm run dev
```
Runs at `http://localhost:5173`.

**Production build (frontend):**
```powershell
npm --prefix client run build
```

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `POST` | `/api/transactions` | Bearer JWT | Create a transaction |
| `GET` | `/api/transactions` | Bearer JWT | List user's transactions |
| `PUT` | `/api/transactions/:id` | Bearer JWT | Update a transaction |
| `DELETE` | `/api/transactions/:id` | Bearer JWT | Delete a transaction |
| `GET` | `/api/dashboard` | Bearer JWT | Get monthly summary, all-time totals, chart series, and latest 5 transactions |
