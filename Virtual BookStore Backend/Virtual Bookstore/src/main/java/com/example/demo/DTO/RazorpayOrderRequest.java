// RazorpayOrderRequest.java
package com.example.demo.DTO;

import lombok.Data;

@Data
public class RazorpayOrderRequest {
    private Long orderId;
    private Double amount;
    private Long userId;
}
