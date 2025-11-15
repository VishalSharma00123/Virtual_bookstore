// components/Admin/AdminSidebar.jsx
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FiHome, 
  FiUsers, 
  FiBook, 
  FiShoppingCart, 
  FiPlus,
  FiList
} from 'react-icons/fi';

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: FiHome },
    { path: '/admin/users', label: 'Users', icon: FiUsers },
    { path: '/admin/books', label: 'Books', icon: FiBook },
    { path: '/admin/orders', label: 'Orders', icon: FiShoppingCart },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className={`bg-gray-800 text-white transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="p-4">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <h1 className="text-xl font-bold">BookNook Admin</h1>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-gray-400 hover:text-white"
          >
            <FiList />
          </button>
        </div>
      </div>

      <nav className="mt-8">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center px-4 py-3 text-left hover:bg-gray-700 transition-colors ${
                isActive(item.path) ? 'bg-gray-700 border-r-4 border-blue-500' : ''
              }`}
            >
              <Icon className={`${collapsed ? 'mx-auto' : 'mr-3'} text-lg`} />
              {!collapsed && (
                <span className="font-medium">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Actions */}
      {!collapsed && (
        <div className="mt-8 px-4">
          <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-3">
            Quick Actions
          </h3>
          <button
            onClick={() => navigate('/admin/books/add')}
            className="w-full flex items-center px-3 py-2 text-sm bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <FiPlus className="mr-2" />
            Add New Book
          </button>
        </div>
      )}

      {/* Admin Info */}
      {!collapsed && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-700 rounded-lg p-3">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold">A</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">Admin</p>
                <p className="text-xs text-gray-400">Administrator</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSidebar;