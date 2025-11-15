package com.example.demo.Controller;

import com.example.demo.DTO.RazorpayOrderRequest;
import com.example.demo.DTO.RazorpayVerifyRequest;
import com.example.demo.ServiceDao.RazorpayService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment/razorpay")
@CrossOrigin(origins = "http://localhost:5173")
public class RazorpayController {

    @Autowired
    private RazorpayService razorpayService;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody RazorpayOrderRequest request) {
        try {
            // Log the incoming request
            System.out.println("Razorpay create order request: " + request);

            // Validate request
            if (request.getOrderId() == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Order ID is required"));
            }
            if (request.getAmount() == null || request.getAmount() <= 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "Valid amount is required"));
            }
            if (request.getUserId() == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "User ID is required"));
            }

            Map<String, Object> response = razorpayService.createOrder(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace(); // Print stack trace for debugging
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody RazorpayVerifyRequest request) {
        try {
            Map<String, Object> response = razorpayService.verifyPayment(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
