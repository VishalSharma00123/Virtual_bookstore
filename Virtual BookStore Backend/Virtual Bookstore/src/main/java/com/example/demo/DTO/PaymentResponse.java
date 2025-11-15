package com.example.demo.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {
    private Long paymentId;
    private String transactionId;
    private String status;
    private String paymentMethod;
    private Double amount;
    private String currency;
    private LocalDateTime createdAt;

    // For PhonePe redirect
    private String redirectUrl;
    private String phonePeTransactionId;

    // General response
    private String message;
    private boolean success;

    private Long orderId;  // Add this field

    // Add getter and setter
    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }
}