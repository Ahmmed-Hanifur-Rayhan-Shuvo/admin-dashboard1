import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, updateUserProfile, uploadFile } from '../firebase';
import { 
  FiEdit2, FiCamera, FiMail, FiUser, FiBriefcase, 
  FiMapPin, FiSave, FiX, FiLoader,
  FiClock, FiStar, FiUsers, FiFolder, FiGithub, FiTwitter,
  FiLinkedin, FiGlobe, FiCalendar, FiAward, FiExternalLink
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, setUser } = useAuth(); // ✅ Added setUser
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    role: 'User',
    location: 'Not specified',
    bio: 'No bio yet',
    photoURL: '',
    avatar: '',
    joinDate: '',
    website: '',
    github: '',
    twitter: '',
    linkedin: ''
  });

  const [tempData, setTempData] = useState({});

  // ✅ Load profile - Fixed
  useEffect(() => {
    const loadProfile = async () => {
      // ✅ Check if user exists
      if (!user || !user.uid) {
        console.log('No user found, setting loading false');
        setLoading(false);
        return;
      }
      
      console.log('Loading profile for user:', user.uid);
      setLoading(true);
      
      try {
        // ✅ Try to get user data from Firestore
        let userData = null;
        try {
          userData = await getUserProfile(user.uid);
          console.log('Firestore data:', userData);
        } catch (err) {
          console.log('Firestore error, using auth data');
        }
        
        let profile;
        if (userData && Object.keys(userData).length > 0) {
          // ✅ Use Firestore data
          profile = {
            name: userData.name || user.displayName || 'User',
            email: user.email || '',
            role: userData.role || 'User',
            location: userData.location || 'Not specified',
            bio: userData.bio || 'No bio yet',
            photoURL: userData.photoURL || user.photoURL || '',
            avatar: userData.name ? userData.name.charAt(0).toUpperCase() : 
                    user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U',
            joinDate: userData.createdAt || new Date().toISOString(),
            website: userData.website || '',
            github: userData.github || '',
            twitter: userData.twitter || '',
            linkedin: userData.linkedin || ''
          };
        } else {
          // ✅ Use Auth data as fallback
          profile = {
            name: user.displayName || 'User',
            email: user.email || '',
            role: 'User',
            location: 'Not specified',
            bio: 'No bio yet',
            photoURL: user.photoURL || '',
            avatar: user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U',
            joinDate: new Date().toISOString(),
            website: '',
            github: '',
            twitter: '',
            linkedin: ''
          };
        }
        
        console.log('Profile data set:', profile);
        setProfileData(profile);
        setTempData(profile);
        setLoading(false);
        
      } catch (error) {
        console.error('Error loading profile:', error);
        
        // ✅ Final fallback - always show something
        const fallback = {
          name: user.displayName || 'User',
          email: user.email || '',
          role: 'User',
          location: 'Not specified',
          bio: 'No bio yet',
          photoURL: user.photoURL || '',
          avatar: user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U',
          joinDate: new Date().toISOString(),
          website: '',
          github: '',
          twitter: '',
          linkedin: ''
        };
        setProfileData(fallback);
        setTempData(fallback);
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  // Handle save
  const handleSave = async () => {
    if (!user || !user.uid) {
      toast.error('User not authenticated');
      return;
    }
    
    if (tempData.website && tempData.website.trim() !== '' && 
        !tempData.website.startsWith('http://') && 
        !tempData.website.startsWith('https://')) {
      toast.error('Website URL must start with http:// or https://');
      return;
    }
    
    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        name: tempData.name,
        location: tempData.location,
        bio: tempData.bio,
        role: tempData.role,
        website: tempData.website || '',
        github: tempData.github || '',
        twitter: tempData.twitter || '',
        linkedin: tempData.linkedin || '',
        updatedAt: new Date()
      });

      // ✅ Update local state
      setProfileData(tempData);
      
      // ✅ Update AuthContext user
      if (setUser) {
        setUser(prev => ({
          ...prev,
          name: tempData.name,
          displayName: tempData.name,
          location: tempData.location,
          bio: tempData.bio,
          role: tempData.role,
        }));
      }
      
      toast.success('Profile updated successfully! 🎉');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  // Handle image upload
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      const path = `profiles/${user.uid}/avatar.jpg`;
      const url = await uploadFile(path, file);
      
      await updateUserProfile(user.uid, {
        photoURL: url,
        updatedAt: new Date()
      });

      setProfileData(prev => ({ ...prev, photoURL: url }));
      setTempData(prev => ({ ...prev, photoURL: url }));
      
      // ✅ Update AuthContext
      if (setUser) {
        setUser(prev => ({ ...prev, photoURL: url }));
      }
      
      toast.success('Profile picture updated! 📸');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    setTempData(profileData);
    setIsEditing(false);
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return 'Recently joined';
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return 'Recently joined';
      return d.toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric',
        day: 'numeric'
      });
    } catch {
      return 'Recently joined';
    }
  };

  // Format URL for display
  const formatUrl = (url) => {
    if (!url || url.trim() === '') return '';
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  };

  // Open social link
  const openLink = (url) => {
    if (!url || url.trim() === '') return;
    let link = url.trim();
    if (!link.startsWith('http://') && !link.startsWith('https://')) {
      link = 'https://' + link;
    }
    window.open(link, '_blank');
  };

  // Stats data
  const stats = [
    { label: 'Projects', value: '24', icon: FiFolder, color: 'from-blue-500 to-blue-600' },
    { label: 'Followers', value: '1.2K', icon: FiUsers, color: 'from-purple-500 to-purple-600' },
    { label: 'Reviews', value: '89', icon: FiStar, color: 'from-yellow-500 to-yellow-600' },
    { label: 'Awards', value: '12', icon: FiAward, color: 'from-green-500 to-green-600' },
  ];

  // Recent activities
  const activities = [
    { action: 'Updated profile information', time: '2 hours ago', icon: '✏️' },
    { action: 'Added new project to portfolio', time: '1 day ago', icon: '📁' },
    { action: 'Changed password for security', time: '3 days ago', icon: '🔒' },
    { action: 'Joined the platform', time: '1 week ago', icon: '🎉' },
  ];

  // ✅ Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="loader"></div>
          <p className="text-gray-500 dark:text-gray-400 animate-pulse">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  // ✅ If no user
  if (!user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="glass-card text-center p-8">
          <FiUser className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">
            Not Logged In
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Please login to view your profile
          </p>
        </div>
      </div>
    );
  }

  // ✅ Main render
  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 
                         bg-clip-text text-transparent">
            Profile
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your personal information</p>
        </div>
        
        <div className="flex gap-3">
          {!isEditing ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditing(true)}
              className="glass-button flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <FiEdit2 className="w-4 h-4" />
              Edit Profile
            </motion.button>
          ) : (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCancel}
                className="px-5 py-2.5 rounded-xl border-2 border-gray-300 dark:border-gray-600 
                           hover:bg-gray-100 dark:hover:bg-gray-700 transition-all
                           flex items-center gap-2 font-medium"
                disabled={saving}
              >
                <FiX className="w-4 h-4" />
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                disabled={saving}
                className="glass-button flex items-center gap-2 px-5 py-2.5 text-sm"
              >
                {saving ? (
                  <>
                    <FiLoader className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FiSave className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </motion.button>
            </>
          )}
        </div>
      </motion.div>

      {/* Main Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20" />
        
        <div className="relative pt-8 px-6 pb-6">
          <div className="flex flex-col md:flex-row items-start gap-6">
            {/* Avatar */}
            <div className="relative group -mt-12">
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 
                            flex items-center justify-center text-4xl text-white font-bold 
                            shadow-2xl overflow-hidden ring-4 ring-white dark:ring-gray-800">
                {profileData.photoURL ? (
                  <img 
                    src={profileData.photoURL} 
                    alt={profileData.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-5xl">{profileData.avatar || profileData.name?.charAt(0).toUpperCase() || 'U'}</span>
                )}
              </div>
              
              <label 
                className={`absolute -bottom-1 -right-1 p-2.5 glass rounded-xl cursor-pointer
                           hover:shadow-lg transition-all group-hover:scale-110
                           ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
                {uploading ? (
                  <FiLoader className="w-4 h-4 animate-spin" />
                ) : (
                  <FiCamera className="w-4 h-4" />
                )}
              </label>
            </div>

            {/* Profile Info */}
            <div className="flex-1 space-y-4 w-full">
              {isEditing ? (
                // EDIT MODE
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={tempData.name}
                      onChange={(e) => setTempData({...tempData, name: e.target.value})}
                      className="glass-input"
                      placeholder="Enter your full name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={tempData.email}
                      disabled
                      className="glass-input opacity-60 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-400 mt-1">Email address cannot be changed</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Role
                    </label>
                    <input
                      type="text"
                      value={tempData.role}
                      onChange={(e) => setTempData({...tempData, role: e.target.value})}
                      className="glass-input"
                      placeholder="Your role (e.g., Developer, Designer)"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Location
                    </label>
                    <input
                      type="text"
                      value={tempData.location}
                      onChange={(e) => setTempData({...tempData, location: e.target.value})}
                      className="glass-input"
                      placeholder="City, Country"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Bio
                    </label>
                    <textarea
                      value={tempData.bio}
                      onChange={(e) => setTempData({...tempData, bio: e.target.value})}
                      className="glass-input h-28 resize-none"
                      placeholder="Tell us about yourself..."
                      maxLength={300}
                    />
                    <p className="text-xs text-gray-400 mt-1 text-right">
                      {tempData.bio?.length || 0}/300 characters
                    </p>
                  </div>

                  {/* Social Links */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Social Links
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Website
                        </label>
                        <input
                          type="text"
                          value={tempData.website}
                          onChange={(e) => setTempData({...tempData, website: e.target.value})}
                          className="glass-input text-sm"
                          placeholder="https://yourwebsite.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          GitHub
                        </label>
                        <input
                          type="text"
                          value={tempData.github}
                          onChange={(e) => setTempData({...tempData, github: e.target.value})}
                          className="glass-input text-sm"
                          placeholder="https://github.com/username"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Twitter
                        </label>
                        <input
                          type="text"
                          value={tempData.twitter}
                          onChange={(e) => setTempData({...tempData, twitter: e.target.value})}
                          className="glass-input text-sm"
                          placeholder="https://twitter.com/username"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          LinkedIn
                        </label>
                        <input
                          type="text"
                          value={tempData.linkedin}
                          onChange={(e) => setTempData({...tempData, linkedin: e.target.value})}
                          className="glass-input text-sm"
                          placeholder="https://linkedin.com/in/username"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-gray-400">Add full URLs including https://</p>
                  </div>
                </div>
              ) : (
                // VIEW MODE
                <>
                  <div>
                    <h2 className="text-2xl font-bold">{profileData.name || 'User'}</h2>
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                        <FiBriefcase className="w-4 h-4" />
                        {profileData.role || 'User'}
                      </span>
                      <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                        <FiMapPin className="w-4 h-4" />
                        {profileData.location || 'Not specified'}
                      </span>
                      <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                        <FiCalendar className="w-4 h-4" />
                        Joined {formatDate(profileData.joinDate)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <FiMail className="w-4 h-4" />
                    <span>{profileData.email || 'No email'}</span>
                  </div>
                  
                  <div className="p-4 glass rounded-xl bg-gradient-to-r from-blue-50/50 to-purple-50/50 
                                dark:from-blue-900/20 dark:to-purple-900/20">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {profileData.bio || 'No bio yet'}
                    </p>
                  </div>

                  {/* SOCIAL LINKS */}
                  <div className="flex flex-wrap gap-3 pt-1">
                    {profileData.website && profileData.website.trim() !== '' && (
                      <button
                        onClick={() => openLink(profileData.website)}
                        className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg 
                                   bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400
                                   hover:bg-blue-100 dark:hover:bg-blue-900/50
                                   transition-all duration-300 border border-blue-200 dark:border-blue-800"
                      >
                        <FiGlobe className="w-4 h-4" />
                        <span className="text-sm font-medium">{formatUrl(profileData.website) || 'Website'}</span>
                        <FiExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </button>
                    )}

                    {profileData.github && profileData.github.trim() !== '' && (
                      <button
                        onClick={() => openLink(profileData.github)}
                        className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg 
                                   bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300
                                   hover:bg-gray-200 dark:hover:bg-gray-600
                                   transition-all duration-300 border border-gray-200 dark:border-gray-600"
                      >
                        <FiGithub className="w-4 h-4" />
                        <span className="text-sm font-medium">{formatUrl(profileData.github) || 'GitHub'}</span>
                        <FiExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </button>
                    )}

                    {profileData.twitter && profileData.twitter.trim() !== '' && (
                      <button
                        onClick={() => openLink(profileData.twitter)}
                        className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg 
                                   bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400
                                   hover:bg-blue-100 dark:hover:bg-blue-900/50
                                   transition-all duration-300 border border-blue-200 dark:border-blue-800"
                      >
                        <FiTwitter className="w-4 h-4" />
                        <span className="text-sm font-medium">{formatUrl(profileData.twitter) || 'Twitter'}</span>
                        <FiExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </button>
                    )}

                    {profileData.linkedin && profileData.linkedin.trim() !== '' && (
                      <button
                        onClick={() => openLink(profileData.linkedin)}
                        className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg 
                                   bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400
                                   hover:bg-blue-100 dark:hover:bg-blue-900/50
                                   transition-all duration-300 border border-blue-200 dark:border-blue-800"
                      >
                        <FiLinkedin className="w-4 h-4" />
                        <span className="text-sm font-medium">{formatUrl(profileData.linkedin) || 'LinkedIn'}</span>
                        <FiExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </button>
                    )}

                    {!profileData.website && !profileData.github && !profileData.twitter && !profileData.linkedin && (
                      <p className="text-sm text-gray-400 italic">No social links added yet</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            className="glass-card text-center"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} 
                          flex items-center justify-center text-white mx-auto mb-3`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FiClock className="w-5 h-5 text-blue-500" />
            Recent Activity
          </h3>
          <button className="text-blue-500 hover:text-blue-600 text-sm font-medium transition-colors">
            View All
          </button>
        </div>
        
        <div className="space-y-3">
          {activities.map((activity, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-3 rounded-xl hover:glass transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{activity.icon}</span>
                <div>
                  <p className="font-medium">{activity.action}</p>
                </div>
              </div>
              <span className="text-sm text-gray-400">{activity.time}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;