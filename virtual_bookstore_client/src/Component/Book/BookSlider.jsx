import React from 'react';

const books = [
  {
    id: 1,
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    image: 'https://covers.openlibrary.org/b/id/8231856-L.jpg',
  },
  {
    id: 2,
    title: '1984',
    author: 'George Orwell',
    image: 'https://covers.openlibrary.org/b/id/7222246-L.jpg',
  },
  {
    id: 3,
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    image: 'https://covers.openlibrary.org/b/id/8228691-L.jpg',
  },
  {
    id: 4,
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    image: 'https://covers.openlibrary.org/b/id/7222241-L.jpg',
  },
  {
    id: 5,
    title: 'Brave New World',
    author: 'Aldous Huxley',
    image: 'https://covers.openlibrary.org/b/id/8775111-L.jpg',
  }
];

const BookSlider = () => {
  return (
    <div className="px-6 py-10">
      <h2 className="text-2xl font-semibold mb-4">Featured Books</h2>
      <div className="flex overflow-x-auto space-x-4 scrollbar-hide">
        {books.map((book) => (
          <div
            key={book.id}
            className="min-w-[200px] bg-white rounded-lg shadow-md p-4 flex-shrink-0 hover:scale-105 transition-transform"
          >
            <img src={book.image} alt={book.title} className="h-40 w-full object-cover rounded" />
            <h3 className="text-lg font-bold mt-2">{book.title}</h3>
            <p className="text-sm text-gray-600">{book.author}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BookSlider;
