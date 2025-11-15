package com.example.demo.Repository;


import com.example.demo.Entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByCategory_Name(String name);

    // 🔍 Search books by author
    List<Book> findByAuthorContainingIgnoreCase(String author);

    // 🔽 Sort all books by rating (descending)
    List<Book> findAllByOrderByRatingDesc();

    // 🔼 Sort all books by price (ascending)
    List<Book> findAllByOrderByPriceAsc();

    // 🔽 Sort all books by price (descending)
    List<Book> findAllByOrderByPriceDesc();

    // Optional: Sort books by author name and rating
    List<Book> findByAuthorContainingIgnoreCaseOrderByRatingDesc(String author);
}
