import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

// Import pages and components
import FAQ from './pages/FAQ';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Centers from './pages/Centers';
import Marketplace from './pages/Marketplace';
import MarketplaceItem from './pages/MarketplaceItem';
import CreateListing from './pages/CreateListing';
import PickupRequest from './pages/PickupRequest';
import Rewards from './pages/Rewards';
import Profile from './pages/Profile';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="pb-16">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/centers" element={<Centers />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/marketplace/:id" element={<MarketplaceItem />} />

              <Route path="/faq" element={<FAQ />} />

              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
              } />
              <Route path="/create-listing" element={
                <ProtectedRoute><CreateListing /></ProtectedRoute>
              } />
              <Route path="/pickup-request" element={
                <ProtectedRoute><PickupRequest /></ProtectedRoute>
              } />
              <Route path="/rewards" element={
                <ProtectedRoute><Rewards /></ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
              } />
            </Routes>
          </main>
          <Footer />
          <Toaster 
            position="top-right" 
            toastOptions={{
              duration: 4000,
              style: { background: '#363636', color: '#fff' },
              success: { duration: 3000, theme: { primary: '#10b981', secondary: 'black' } }
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
