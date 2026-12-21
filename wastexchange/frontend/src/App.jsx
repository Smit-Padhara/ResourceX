import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import LandingPage from './pages/Public/LandingPage';
import LoginPage from './pages/Public/LoginPage';
import RegisterPage from './pages/Public/RegisterPage';
import ForgotPasswordPage from './pages/Public/ForgotPasswordPage';
import ResetPasswordPage from './pages/Public/ResetPasswordPage';
import TermsPage from './pages/Public/TermsPage';

// Unified User Dashboard
import UserDashboard from './pages/User/UserDashboard';

// Shared Marketplace & Auctions
import MarketplacePage from './pages/Buyer/MarketplacePage';
import MarketplaceDetailPage from './pages/Buyer/MarketplaceDetailPage';
import AuctionsPage from './pages/Buyer/AuctionsPage';
import AuctionDetailPage from './pages/Buyer/AuctionDetailPage';

// Buying & Procurement Pages
import BuyerOrdersPage from './pages/Buyer/BuyerOrdersPage';
import BuyerTransactionsPage from './pages/Buyer/BuyerTransactionsPage';
import BuyerProfilePage from './pages/Buyer/BuyerProfilePage';

// Selling & Listings Pages
import IndustryListingsPage from './pages/Industry/IndustryListingsPage';
import CreateListingPage from './pages/Industry/CreateListingPage';
import EditListingPage from './pages/Industry/EditListingPage';
import IndustryAuctionsPage from './pages/Industry/IndustryAuctionsPage';
import CreateAuctionPage from './pages/Industry/CreateAuctionPage';
import IndustryOrdersPage from './pages/Industry/IndustryOrdersPage';
import IndustryRecommendationsPage from './pages/Industry/IndustryRecommendationsPage';
import IndustryProfilePage from './pages/Industry/IndustryProfilePage';

// Admin Governance Pages
import AdminLoginPage from './pages/Admin/AdminLoginPage';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminUsersPage from './pages/Admin/AdminUsersPage';
import AdminListingsPage from './pages/Admin/AdminListingsPage';
import AdminAuctionsPage from './pages/Admin/AdminAuctionsPage';
import AdminTransactionsPage from './pages/Admin/AdminTransactionsPage';
import AdminAnalyticsPage from './pages/Admin/AdminAnalyticsPage';
import AdminComplaintsPage from './pages/Admin/AdminComplaintsPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">
          <Navbar />
          
          <div className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Shared Marketplace & Auction Routes */}
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/marketplace/:id" element={<MarketplaceDetailPage />} />
              <Route path="/auctions" element={<AuctionsPage />} />
              <Route path="/auctions/:id" element={<AuctionDetailPage />} />

              {/* Unified User Dashboard Routes */}
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/user/dashboard" element={<UserDashboard />} />
              <Route path="/buyer/dashboard" element={<UserDashboard initialTab="buying" />} />
              <Route path="/industry/dashboard" element={<UserDashboard initialTab="selling" />} />

              {/* User Buying & Procurement Activity */}
              <Route path="/buyer/orders" element={<BuyerOrdersPage />} />
              <Route path="/buyer/transactions" element={<BuyerTransactionsPage />} />
              <Route path="/buyer/profile" element={<BuyerProfilePage />} />

              {/* User Selling & Listings Activity */}
              <Route path="/industry/listings" element={<IndustryListingsPage />} />
              <Route path="/industry/listings/create" element={<CreateListingPage />} />
              <Route path="/industry/listings/:id/edit" element={<EditListingPage />} />
              <Route path="/industry/auctions" element={<IndustryAuctionsPage />} />
              <Route path="/industry/auctions/create" element={<CreateAuctionPage />} />
              <Route path="/industry/auctions/:id" element={<AuctionDetailPage />} />
              <Route path="/industry/orders" element={<IndustryOrdersPage />} />
              <Route path="/industry/recommendations" element={<IndustryRecommendationsPage />} />
              <Route path="/industry/profile" element={<IndustryProfilePage />} />

              {/* Admin Governance Routes */}
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/listings" element={<AdminListingsPage />} />
              <Route path="/admin/auctions" element={<AdminAuctionsPage />} />
              <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
              <Route path="/admin/complaints" element={<AdminComplaintsPage />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
