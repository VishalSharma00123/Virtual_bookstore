package com.example.demo.Repository;

import com.example.demo.Entity.Book;
import com.example.demo.Entity.CartItem;
import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUser(User user);
    CartItem findByUserAndBook(User user, Book Book);
}
