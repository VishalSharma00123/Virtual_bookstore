export const addToCart = async (bookId, quantity) => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('Not authenticated');
      }
  
      const response = await fetch('http://localhost:8080/bookstore/cart/add', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bookId: bookId,
          quantity: quantity
        })
      });
  
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Session expired');
        }
        
        let errorMessage = 'Failed to add to cart';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, use default message
        }
        
        throw new Error(errorMessage);
      }
  
      const result = await response.json();
      
      // Dispatch event to update cart count
      window.dispatchEvent(new Event('cartUpdated'));
      
      return result;
      
    } catch (error) {
      console.error('Cart service error:', error);
      throw error;
    }
  };