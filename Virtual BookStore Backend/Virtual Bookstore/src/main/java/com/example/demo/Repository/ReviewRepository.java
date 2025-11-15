package com.example.demo.Repository;

import com.example.demo.Entity.Review;
import com.example.demo.Entity.Book;
import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByBookOrderByCreatedAtDesc(Book book);

    List<Review> findByUserOrderByCreatedAtDesc(User user);

    Optional<Review> findByBookAndUser(Book book, User user);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.book = :book")
    Double getAverageRatingByBook(@Param("book") Book book);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.book = :book")
    Long getReviewCountByBook(@Param("book") Book book);

    @Query("SELECT r FROM Review r WHERE r.book.id = :bookId ORDER BY r.createdAt DESC")
    List<Review> findByBookId(@Param("bookId") Long bookId);
}