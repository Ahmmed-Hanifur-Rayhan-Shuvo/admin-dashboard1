import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginUser, checkOTPStatus, resendOTP, verifyOTP, getUserProfile } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
  FiMail, FiLock, FiEye, FiEyeOff, 
  FiSun, FiMoon, FiLogIn, FiAlertCircle,
  FiCheckCircle, FiUser, FiClock, 
  FiShield, FiLoader, FiRefreshCw, FiSend,
  FiArrowRight, FiGithub, FiTwitter
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  
  // ✅ OTP States
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpUserId, setOtpUserId] = useState('');
  const [otpResendCount, setOtpResendCount] = useState(0);
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpStatus, setOtpStatus] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login, setUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // ✅ Check for success message from signup
  useEffect(() => {
    if (location.state?.message) {
      toast.success(location.state.message);
      if (location.state.email) {
        setEmail(location.state.email);
      }
    }
  }, [location]);

  // ✅ Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // ✅ Load remembered email
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  // ✅ OTP Timer
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // ✅ Form Validation
  const validateForm = () => {
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return false;
    }
    if (!email.includes('@') || !email.includes('.')) {
      toast.error('Please enter a valid email address');
      return false;
    }
    if (!password.trim()) {
      toast.error('Please enter your password');
      return false;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  // ✅ Check OTP Status
  const checkOTP = async (userId) => {
    try {
      const status = await checkOTPStatus(userId);
      setOtpStatus(status);
      
      if (!status?.otpVerified) {
        setOtpUserId(userId);
        setShowOTPModal(true);
        toast.info('Please verify your OTP to continue');
        return false;
      }
      return true;
    } catch (error) {
      console.error('OTP check error:', error);
      return true;
    }
  };

  // ✅ Handle Login Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setIsSuccess(false);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // ✅ Login user
      const userCredential = await login(email, password);
      console.log('✅ User logged in:', userCredential.uid);
      
      // ✅ Check OTP status
      const status = await checkOTPStatus(userCredential.uid);
      console.log('✅ OTP Status:', status);
      
      if (!status?.otpVerified) {
        setOtpUserId(userCredential.uid);
        setShowOTPModal(true);
        toast.info('Please verify your OTP');
        setLoading(false);
        return;
      }
      
      // ✅ Save remember me
      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
      
      setIsSuccess(true);
      toast.success('Welcome back! 🎉');
      
      // ✅ Redirect to dashboard
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 500);
      
    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      switch(error.code) {
        case 'auth/user-not-found':
          errorMessage = 'No account found with this email address.';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Incorrect password. Please try again.';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed attempts. Please try again later.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address format.';
          break;
        case 'auth/user-disabled':
          errorMessage = 'This account has been disabled.';
          break;
        default:
          errorMessage = error.message || 'Login failed. Please try again.';
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle OTP Verification
  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length < 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }

    setOtpLoading(true);
    try {
      await verifyOTP(otpUserId, otpCode);
      toast.success('OTP verified successfully! 🎉');
      setShowOTPModal(false);
      
      // ✅ Update user context
      const userData = await getUserProfile(otpUserId);
      if (setUser) {
        setUser(prev => ({ ...prev, ...userData, otpVerified: true }));
      }
      
      // ✅ Auto login after OTP verification
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 500);
      
    } catch (error) {
      console.error('OTP error:', error);
      toast.error(error.message);
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Handle Resend OTP
  const handleResendOTP = async () => {
    if (otpResendCount >= 3) {
      toast.error('Too many attempts. Please try again later.');
      return;
    }

    setOtpLoading(true);
    try {
      await resendOTP(otpUserId);
      setOtpResendCount(prev => prev + 1);
      setOtpTimer(60);
      toast.success('New OTP sent to your email!');
    } catch (error) {
      toast.error('Failed to resend OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Social Login Handler
  const handleSocialLogin = (provider) => {
    toast.info(`${provider} login coming soon! 🚀`);
  };

  // ✅ Format timer
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // ============================================
  // 🎯 OTP MODAL
  // ============================================
  const OTPModal = () => (
    <AnimatePresence>
      {showOTPModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => {
            if (!otpLoading) {
              setShowOTPModal(false);
            }
          }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="glass-card max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon */}
            <div className="text-center mb-4">
              <div className="w-20 h-20 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto">
                <FiSend className="w-10 h-10 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold mt-3">Verify Your Account</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Enter the OTP sent to your email
              </p>
            </div>

            {/* OTP Status */}
            {otpStatus && (
              <div className="glass p-3 rounded-xl mb-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Status</span>
                  <span className={`flex items-center gap-1 ${
                    otpStatus.otpVerified ? 'text-green-500' : 'text-yellow-500'
                  }`}>
                    {otpStatus.otpVerified ? (
                      <>
                        <FiCheckCircle className="w-4 h-4" />
                        Verified
                      </>
                    ) : (
                      <>
                        <FiClock className="w-4 h-4" />
                        Pending
                      </>
                    )}
                  </span>
                </div>
              </div>
            )}

            {/* OTP Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Enter OTP Code
              </label>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="glass-input text-center text-2xl font-mono tracking-widest"
                placeholder="000000"
                maxLength={6}
                disabled={otpLoading}
                autoFocus
              />
              <p className="text-xs text-gray-400 mt-2 text-center">
                Enter the 6-digit OTP sent to your email
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleVerifyOTP}
                disabled={otpLoading || !otpCode || otpCode.length < 6}
                className="glass-button w-full flex items-center justify-center gap-2"
              >
                {otpLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <FiCheckCircle className="w-5 h-5" />
                    Verify OTP
                  </>
                )}
              </motion.button>

              <div className="flex items-center justify-between gap-4">
                <button
                  onClick={handleResendOTP}
                  disabled={otpLoading || otpTimer > 0 || otpResendCount >= 3}
                  className="text-sm text-blue-500 hover:text-blue-600 transition-colors 
                             disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <FiRefreshCw className={`w-4 h-4 ${otpLoading ? 'animate-spin' : ''}`} />
                  {otpTimer > 0 ? `Resend in ${formatTimer(otpTimer)}` : 'Resend OTP'}
                </button>
                <span className="text-xs text-gray-400">
                  {otpResendCount}/3 attempts
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ============================================
  // 🎨 MAIN RENDER
  // ============================================
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 
                      dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" />
        {[...Array(25)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10"
            style={{
              width: Math.random() * 250 + 50,
              height: Math.random() * 250 + 50,
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
            }}
            animate={{
              x: [0, Math.random() * 100 - 50],
              y: [0, Math.random() * 100 - 50],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 15 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="glass rounded-3xl p-8 shadow-2xl">
          {/* Theme Toggle */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="absolute top-4 right-4 p-2 rounded-full glass hover:shadow-lg transition-all"
          >
            {isDark ? 
              <FiSun className="w-5 h-5 text-yellow-400" /> : 
              <FiMoon className="w-5 h-5 text-gray-700" />
            }
          </motion.button>

          {/* Logo & Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="w-20 h-20 rounded-2xl glass mx-auto flex items-center justify-center neon-glow"
            >
              <FiShield className="w-10 h-10 text-blue-500" />
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-4 text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 
                         bg-clip-text text-transparent"
            >
              Welcome Back
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-gray-500 dark:text-gray-400 mt-2"
            >
              Sign in to access your dashboard
            </motion.p>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 
                         text-sm flex items-center gap-2"
            >
              <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Success Message */}
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 
                         text-sm flex items-center gap-2"
            >
              <FiCheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>Login successful! Redirecting...</span>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative group">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 
                                  group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  className="glass-input pl-10 focus:border-blue-500"
                  placeholder="you@example.com"
                  disabled={loading}
                  autoFocus
                />
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <div className="relative group">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 
                                  group-focus-within:text-blue-500 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="glass-input pl-10 pr-12 focus:border-blue-500"
                  placeholder="Enter your password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 
                             hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {showPassword ? 
                    <FiEyeOff className="w-5 h-5" /> : 
                    <FiEye className="w-5 h-5" />
                  }
                </button>
              </div>
            </motion.div>

            {/* Remember Me & Forgot Password */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-between"
            >
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-500 
                             focus:ring-blue-500 focus:ring-2 transition-all"
                  disabled={loading}
                />
                <span className="text-sm text-gray-600 dark:text-gray-400 
                                 group-hover:text-gray-800 dark:group-hover:text-gray-200 
                                 transition-colors">
                  Remember me
                </span>
              </label>
              
              <Link 
                to="/forgot-password" 
                className="text-sm text-blue-500 hover:text-blue-600 
                           dark:hover:text-blue-400 transition-colors"
              >
                Forgot password?
              </Link>
            </motion.div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="glass-button w-full relative overflow-hidden"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white 
                                  rounded-full animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <FiLogIn className="w-5 h-5" />
                  Sign In
                </span>
              )}
              {!loading && (
                <div className="absolute inset-0 -translate-x-full shimmer" />
              )}
            </motion.button>
          </form>

          {/* Social Login Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white/80 dark:bg-gray-800/80 text-gray-500 
                             dark:text-gray-400 backdrop-blur-sm">
                Or continue with
              </span>
            </div>
          </div>

          {/* Social Login Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSocialLogin('Google')}
              className="flex items-center justify-center gap-2 p-3 rounded-xl 
                         border border-gray-300 dark:border-gray-600
                         hover:border-blue-500 dark:hover:border-blue-400
                         hover:bg-blue-50 dark:hover:bg-blue-900/20
                         transition-all duration-300"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-sm font-medium">Google</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSocialLogin('GitHub')}
              className="flex items-center justify-center gap-2 p-3 rounded-xl 
                         border border-gray-300 dark:border-gray-600
                         hover:border-purple-500 dark:hover:border-purple-400
                         hover:bg-purple-50 dark:hover:bg-purple-900/20
                         transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.15 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.62.24 2.85.12 3.15.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              <span className="text-sm font-medium">GitHub</span>
            </motion.button>
          </div>

          {/* Sign Up Link */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400"
          >
            Don't have an account?{' '}
            <Link 
              to="/signup" 
              className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 
                         font-medium transition-colors hover:underline"
            >
              Create Account
            </Link>
          </motion.p>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500"
          >
            <p>© 2026 AI SaaS Dashboard. All rights reserved.</p>
          </motion.div>
        </div>
      </motion.div>

      {/* Keyboard Shortcut */}
      <div className="fixed bottom-4 left-4 hidden sm:block text-xs text-gray-400 
                      dark:text-gray-500 bg-white/50 dark:bg-gray-800/50 
                      backdrop-blur-sm px-3 py-2 rounded-lg border border-white/20">
        <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded text-xs">Enter</kbd>
        {' '}to sign in
      </div>

      {/* OTP Modal */}
      <OTPModal />
    </div>
  );
};

export default Login;