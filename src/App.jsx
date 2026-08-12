import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

// ✅ Import Context Providers
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// ✅ Import Components
import LoadingScreen from './components/LoadingScreen';
import Login from './components/Login';
import SignUp from './components/SignUp';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Users from './components/Users';
import Profile from './components/Profile';
import Settings from './components/Settings';

// ============================================
// ✅ LAYOUT COMPONENT
// ============================================
const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  console.log('✅ Layout rendered');

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gradient-to-br from-gray-50 via-white to-gray-100 
                      dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================
// ✅ PROTECTED ROUTE WRAPPER
// ============================================
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  console.log('🔍 ProtectedRoute - user:', user);
  console.log('🔍 ProtectedRoute - loading:', loading);
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    console.log('❌ No user, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  // ✅ Skip OTP check for now (for testing)
  console.log('✅ User authenticated, showing dashboard');
  return children;
};

// ============================================
// ✅ MAIN APP COMPONENT
// ============================================
function App() {
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    console.log('🚀 App started');
    const timer = setTimeout(() => {
      setInitialLoading(false);
      console.log('✅ Initial loading complete');
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);

  if (initialLoading) {
    return <LoadingScreen />;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '16px',
                padding: '16px 20px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
              },
            }}
          />
          
          <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 
                        dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            <Routes>
              {/* ✅ Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
              
              {/* ✅ Protected Routes */}
              <Route path="/*" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;