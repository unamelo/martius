import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '../constants';

// Create the AuthContext
const AuthContext = createContext(null);

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Function to check if token is expired
  const isTokenExpired = (token) => {
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  };

  // Simple function to check if token is valid
  const checkToken = async () => {
    try {
      const token = localStorage.getItem(ACCESS_TOKEN);
      if (!token || isTokenExpired(token)) {
        console.log("No valid token to check");
        return false;
      }
      
      const response = await api.get('/');
      return true;
    } catch (error) {
      console.error("Token check failed:", error.response?.status);
      return false;
    }
  };

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem(ACCESS_TOKEN);
      if (token && !isTokenExpired(token)) {
        setIsAuthenticated(true);
        
        const tokenValid = await checkToken();
        
        if (tokenValid) {
          try {
            await fetchUserProfile();
          } catch (error) {
            console.error("Error during initialization:", error);
          }
        } else {
          setIsAuthenticated(false);
          localStorage.removeItem(ACCESS_TOKEN);
          localStorage.removeItem(REFRESH_TOKEN);
        }
      } else {
        setIsAuthenticated(false);
        localStorage.removeItem(ACCESS_TOKEN);
        localStorage.removeItem(REFRESH_TOKEN);
      }
      setLoading(false);
    };
    
    initializeAuth();
  }, []);

  // Listen for token refresh failures
  useEffect(() => {
    const handleTokenRefreshFailed = () => {
      console.log("Token refresh failed, logging out...");
      logout();
    };

    window.addEventListener('auth:tokenRefreshFailed', handleTokenRefreshFailed);
    return () => {
      window.removeEventListener('auth:tokenRefreshFailed', handleTokenRefreshFailed);
    };
  }, []);

  // Login function
  const login = async (username, password) => {
    setLoading(true);
    try {
      // For login, use x-www-form-urlencoded as FastAPI OAuth expects this format
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);
      
      const response = await api.post('/token', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      

      // Decode and print JWT token payload
      try {
        const token = response.data.access_token;
        const payload = JSON.parse(atob(token.split('.')[1]));
      } catch (e) {
        console.error("Error decoding token:", e);
      }

      localStorage.setItem(ACCESS_TOKEN, response.data.access_token);
      
      // Set authenticated state immediately
      setIsAuthenticated(true);
      
      try {
        // Try to fetch user profile
        await fetchUserProfile();
      } catch (profileError) {
        console.error("Failed to fetch profile after login:", profileError);
        // If profile fetch fails, we should still be logged in
        // The error will be handled by the API interceptor
      }
      
      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      console.error("Error details:", error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.detail || "Login failed" 
      };
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/users/register', {
        email,
        password
      });
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || "Registration failed" 
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call the backend logout endpoint to sign out from Supabase
      if (isAuthenticated) {
        await api.post('/users/logout');
      }
    } catch (error) {
      console.error('Error during logout:', error);
      // Continue with local logout even if the API call fails
    } finally {
      // Clear all tokens and state
      localStorage.removeItem(ACCESS_TOKEN);
      localStorage.removeItem(REFRESH_TOKEN);
      setUser(null);
      setIsAuthenticated(false);
      
      // Clear Authorization header
      api.defaults.headers.common['Authorization'] = '';
    }
  };

  // Fetch user profile
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem(ACCESS_TOKEN);
      
      // Decode and print JWT token payload for comparison
      try {
        if (token) {
          const payload = JSON.parse(atob(token.split('.')[1]));
        }
      } catch (e) {
        console.error("Error decoding token during profile fetch:", e);
      }
      
      const response = await api.get('/users/me');
      setUser(response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
      console.error("Error details:", error.response?.data || error.message);
      console.error("Error status:", error.response?.status);
      
      // If there's a specific error message from the backend, log it
      if (error.response?.data?.detail) {
        console.error("Backend error detail:", error.response.data.detail);
      }
      
      // Don't invalidate authentication state on profile fetch failure
      // This prevents automatic logout if profile fetch fails
      return null;
    }
  };

  // Provide the context value
  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    fetchUserProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
