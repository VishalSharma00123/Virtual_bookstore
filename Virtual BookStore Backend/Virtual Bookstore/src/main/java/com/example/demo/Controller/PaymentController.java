package com.example.demo.Controller;


import com.example.demo.DTO.*;
import com.example.demo.JWT.JwtUtil;
import com.example.demo.ServiceDao.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private JwtUtil jwtUtil;
    @PostMapping("/card/process")
    public ResponseEntity<?> processCardPayment(@RequestBody PaymentRequest request,
                                                @RequestHeader("Authorization") String token) {
        try {
            PaymentResponse response = paymentService.processCardPayment(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // In your PaymentController, update the initiatePayment method
    @PostMapping("/initiate")
    public ResponseEntity<?> initiatePayment(@RequestBody PaymentRequest request,
                                             @RequestHeader("Authorization") String token) {
        try {
            PaymentResponse response;

            // Route to appropriate service method based on payment method
            switch (request.getPaymentMethod().toUpperCase()) {
                case "COD":
                    response = paymentService.initiatePayment(request);
                    break;
                case "CARD":
                    response = paymentService.processCardPayment(request);
                    break;
                case "RAZORPAY":
                    // For Razorpay, the actual payment initiation happens in RazorpayController
                    // This is just to create the initial payment record
                    response = paymentService.initiatePayment(request);
                    break;
                default:
                    throw new RuntimeException("Invalid payment method: " + request.getPaymentMethod());
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    @PostMapping("/phonepe/verify")
    public ResponseEntity<?> verifyPhonePePayment(@RequestBody PhonePeCallbackRequest request) {
        try {
            PaymentResponse response = paymentService.verifyPhonePePayment(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/phonepe/callback")
    public ResponseEntity<?> phonePeCallback(@RequestBody Map<String, Object> callbackData) {
        try {
            // Process PhonePe server-to-server callback
            System.out.println("PhonePe Callback received: " + callbackData);
            return ResponseEntity.ok(Map.of("success", true));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/status/{transactionId}")
    public ResponseEntity<?> getPaymentStatus(@PathVariable String transactionId) {
        try {
            PaymentResponse response = paymentService.getPaymentStatus(transactionId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/user")
    public ResponseEntity<?> getUserPayments(@RequestHeader("Authorization") String token) {
        try {
            String jwt = token.substring(7);
            String username = jwtUtil.extractUsername(jwt);

            // Get user ID from username
            // Assuming you have a method to get user by username
            Long userId = 1L; // Replace with actual user ID retrieval

            List<PaymentResponse> payments = paymentService.getUserPayments(userId);
            return ResponseEntity.ok(payments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/refund/{transactionId}")
    public ResponseEntity<?> refundPayment(@PathVariable String transactionId,
                                           @RequestHeader("Authorization") String token) {
        try {
            PaymentResponse response = paymentService.refundPayment(transactionId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/status/{transactionId}")
    public ResponseEntity<?> updatePaymentStatus(@PathVariable String transactionId,
                                                 @RequestBody Map<String, String> statusUpdate,
                                                 @RequestHeader("Authorization") String token) {
        try {
            String status = statusUpdate.get("status");
            if (status == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Status is required"));
            }

            PaymentResponse response = paymentService.updatePaymentStatus(transactionId, status);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
