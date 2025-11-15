// components/Checkout.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  CreditCard, 
  Truck, 
  DollarSign, 
  Smartphone,
  ChevronRight,
  Check,
  AlertCircle
} from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  
  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  });

  const [paymentMethod, setPaymentMethod] = useState('');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });

  const [orderSummary, setOrderSummary] = useState({
    subtotal: 0,
    shipping: 40,
    tax: 0,
    total: 0
  });

  useEffect(() => {
    // Check if cart data was passed from Cart component
    if (location.state?.cartItems) {
      setCartItems(location.state.cartItems);
      setUser(location.state.user);
    } else {
      // Fallback: fetch cart items if not passed
      fetchCartItems();
    }
  }, [location.state]);

  useEffect(() => {
    calculateOrderSummary();
  }, [cartItems]);

  const fetchCartItems = async () => {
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
        throw new Error('Failed to get user data');
      }

      const userData = await userResponse.json();
      setUser(userData);

      // Then get cart items
      const cartResponse = await fetch('http://localhost:8080/bookstore/cart/byUser', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      if (!cartResponse.ok) {
        throw new Error('Failed to get cart items');
      }

      const cartData = await cartResponse.json();
      console.log('Cart data in checkout:', cartData);
      setCartItems(Array.isArray(cartData) ? cartData : []);
    } catch (error) {
      console.error('Error fetching cart:', error);
      alert('Error loading cart items. Please try again.');
    }
  };
  
  const calculateOrderSummary = () => {
    const subtotal = cartItems.reduce((sum, item) => {
      const price = parseFloat(item.book?.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      return sum + (price * quantity);
    }, 0);
  
    const tax = subtotal * 0.08;
    const total = subtotal + orderSummary.shipping + tax;
  
    setOrderSummary({
      ...orderSummary,
      subtotal,
      tax,
      total
    });
  };

  const validateShippingInfo = () => {
    const required = ['fullName', 'email', 'phone', 'address', 'city', 'state', 'zipCode'];
    for (let field of required) {
      if (!shippingInfo[field]) {
        alert(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
        return false;
      }
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(shippingInfo.email)) {
      alert('Please enter a valid email address');
      return false;
    }
    
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(shippingInfo.phone)) {
      alert('Please enter a valid 10-digit phone number');
      return false;
    }
    
    return true;
  };

  const validateCardDetails = () => {
    if (!cardDetails.cardNumber || !cardDetails.cardHolder || 
        !cardDetails.expiryMonth || !cardDetails.expiryYear || !cardDetails.cvv) {
      alert('Please fill in all card details');
      return false;
    }
    
    const cardNumberRegex = /^[0-9]{16}$/;
    if (!cardNumberRegex.test(cardDetails.cardNumber.replace(/\s/g, ''))) {
      alert('Please enter a valid 16-digit card number');
      return false;
    }
    
    const cvvRegex = /^[0-9]{3,4}$/;
    if (!cvvRegex.test(cardDetails.cvv)) {
      alert('Please enter a valid CVV');
      return false;
    }
    
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !validateShippingInfo()) {
      return;
    }
    
    if (currentStep === 2 && !paymentMethod) {
      alert('Please select a payment method');
      return;
    }
    
    if (currentStep === 2 && paymentMethod === 'card' && !validateCardDetails()) {
      return;
    }
    
    setCurrentStep(currentStep + 1);
  };

  const handlePreviousStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const getUserIdFromToken = () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.warn('No token found in localStorage');
        return null;
      }
      
      const actualToken = token.startsWith('Bearer ') ? token.substring(7) : token;
      const parts = actualToken.split('.');
      
      if (parts.length !== 3) {
        console.error('Invalid token format');
        return null;
      }
      
      const payload = JSON.parse(atob(parts[1]));
      console.log('Decoded token payload:', payload);
      
      const UserId = localStorage.getItem('userId');
      const userId = UserId || payload.userId || payload.id || (user ? user.id : 1); 
      
      if (!userId) {
        console.error('No user ID found in token payload');
        console.log('Available claims in token:', Object.keys(payload));
        return null;
      }
      
      const numericUserId = typeof userId === 'string' ? parseInt(userId, 10) : userId;
      
      if (isNaN(numericUserId)) {
        console.error('Invalid user ID format:', userId);
        return null;
      }
      
      return numericUserId;
      
    } catch (error) {
      console.error('Error extracting user ID from token:', error);
      return null;
    }
  };

  const createOrder = async (transactionId = null) => {
    try {
      const userId = getUserIdFromToken();
      
      const orderRequest = {
        userId: userId,
        totalAmount: orderSummary.total
      };
      
      console.log('Creating order with:', orderRequest);
      
      const response = await fetch('http://localhost:8080/bookstore/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(orderRequest)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Order creation failed:', response.status, errorText);
        throw new Error(`Failed to create order: ${response.status}`);
      }
      
      const orderData = await response.json();
      console.log('Order created:', orderData);
      
      return { 
        success: true, 
        orderId: orderData.id,
        order: orderData 
      };
    } catch (error) {
      console.error('Create order error:', error);
      throw error;
    }
  };

  const clearCart = async (orderId) => {
    try {
      // Clear each cart item individually
      for (const item of cartItems) {
        const response = await fetch(`http://localhost:8080/bookstore/cart/${item.id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (!response.ok) {
          console.error(`Failed to clear cart item ${item.id}`);
        }
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const processPayment = async () => {
    setLoading(true);
    
    try {
      let paymentResponse;
      let orderId;
      
      switch (paymentMethod) {
        case 'cod':
          const codOrder = await createOrder();
          orderId = codOrder.orderId;
          paymentResponse = await processCODPayment(orderId);
          break;
          
        case 'card':
          const cardOrder = await createOrder();
          orderId = cardOrder.orderId;
          paymentResponse = await processCardPayment(orderId);
          break;
          
        case 'razorpay':
          paymentResponse = await processRazorpayPayment();
          break;
          
        default:
          throw new Error('Invalid payment method');
      }
      
      if (paymentResponse.success) {
        if (paymentMethod !== 'razorpay') {
          await clearCart(orderId || paymentResponse.orderId);
          navigate(`/order-confirmation/${orderId || paymentResponse.orderId}`);
        }
      } else {
        throw new Error(paymentResponse.error || 'Payment failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert(`Payment failed: ${error.message}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const processCODPayment = async (orderId) => {
    try {
      const response = await fetch('http://localhost:8080/api/payment/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          orderId: orderId,
          paymentMethod: 'COD',
          amount: orderSummary.total,
          userId: getUserIdFromToken()
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { ...data, orderId: orderId };
    } catch (error) {
      console.error('COD payment error:', error);
      throw error;
    }
  };
  
  const processCardPayment = async (orderId) => {
    try {
      const response = await fetch('http://localhost:8080/api/payment/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          orderId: orderId,
          paymentMethod: 'CARD',
          amount: orderSummary.total,
          userId: getUserIdFromToken(),
          cardNumber: cardDetails.cardNumber.replace(/\s/g, ''),
          cardHolderName: cardDetails.cardHolder,
          expiryMonth: cardDetails.expiryMonth,
          expiryYear: cardDetails.expiryYear,
          cvv: cardDetails.cvv
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { ...data, orderId: orderId };
    } catch (error) {
      console.error('Card payment error:', error);
      throw error;
    }
  };

  const processRazorpayPayment = async () => {
    try {
      const orderData = await createOrder();
      
      if (!orderData || !orderData.orderId) {
        throw new Error('Failed to create order');
      }
  
      console.log('Order created successfully:', orderData);
  
      const response = await fetch('http://localhost:8080/api/payment/razorpay/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          orderId: orderData.orderId,
          amount: orderSummary.total,
          userId: getUserIdFromToken()
        })
      });
      
      console.log('Razorpay response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Razorpay error response:', errorData);
        throw new Error(errorData.error || 'Failed to create Razorpay order');
      }
      
      const razorpayOrder = await response.json();
      console.log('Razorpay order created:', razorpayOrder);
      
      const options = {
        key: 'rzp_test_kNiNOs5I4sMxJA',
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Your Bookstore',
        description: `Order #${orderData.orderId}`,
        order_id: razorpayOrder.razorpayOrderId,
        handler: async function (response) {
          console.log('Razorpay payment response:', response);
          
          try {
            const verifyResponse = await fetch('http://localhost:8080/api/payment/razorpay/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              },
              body: JSON.stringify({
                orderId: orderData.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              })
            });
            
            const verifyResult = await verifyResponse.json();
            console.log('Payment verification result:', verifyResult);
            
            if (verifyResult.success) {
              await clearCart(orderData.orderId);
              navigate(`/order-confirmation/${orderData.orderId}`);
            } else {
              alert('Payment verification failed: ' + (verifyResult.error || 'Unknown error'));
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            alert('Payment verification failed');
          }
        },
        prefill: {
          name: shippingInfo.fullName,
          email: shippingInfo.email,
          contact: shippingInfo.phone
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: function() {
            console.log('Payment cancelled by user');
            setLoading(false);
          }
        }
      };
      
      // Complete the Razorpay instance creation
      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
      
      return { success: true };
      
    } catch (error) {
      console.error('Razorpay payment error:', error);
      throw error;
    }
  };
  
  const renderProgressBar = () => {
  const steps = ['Shipping', 'Payment', 'Review'];
  
  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <div className="flex items-center">
            <div className={`
              w-10 h-10 rounded-full flex items-center justify-center
              ${currentStep > index + 1 ? 'bg-green-500 text-white' : 
                currentStep === index + 1 ? 'bg-blue-500 text-white' : 
                'bg-gray-300 text-gray-600'}
            `}>
              {currentStep > index + 1 ? <Check size={20} /> : index + 1}
            </div>
            <span className={`ml-2 ${currentStep >= index + 1 ? 'font-semibold' : 'text-gray-500'}`}>
              {step}
            </span>
          </div>
          {index < steps.length - 1 && (
            <ChevronRight className="mx-4 text-gray-400" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const renderShippingForm = () => (
  <div className="space-y-4">
    <h2 className="text-2xl font-bold mb-4">Shipping Information</h2>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-gray-700 mb-2">Full Name *</label>
        <input
          type="text"
          value={shippingInfo.fullName}
          onChange={(e) => setShippingInfo({...shippingInfo, fullName: e.target.value})}
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
      </div>
      
      <div>
        <label className="block text-gray-700 mb-2">Email *</label>
        <input
          type="email"
          value={shippingInfo.email}
          onChange={(e) => setShippingInfo({...shippingInfo, email: e.target.value})}
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
      </div>
      
      <div>
        <label className="block text-gray-700 mb-2">Phone *</label>
        <input
          type="tel"
          value={shippingInfo.phone}
          onChange={(e) => setShippingInfo({...shippingInfo, phone: e.target.value})}
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="10-digit mobile number"
          required
        />
      </div>
      
      <div>
        <label className="block text-gray-700 mb-2">Country</label>
        <input
          type="text"
          value={shippingInfo.country}
          className="w-full p-2 border rounded bg-gray-100"
          disabled
        />
      </div>
    </div>
    
    <div>
      <label className="block text-gray-700 mb-2">Address *</label>
      <textarea
        value={shippingInfo.address}
        onChange={(e) => setShippingInfo({...shippingInfo, address: e.target.value})}
        className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        rows="3"
        required
      />
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-gray-700 mb-2">City *</label>
        <input
          type="text"
          value={shippingInfo.city}
          onChange={(e) => setShippingInfo({...shippingInfo, city: e.target.value})}
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
      </div>
      
      <div>
        <label className="block text-gray-700 mb-2">State *</label>
        <input
          type="text"
          value={shippingInfo.state}
          onChange={(e) => setShippingInfo({...shippingInfo, state: e.target.value})}
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
      </div>
      
      <div>
        <label className="block text-gray-700 mb-2">Zip Code *</label>
        <input
          type="text"
          value={shippingInfo.zipCode}
          onChange={(e) => setShippingInfo({...shippingInfo, zipCode: e.target.value})}
          className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
      </div>
    </div>
  </div>
);

const renderPaymentForm = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold mb-4">Payment Method</h2>
    
    <div className="space-y-3">
      <label className="flex items-center p-4 border rounded cursor-pointer hover:bg-gray-50">
        <input
          type="radio"
          name="paymentMethod"
          value="cod"
          checked={paymentMethod === 'cod'}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="mr-3"
        />
        <DollarSign className="mr-3" />
        <div>
          <p className="font-semibold">Cash on Delivery</p>
          <p className="text-sm text-gray-600">Pay when you receive your order</p>
        </div>
      </label>
      
      <label className="flex items-center p-4 border rounded cursor-pointer hover:bg-gray-50">
        <input
          type="radio"
          name="paymentMethod"
          value="card"
          checked={paymentMethod === 'card'}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="mr-3"
        />
        <CreditCard className="mr-3" />
        <div>
          <p className="font-semibold">Credit/Debit Card</p>
          <p className="text-sm text-gray-600">Secure payment with your card</p>
        </div>
      </label>
      
      <label className="flex items-center p-4 border rounded cursor-pointer hover:bg-gray-50">
        <input
          type="radio"
          name="paymentMethod"
          value="razorpay"
          checked={paymentMethod === 'razorpay'}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="mr-3"
        />
        <CreditCard className="mr-3" />
        <div>
          <p className="font-semibold">Razorpay</p>
          <p className="text-sm text-gray-600">Pay using Cards, UPI, NetBanking, Wallets</p>
        </div>
      </label>
    </div>
    
    {paymentMethod === 'card' && (
      <div className="mt-6 p-4 border rounded-lg bg-gray-50">
        <h3 className="font-semibold mb-4">Card Details</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">Card Number *</label>
            <input
              type="text"
              value={cardDetails.cardNumber}
              onChange={(e) => {
                const value = e.target.value.replace(/\s/g, '');
                const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
                if (value.length <= 16) {
                  setCardDetails({...cardDetails, cardNumber: formatted});
                }
              }}
              placeholder="1234 5678 9012 3456"
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              maxLength="19"
              required
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-2">Card Holder Name *</label>
            <input
              type="text"
              value={cardDetails.cardHolder}
              onChange={(e) => setCardDetails({...cardDetails, cardHolder: e.target.value})}
              placeholder="JOHN DOE"
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              required
            />
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-700 mb-2">Expiry Month *</label>
              <select
                value={cardDetails.expiryMonth}
                onChange={(e) => setCardDetails({...cardDetails, expiryMonth: e.target.value})}
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              >
                <option value="">MM</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>
                    {String(i + 1).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-700 mb-2">Expiry Year *</label>
              <select
                value={cardDetails.expiryYear}
                onChange={(e) => setCardDetails({...cardDetails, expiryYear: e.target.value})}
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              >
                <option value="">YYYY</option>
                {[...Array(10)].map((_, i) => {
                  const year = new Date().getFullYear() + i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-700 mb-2">CVV *</label>
              <input
                type="text"
                value={cardDetails.cvv}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  if (value.length <= 4) {
                    setCardDetails({...cardDetails, cvv: value});
                  }
                }}
                placeholder="123"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                maxLength="4"
                required
              />
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex items-start">
          <AlertCircle size={16} className="text-gray-500 mt-0.5 mr-2 flex-shrink-0" />
          <p className="text-xs text-gray-500">
            Your card information is encrypted and secure. We do not store your card details.
          </p>
        </div>
      </div>
    )}
    
    {paymentMethod === 'razorpay' && (
      <div className="mt-6 p-4 border rounded-lg bg-blue-50">
        <div className="flex items-center mb-2">
          <CreditCard className="mr-2 text-blue-600" />
          <h3 className="font-semibold">Razorpay Payment</h3>
        </div>
        <p className="text-sm text-gray-700">
          You will be redirected to Razorpay secure checkout.
        </p>
        <p className="text-sm text-gray-700 mt-2">
          Supports: Credit/Debit Cards, UPI, NetBanking, Wallets
        </p>
      </div>
    )}
    
    {paymentMethod === 'cod' && (
      <div className="mt-6 p-4 border rounded-lg bg-yellow-50">
        <div className="flex items-center mb-2">
          <DollarSign className="mr-2 text-yellow-600" />
          <h3 className="font-semibold">Cash on Delivery</h3>
        </div>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• Pay in cash when your order is delivered</li>
          <li>• Please keep exact change ready</li>
          <li>• Additional ₹40 COD charges applicable</li>
          <li>• Available for orders under ₹10,000</li>
        </ul>
      </div>
    )}
  </div>
);

const renderOrderReview = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold mb-4">Order Review</h2>
    
    <div className="bg-white p-4 rounded-lg border">
      <h3 className="font-semibold mb-4">Order Items</h3>
      <div className="space-y-3">
        {cartItems.map((item) => (
          <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
            <div className="flex items-center space-x-4">
              <img 
                src={item.book?.coverImageUrl || "https://via.placeholder.com/64x80?text=No+Cover"} 
                alt={item.book?.title || "Book"}
                className="w-16 h-20 object-cover rounded"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/64x80?text=No+Cover";
                }}
              />
              <div>
                <p className="font-semibold">{item.book?.title || "Unknown Title"}</p>
                <p className="text-sm text-gray-600">{item.book?.author || "Unknown Author"}</p>
                <p className="text-sm text-gray-600">Qty: {item.quantity || 0}</p>
              </div>
            </div>
            <p className="font-semibold">
              ₹{(parseFloat(item.book?.price || 0) * parseInt(item.quantity || 0)).toFixed(2)}
            </p>
          </div>
        ))}
      </div>
    </div>
    
    <div className="bg-white p-4 rounded-lg border">
      <h3 className="font-semibold mb-2">Shipping Address</h3>
      <div className="text-gray-700">
        <p>{shippingInfo.fullName}</p>
        <p>{shippingInfo.address}</p>
        <p>{shippingInfo.city}, {shippingInfo.state} {shippingInfo.zipCode}</p>
        <p>{shippingInfo.country}</p>
        <p className="mt-2">
          <span className="font-semibold">Email:</span> {shippingInfo.email}
        </p>
        <p>
          <span className="font-semibold">Phone:</span> {shippingInfo.phone}
        </p>
      </div>
    </div>
    
    <div className="bg-white p-4 rounded-lg border">
      <h3 className="font-semibold mb-2">Payment Method</h3>
      <div className="flex items-center">
        {paymentMethod === 'cod' && (
          <>
            <DollarSign className="mr-2" />
            <p>Cash on Delivery</p>
          </>
        )}
        {paymentMethod === 'card' && (
          <>
            <CreditCard className="mr-2" />
            <p>Card ending in {cardDetails.cardNumber.slice(-4)}</p>
          </>
        )}
        {paymentMethod === 'razorpay' && (
          <>
            <CreditCard className="mr-2" />
            <p>Razorpay (Multiple Payment Options)</p>
          </>
        )}
      </div>
    </div>
  </div>
);

return (
  <div className="container mx-auto px-4 py-8 min-h-screen">
    <h1 className="text-3xl font-bold text-center mb-8">Checkout</h1>
    
    {renderProgressBar()}
    
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow p-6">
          {currentStep === 1 && renderShippingForm()}
          {currentStep === 2 && renderPaymentForm()}
          {currentStep === 3 && renderOrderReview()}
          
          <div className="flex justify-between mt-6">
            {currentStep > 1 && (
              <button
                onClick={handlePreviousStep}
                className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50"
              >
                Previous
              </button>
            )}
            
            {currentStep < 3 ? (
              <button
                onClick={handleNextStep}
                className="ml-auto px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={processPayment}
                disabled={loading}
                className="ml-auto px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
              >
                {loading ? 'Processing...' : 'Place Order'}
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg shadow p-6 sticky top-4">
          <h3 className="text-xl font-bold mb-4">Order Summary</h3>
          
          <div className="space-y-2 mb-4">
            <div className="flex justify-between">
              <span>Subtotal ({cartItems.length} items)</span>
              <span>₹{orderSummary.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>₹{orderSummary.shipping.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>₹{orderSummary.tax.toFixed(2)}</span>
            </div>
            {paymentMethod === 'cod' && (
              <div className="flex justify-between text-yellow-600">
                <span>COD Charges</span>
                <span>₹40.00</span>
              </div>
            )}
            <div className="border-t pt-2 font-bold text-lg">
              <div className="flex justify-between">
                <span>Total</span>
                <span>₹{(orderSummary.total + (paymentMethod === 'cod' ? 40 : 0)).toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <Truck size={16} className="mr-2" />
              <span>Estimated delivery: 3-5 business days</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Check size={16} className="mr-2" />
              <span>Free returns within 30 days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default Checkout;