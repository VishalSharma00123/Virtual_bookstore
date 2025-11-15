import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const PaymentCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [status, setStatus] = useState('');

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      const merchantTransactionId = searchParams.get('merchantTransactionId');
      const transactionId = searchParams.get('transactionId');
      const code = searchParams.get('code');
      const orderId = searchParams.get('orderId');

      const response = await fetch('/api/payment/phonepe/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          merchantTransactionId,
          transactionId,
          code,
          orderId: orderId || sessionStorage.getItem('pendingOrderId')
        })
      });

      const data = await response.json();

      if (data.success) {
        // Clear cart on successful payment
        await fetch('/api/cart/clear', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        // Clear session storage
        sessionStorage.removeItem('pendingOrderId');
        sessionStorage.removeItem('pendingTransactionId');

        // Redirect to order confirmation
        navigate(`/order-confirmation/${data.orderId}`);
      } else {
        setStatus('Payment failed. Please try again.');
        setTimeout(() => navigate('/checkout'), 3000);
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setStatus('Error verifying payment. Please contact support.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        {verifying ? (
          <>
            <Loader2 className="animate-spin h-12 w-12 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold">Verifying your payment...</h2>
            <p className="text-gray-600 mt-2">Please wait while we confirm your payment</p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold mb-4">{status}</h2>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentCallback;