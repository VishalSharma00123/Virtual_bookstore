import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiTrash2, FiArrowLeft, FiShoppingBag } from 'react-icons/fi';
import Header from '../Header/Header';

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchUserAndCartItems();
  }, []);

  const fetchUserAndCartItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const username = localStorage.getItem('username');
      
      if (!token || !username) {
        navigate('/login');
        return;
      }

      // First, get user data
      const userResponse = await fetch(`http://localhost:8080/bookstore/searchByUsername?username=${username}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!userResponse.ok) {
        if (userResponse.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('username');
          navigate('/login');
          return;
        }
        throw new Error('Failed to get user data');
      }

      const userData = await userResponse.json();
      setUser(userData);

      // Then get cart items using the user data
      const cartResponse = await fetch('http://localhost:8080/bookstore/cart/byUser', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData) // Send the complete user object
      });

      if (!cartResponse.ok) {
        if (cartResponse.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('username');
          navigate('/login');
          return;
        }
        throw new Error('Failed to get cart items');
      }

      const cartData = await cartResponse.json();
      console.log('Cart data received:', cartData); // Debug log
      setCartItems(Array.isArray(cartData) ? cartData : []);
      
    } catch (err) {
      console.error('Error fetching cart items:', err);
      alert('Error loading cart: ' + err.message);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8080/bookstore/cart/update/${cartItemId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          quantity: newQuantity
        })
      });

      if (response.ok) {
        // Update local state immediately for better UX
        setCartItems(prevItems => 
          prevItems.map(item => 
            item.id === cartItemId 
              ? { ...item, quantity: newQuantity }
              : item
          )
        );
        // Also refresh from server
        fetchUserAndCartItems();
      } else if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        navigate('/login');
      } else {
        throw new Error('Failed to update quantity');
      }
    } catch (err) {
      console.error('Error updating quantity:', err);
      alert('Error updating quantity: ' + err.message);
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8080/bookstore/cart/${cartItemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setCartItems(cartItems.filter(item => item.id !== cartItemId));
        // Dispatch event to update cart count in header
        window.dispatchEvent(new Event('cartUpdated'));
      } else if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        navigate('/login');
      } else {
        throw new Error('Failed to remove item');
      }
    } catch (err) {
      console.error('Error removing from cart:', err);
      alert('Error removing item from cart: ' + err.message);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      // Add validation to ensure values are numbers
      const price = parseFloat(item.book?.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      return total + (price * quantity);
    }, 0);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    
    // Pass cart data to checkout
    navigate('/checkout', { 
      state: { 
        cartItems: cartItems,
        user: user,
        total: calculateTotal()
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-2xl">Loading cart...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/books')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <FiArrowLeft /> Continue Shopping
        </button>

        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <FiShoppingBag className="text-6xl text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-4">Add some books to get started!</p>
            <button
              onClick={() => navigate('/books')}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
            >
              Browse Books
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-4 border-b last:border-b-0">
                    <div className="flex gap-4">
                      <img
                        src={item.book?.coverImageUrl}
                        alt={item.book?.title || 'Book'}
                        className="w-24 h-32 object-cover rounded"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/96x128?text=No+Cover";
                        }}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{item.book?.title || 'Unknown Title'}</h3>
                        <p className="text-gray-600 text-sm">{item.book?.author || 'Unknown Author'}</p>
                        <p className="text-indigo-600 font-bold mt-2">
                          ${parseFloat(item.book?.price || 0).toFixed(2)}
                        </p>
                        <p className="text-gray-500 text-xs">
                          Stock: {item.book?.stock || 0}
                        </p>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <FiTrash2 />
                        </button>
                        <div className="flex items-center border rounded">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-2 py-1 hover:bg-gray-100"
                            disabled={item.quantity <= 1}
                          >
                            -
                          </button>
                          <span className="px-3 py-1 border-x">{item.quantity || 0}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-2 py-1 hover:bg-gray-100"
                            disabled={item.quantity >= (item.book?.stock || 0)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6 sticky top-24">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                
                <div className="space-y-2 mb-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {item.book?.title || 'Unknown'} x {item.quantity || 0}
                      </span>
                      <span>${(parseFloat(item.book?.price || 0) * parseInt(item.quantity || 0)).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Subtotal</span>
                    <span>${calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Shipping</span>
                    <span className="text-green-600">Free</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg border-t pt-2">
                    <span>Total</span>
                    <span>${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
                
                <button
                  onClick={handleCheckout}
                  disabled={cartItems.length === 0}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 mt-6 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Proceed to Checkout (${calculateTotal().toFixed(2)})
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; {new Date().getFullYear()} BookNook Virtual Bookstore. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Cart;