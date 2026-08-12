import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, resendOTP, verifyOTP } from '../firebase';
import { useTheme } from '../contexts/ThemeContext';
import { 
  FiMail, FiLock, FiEye, FiEyeOff, FiUser, 
  FiSun, FiMoon, FiCheckCircle, FiAlertCircle,
  FiPhone, FiBriefcase, FiMapPin, FiSend
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    company: '',
    location: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('register'); // register | otp
  const [otpCode, setOtpCode] = useState('');
  const [userId, setUserId] = useState('');
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // ✅ Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!formData.email.includes('@') || !formData.email.includes('.')) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!agreed) {
      newErrors.agreed = 'You must agree to the terms and conditions';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ Handle registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);
    try {
      const { user, otpCode } = await registerUser(
        formData.email,
        formData.password,
        {
          name: formData.name,
          phone: formData.phone,
          company: formData.company,
          location: formData.location,
        }
      );
      
      setUserId(user.uid);
      setGeneratedOTP(otpCode);
      setStep('otp');
      
      toast.success('Account created! Check your email for OTP.');
      toast(`📧 OTP sent to ${formData.email}`, { duration: 5000 });
      
    } catch (error) {
      console.error('Sign up error:', error);
      
      let errorMessage = 'Sign up failed. Please try again.';
      switch(error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Email already in use. Please login instead.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address format.';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password is too weak. Use at least 6 characters.';
          break;
        default:
          errorMessage = error.message || 'Sign up failed. Please try again.';
      }
      
      toast.error(errorMessage);
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle OTP verification
  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length < 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }

    setOtpLoading(true);
    try {
      await verifyOTP(userId, otpCode);
      toast.success('OTP verified successfully! 🎉');
      navigate('/login', { 
        state: { 
          message: 'Account verified! Please login.',
          email: formData.email 
        }
      });
    } catch (error) {
      console.error('OTP error:', error);
      toast.error(error.message);
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Handle resend OTP
  const handleResendOTP = async () => {
    setOtpLoading(true);
    try {
      const newOTP = await resendOTP(userId);
      setGeneratedOTP(newOTP);
      toast.success('New OTP sent to your email!');
    } catch (error) {
      toast.error('Failed to resend OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  // ============================================
  // 📝 OTP VERIFICATION STEP
  // ============================================
  if (step === 'otp') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 
                        dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, type: 'spring' }}
          className="relative z-10 w-full max-w-md"
        >
          <div className="glass rounded-3xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-2xl glass mx-auto flex items-center justify-center neon-glow">
                <FiSend className="w-10 h-10 text-blue-500" />
              </div>
              <h2 className="mt-4 text-2xl font-bold">Verify Your Email</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                We've sent a 6-digit OTP to <strong>{formData.email}</strong>
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Enter OTP Code
                </label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="glass-input text-center text-2xl font-mono tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                  disabled={otpLoading}
                  autoFocus
                />
                <p className="text-xs text-gray-400 mt-2 text-center">
                  OTP is valid for 15 minutes
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleVerifyOTP}
                  disabled={otpLoading}
                  className="glass-button w-full"
                >
                  {otpLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Verifying...
                    </div>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <FiCheckCircle className="w-5 h-5" />
                      Verify OTP
                    </span>
                  )}
                </motion.button>

                <button
                  onClick={handleResendOTP}
                  disabled={otpLoading}
                  className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
                >
                  Resend OTP
                </button>
              </div>

              <div className="text-center text-xs text-gray-400 mt-4">
                <p>Didn't receive the email? Check your spam folder.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ============================================
  // 📝 REGISTRATION STEP
  // ============================================
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 
                      dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" />
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10"
            style={{
              width: Math.random() * 200 + 50,
              height: Math.random() * 200 + 50,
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

          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="w-20 h-20 rounded-2xl glass mx-auto flex items-center justify-center neon-glow"
            >
              <FiUser className="w-10 h-10 text-blue-500" />
            </motion.div>
            
            <h2 className="mt-4 text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 
                           bg-clip-text text-transparent">
              Create Account
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Join the AI SaaS Dashboard
            </p>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 
                         text-sm flex items-center gap-2"
            >
              <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errors.submit}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`glass-input pl-10 ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="John Doe"
                  disabled={loading}
                  autoFocus
                />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`glass-input pl-10 ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="you@example.com"
                  disabled={loading}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* Phone (Optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Phone Number <span className="text-xs text-gray-400">(Optional)</span>
              </label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="glass-input pl-10"
                  placeholder="+1 234 567 8900"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`glass-input pl-10 pr-12 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Enter your password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 
                             hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Must be at least 6 characters
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`glass-input pl-10 pr-12 ${errors.confirmPassword ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Confirm your password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 
                             hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {showConfirmPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={agreed}
                onChange={() => {
                  setAgreed(!agreed);
                  setErrors(prev => ({ ...prev, agreed: '' }));
                }}
                className={`mt-1 rounded border-gray-300 text-blue-500 focus:ring-blue-500 
                           ${errors.agreed ? 'border-red-500' : ''}`}
                disabled={loading}
              />
              <label className="text-sm text-gray-600 dark:text-gray-400">
                I agree to the Terms of Service and Privacy Policy
              </label>
            </div>
            {errors.agreed && <p className="text-xs text-red-500 -mt-2">{errors.agreed}</p>}

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="glass-button w-full"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Account...
                </div>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <FiCheckCircle className="w-5 h-5" />
                  Create Account
                </span>
              )}
            </motion.button>
          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-500 hover:text-blue-600 font-medium transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default SignUp;