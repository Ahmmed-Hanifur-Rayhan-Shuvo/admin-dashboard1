import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FiBell, FiGlobe, FiLock, FiUser, FiMoon, FiSun,
  FiMail, FiShield, FiToggleLeft, FiToggleRight 
} from 'react-icons/fi';
import { useTheme } from '../contexts/ThemeContext';

const Settings = () => {
  const { isDark, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    notifications: true,
    emailUpdates: true,
    twoFactor: false,
    autoSave: true,
    language: 'English',
    timezone: 'UTC+6',
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const settingsGroups = [
    {
      title: 'Preferences',
      icon: FiUser,
      settings: [
        { key: 'notifications', label: 'Push Notifications', description: 'Receive push notifications' },
        { key: 'emailUpdates', label: 'Email Updates', description: 'Receive email updates' },
        { key: 'autoSave', label: 'Auto Save', description: 'Auto save your work' },
      ]
    },
    {
      title: 'Security',
      icon: FiShield,
      settings: [
        { key: 'twoFactor', label: 'Two-Factor Authentication', description: 'Enable 2FA for extra security' },
      ]
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 
                       bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your application settings</p>
      </motion.div>

      {/* Theme Toggle Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          {isDark ? <FiMoon className="w-6 h-6 text-blue-500" /> : <FiSun className="w-6 h-6 text-yellow-500" />}
          <div>
            <h3 className="font-semibold">Theme</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isDark ? 'Dark Mode' : 'Light Mode'}
            </p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleTheme}
          className="text-2xl"
        >
          {isDark ? <FiSun className="text-yellow-400" /> : <FiMoon className="text-gray-700" />}
        </motion.button>
      </motion.div>

      {/* Settings Groups */}
      {settingsGroups.map((group, groupIndex) => (
        <motion.div
          key={group.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: groupIndex * 0.1 }}
          className="glass-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <group.icon className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold">{group.title}</h3>
          </div>
          <div className="space-y-4">
            {group.settings.map((setting) => (
              <div key={setting.key} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{setting.label}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{setting.description}</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleSetting(setting.key)}
                  className={`p-2 rounded-xl transition-all ${
                    settings[setting.key] 
                      ? 'bg-blue-500/20 text-blue-500' 
                      : 'bg-gray-200/50 dark:bg-gray-700/50 text-gray-400'
                  }`}
                >
                  {settings[setting.key] ? 
                    <FiToggleRight className="w-6 h-6" /> : 
                    <FiToggleLeft className="w-6 h-6" />
                  }
                </motion.button>
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      {/* Language & Timezone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card"
      >
        <h3 className="text-lg font-semibold mb-4">Regional Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Language
            </label>
            <select className="glass-input">
              <option>English</option>
              <option>Bengali</option>
              <option>Spanish</option>
              <option>French</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Timezone
            </label>
            <select className="glass-input">
              <option>UTC+6</option>
              <option>UTC+0</option>
              <option>UTC-5</option>
              <option>UTC+8</option>
            </select>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Settings;