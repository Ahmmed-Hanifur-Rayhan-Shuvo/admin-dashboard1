import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiUsers, FiCheck, FiX, FiUserPlus, FiClock, 
  FiAlertCircle, FiRefreshCw, FiMail, FiPhone,
  FiCalendar, FiUser, FiBriefcase, FiMapPin,
  FiSearch, FiFilter, FiMoreVertical, FiCheckCircle,
  FiXCircle, FiSend, FiTrash2, FiBell
} from 'react-icons/fi';
import { 
  getPendingUsers, 
  approveUser, 
  rejectUser, 
  deletePendingUser,
  getAdminStats,
  getAllUsers,
  resendApprovalNotification,
  sendPushNotification
} from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const AdminApproval = () => {
  const { user } = useAuth();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    rejected: 0
  });
  const [searchTerm, setSearchTerm] = useState('');

  // ✅ Load users
  useEffect(() => {
    loadUsers();
    
    // ✅ Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const statsData = await getAdminStats();
      setStats(statsData);
      
      const pending = await getPendingUsers();
      setPendingUsers(pending);
      
      const all = await getAllUsers();
      setAllUsers(all);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Approve User
  const handleApprove = async (userId) => {
    setProcessing(true);
    try {
      await approveUser(userId, user.uid);
      
      // ✅ Send notification
      const approvedUser = pendingUsers.find(u => u.id === userId);
      if (approvedUser) {
        // Send push notification
        sendPushNotification(
          'Account Approved! 🎉',
          `Hello ${approvedUser.name}, your account has been approved! Your OTP: ${approvedUser.otpCode}`,
          '/logo192.png'
        );
        
        // Show OTP in toast with copy option
        toast.success(
          (t) => (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">✅</span>
                <span className="font-semibold">User Approved!</span>
              </div>
              <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-300">OTP Code:</span>
                <span className="font-mono font-bold text-lg text-blue-500 tracking-wider">
                  {approvedUser.otpCode}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(approvedUser.otpCode);
                    toast.success('OTP Copied! 📋');
                  }}
                  className="p-1 hover:bg-blue-100 dark:hover:bg-blue-800 rounded transition-colors"
                >
                  📋
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FiMail className="w-3 h-3" />
                <span>Notification sent to {approvedUser.email}</span>
              </div>
            </div>
          ),
          { duration: 10000 }
        );
        
        // Update local state
        setPendingUsers(pendingUsers.filter(u => u.id !== userId));
        setStats(prev => ({
          ...prev,
          pending: prev.pending - 1,
          active: prev.active + 1
        }));
      }
    } catch (error) {
      console.error('Error approving user:', error);
      toast.error('Failed to approve user');
    } finally {
      setProcessing(false);
    }
  };

  // ✅ Resend Approval Notification
  const handleResendNotification = async (userId) => {
    setProcessing(true);
    try {
      const newOTP = await resendApprovalNotification(userId);
      
      // ✅ Show success with OTP
      toast.success(
        (t) => (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📧</span>
              <span className="font-semibold">Notification Resent!</span>
            </div>
            <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-300">New OTP:</span>
              <span className="font-mono font-bold text-lg text-blue-500 tracking-wider">
                {newOTP}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(newOTP);
                  toast.success('OTP Copied! 📋');
                }}
                className="p-1 hover:bg-blue-100 dark:hover:bg-blue-800 rounded transition-colors"
              >
                📋
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Notification sent via Email & Push
            </p>
          </div>
        ),
        { duration: 10000 }
      );
      
      // ✅ Update OTP in UI
      setPendingUsers(prev => 
        prev.map(u => 
          u.id === userId ? { ...u, otpCode: newOTP } : u
        )
      );
      
    } catch (error) {
      console.error('Error resending notification:', error);
      toast.error('Failed to resend notification');
    } finally {
      setProcessing(false);
    }
  };

  // ✅ Reject User
  const handleReject = async () => {
    if (!selectedUser) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    
    setProcessing(true);
    try {
      await rejectUser(selectedUser.id, rejectionReason);
      
      // Send rejection notification
      sendPushNotification(
        'Account Rejected ❌',
        `Hello ${selectedUser.name}, your account was rejected. Reason: ${rejectionReason}`,
        '/logo192.png'
      );
      
      toast.success('User rejected');
      
      setPendingUsers(pendingUsers.filter(u => u.id !== selectedUser.id));
      setStats(prev => ({
        ...prev,
        pending: prev.pending - 1,
        rejected: prev.rejected + 1
      }));
      
      setShowRejectModal(false);
      setRejectionReason('');
      setSelectedUser(null);
    } catch (error) {
      console.error('Error rejecting user:', error);
      toast.error('Failed to reject user');
    } finally {
      setProcessing(false);
    }
  };

  // ✅ Delete Pending User
  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    setProcessing(true);
    try {
      await deletePendingUser(userId);
      toast.success('User deleted');
      setPendingUsers(pendingUsers.filter(u => u.id !== userId));
      setStats(prev => ({
        ...prev,
        pending: prev.pending - 1
      }));
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    } finally {
      setProcessing(false);
    }
  };

  // ✅ Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'N/A';
    }
  };

  // ✅ Filter users by search
  const filteredUsers = pendingUsers.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone?.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="loader"></div>
          <p className="text-gray-500 dark:text-gray-400 animate-pulse">
            Loading approval panel...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 
                         bg-clip-text text-transparent">
            User Approval
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Manage pending user registrations
          </p>
        </div>
        
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={loadUsers}
            className="glass-button flex items-center gap-2 px-4 py-2 text-sm"
            disabled={loading}
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.total, icon: FiUsers, color: 'from-blue-500 to-blue-600' },
          { label: 'Active', value: stats.active, icon: FiCheckCircle, color: 'from-green-500 to-green-600' },
          { label: 'Pending', value: stats.pending, icon: FiClock, color: 'from-yellow-500 to-yellow-600' },
          { label: 'Rejected', value: stats.rejected, icon: FiXCircle, color: 'from-red-500 to-red-600' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-card text-center"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} 
                          flex items-center justify-center text-white mx-auto mb-2`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Pending Users List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <FiUserPlus className="w-5 h-5 text-yellow-500" />
              Pending Approvals
              {pendingUsers.length > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-500">
                  {pendingUsers.length} pending
                </span>
              )}
            </h3>
          </div>
          
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input pl-9 pr-4 py-2 text-sm w-full md:w-64"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <FiCheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400">
              No Pending Users
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {searchTerm ? 'No users match your search' : 'All users have been processed'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/20 dark:border-gray-700/30">
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                    Contact
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                    Details
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                    OTP Code
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                    Registered
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500 dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((pendingUser, index) => (
                  <motion.tr
                    key={pendingUser.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-white/10 dark:border-gray-700/20 hover:glass transition-all"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 
                                      flex items-center justify-center text-white font-semibold">
                          {pendingUser.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-medium">{pendingUser.name || 'Unknown'}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {pendingUser.role || 'User'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {pendingUser.email}
                      </p>
                      {pendingUser.phone && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <FiPhone className="w-3 h-3" /> {pendingUser.phone}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {pendingUser.company && (
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          <FiBriefcase className="inline w-3 h-3 mr-1" />
                          {pendingUser.company}
                        </p>
                      )}
                      {pendingUser.location && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          <FiMapPin className="inline w-3 h-3 mr-1" />
                          {pendingUser.location}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-lg text-blue-500 tracking-wider">
                        {pendingUser.otpCode || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(pendingUser.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* ✅ Resend Button */}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleResendNotification(pendingUser.id)}
                          disabled={processing}
                          className="p-2 rounded-xl bg-blue-500/10 text-blue-500 
                                     hover:bg-blue-500/20 transition-all"
                          title="Resend Notification"
                        >
                          <FiSend className="w-4 h-4" />
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleApprove(pendingUser.id)}
                          disabled={processing}
                          className="p-2 rounded-xl bg-green-500/10 text-green-500 
                                     hover:bg-green-500/20 transition-all"
                          title="Approve User"
                        >
                          <FiCheck className="w-4 h-4" />
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => {
                            setSelectedUser(pendingUser);
                            setShowRejectModal(true);
                          }}
                          disabled={processing}
                          className="p-2 rounded-xl bg-red-500/10 text-red-500 
                                     hover:bg-red-500/20 transition-all"
                          title="Reject User"
                        >
                          <FiX className="w-4 h-4" />
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(pendingUser.id)}
                          disabled={processing}
                          className="p-2 rounded-xl bg-gray-500/10 text-gray-500 
                                     hover:bg-gray-500/20 transition-all"
                          title="Delete User"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Reject Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => {
              if (!processing) {
                setShowRejectModal(false);
                setSelectedUser(null);
                setRejectionReason('');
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
              <h3 className="text-xl font-bold mb-2">Reject User</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Provide a reason for rejecting <strong>{selectedUser?.name}</strong>
              </p>
              
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="glass-input h-24 resize-none mb-4"
                placeholder="Enter rejection reason..."
                disabled={processing}
              />
              
              <div className="flex gap-3 justify-end">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowRejectModal(false);
                    setSelectedUser(null);
                    setRejectionReason('');
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 
                             hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                  disabled={processing}
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleReject}
                  disabled={processing || !rejectionReason.trim()}
                  className="glass-button px-4 py-2 text-sm flex items-center gap-2"
                >
                  {processing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FiX className="w-4 h-4" />
                      Reject User
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminApproval;