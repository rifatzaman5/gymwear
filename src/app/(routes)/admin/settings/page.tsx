// src/app/(routes)/admin/settings/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { FiSave, FiGlobe, FiLock, FiBell, FiCreditCard, FiUsers, FiUserPlus, FiUpload, FiX, FiRefreshCw } from 'react-icons/fi';
import Image from 'next/image';
import settingsService, { Settings, SettingsInput } from './services/settingsService';
import { userService, User } from '../users/service/userService';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  // State management
  const [formData, setFormData] = useState<Settings>({
    id: '',
    siteName: 'GymWear',
    siteUrl: 'https://gymwear.example.com',
    timezone: 'UTC+05:00',
    dateFormat: 'MM/DD/YYYY',
    logoUrl: '/images/logo.png',
    emailNotifications: true,
    marketingEmails: false,
    securityAlerts: true,
    twoFactorAuth: false,
    currency: 'USD',
    paymentMethods: ['credit_card', 'paypal'],
    isActive: true,
    version: '1.0.0',
    createdAt: '',
    updatedAt: ''
  });

  // Logo upload states
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  
  // Loading states
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [loadingTeamMembers, setLoadingTeamMembers] = useState(false);
  
  // Error state
  const [error, setError] = useState<string | null>(null);
  const [teamError, setTeamError] = useState<string | null>(null);
  
  // Team members state
  const [adminUsers, setAdminUsers] = useState<User[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (PNG, JPG, GIF, etc.)');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
  };

  const resetToCurrentLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
  };

  // Load admin users for team section
  const loadAdminUsers = async () => {
    setLoadingTeamMembers(true);
    setTeamError(null);
    try {
      const allUsers = await userService.getUsers();
      // Filter only admin users
      const admins = allUsers.filter(user => user.role === 'admin' && user.isActive);
      setAdminUsers(admins);
    } catch (err) {
      console.error('Failed to load admin users:', err);
      setTeamError('Failed to load team members. Please refresh the page.');
    } finally {
      setLoadingTeamMembers(false);
    }
  };

  // Load settings on component mount
  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      setError(null);
      try {
        const settings = await settingsService.getSettings();
        setFormData(settings);
      } catch (err) {
        console.error('Failed to load settings:', err);
        setError('Failed to load settings. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Load admin users when team tab is selected
  useEffect(() => {
    if (activeTab === 'team' && adminUsers.length === 0) {
      loadAdminUsers();
    }
  }, [activeTab, adminUsers.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    
    try {
      // First upload logo if selected
      let updatedSettings = formData;
      if (logoFile) {
        setUploadingLogo(true);
        const logoResult = await settingsService.uploadLogo(logoFile);
        updatedSettings = logoResult.settings;
        setFormData(updatedSettings);
        setLogoFile(null);
        setLogoPreview(null);
        setUploadingLogo(false);
      }
      
      // Prepare settings data for update
      const settingsInput: SettingsInput = {
        siteName: formData.siteName,
        siteUrl: formData.siteUrl,
        timezone: formData.timezone,
        dateFormat: formData.dateFormat,
        emailNotifications: formData.emailNotifications,
        marketingEmails: formData.marketingEmails,
        securityAlerts: formData.securityAlerts,
        twoFactorAuth: formData.twoFactorAuth,
        currency: formData.currency,
        paymentMethods: formData.paymentMethods
      };
      
      // Update settings
      const savedSettings = await settingsService.updateSettings(settingsInput);
      setFormData(savedSettings);
      
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      setError(error instanceof Error ? error.message : 'Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
      setUploadingLogo(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: <FiGlobe className="mr-2" /> },
    { id: 'notifications', label: 'Notifications', icon: <FiBell className="mr-2" /> },
    { id: 'security', label: 'Security', icon: <FiLock className="mr-2" /> },
    { id: 'billing', label: 'Billing', icon: <FiCreditCard className="mr-2" /> },
    { id: 'team', label: 'Team', icon: <FiUsers className="mr-2" /> },
  ];

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-sm text-gray-500">Loading settings...</p>
        </div>
        <div className="flex items-center justify-center py-12">
          <FiRefreshCw className="animate-spin h-8 w-8 text-indigo-600" />
          <span className="ml-2 text-gray-600">Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your account settings and preferences</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <FiX className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-sm font-medium text-red-800 hover:text-red-600"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="lg:grid lg:grid-cols-12 lg:gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-3">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-md ${
                  activeTab === tab.id
                    ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-500'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="mt-5 lg:mt-0 lg:col-span-9">
          <form onSubmit={handleSubmit} className="space-y-8">
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                  <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">General Settings</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">Manage your general application settings</p>
                  </div>
                  <div className="border-t border-gray-200 px-4 py-5 sm:px-6 space-y-4">
                    <div>
                      <label htmlFor="siteName" className="block text-sm font-medium text-gray-700">
                        Site Name
                      </label>
                      <input
                        type="text"
                        name="siteName"
                        id="siteName"
                        value={formData.siteName}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="siteUrl" className="block text-sm font-medium text-gray-700">
                        Site URL
                      </label>
                      <input
                        type="url"
                        name="siteUrl"
                        id="siteUrl"
                        value={formData.siteUrl}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="timezone" className="block text-sm font-medium text-gray-700">
                          Timezone
                        </label>
                        <select
                          id="timezone"
                          name="timezone"
                          value={formData.timezone}
                          onChange={handleChange}
                          className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        >
                          <option>UTC-12:00</option>
                          <option>UTC-05:00</option>
                          <option>UTC+00:00</option>
                          <option>UTC+05:00</option>
                          <option>UTC+08:00</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="dateFormat" className="block text-sm font-medium text-gray-700">
                          Date Format
                        </label>
                        <select
                          id="dateFormat"
                          name="dateFormat"
                          value={formData.dateFormat}
                          onChange={handleChange}
                          className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        >
                          <option>MM/DD/YYYY</option>
                          <option>DD/MM/YYYY</option>
                          <option>YYYY-MM-DD</option>
                        </select>
                      </div>
                    </div>

                    {/* Logo Upload Section */}
                    <div className="border-t border-gray-200 pt-6 mt-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Site Logo
                        </label>
                        <p className="text-sm text-gray-500 mb-4">
                          Upload your site logo. Recommended size: 100x100 pixels (square format). Maximum file size: 5MB.
                        </p>
                        
                        {/* Current Logo Display */}
                        <div className="flex items-center space-x-6">
                          <div className="flex-shrink-0">
                            <div className="relative">
                              <Image
                                src={logoPreview || formData.logoUrl}
                                alt="Current logo"
                                width={80}
                                height={80}
                                className="w-20 h-20 object-contain rounded-lg border border-gray-200 bg-white p-2"
                              />
                              {logoPreview && (
                                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                                  New
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-4">
                              {/* Upload Button */}
                              <label
                                htmlFor="logo-upload"
                                className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              >
                                <FiUpload className="mr-2 h-4 w-4" />
                                {logoPreview ? 'Change Logo' : 'Upload Logo'}
                              </label>
                              <input
                                id="logo-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleLogoChange}
                                className="sr-only"
                              />
                              
                              {/* Reset/Remove Buttons */}
                              {logoPreview && (
                                <>
                                  <button
                                    type="button"
                                    onClick={resetToCurrentLogo}
                                    className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                  >
                                    Reset
                                  </button>
                                  <button
                                    type="button"
                                    onClick={removeLogo}
                                    className="inline-flex items-center px-3 py-2 border border-red-300 shadow-sm text-sm leading-4 font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                  >
                                    <FiX className="mr-1 h-4 w-4" />
                                    Remove
                                  </button>
                                </>
                              )}
                            </div>
                            
                            {/* Logo Preview Info */}
                            {logoFile && (
                              <div className="mt-2">
                                <p className="text-sm text-gray-600">
                                  <strong>Selected:</strong> {logoFile.name} ({(logoFile.size / 1024).toFixed(1)} KB)
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Notification Preferences</h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">Manage how you receive notifications</p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6 space-y-4">
                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="emailNotifications"
                        name="emailNotifications"
                        type="checkbox"
                        checked={formData.emailNotifications}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="emailNotifications" className="font-medium text-gray-700">
                        Email Notifications
                      </label>
                      <p className="text-gray-500">Get notified about important updates and changes</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="marketingEmails"
                        name="marketingEmails"
                        type="checkbox"
                        checked={formData.marketingEmails}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="marketingEmails" className="font-medium text-gray-700">
                        Marketing Emails
                      </label>
                      <p className="text-gray-500">Receive our newsletter and promotional emails</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="securityAlerts"
                        name="securityAlerts"
                        type="checkbox"
                        checked={formData.securityAlerts}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="securityAlerts" className="font-medium text-gray-700">
                        Security Alerts
                      </label>
                      <p className="text-gray-500">Get notified about important security updates</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Security Settings</h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">Manage your account security settings</p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Two-factor authentication</h4>
                      <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                    </div>
                    <button
                      type="button"
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                        formData.twoFactorAuth ? 'bg-indigo-600' : 'bg-gray-200'
                      }`}
                      role="switch"
                      aria-checked={formData.twoFactorAuth}
                      onClick={() => setFormData(prev => ({ ...prev, twoFactorAuth: !prev.twoFactorAuth }))}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          formData.twoFactorAuth ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-medium text-gray-900">Change Password</h4>
                    <div className="mt-4 space-y-4">
                      <div>
                        <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                          Current Password
                        </label>
                        <input
                          type="password"
                          id="currentPassword"
                          name="currentPassword"
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          placeholder="Enter current password"
                        />
                      </div>
                      <div>
                        <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                          New Password
                        </label>
                        <input
                          type="password"
                          id="newPassword"
                          name="newPassword"
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          placeholder="Enter new password"
                        />
                      </div>
                      <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          id="confirmPassword"
                          name="confirmPassword"
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          placeholder="Confirm new password"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'billing' && (
              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Billing Information</h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">Manage your billing and payment methods</p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6 space-y-4">
                  <div>
                    <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
                      Currency
                    </label>
                    <select
                      id="currency"
                      name="currency"
                      value={formData.currency}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                    </select>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Payment Methods</h4>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input
                          id="credit_card"
                          name="paymentMethods"
                          type="checkbox"
                          checked={formData.paymentMethods.includes('credit_card')}
                          onChange={(e) => {
                            const { checked } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              paymentMethods: checked
                                ? [...prev.paymentMethods, 'credit_card']
                                : prev.paymentMethods.filter(method => method !== 'credit_card')
                            }));
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="credit_card" className="ml-2 block text-sm text-gray-700">
                          Credit Card
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          id="paypal"
                          name="paymentMethods"
                          type="checkbox"
                          checked={formData.paymentMethods.includes('paypal')}
                          onChange={(e) => {
                            const { checked } = e.target;
                            setFormData(prev => ({
                              ...prev,
                              paymentMethods: checked
                                ? [...prev.paymentMethods, 'paypal']
                                : prev.paymentMethods.filter(method => method !== 'paypal')
                            }));
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="paypal" className="ml-2 block text-sm text-gray-700">
                          PayPal
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg leading-6 font-medium text-gray-900">Team Members (Admins Only)</h3>
                      <p className="mt-1 max-w-2xl text-sm text-gray-500">
                        {loadingTeamMembers 
                          ? 'Loading admin users...' 
                          : `${adminUsers.length} active admin${adminUsers.length !== 1 ? 's' : ''} found`
                        }
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={loadAdminUsers}
                        disabled={loadingTeamMembers}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                      >
                        <FiRefreshCw className={`-ml-1 mr-2 h-4 w-4 ${loadingTeamMembers ? 'animate-spin' : ''}`} />
                        Refresh
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <FiUserPlus className="-ml-1 mr-2 h-5 w-5" />
                        Add Admin
                      </button>
                    </div>
                  </div>
                </div>

                {/* Error Alert for Team Members */}
                {teamError && (
                  <div className="border-t border-gray-200 px-4 py-4">
                    <div className="rounded-md bg-red-50 p-4">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <FiX className="h-5 w-5 text-red-400" />
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-red-800">Error loading team members</h3>
                          <div className="mt-2 text-sm text-red-700">
                            <p>{teamError}</p>
                          </div>
                          <div className="mt-4">
                            <button
                              type="button"
                              onClick={() => setTeamError(null)}
                              className="text-sm font-medium text-red-800 hover:text-red-600"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-200">
                  {/* Table Header */}
                  <div className="bg-gray-50 px-4 py-3 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Name</dt>
                    <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</dt>
                    <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Role</dt>
                    <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</dt>
                  </div>

                  {/* Loading State */}
                  {loadingTeamMembers && (
                    <div className="bg-white px-4 py-8 text-center">
                      <div className="flex items-center justify-center">
                        <FiRefreshCw className="animate-spin h-6 w-6 text-indigo-600 mr-2" />
                        <span className="text-sm text-gray-600">Loading admin users...</span>
                      </div>
                    </div>
                  )}

                  {/* Admin Users List */}
                  {!loadingTeamMembers && adminUsers.length > 0 && (
                    <>
                      {adminUsers.map((user, index) => (
                        <div
                          key={user._id}
                          className={`px-4 py-4 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6 border-t border-gray-200 ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                          }`}
                        >
                          <dd className="text-sm font-medium text-gray-900">{user.name}</dd>
                          <dd className="text-sm text-gray-500">{user.email}</dd>
                          <dd className="text-sm text-gray-500">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                              Admin
                            </span>
                          </dd>
                          <dd className="text-sm text-gray-500">
                            {user.lastLogin 
                              ? new Date(user.lastLogin).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              : 'Never'
                            }
                          </dd>
                        </div>
                      ))}
                    </>
                  )}

                  {/* Empty State */}
                  {!loadingTeamMembers && adminUsers.length === 0 && !teamError && (
                    <div className="bg-white px-4 py-8 text-center">
                      <FiUsers className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No admin users found</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        No active admin users are currently available in the system.
                      </p>
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={loadAdminUsers}
                          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          <FiRefreshCw className="-ml-1 mr-2 h-5 w-5" />
                          Refresh List
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || uploadingLogo}
                className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                  saving || uploadingLogo
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {saving || uploadingLogo ? (
                  <FiRefreshCw className="animate-spin -ml-1 mr-2 h-5 w-5" />
                ) : (
                  <FiSave className="-ml-1 mr-2 h-5 w-5" />
                )}
                {uploadingLogo ? 'Uploading Logo...' : saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;