package com.example.demo.Controller;


import com.example.demo.Entity.CartItem;
import com.example.demo.Entity.User;
import com.example.demo.Repository.CartItemRepository;
import com.example.demo.SeriviceDaoImpl.CartItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.demo.DTO.AddToCartRequest;
import com.example.demo.Entity.Book;
import com.example.demo.Entity.CartItem;
import com.example.demo.Entity.User;
import com.example.demo.JWT.JwtUtil;
import com.example.demo.Repository.BookRepository;
import com.example.demo.Repository.UserRepository;
import com.example.demo.SeriviceDaoImpl.CartItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bookstore/cart")
@CrossOrigin(origins = "http://localhost:5173")
public class CartItemController {

    @Autowired
    private CartItemService cartItemService;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping
    public List<CartItem> getAllCartItems() {
        return cartItemService.getAllCartItems();
    }

    @GetMapping("/{id}")
    public CartItem getCartItemById(@PathVariable Long id) {
        return cartItemService.getCartItemById(id);
    }

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@RequestBody AddToCartRequest request,
                                       @RequestHeader("Authorization") String token) {
        try {
            // Extract username from JWT token
            String jwt = token.substring(7); // Remove "Bearer " prefix
            String username = jwtUtil.extractUsername(jwt);

            // Get user
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Get book
            Book book = bookRepository.findById(request.getBookId())
                    .orElseThrow(() -> new RuntimeException("Book not found"));

            // Check if item already exists in cart
            CartItem existingItem = cartItemRepository.findByUserAndBook(user, book);

            if (existingItem != null) {
                // Update quantity
                existingItem.setQuantity(existingItem.getQuantity() + request.getQuantity());
                CartItem updated = cartItemService.saveCartItem(existingItem);
                return ResponseEntity.ok(updated);
            } else {
                // Create new cart item
                CartItem cartItem = new CartItem();
                cartItem.setUser(user);
                cartItem.setBook(book);
                cartItem.setQuantity(request.getQuantity());

                CartItem saved = cartItemService.saveCartItem(cartItem);
                return ResponseEntity.ok(saved);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCartItem(@PathVariable Long id) {
        try {
            cartItemService.deleteCartItem(id);
            return ResponseEntity.ok(Map.of("message", "Item removed from cart"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/byUser")
    public ResponseEntity<?> getCartItemsByUser(@RequestHeader("Authorization") String token) {
        try {
            String jwt = token.substring(7);
            String username = jwtUtil.extractUsername(jwt);

            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            List<CartItem> items = cartItemService.getCartItemsByUser(user);
            return ResponseEntity.ok(items);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateQuantity(@PathVariable Long id,
                                            @RequestBody Map<String, Integer> request) {
        try {
            Integer quantity = request.get("quantity");
            if (quantity == null || quantity < 1) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid quantity"));
            }

            CartItem item = cartItemService.getCartItemById(id);
            if (item == null) {
                return ResponseEntity.notFound().build();
            }

            item.setQuantity(quantity);
            CartItem updated = cartItemService.saveCartItem(item);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}