// components/Admin/AdminProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

const AdminProtectedRoute = ({ children }) => {
  const adminToken = localStorage.getItem('adminToken');
  const adminUser = localStorage.getItem('adminUser');
  
  if (!adminToken || !adminUser) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default AdminProtectedRoute;