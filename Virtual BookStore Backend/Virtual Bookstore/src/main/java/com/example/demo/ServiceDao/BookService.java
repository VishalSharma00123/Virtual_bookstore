package com.example.demo.ServiceDao;

import com.example.demo.Entity.Book;
import java.util.List;

public interface BookService {
    List<Book> getAllBooks();
    Book getBookById(Long id);
    Book saveBook(Book book);
    void deleteBook(Long id);
    List<Book> getBooksByCategoryName(String name);
}

