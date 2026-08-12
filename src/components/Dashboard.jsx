import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiUsers, FiUserCheck, FiTrendingUp, FiDollarSign,
  FiArrowUp, FiArrowDown, FiRefreshCw, FiDownload,
  FiClock, FiStar, FiAward, FiFolder, FiActivity,
  FiBarChart2, FiBell, FiMessageSquare, FiPieChart,
  FiCalendar, FiFilter, FiSearch, FiMoreVertical,
  FiGithub, FiTwitter, FiLinkedin, FiGlobe
} from 'react-icons/fi';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, ComposedChart
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

// ============================================
// 📊 ANIMATION VARIANTS
// ============================================
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
      ease: "easeOut"
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 20,
      duration: 0.6
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 50, rotateX: -10 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
      duration: 0.8
    }
  },
  hover: {
    scale: 1.02,
    y: -5,
    boxShadow: "0 20px 60px rgba(59, 130, 246, 0.15)",
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 20
    }
  }
};

const chartVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: "easeOut"
    }
  }
};

const Dashboard = () => {
  const { user } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('weekly');
  
  // ✅ Stats
  const [stats, setStats] = useState([
    { 
      label: 'Total Users', 
      value: '12,847', 
      change: '+12.5%', 
      icon: FiUsers, 
      color: 'from-blue-500 to-blue-600',
      isPositive: true,
      description: 'vs last month'
    },
    { 
      label: 'Active Users', 
      value: '8,234', 
      change: '+8.2%', 
      icon: FiUserCheck, 
      color: 'from-green-500 to-green-600',
      isPositive: true,
      description: 'vs last month'
    },
    { 
      label: 'Total Revenue', 
      value: '$45,678', 
      change: '+23.1%', 
      icon: FiDollarSign, 
      color: 'from-purple-500 to-purple-600',
      isPositive: true,
      description: 'vs last month'
    },
    { 
      label: 'Growth Rate', 
      value: '32.7%', 
      change: '+5.3%', 
      icon: FiTrendingUp, 
      color: 'from-pink-500 to-pink-600',
      isPositive: true,
      description: 'vs last month'
    },
  ]);

  // ✅ Chart Data
  const chartData = useMemo(() => [
    { name: 'Jan', users: 4000, revenue: 2400, growth: 15 },
    { name: 'Feb', users: 3000, revenue: 1398, growth: 22 },
    { name: 'Mar', users: 5000, revenue: 9800, growth: 18 },
    { name: 'Apr', users: 2780, revenue: 3908, growth: 25 },
    { name: 'May', users: 4890, revenue: 5800, growth: 30 },
    { name: 'Jun', users: 2390, revenue: 3800, growth: 20 },
    { name: 'Jul', users: 3500, revenue: 4200, growth: 28 },
    { name: 'Aug', users: 4200, revenue: 5100, growth: 35 },
    { name: 'Sep', users: 5600, revenue: 6700, growth: 40 },
    { name: 'Oct', users: 4800, revenue: 5900, growth: 32 },
    { name: 'Nov', users: 6100, revenue: 7200, growth: 45 },
    { name: 'Dec', users: 7200, revenue: 8900, growth: 50 },
  ], []);

  const pieData = useMemo(() => [
    { name: 'Desktop', value: 60, color: '#3B82F6' },
    { name: 'Mobile', value: 25, color: '#8B5CF6' },
    { name: 'Tablet', value: 15, color: '#EC4899' },
  ], []);

  const activityData = useMemo(() => [
    { hour: '00:00', visitors: 120 },
    { hour: '04:00', visitors: 80 },
    { hour: '08:00', visitors: 340 },
    { hour: '12:00', visitors: 560 },
    { hour: '16:00', visitors: 720 },
    { hour: '20:00', visitors: 480 },
    { hour: '23:00', visitors: 200 },
  ], []);

  // ✅ Recent Activities
  const recentActivities = useMemo(() => [
    { 
      user: 'John Doe', 
      action: 'Created new project', 
      time: '2 mins ago',
      avatar: 'JD',
      type: 'success'
    },
    { 
      user: 'Jane Smith', 
      action: 'Updated profile settings', 
      time: '15 mins ago',
      avatar: 'JS',
      type: 'info'
    },
    { 
      user: 'Mike Johnson', 
      action: 'Added new team member', 
      time: '1 hour ago',
      avatar: 'MJ',
      type: 'warning'
    },
    { 
      user: 'Sarah Wilson', 
      action: 'Completed task review', 
      time: '3 hours ago',
      avatar: 'SW',
      type: 'success'
    },
    { 
      user: 'David Brown', 
      action: 'Deployed new version', 
      time: '5 hours ago',
      avatar: 'DB',
      type: 'info'
    },
  ], []);

  // ✅ Notifications
  const notifications = useMemo(() => [
    { 
      title: 'New user registered', 
      description: 'John Doe just joined your platform',
      time: '5 mins ago',
      icon: '👤',
      read: false
    },
    { 
      title: 'Revenue milestone reached', 
      description: 'You have crossed $50K in revenue',
      time: '1 hour ago',
      icon: '💰',
      read: false
    },
    { 
      title: 'System update completed', 
      description: 'Version 2.3.0 deployed successfully',
      time: '3 hours ago',
      icon: '⚡',
      read: true
    },
  ], []);

  // ✅ Refresh Handler
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    toast.loading('Refreshing dashboard...');
    
    setTimeout(() => {
      setIsRefreshing(false);
      toast.dismiss();
      toast.success('Dashboard updated! 🎉');
    }, 1500);
  }, []);

  // ✅ Custom Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass rounded-xl p-4 shadow-2xl border border-white/20">
          <p className="font-semibold text-sm">{label}</p>
          {payload.map((item, index) => (
            <p key={index} className="text-sm text-gray-600 dark:text-gray-300">
              {item.name}: {item.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // ============================================
  // 🎨 MAIN RENDER
  // ============================================
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-6 pb-10"
    >
      {/* ✅ Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-3xl font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 
                       bg-clip-text text-transparent"
          >
            Welcome back, {user?.name || user?.displayName || 'User'}! 👋
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="text-gray-500 dark:text-gray-400"
          >
            Here's what's happening with your business today
          </motion.p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <motion.select
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="glass-input w-36 text-sm cursor-pointer"
          >
            <option value="daily">Today</option>
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
            <option value="yearly">This Year</option>
          </motion.select>

          <motion.button
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            className={`p-3 glass rounded-xl hover:shadow-lg transition-all duration-500
                       ${isRefreshing ? 'animate-spin' : ''}`}
            disabled={isRefreshing}
          >
            <FiRefreshCw className={`w-5 h-5 text-blue-500 ${isRefreshing ? 'animate-spin' : ''}`} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="glass-button flex items-center gap-2 px-4 py-2.5 text-sm"
          >
            <FiDownload className="w-4 h-4" />
            Export
          </motion.button>
        </div>
      </motion.div>

      {/* ✅ Stats Cards */}
      <motion.div 
        variants={containerVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            variants={cardVariants}
            whileHover="hover"
            className="glass-card relative overflow-hidden"
          >
            <motion.div
              className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${stat.color} rounded-full blur-3xl opacity-20`}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.2, 0.3, 0.2],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            
            <div className="relative">
              <div className="flex items-center justify-between">
                <motion.div 
                  className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <stat.icon className="w-6 h-6" />
                </motion.div>
                <motion.span 
                  className={`flex items-center gap-1 text-sm font-medium ${
                    stat.isPositive ? 'text-green-500' : 'text-red-500'
                  }`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {stat.isPositive ? <FiArrowUp className="w-4 h-4" /> : <FiArrowDown className="w-4 h-4" />}
                  {stat.change}
                </motion.span>
              </div>
              
              <motion.h3 
                className="text-3xl font-bold mt-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {stat.value}
              </motion.h3>
              
              <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
              <p className="text-xs text-gray-400 mt-1">{stat.description}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ✅ Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <motion.div
          variants={chartVariants}
          className="glass-card lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Analytics Overview</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Users & Revenue performance
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                Users
              </span>
              <span className="flex items-center gap-1 text-xs">
                <span className="w-3 h-3 rounded-full bg-purple-500"></span>
                Revenue
              </span>
            </div>
          </div>
          
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#3B82F6" 
                  fill="url(#colorUsers)"
                  strokeWidth={3}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#8B5CF6" 
                  fill="url(#colorRevenue)"
                  strokeWidth={3}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          variants={chartVariants}
          className="glass-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Device Usage</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Distribution by device
              </p>
            </div>
          </div>
          
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* ✅ Second Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area Chart */}
        <motion.div
          variants={chartVariants}
          className="glass-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Activity Overview</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Hourly visitor count
              </p>
            </div>
            <FiActivity className="w-5 h-5 text-blue-500" />
          </div>
          
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="hour" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="visitors" 
                  stroke="#EC4899" 
                  fill="url(#colorActivity)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Bar Chart */}
        <motion.div
          variants={chartVariants}
          className="glass-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Monthly Growth</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Growth percentage by month
              </p>
            </div>
            <FiBarChart2 className="w-5 h-5 text-purple-500" />
          </div>
          
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="growth" 
                  fill="#8B5CF6" 
                  radius={[4, 4, 0, 0]}
                  className="hover:opacity-80 transition-opacity"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* ✅ Recent Activities & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <motion.div
          variants={itemVariants}
          className="glass-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FiClock className="w-5 h-5 text-blue-500" />
                Recent Activity
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Latest user actions
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-blue-500 hover:text-blue-600 text-sm font-medium transition-colors"
            >
              View All
            </motion.button>
          </div>
          
          <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar pr-2">
            <AnimatePresence>
              {recentActivities.map((activity, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.4 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  className="flex items-center justify-between p-3 rounded-xl hover:glass transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 
                                  flex items-center justify-center text-white font-semibold text-sm
                                  shadow-lg group-hover:scale-110 transition-transform`}>
                      {activity.avatar}
                    </div>
                    <div>
                      <p className="font-medium">{activity.user}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{activity.action}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{activity.time}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          variants={itemVariants}
          className="glass-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FiBell className="w-5 h-5 text-pink-500" />
                Notifications
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-red-500 text-white">
                    {notifications.filter(n => !n.read).length} new
                  </span>
                )}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                What's new today
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-pink-500 hover:text-pink-600 text-sm font-medium transition-colors"
            >
              Mark all read
            </motion.button>
          </div>
          
          <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar pr-2">
            <AnimatePresence>
              {notifications.map((notification, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.4 }}
                  whileHover={{ scale: 1.02, x: -5 }}
                  className={`flex items-start gap-3 p-3 rounded-xl transition-all cursor-pointer
                            ${notification.read ? 'opacity-60 hover:opacity-80' : 'glass'}`}
                >
                  <span className="text-2xl">{notification.icon}</span>
                  <div className="flex-1">
                    <p className="font-medium">{notification.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {notification.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                  </div>
                  {!notification.read && (
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse mt-2" />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* ✅ Quick Stats */}
      <motion.div
        variants={itemVariants}
        className="glass-card"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <FiAward className="w-5 h-5 text-yellow-500" />
              Quick Stats
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Your platform at a glance
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Projects', value: '156', icon: '📁' },
            { label: 'Team Members', value: '12', icon: '👥' },
            { label: 'Tasks Completed', value: '1,234', icon: '✅' },
            { label: 'Satisfaction Rate', value: '98%', icon: '⭐' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              whileHover={{ scale: 1.05, y: -3 }}
              className="text-center p-4 glass rounded-xl hover:shadow-lg transition-all"
            >
              <span className="text-3xl mb-2 block">{stat.icon}</span>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ✅ Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #3B82F6, #8B5CF6);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #2563EB, #7C3AED);
        }
      `}</style>
    </motion.div>
  );
};

export default Dashboard;