package com.example.demo.Controller;

import com.example.demo.Entity.Book;
import com.example.demo.Repository.BookRepository;
import com.example.demo.ServiceDao.BookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/bookstore")
@CrossOrigin(origins = "http://localhost:5173")
public class BookController {

    private final BookService bookService;
    private final BookRepository bookRepository;

    @Autowired
    public BookController(BookService bookService, BookRepository bookRepository) {
        this.bookService = bookService;
        this.bookRepository = bookRepository;
    }

    @GetMapping("/book")
    public List<Book> getAllBooks() {
        return bookService.getAllBooks();
    }

    @GetMapping("/book/{id}")
    public Book getBookById(@PathVariable Long id) {
        return bookService.getBookById(id);
    }

    @PostMapping("/book")
    public Book createBook(@RequestBody Book book) {
        book.setId(null); // ensure it's a new book
        return bookService.saveBook(book);
    }

    @PutMapping("/book/{id}")
    public Book updateBook(@PathVariable Long id, @RequestBody Book book) {
        book.setId(id);
        return bookService.saveBook(book);
    }

    @DeleteMapping("/book/{id}")
    public void deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
    }

//    Searched using http://localhost:8080/bookstore/book/search?category=Technology
    @GetMapping("/book/search")
    public List<Book> getBooksByCategoryName(@RequestParam String category) {
        return bookService.getBooksByCategoryName(category);
    }

// http://localhost:8080/bookstore/book/searchByAuthor?author=Paulo Coelho

    @GetMapping("/book/searchByAuthor")
    public List<Book> getBooksByAuthor(@RequestParam String author) {
        return bookRepository.findByAuthorContainingIgnoreCase(author);
    }

    @GetMapping("/book/sortByRating")
    public List<Book> getBooksSortedByRating() {
        return bookRepository.findAllByOrderByRatingDesc();
    }

    @GetMapping("/book/sortByPrice")
    public List<Book> getBooksSortedByPrice(@RequestParam String order) {
        if (order.equalsIgnoreCase("asc")) {
            return bookRepository.findAllByOrderByPriceAsc();
        } else {
            return bookRepository.findAllByOrderByPriceDesc();
        }
    }


}

