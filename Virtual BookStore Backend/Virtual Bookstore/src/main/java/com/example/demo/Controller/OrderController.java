package com.example.demo.Controller;

import com.example.demo.Entity.Book;
import com.example.demo.Entity.OrderItem;
import com.example.demo.Entity.Orders;
import com.example.demo.Entity.User;
import com.example.demo.DTO.OrderRequest;
import com.example.demo.Repository.BookRepository;
import com.example.demo.ServiceDao.OrderItemService;
import com.example.demo.ServiceDao.OrderService;
import com.example.demo.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bookstore/orders")
public class OrderController {

    @Autowired
    private OrderService ordersService;

    @Autowired
    private UserRepository userRepository;


    @Autowired
    private BookRepository bookRepository; // Add this

    @Autowired
    private OrderItemService orderItemService; // Add this

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest orderRequest,
                                         @RequestHeader("Authorization") String token) {
        try {
            // Extract user from token
                String jwt = token.substring(7);
            // Use your JWT util to get username/userId

            // If userId is not in request, get it from token
            Long userId = orderRequest.getUserId();
            if (userId == null) {
                // Extract from JWT token
                // userId = jwtUtil.extractUserId(jwt);
            }

            // Create new order
            Orders order = new Orders();

            // Set user
            User user = userRepository.findById(userId.intValue())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            order.setUser(user);

            // Set order details
            order.setOrderDate(LocalDateTime.now());
            order.setTotalAmount(orderRequest.getTotalAmount());
            order.setStatus("PENDING");

            // If you have shipping info in your Orders entity
            if (orderRequest.getShippingInfo() != null) {
                OrderRequest.ShippingInfo info = orderRequest.getShippingInfo();
                // Set shipping details if your Orders entity has these fields
                // order.setShippingAddress(info.getAddress());
                // order.setShippingCity(info.getCity());
                // etc.
            }

            // Save order first
            Orders savedOrder = ordersService.createOrder(order);

            // Create order items
            if (orderRequest.getItems() != null && !orderRequest.getItems().isEmpty()) {
                for (OrderRequest.CartItem cartItem : orderRequest.getItems()) {
                    OrderItem orderItem = new OrderItem();
                    orderItem.setOrders(savedOrder);

                    // Get book by ID
                    Book book = bookRepository.findById(cartItem.getBookId() != null ?
                                    cartItem.getBookId() : cartItem.getId())
                            .orElseThrow(() -> new RuntimeException("Book not found"));

                    orderItem.setBook(book);
                    orderItem.setQuantity(cartItem.getQuantity());
                    orderItem.setPrice(cartItem.getPrice());

                    orderItemService.createOrderItem(orderItem);
                }
            }

            return ResponseEntity.ok(savedOrder);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }


    @GetMapping("/{id}")
    public Orders getOrderById(@PathVariable Long id) {
        return ordersService.getOrderById(id);
    }

    @GetMapping("/user")
    public List<Orders> getOrderByUserName(@RequestParam String userName) {
        return ordersService.getOrdersByUserName(userName);
    }

    @GetMapping
    public List<Orders> getAllOrders() {
        return ordersService.getAllOrders();
    }

    @GetMapping("/user/{userId}")
    public List<Orders> getOrdersByUserId(@PathVariable Long userId) {
        return ordersService.getOrdersByUserId(userId);
    }

    @DeleteMapping("/{id}")
    public void deleteOrder(@PathVariable Long id) {
        ordersService.deleteOrder(id);
    }

    // ADD THIS NEW METHOD FOR CANCELLING ORDERS
    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long id,
                                         @RequestHeader("Authorization") String token) {
        try {
            Orders order = ordersService.getOrderById(id);

            if (order == null) {
                return ResponseEntity.notFound().build();
            }

            // Only allow cancellation if order is PENDING
            if (!"PENDING".equalsIgnoreCase(order.getStatus())) {
                return ResponseEntity.badRequest()
                        .body("Order can only be cancelled when status is PENDING. Current status: " + order.getStatus());
            }

            // Update status to CANCELLED
            order.setStatus("CANCELLED");
            Orders updatedOrder = ordersService.updateOrder(order);

            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error cancelling order: " + e.getMessage());
        }
    }
}