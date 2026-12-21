# WasteXchange – Industrial Waste & Machinery Marketplace

WasteXchange is a full-stack B2B marketplace application designed to connect **Industries/Sellers**, **Buyers/Recyclers**, and **Administrators**. The platform enables manufacturing facilities to monetize reusable industrial waste, auction idle heavy plant machinery, process escrow-backed orders, and automatically rank buyer matches using a Python Scikit-Learn machine learning service.

---

## 🚀 Key Features

1. **Multi-Role RBAC Authorization**: Role-based access control for Industry Sellers, Recycler Buyers, and System Admins on both Frontend and Backend.
2. **Industrial Waste Listing Management**: Create, edit, delete, and submit waste listings for admin verification with multi-image support and asking prices.
3. **Buyer Marketplace with Map View**: Search by material keyword, filter by category (Metals, HDPE Polymers, Solvents, E-Waste), quantity range, price range, and toggle between grid cards and interactive location maps.
4. **Scikit-Learn AI Buyer Match Service**: Python microservice vectorizing listing waste types, batch volume, and geographic proximity using TF-IDF cosine similarity to generate ranked buyer match percentages (e.g. 94%, 87%).
5. **Machinery Auction Engine**: Real-time machinery bidding system with condition tracking, reserve price floor validation, automatic 5-minute time extension near closing (anti-sniping rule), and live bid history.
6. **Order & Escrow Fulfillment**: Direct purchase and auction winner order tracking with 5-stage status timeline (`Placed` $\rightarrow$ `Verified` $\rightarrow$ `Confirmed` $\rightarrow$ `In Transit` $\rightarrow$ `Completed`) and escrow receipt generation.
7. **Admin Governance & Analytics**: Overview stats cards, user verification & suspension toggles, waste listing moderation queue, auction scheduling, and interactive Recharts charts (user growth line chart, category pie chart, volume bar chart).

---

## 🔑 Demo Test Credentials

You can log in directly using the pre-seeded credentials below or register a new facility:

| Account Type | Role | Email | Password | Organization / Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Unified User (Buy & Sell)** | `user` | `seller@wastexchange.com` | `password123` | Gujarat EcoSynthetics Ltd. |
| **Unified User (Buy & Sell)** | `user` | `buyer@wastexchange.com` | `password123` | GreenTech Recycling Solutions |
| **System Admin** | `admin` | `admin@wastexchange.com` | `admin123` | ResourceX Governance Authority |

> **Note**: ResourceX features unified user authentication. Every regular user (`role: "user"`) can simultaneously create listings, sell waste, browse marketplace materials, and procure waste batches using the same account.

---

## 🔄 Database Migration

To safely migrate legacy Buyer and Seller records to the unified `user` role:
```bash
cd backend
npm run migrate
```
The migration script automatically creates a dated JSON backup in `backend/database/backups/`, converts all legacy regular users to `user`, and preserves admin accounts, waste listings, orders, and transactions.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS v3, React Router v6, Axios, Recharts, Lucide Icons.
- **Backend**: Node.js + Express.js, Mongoose ODM, JWT Authentication, BCrypt, Morgan, CORS.
- **Database**: MongoDB Atlas via Mongoose. A cluster connection string is required; the API does not fall back to an in-memory store.
- **AI Service**: Python 3.12, FastAPI, Scikit-Learn (TF-IDF vectorizer + Cosine Similarity), Uvicorn.

---

## 📂 Project Structure

```
wastexchange/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Express route controllers
│   ├── middleware/      # JWT protection & role authorization
│   ├── models/          # Mongoose models (User, WasteListing, Auction, Bid, Order, etc.)
│   ├── routes/          # REST API endpoints
│   ├── utils/           # MongoDB seed data
│   ├── server.js        # Server entrypoint
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Sidebar, Footer, StatusBadge, MapViewer
│   │   ├── context/     # AuthContext for JWT state
│   │   ├── pages/       # Public, Buyer, Industry & Admin page views
│   │   ├── services/    # Axios client
│   │   ├── App.jsx      # React router configuration
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
├── ai-service/
│   ├── main.py          # Python FastAPI Scikit-Learn matching engine
│   └── requirements.txt
└── README.md
```

---

## 🚦 How to Run Locally

### 1. Run Backend Server (Port 5000)
```bash
cd backend
npm install
npm run dev
```
*Set `MONGO_URI` (or `MONGODB_URI`) in `backend/.env` to your MongoDB Atlas connection string before starting. The API exits if the cluster cannot be reached.*

### 2. Run Frontend Web App (Port 3000)
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) or [https://resourcex.freedev.app](https://resourcex.freedev.app) in your browser.

### 3. Run Python AI Recommendation Service (Port 8000)
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```
Or with Uvicorn directly:
```bash
uvicorn main:app --port 8000 --reload
```

---

## 🌐 API Endpoint Reference

### Auth (`/api/auth`)
- `POST /api/auth/register` - Register Industry or Buyer account
- `POST /api/auth/login` - Authenticate & receive JWT token
- `GET /api/auth/me` - Fetch authenticated user profile

### Marketplace & Waste Listings (`/api/marketplace` & `/api/listings`)
- `GET /api/marketplace` - Search & filter listings (`wasteType`, `minPrice`, `maxPrice`, `location`, `search`, `sortBy`)
- `GET /api/marketplace/:id` - Fetch detailed waste listing
- `GET /api/listings/my` - Fetch seller's waste listings
- `POST /api/listings` - Create new waste listing (Industry)
- `PUT /api/listings/:id` - Update waste listing (Industry)
- `DELETE /api/listings/:id` - Remove listing

### Machinery Auctions & Bidding (`/api/auctions`)
- `GET /api/auctions` - List active & scheduled machinery auctions
- `GET /api/auctions/:id` - Fetch auction details & live bid history
- `POST /api/auctions` - Create machinery auction (Industry)
- `POST /api/auctions/:id/bid` - Submit bid with validation rules (Buyer)

### Orders & Escrow (`/api/orders`)
- `GET /api/orders` - Fetch purchase/sales orders
- `POST /api/orders/direct-purchase` - Create direct waste purchase order
- `PUT /api/orders/:id/status` - Update order timeline status

### Recommendations & Admin (`/api/recommendations` & `/api/admin`)
- `GET /api/recommendations/:listingId` - Fetch Scikit-Learn ranked buyer recommendations
- `GET /api/admin/overview` - Platform Overview statistics
- `GET /api/admin/users` & `PUT /api/admin/users/:id` - User verification & suspension
- `GET /api/admin/analytics` - Chart datasets for growth & category breakdown

---

## 🚢 Production Deployment Instructions

1. **Frontend**: Build production bundle with `cd frontend && npm run build` and deploy static assets to Vercel, Netlify, or AWS CloudFront.
2. **Backend**: Host Node.js server on Render, Railway, or AWS EC2 with MongoDB Atlas connection string set as `MONGO_URI`.
3. **AI Service**: Deploy Python FastAPI microservice on Railway or AWS App Runner.
