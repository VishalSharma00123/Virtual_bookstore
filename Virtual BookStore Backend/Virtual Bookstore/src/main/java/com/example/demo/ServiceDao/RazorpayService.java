package com.example.demo.ServiceDao;

import com.example.demo.DTO.RazorpayOrderRequest;
import com.example.demo.DTO.RazorpayVerifyRequest;

import java.util.Map;

public interface RazorpayService {
    Map<String, Object> createOrder(RazorpayOrderRequest request) throws Exception;
    Map<String, Object> verifyPayment(RazorpayVerifyRequest request) throws Exception;
}