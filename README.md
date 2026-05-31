# Sales Record Management System (SRMS)

A full-stack web application for managing customers, products, and sales records with reporting capabilities.

## Project Structure

```
srms/
├── backend-project/     # Node.js + Express + MySQL API
├── frontend-project/    # React.js + Tailwind CSS UI
└── docs/
    └── ERD.md           # Entity Relationship Diagram
```

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React.js, Vite, Tailwind CSS, Axios |
| Backend  | Node.js, Express.js                 |
| Database | MySQL (database name: **SRMS**)       |

## Entity Relationship Diagram

See [docs/ERD.md](docs/ERD.md) for the full ERD with primary keys, foreign keys, and relationship diagrams.

**Relationships:**
- **Customer (1) → (N) Sale** — `Sale.customerNumber` FK → `Customer.customerNumber`
- **Product (1) → (N) Sale** — `Sale.productCode` FK → `Product.productCode`

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MySQL](https://www.mysql.com/) Server 8.0+

## Database Setup

1. Start MySQL and create the database:

```bash
mysql -u root -p < backend-project/database/schema.sql
```

2. Copy the environment file and set your MySQL credentials:

```bash
cd backend-project
copy .env.example .env
```

Edit `.env`:

```
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=SRMS
```

## Running the Application

### Backend (Terminal 1)

```bash
cd backend-project
npm install
npm start
```

API runs at `http://localhost:5001`

### Frontend (Terminal 2)

```bash
cd frontend-project
npm install
npm run dev
```

App runs at `http://localhost:3000`

## Application Features

### Menu Pages
- **Customer** — Add, edit, delete, and list customers
- **Product** — Manage product catalog, pricing, and quantity sold
- **Sales** — Record sales linked to customers and products
- **Reports** — Dashboard summary, sales by date range, top products, customer purchase history
- **Logout** — End session and return to login

### API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | `/api/customers`            | List all customers       |
| POST   | `/api/customers`            | Create customer          |
| PUT    | `/api/customers/:id`        | Update customer          |
| DELETE | `/api/customers/:id`        | Delete customer          |
| GET    | `/api/products`             | List all products        |
| POST   | `/api/products`             | Create product           |
| PUT    | `/api/products/:code`       | Update product           |
| DELETE | `/api/products/:code`       | Delete product           |
| GET    | `/api/sales`                | List all sales           |
| POST   | `/api/sales`                | Create sale              |
| PUT    | `/api/sales/:invoice`       | Update sale              |
| DELETE | `/api/sales/:invoice`       | Delete sale              |
| GET    | `/api/reports/summary`      | Dashboard summary        |
| GET    | `/api/reports/sales`        | Sales report (date filter) |
| GET    | `/api/reports/top-products` | Top selling products     |
| GET    | `/api/reports/customer-sales` | Customer purchase summary |

## UI Design

- Built with **Tailwind CSS** for a clean, responsive layout
- Mobile-friendly navigation and tables
- Forms for data entry on Customer, Product, and Sales pages

## Login

The login page accepts any non-empty username and password (demo authentication). Use it to access the dashboard.
