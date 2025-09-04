// src/app/(routes)/admin/settings/services/settingsService.ts

import axios from 'axios';
import { getAuthHeader } from '@/helper/helper';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Types for the backend response
interface BackendSettings {
  _id: string;
  siteName: string;
  siteUrl: string;
  logoUrl: string;
  timezone: string;
  dateFormat: string;
  emailNotifications: boolean;
  marketingEmails: boolean;
  securityAlerts: boolean;
  twoFactorAuth: boolean;
  currency: string;
  paymentMethods: string[];
  isActive: boolean;
  version: string;
  createdAt: string;
  updatedAt: string;
}

// Frontend types
export interface Settings {
  id: string;
  siteName: string;
  siteUrl: string;
  logoUrl: string;
  timezone: string;
  dateFormat: string;
  emailNotifications: boolean;
  marketingEmails: boolean;
  securityAlerts: boolean;
  twoFactorAuth: boolean;
  currency: string;
  paymentMethods: string[];
  isActive: boolean;
  version: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsInput {
  siteName: string;
  siteUrl: string;
  timezone: string;
  dateFormat: string;
  emailNotifications: boolean;
  marketingEmails: boolean;
  securityAlerts: boolean;
  twoFactorAuth: boolean;
  currency: string;
  paymentMethods: string[];
}

// API Response type
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * Transform backend settings to frontend format
 */
const transformSettings = (backendSettings: BackendSettings): Settings => {
  const absolutize = (url?: string) => {
    if (!url) return url;
    if (/^https?:\/\//i.test(url)) return url;
    const base = (API_BASE_URL || '').replace(/\/$/, '');
    const path = url.startsWith('/') ? url : `/${url}`;
    return `${base}${path}`;
  };

  return {
    id: backendSettings._id,
    siteName: backendSettings.siteName,
    siteUrl: backendSettings.siteUrl,
    logoUrl: absolutize(backendSettings.logoUrl) || backendSettings.logoUrl,
    timezone: backendSettings.timezone,
    dateFormat: backendSettings.dateFormat,
    emailNotifications: backendSettings.emailNotifications,
    marketingEmails: backendSettings.marketingEmails,
    securityAlerts: backendSettings.securityAlerts,
    twoFactorAuth: backendSettings.twoFactorAuth,
    currency: backendSettings.currency,
    paymentMethods: backendSettings.paymentMethods,
    isActive: backendSettings.isActive,
    version: backendSettings.version,
    createdAt: backendSettings.createdAt,
    updatedAt: backendSettings.updatedAt
  };
};

/**
 * Service for managing application settings
 */
const settingsService = {
  /**
   * Get current settings
   */
  getSettings: async (): Promise<Settings> => {
    try {
      const response = await axios.get<ApiResponse<BackendSettings>>(`${API_BASE_URL}/settings`, {
        headers: getAuthHeader()
      });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to fetch settings');
      }
      
      return transformSettings(response.data.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
      throw error;
    }
  },

  /**
   * Update settings
   */
  updateSettings: async (settingsData: SettingsInput): Promise<Settings> => {
    try {
      const response = await axios.put<ApiResponse<BackendSettings>>(
        `${API_BASE_URL}/settings`,
        settingsData,
        {
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader()
          }
        }
      );
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to update settings');
      }
      
      return transformSettings(response.data.data);
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  },

  /**
   * Upload logo
   */
  uploadLogo: async (logoFile: File): Promise<{ logoUrl: string; settings: Settings }> => {
    try {
      const formData = new FormData();
      formData.append('logo', logoFile);
      
      const response = await axios.post<ApiResponse<{ logoUrl: string; settings: BackendSettings }>>(
        `${API_BASE_URL}/settings/logo`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...getAuthHeader()
          }
        }
      );
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to upload logo');
      }
      
      return {
        logoUrl: response.data.data.logoUrl,
        settings: transformSettings(response.data.data.settings)
      };
    } catch (error) {
      console.error('Error uploading logo:', error);
      throw error;
    }
  },

  /**
   * Remove logo (reset to default)
   */
  removeLogo: async (): Promise<Settings> => {
    try {
      const response = await axios.delete<ApiResponse<BackendSettings>>(`${API_BASE_URL}/settings/logo`, {
        headers: getAuthHeader()
      });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to remove logo');
      }
      
      return transformSettings(response.data.data);
    } catch (error) {
      console.error('Error removing logo:', error);
      throw error;
    }
  },

  /**
   * Reset all settings to default
   */
  resetSettings: async (): Promise<Settings> => {
    try {
      const response = await axios.post<ApiResponse<BackendSettings>>(`${API_BASE_URL}/settings/reset`, {}, {
        headers: getAuthHeader()
      });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to reset settings');
      }
      
      return transformSettings(response.data.data);
    } catch (error) {
      console.error('Error resetting settings:', error);
      throw error;
    }
  }
};

export default settingsService;