import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPackage, FiTruck, FiCheckCircle, FiClock, FiArrowLeft, FiX } from 'react-icons/fi';
import Header from '../Header/Header';

const MyOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [orderItems, setOrderItems] = useState({});

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      
      if (!userId) {
        navigate('/login');
        return;
      }

      const response = await fetch(`http://localhost:8080/bookstore/orders/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const ordersData = await response.json();
        setOrders(ordersData.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)));
        
        // Fetch items for each order
        for (const order of ordersData) {
          fetchOrderItems(order.id);
        }
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderItems = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8080/api/order-items/order/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const items = await response.json();
        setOrderItems(prev => ({
          ...prev,
          [orderId]: items
        }));
      }
    } catch (err) {
      console.error('Error fetching order items:', err);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    setCancellingOrderId(orderId);

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:8080/bookstore/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Update the order status in the local state
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === orderId 
              ? { ...order, status: 'CANCELLED' }
              : order
          )
        );
        
        alert('Order cancelled successfully!');
      } else {
        const errorData = await response.text();
        alert(errorData || 'Failed to cancel order');
      }
    } catch (err) {
      console.error('Error cancelling order:', err);
      alert('Error cancelling order. Please try again.');
    } finally {
      setCancellingOrderId(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return <FiClock className="text-yellow-500" />;
      case 'PROCESSING':
      case 'SHIPPED':
        return <FiTruck className="text-blue-500" />;
      case 'DELIVERED':
        return <FiCheckCircle className="text-green-500" />;
      case 'CANCELLED':
        return <FiX className="text-red-500" />;
      default:
        return <FiPackage className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800';
      case 'SHIPPED':
        return 'bg-indigo-100 text-indigo-800';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="text-xl">Loading orders...</div>
        </div>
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
          <FiArrowLeft /> Back to Books
        </button>

        <h1 className="text-3xl font-bold mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <FiPackage className="text-6xl text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-4">Start shopping to see your orders here!</p>
            <button
              onClick={() => navigate('/books')}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
            >
              Browse Books
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-xl font-semibold">Order #{order.id}</h2>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">
                        Placed on {formatDate(order.orderDate)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-indigo-600">
                        ${order.totalAmount?.toFixed(2) || '0.00'}
                      </p>
                      <p className="text-sm text-gray-600">Total Amount</p>
                    </div>
                  </div>

                  {/* Order Status Timeline - Hide for cancelled orders */}
                  {order.status !== 'CANCELLED' && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            order.status !== 'CANCELLED' ? 'bg-green-500' : 'bg-red-500'
                          }`}>
                            <FiCheckCircle className="text-white text-sm" />
                          </div>
                          <div className={`h-1 w-24 ${
                            ['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.status) ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>
                        </div>
                        
                        <div className="flex items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            ['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.status) ? 'bg-green-500' : 'bg-gray-300'
                          }`}>
                            <FiPackage className="text-white text-sm" />
                          </div>
                          <div className={`h-1 w-24 ${
                            ['SHIPPED', 'DELIVERED'].includes(order.status) ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>
                        </div>
                        
                        <div className="flex items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            ['SHIPPED', 'DELIVERED'].includes(order.status) ? 'bg-green-500' : 'bg-gray-300'
                          }`}>
                            <FiTruck className="text-white text-sm" />
                          </div>
                          <div className={`h-1 w-24 ${
                            order.status === 'DELIVERED' ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>
                        </div>
                        
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          order.status === 'DELIVERED' ? 'bg-green-500' : 'bg-gray-300'
                        }`}>
                          <FiCheckCircle className="text-white text-sm" />
                        </div>
                      </div>
                      
                      <div className="flex justify-between mt-2">
                        <span className="text-xs text-gray-600">Order Placed</span>
                        <span className="text-xs text-gray-600">Processing</span>
                        <span className="text-xs text-gray-600">Shipped</span>
                        <span className="text-xs text-gray-600">Delivered</span>
                      </div>
                    </div>
                  )}

                  {/* Show cancellation message */}
                  {order.status === 'CANCELLED' && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-800">
                        This order has been cancelled. If you paid for this order, 
                        the refund will be processed within 5-7 business days.
                      </p>
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Order Items</h3>
                    {orderItems[order.id] ? (
                      <div className="space-y-3">
                        {orderItems[order.id].map((item) => (
                          <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded">
                            <img
                              src={item.book?.coverImageUrl}
                              alt={item.book?.title}
                              className="w-16 h-20 object-cover rounded"
                              onError={(e) => {
                                e.target.src = "https://via.placeholder.com/64x80?text=No+Cover";
                              }}
                            />
                            <div className="flex-1">
                              <h4 className="font-medium">{item.book?.title}</h4>
                              <p className="text-sm text-gray-600">{item.book?.author}</p>
                              <p className="text-sm">
                                Quantity: {item.quantity} × ${item.price?.toFixed(2)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">
                                ${(item.quantity * item.price).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">Loading items...</p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex gap-3">
                    {/* <button
                      onClick={() => navigate(`/order/${order.id}`)}
                      className="px-4 py-2 border border-indigo-600 text-indigo-600 rounded hover:bg-indigo-50"
                    >
                      View Details
                    </button> */}
                    {order.status === 'DELIVERED' && (
                      <button className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                        Rate & Review
                      </button>
                    )}
                    {order.status === 'PENDING' && (
                      <button 
                        onClick={() => handleCancelOrder(order.id)}
                        disabled={cancellingOrderId === order.id}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {cancellingOrderId === order.id ? 'Cancelling...' : 'Cancel Order'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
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

export default MyOrders;