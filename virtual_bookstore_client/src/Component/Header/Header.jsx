import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiUser, FiLogOut, FiPackage } from 'react-icons/fi';

const Header = () => {
  const navigate = useNavigate();
  const [cartItemCount, setCartItemCount] = useState(0);
  const username = localStorage.getItem('username');

  useEffect(() => {
    fetchCartItemCount();
    
    // Listen for cart updates
    const handleCartUpdate = () => fetchCartItemCount();
    window.addEventListener('cartUpdated', handleCartUpdate);
    
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  const fetchCartItemCount = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const cartResponse = await fetch('http://localhost:8080/bookstore/cart/byUser', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (cartResponse.ok) {
        const cartData = await cartResponse.json();
        setCartItemCount(cartData.length);
      }
    } catch (err) {
      console.error('Error fetching cart count:', err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 
            className="text-2xl font-bold text-indigo-600 cursor-pointer"
            onClick={() => navigate('/books')}
          >
            BookNook
          </h1>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/orders')}
              className="flex items-center gap-2 text-gray-700 hover:text-indigo-600"
            >
              <FiPackage className="text-xl" />
              <span className="hidden sm:inline">Orders</span>
            </button>
            
            <button
              onClick={() => navigate('/cart')}
              className="relative flex items-center gap-2 text-gray-700 hover:text-indigo-600"
            >
              <FiShoppingCart className="text-xl" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
              <span className="hidden sm:inline">Cart</span>
            </button>
            
            <div className="flex items-center gap-2 text-gray-700">
              <FiUser />
              <span className="hidden sm:inline">{username}</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-700 hover:text-red-600"
            >
              <FiLogOut />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;