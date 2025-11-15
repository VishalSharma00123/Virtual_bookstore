import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiShoppingCart, FiStar, FiHeart } from 'react-icons/fi';
import Header from '../Header/Header';
import { addToCart } from '../Cart/cartService';
import { checkAuth, handleAuthError } from '../utils/auth';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviews, setReviews] = useState([]);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchBookDetails();
      fetchReviews();
    }
  }, [id]);

  const fetchBookDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Make sure we have an ID
      if (!id) {
        setError('No book ID provided');
        setLoading(false);
        return;
      }

      const response = await fetch(`http://localhost:8080/bookstore/book/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          handleAuthError({ status: 401 }, navigate);
          return;
        }
        throw new Error('Failed to fetch book details');
      }

      const data = await response.json();
      setBook(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching book details:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!id) return;

      const response = await fetch(`http://localhost:8080/bookstore/reviews/book/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const handleAddToCart = async () => {
    if (!checkAuth()) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (!book || !book.id) {
      alert('Book information not available');
      return;
    }

    try {
      await addToCart(book.id, quantity);
      alert('Book added to cart successfully!');
      
      // Dispatch event to update cart count in header
      window.dispatchEvent(new Event('cartUpdated'));
      
    } catch (err) {
      console.error('Error adding to cart:', err);
      
      if (!handleAuthError(err, navigate)) {
        alert('Error adding to cart: ' + err.message);
      }
    }
  };

  const handleBuyNow = async () => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      alert('Please login to continue');
      navigate('/login');
      return;
    }
  
    if (!book || !book.id) {
      alert('Book information not available');
      return;
    }
  
    try {
      // Add to cart first
      await addToCart(book.id, quantity);
      
      // Navigate to checkout with book details
      navigate('/checkout', { 
        state: { 
          directPurchase: true,
          bookId: book.id 
        } 
      });
      
    } catch (err) {
      console.error('Error in buy now:', err);
      
      if (err.message === 'Not authenticated' || err.message === 'Session expired') {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        alert('Please login to continue');
        navigate('/login');
      } else {
        alert('Error: ' + err.message);
      }
    }
  };

  const checkUserReview = async () => {
    if (!book || !book.id) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/bookstore/reviews/book/${book.id}/user-reviewed`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
  
      if (response.ok) {
        const data = await response.json();
        if (data.hasReviewed) {
          setUserReview('You have already reviewed this book');
        }
      }
    } catch (err) {
      console.error('Error checking user review:', err);
    }
  };

  useEffect(() => {
    if (book) {
      checkUserReview();
    }
  }, [book]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!checkAuth()) {
      alert('Please login to submit a review');
      navigate('/login');
      return;
    }

    if (!book || !book.id) {
      alert('Book information not available');
      return;
    }
    
    setIsSubmittingReview(true);
  
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:8080/bookstore/reviews', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bookId: book.id,
          rating: userRating,
          comment: userReview
        })
      });
  
      const data = await response.json();
  
      if (response.ok) {
        alert('Review submitted successfully!');
        setUserRating(0);
        setUserReview('');
        fetchReviews();
        fetchBookDetails();
      } else {
        if (response.status === 401) {
          handleAuthError({ status: 401 }, navigate);
        } else {
          alert(data.error || 'Failed to submit review');
        }
      }
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('Error submitting review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-2xl">Loading book details...</div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-red-500 text-xl">Error: {error || 'Book not found'}</div>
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

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="relative">
              {imageLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                  <div className="animate-pulse">Loading image...</div>
                </div>
              )}
              <img
                src={book.coverImageUrl}
                alt={book.title}
                className="w-full h-[500px] object-cover rounded-lg"
                onLoad={() => setImageLoading(false)}
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/400x600?text=No+Cover+Available";
                  setImageLoading(false);
                }}
              />
              <button className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md hover:bg-gray-100">
                <FiHeart className="text-red-500" />
              </button>
            </div>

            <div>
              <h1 className="text-3xl font-bold mb-2">{book.title}</h1>
              <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
              
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className={i < Math.floor(book.rating || 0) ? 'fill-current' : ''}
                    />
                  ))}
                </div>
                <span className="ml-2 text-gray-600">
                  {book.rating?.toFixed(1) || 'N/A'} ({reviews.length} reviews)
                </span>
              </div>

              <div className="mb-6">
                <span className="text-3xl font-bold text-indigo-600">
                  ${book.price?.toFixed(2) || '0.00'}
                </span>
                <span className="ml-2 text-gray-500">
                  {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <div className="mb-6">
                <span className="text-gray-600">Category: </span>
                <span className="font-semibold">{book.category?.name || 'Uncategorized'}</span>
              </div>

              <div className="flex items-center mb-6">
                <span className="mr-4">Quantity:</span>
                <div className="flex items-center border rounded">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 border-x">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(book.stock || 1, quantity + 1))}
                    className="px-3 py-1 hover:bg-gray-100"
                    disabled={quantity >= (book.stock || 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleBuyNow}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-300"
                  disabled={book.stock === 0}
                >
                  Buy Now
                </button>
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-yellow-500 text-white py-3 rounded-lg hover:bg-yellow-600 transition flex items-center justify-center gap-2 disabled:bg-gray-300"
                  disabled={book.stock === 0}
                >
                  <FiShoppingCart /> Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg">
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('description')}
                className={`px-6 py-3 font-semibold ${
                  activeTab === 'description'
                    ? 'border-b-2 border-indigo-600 text-indigo-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Description
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`px-6 py-3 font-semibold ${
                  activeTab === 'reviews'
                    ? 'border-b-2 border-indigo-600 text-indigo-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Reviews ({reviews.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'description' && (
              <div>
                <p className="text-gray-700 leading-relaxed">
                  {book.description || 'No description available.'}
                </p>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
                  <form onSubmit={handleSubmitReview}>
                    <div className="mb-4">
                      <label className="block text-sm font-medium mb-2">Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FiStar
                            key={star}
                            className={`cursor-pointer text-2xl ${
                              star <= userRating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                            onClick={() => setUserRating(star)}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium mb-2">Comment</label>
                      <textarea
                        value={userReview}
                        onChange={(e) => setUserReview(e.target.value)}
                        className="w-full p-2 border rounded-lg resize-none"
                        rows="4"
                        placeholder="Share your thoughts about this book..."
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingReview || userRating === 0}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-300"
                    >
                      {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>

                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">
                      No reviews yet. Be the first to review this book!
                    </p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <span className="font-semibold">{review.userName}</span>
                            <div className="flex text-yellow-400 text-sm">
                              {[...Array(5)].map((_, i) => (
                                <FiStar
                                  key={i}
                                  className={i < review.rating ? 'fill-current' : ''}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-gray-500 text-sm">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; {new Date().getFullYear()} BookNook Virtual Bookstore. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default BookDetail;