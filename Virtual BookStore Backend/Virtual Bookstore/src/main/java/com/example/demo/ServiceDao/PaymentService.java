package com.example.demo.ServiceDao;

import com.example.demo.DTO.*;

import java.util.List;

public interface PaymentService {
    PaymentResponse initiatePayment(PaymentRequest request);
    PaymentResponse processCardPayment(PaymentRequest request);
    PaymentResponse initiatePhonePePayment(PaymentRequest request);
    PaymentResponse verifyPhonePePayment(PhonePeCallbackRequest request);
    PaymentResponse getPaymentStatus(String transactionId);
    List<PaymentResponse> getUserPayments(Long userId);
    PaymentResponse refundPayment(String transactionId);
    PaymentResponse updatePaymentStatus(String transactionId, String status);
}
