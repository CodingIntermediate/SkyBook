import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './contexts/AuthContext';
import { BundleProvider } from './contexts/BundleContext';

import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import FlightSearch from './pages/Flights/FlightSearch';
import Booking from './pages/Booking/Booking';
import Hotels from './pages/Hotels/Hotels';
import Cars from './pages/Cars/Cars';
import Bundle from './pages/Bundle/Bundle';
import Payment from './pages/Payment/Payment';
import Dashboard from './pages/Dashboard/Dashboard';
import Admin from './pages/Admin/Admin';

import { seedDatabase } from './services/seedData';

function App() {
  useEffect(() => {
    // Seed sample data on first load
    seedDatabase().catch(console.error);
  }, []);

  return (
    <Router>
      <AuthProvider>
        <BundleProvider>
          <Navbar />
          <Routes>
            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/flights" element={<FlightSearch />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/cars" element={<Cars />} />

            {/* Protected */}
            <Route path="/booking" element={<PrivateRoute><Booking /></PrivateRoute>} />
            <Route path="/bundle" element={<PrivateRoute><Bundle /></PrivateRoute>} />
            <Route path="/payment" element={<PrivateRoute><Payment /></PrivateRoute>} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute adminOnly><Admin /></PrivateRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <ToastContainer
            position="bottom-right"
            autoClose={4000}
            hideProgressBar={false}
            theme="dark"
            toastStyle={{ background: '#1f2937', border: '1px solid rgba(255,255,255,0.08)' }}
          />
        </BundleProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
