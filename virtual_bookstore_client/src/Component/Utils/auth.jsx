// utils/auth.js
export const checkAuth = () => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    
    // Both token and username should exist
    return !!(token && username);
  };
  
  export const handleAuthError = (error, navigate) => {
    if (error.status === 401 || error.message === 'Not authenticated' || error.message === 'Session expired') {
      // Clear auth data
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('userId');
      
      // Navigate to login
      navigate('/login', { 
        state: { message: 'Session expired. Please login again.' } 
      });
      return true;
    }
    return false;
  };