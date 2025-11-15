package com.example.demo.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PhonePeCallbackRequest {
    private String transactionId;          // PhonePe's transaction ID
    private String merchantTransactionId;   // Your merchant transaction ID
    private String code;                    // Response code (SUCCESS, PAYMENT_ERROR, etc.)
    private String status;                  // Payment status
    private String checksum;                // Security checksum
    private Long orderId;                   // Your order ID
    private String amount;                  // Transaction amount
    private String providerReferenceId;     // PhonePe's internal reference

    // Additional fields that PhonePe might send
    private String merchantId;
    private String transactionState;
    private String paymentInstrument;
    private String message;
}
