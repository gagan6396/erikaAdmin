import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/sidebar/Sidebarr';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Categories from './pages/Categories';
import Blogs from './pages/Blogs';
import Header from './components/header/Header';
import Login from './components/Login/Login';
import ForgotPassword from './components/Login/ForgotPassword';
import ResetPassword from './components/Login/ResetPassword';
import ProtectedRoute from '../Protected';
import PublicRoute from '../PublicRoute';
import { usePreventBackButton } from './hooks/usePreventBackButton';
import Coupon from './pages/Coupon';
import Refferals from './pages/Refferals';
import Combo from './pages/Combo';

function Layout({ children }) {
  // Use the hook to prevent back button navigation to login
  usePreventBackButton();
  
  return (
    <>
      <Header />
      <div className="flex pl-[0px] md:pl-[250px]">
        <div className="fixed left-0">
          <Sidebar />
        </div>
        <main className="flex-1 min-h-screen w-full p-6 bg-gray-100">
          {children}
        </main>
      </div>
    </>
  );
}



function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes - Redirect to dashboard if already authenticated */}
        <Route 
          path="/" 
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } 
        />
        <Route 
          path="/forgotpassword" 
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          } 
        />
        <Route 
          path="/resetpassword" 
          element={
            <PublicRoute>
              <ResetPassword />
            </PublicRoute>
          } 
        />

        {/* Protected Routes with layout manually applied */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Layout>
                <Products />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Layout>
                <Orders />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Layout>
                <Categories />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/blogs"
          element={
            <ProtectedRoute>
              <Layout>
                <Blogs />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/coupon"
          element={
            <ProtectedRoute>
              <Layout>
                <Coupon />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/referrals"
          element={
            <ProtectedRoute>
              <Layout>
                <Refferals />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/combo"
          element={
            <ProtectedRoute>
              <Layout>
                <Combo/>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Catch all route - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
