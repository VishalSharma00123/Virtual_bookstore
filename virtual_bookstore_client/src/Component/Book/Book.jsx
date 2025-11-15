import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiFilter,
} from "react-icons/fi";
import Header from "../Header/Header";

// Complete BookImage component
const BookImage = ({ src, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc("https://via.placeholder.com/400x600?text=No+Cover+Available");
    }
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  useEffect(() => {
    // Reset states when src changes
    setImgSrc(src);
    setIsLoading(true);
    setHasError(false);
  }, [src]);

  return (
    <div className="relative w-full h-[240px] bg-gray-200">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-pulse bg-gray-300 w-full h-full"></div>
        </div>
      )}
      <img
        src={imgSrc || "https://via.placeholder.com/400x600?text=No+Cover+Available"}
        alt={alt}
        className={`${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
        onLoad={handleLoad}
        onError={handleError}
        loading="lazy"
      />
    </div>
  );
};

const Book = () => {
  const [bookCategories, setBookCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchAuthor, setSearchAuthor] = useState("");
  const [sortOption, setSortOption] = useState("default");
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  // Check authentication and fetch books
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Check token FIRST before making any API calls
        if (!token) {
          navigate('/login', { 
            state: { message: 'Please login to view books' } 
          });
          return;
        }
        
        const response = await fetch("http://localhost:8080/bookstore/book", {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        // Handle 401 response
        if (response.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('username');
          
          // Try to get error message from response
          let message = 'Session expired. Please login again.';
          try {
            const errorData = await response.json();
            message = errorData.message || message;
          } catch (e) {
            // If response is not JSON, use default message
          }
          
          navigate('/login', { 
            state: { message } 
          });
          return;
        }
        
        if (!response.ok) {
          throw new Error(`Failed to fetch books: ${response.status}`);
        }
        
        console.log("fetched books successfully");
        const books = await response.json();

        // Organize books by category name
        const categorizedBooks = books.reduce((acc, book) => {
          const categoryName = book.category?.name || "Uncategorized";
          if (!acc[categoryName]) {
            acc[categoryName] = [];
          }
          acc[categoryName].push(book);
          return acc;
        }, {});

        setBookCategories(categorizedBooks);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching books:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [navigate]);

  // Handle add to cart with proper event handling
  const handleAddToCart = async (e, book) => {
    e.stopPropagation(); // Prevent navigation to book detail
    
    const token = localStorage.getItem('token');
    
    if (!token) {
      navigate('/login');
      return;
    }

    // Add to cart logic here
    console.log("Adding to cart:", book);
  };

  // Scroll functions
  const scrollLeft = (category) => {
    document
      .getElementById(`book-carousel-${category}`)
      ?.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = (category) => {
    document
      .getElementById(`book-carousel-${category}`)
      ?.scrollBy({ left: 300, behavior: "smooth" });
  };

  // Process books with search and sort
  const processBooks = (books) => {
    let processedBooks = [...books];

    // Apply search filters
    if (searchTerm) {
      processedBooks = processedBooks.filter((book) =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (searchAuthor) {
      processedBooks = processedBooks.filter((book) =>
        book.author.toLowerCase().includes(searchAuthor.toLowerCase())
      );
    }

    // Apply sorting
    switch (sortOption) {
      case "asc":
        processedBooks.sort((a, b) => a.price - b.price);
        break;
      case "desc":
        processedBooks.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        processedBooks.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        // Default sorting (by ID)
        processedBooks.sort((a, b) => a.id - b.id);
        break;
    }

    return processedBooks;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-2xl">Loading books...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-red-500 text-xl">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Search and Filter Section */}
        <div className="mb-8 bg-white p-4 rounded-lg shadow-md">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by book title..."
                className="pl-10 pr-4 py-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by author..."
                className="pl-10 pr-4 py-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={searchAuthor}
                onChange={(e) => setSearchAuthor(e.target.value)}
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                <FiFilter /> Filters
              </button>

              {showFilters && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 p-2">
                  <div className="text-sm font-medium text-gray-700 px-2 py-1">
                    Sort By:
                  </div>
                  <select
                    className="w-full p-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                  >
                    <option value="default">Default</option>
                    <option value="asc">Price: Low to High</option>
                    <option value="desc">Price: High to Low</option>
                    <option value="rating">Rating</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Books by Category */}
        {Object.entries(bookCategories).map(([category, books]) => {
          const processedBooks = processBooks(books);

          if (processedBooks.length === 0) return null;

          return (
            <section key={category} className="mb-12">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {category}
              </h2>

              <div className="relative">
                <button
                  onClick={() => scrollLeft(category)}
                  className="absolute left-0 top-1/2 -translate-y-1/2 bg-white rounded-full shadow-md p-2 z-10 hover:bg-gray-200 transition"
                >
                  <FiChevronLeft className="text-gray-700 text-xl" />
                </button>

                <div
                  id={`book-carousel-${category}`}
                  className="flex overflow-x-auto scrollbar-hide space-x-6 py-4 px-2"
                  style={{ scrollSnapType: "x mandatory" }}
                >
                  {processedBooks.map((book) => (
                    <div
                      key={book.id}
                      className="flex-shrink-0 w-64 h-[480px] bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition flex flex-col justify-between cursor-pointer"
                      style={{ scrollSnapAlign: "start" }}
                      onClick={() => navigate(`/book/${book.id}`)}
                    >
                      <BookImage
                        src={book.coverImageUrl}
                        alt={book.title}
                        className="w-full h-[240px] object-cover"
                      />

                      <div className="p-4 flex flex-col justify-between h-full">
                        <div className="mb-2">
                          <h3 className="font-bold text-lg mb-1 line-clamp-1">
                            {book.title}
                          </h3>
                          <p className="text-gray-600 text-sm mb-1">
                            {book.author}
                          </p>
                          <p className="text-gray-500 text-xs mb-2 line-clamp-2">
                            {book.description}
                          </p>
                          <div className="flex items-center mb-2">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <span key={i}>
                                  {i < Math.floor(book.rating || 0) ? "★" : "☆"}
                                </span>
                              ))}
                            </div>
                            <span className="text-gray-500 text-sm ml-1">
                              ({book.rating?.toFixed(1) || "N/A"})
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center mt-auto">
                          <div>
                            <span className="font-bold text-indigo-900">
                              ${book.price.toFixed(2)}
                            </span>
                            <span className="text-gray-500 text-xs ml-2">
                              {book.stock} in stock
                            </span>
                          </div>
                          <button
                            onClick={(e) => handleAddToCart(e, book)}
                            className={`px-3 py-1 rounded transition ${
                              book.stock > 0
                                ? "bg-yellow-500 text-white hover:bg-yellow-600"
                                : "bg-gray-300 text-gray-500 cursor-not-allowed"
                            }`}
                            disabled={book.stock <= 0}
                          >
                            {book.stock > 0 ? "Add to Cart" : "Out of Stock"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => scrollRight(category)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 bg-white rounded-full shadow-md p-2 z-10 hover:bg-gray-200 transition"
                >
                  <FiChevronRight className="text-gray-700 text-xl" />
                </button>
              </div>
            </section>
          );
        })}

        {/* No results message */}
        {Object.values(bookCategories).every(
          (books) => processBooks(books).length === 0
        ) && (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium text-gray-700">
              No books found matching your criteria
            </h3>
            <p className="text-gray-500 mt-2">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>
            &copy; {new Date().getFullYear()} BookNook Virtual Bookstore. All
            rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Book;