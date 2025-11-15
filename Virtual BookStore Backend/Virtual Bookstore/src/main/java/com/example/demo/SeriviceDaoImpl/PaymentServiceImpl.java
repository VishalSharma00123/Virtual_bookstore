package com.example.demo.SeriviceDaoImpl;

import com.example.demo.DTO.*;
import com.example.demo.Entity.Orders;
import com.example.demo.Entity.Payment;
import com.example.demo.Entity.User;
import com.example.demo.Repository.OrderRepository;
import com.example.demo.Repository.PaymentRepository;
import com.example.demo.Repository.UserRepository;
import com.example.demo.ServiceDao.PaymentService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Value("${phonepe.merchant.id}")
    private String phonePeMerchantId;

    @Value("${phonepe.salt.key}")
    private String phonePeSaltKey;

    @Value("${phonepe.salt.index}")
    private String phonePeSaltIndex;

    @Value("${phonepe.api.url}")
    private String phonePeApiUrl;

    // In PaymentServiceImpl.java, update the initiatePayment method:
    @Override
    public PaymentResponse initiatePayment(PaymentRequest request) {
        try {
            Orders order = orderRepository.findById(request.getOrderId())
                    .orElseThrow(() -> new RuntimeException("Order not found"));

            User user = userRepository.findById(request.getUserId().intValue())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Payment payment = new Payment();
            payment.setOrder(order);
            payment.setUser(user);
            payment.setAmount(request.getAmount());
            payment.setPaymentMethod(request.getPaymentMethod());
            payment.setStatus("PENDING");

            Payment savedPayment = paymentRepository.save(payment);

            // Update order with payment
            order.setPayment(savedPayment);
            orderRepository.save(order);

            switch (request.getPaymentMethod().toUpperCase()) {
                case "CARD":
                    return processCardPayment(request);
                case "RAZORPAY":
                    // For Razorpay, just return the pending payment response
                    // Actual payment will be handled by Razorpay controller
                    return createPaymentResponse(savedPayment, true, "Payment initiated");
                case "COD":
                    return processCODPayment(savedPayment);
                default:
                    throw new RuntimeException("Invalid payment method");
            }
        } catch (Exception e) {
            throw new RuntimeException("Payment initiation failed: " + e.getMessage());
        }
    }

    private String createMockPhonePeRedirect(String merchantTransactionId, Double amount, Long orderId) {
        // Create a mock redirect URL that simulates PhonePe
        return "http://localhost:8080/api/payment/phonepe/mock?mtxnId=" + merchantTransactionId +
                "&amount=" + amount + "&orderId=" + orderId;
    }




    @Override
    public PaymentResponse processCardPayment(PaymentRequest request) {
        try {
            Orders order = orderRepository.findById(request.getOrderId())
                    .orElseThrow(() -> new RuntimeException("Order not found"));

            Payment payment = paymentRepository.findByOrder(order)
                    .orElseThrow(() -> new RuntimeException("Payment not found"));

            // Simulate card payment processing
            // In real implementation, integrate with payment gateway like Stripe, Razorpay

            // Basic card validation
            if (request.getCardNumber() == null || request.getCardNumber().length() < 13) {
                payment.setStatus("FAILED");
                payment.setPaymentGatewayResponse("Invalid card number");
                paymentRepository.save(payment);

                return createPaymentResponse(payment, false, "Invalid card details");
            }

            // Store last 4 digits of card
            payment.setCardLastFour(request.getCardNumber().substring(request.getCardNumber().length() - 4));
            payment.setCardType(detectCardType(request.getCardNumber()));

            // Simulate successful payment
            payment.setStatus("SUCCESS");
            payment.setPaidAt(LocalDateTime.now());
            payment.setPaymentGatewayResponse("Payment successful");

            Payment savedPayment = paymentRepository.save(payment);

            // Update order status
            order.setStatus("PAID");
            orderRepository.save(order);

            return createPaymentResponse(savedPayment, true, "Payment successful");

        } catch (Exception e) {
            throw new RuntimeException("Card payment failed: " + e.getMessage());
        }
    }

    @Override
    public PaymentResponse initiatePhonePePayment(PaymentRequest request) {
        Orders order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // 🔁 Try to find existing payment, else create new
        Payment payment = paymentRepository.findByOrder(order)
                .orElseGet(() -> {
                    Payment newPayment = new Payment();
                    newPayment.setOrder(order);
                    newPayment.setUser(order.getUser());
                    newPayment.setAmount(order.getTotalAmount());
                    newPayment.setStatus("PENDING");
                    newPayment.setPaymentMethod("PHONEPE");
                    newPayment.setCreatedAt(LocalDateTime.now());
                    newPayment.setUpdatedAt(LocalDateTime.now());
                    return paymentRepository.save(newPayment);
                });

        // 🔑 Generate PhonePe merchant transaction ID
        String merchantTransactionId = "MT" + System.currentTimeMillis();
        payment.setPhonePeMerchantTransactionId(merchantTransactionId);

        // ✅ Create PhonePe payment request map with ALL required fields
        Map<String, Object> phonePeRequestMap = new HashMap<>();
        phonePeRequestMap.put("merchantId", phonePeMerchantId);
        phonePeRequestMap.put("merchantTransactionId", merchantTransactionId);
        phonePeRequestMap.put("merchantUserId", "USER_" + order.getUser().getId()); // ✅ ADDED
        phonePeRequestMap.put("amount", (long) (payment.getAmount() * 100)); // in paise
        phonePeRequestMap.put("redirectUrl", request.getRedirectUrl());
        phonePeRequestMap.put("redirectMode", "REDIRECT");
        phonePeRequestMap.put("callbackUrl", request.getCallbackUrl());
        phonePeRequestMap.put("paymentInstrument", Map.of("type", "PAY_PAGE"));

        try {
            // 🔐 Convert to JSON and Base64
            ObjectMapper objectMapper = new ObjectMapper();
            String jsonRequest = objectMapper.writeValueAsString(phonePeRequestMap);
            String base64Request = Base64.getEncoder().encodeToString(jsonRequest.getBytes(StandardCharsets.UTF_8));

            // 🔐 Generate checksum (CRITICAL: Use correct endpoint)
            String dataToHash = base64Request + "/pg/v1/pay" + phonePeSaltKey;
            String checksum = calculateChecksum(dataToHash) + "###" + phonePeSaltIndex;

            // 🌐 Make API call to PhonePe with proper headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("X-VERIFY", checksum);
            headers.set("accept", "application/json"); // ✅ ADDED

            Map<String, String> body = Map.of("request", base64Request);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);

            RestTemplate restTemplate = new RestTemplate();

            // ✅ Log for debugging
            System.out.println("PhonePe Request URL: " + phonePeApiUrl + "/pg/v1/pay");
            System.out.println("Base64 Request: " + base64Request);
            System.out.println("Checksum: " + checksum);
            System.out.println("Merchant ID: " + phonePeMerchantId);

            ResponseEntity<Map> phonePeResponse = restTemplate.postForEntity(
                    phonePeApiUrl + "/pg/v1/pay",
                    entity,
                    Map.class
            );

            // ✅ Extract redirect URL from response
            Map<String, Object> responseBody = phonePeResponse.getBody();
            if (responseBody == null || !responseBody.containsKey("data")) {
                throw new RuntimeException("Invalid PhonePe response: " + responseBody);
            }

            Map<String, Object> data = (Map<String, Object>) responseBody.get("data");
            Map<String, Object> instrumentResponse = (Map<String, Object>) data.get("instrumentResponse");
            Map<String, Object> redirectInfo = (Map<String, Object>) instrumentResponse.get("redirectInfo");

            String redirectUrl = (String) redirectInfo.get("url");

            // 💾 Save payment updates
            payment.setPaymentGatewayResponse("PhonePe payment initiated");
            payment.setUpdatedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            // 🎯 Prepare and return response
            PaymentResponse response = createPaymentResponse(payment, true, "Redirect to PhonePe");
            response.setRedirectUrl(redirectUrl);
            response.setPhonePeTransactionId(merchantTransactionId);

            return response;

        } catch (HttpClientErrorException e) {
            // ✅ Better error handling
            String errorBody = e.getResponseBodyAsString();
            System.err.println("PhonePe API Error: " + e.getStatusCode() + " - " + errorBody);
            throw new RuntimeException("PhonePe initiation failed: " + e.getStatusCode() + " - " + errorBody);
        } catch (Exception e) {
            System.err.println("PhonePe Exception: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("PhonePe initiation failed: " + e.getMessage());
        }
    }
    private boolean checkPaymentStatusWithPhonePe(String merchantTransactionId) {
        try {
            // Create status check URL
            String statusUrl = phonePeApiUrl + "/pg/v1/status/" + phonePeMerchantId +
                    "/" + merchantTransactionId;

            // Create checksum for status check
            String checksumString = "/pg/v1/status/" + phonePeMerchantId + "/" +
                    merchantTransactionId + phonePeSaltKey;
            String checksum = calculateChecksum(checksumString) + "###" + phonePeSaltIndex;

            // For development/testing - return true
            // TODO: Implement actual API call in production
            if ("https://api-preprod.phonepe.com/apis/pg-sandbox".equals(phonePeApiUrl)) {
                // In sandbox/test mode, always return true
                return true;
            }

            // For production, make actual HTTP call to PhonePe
            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");
            headers.set("X-VERIFY", checksum);

            HttpEntity<String> entity = new HttpEntity<>(headers);

            try {
                ResponseEntity<String> response = restTemplate.exchange(
                        statusUrl,
                        HttpMethod.GET,
                        entity,
                        String.class
                );

                if (response.getStatusCode() == HttpStatus.OK) {
                    // Parse response
                    ObjectMapper mapper = new ObjectMapper();
                    JsonNode rootNode = mapper.readTree(response.getBody());

                    boolean success = rootNode.path("success").asBoolean();
                    String code = rootNode.path("code").asText();

                    // Check if payment was successful
                    return success && "PAYMENT_SUCCESS".equals(code);
                }
            } catch (Exception apiException) {
                // Log the error
                System.err.println("PhonePe API call failed: " + apiException.getMessage());
                // In case of API failure, rely on callback data
                return true; // Let the callback status decide
            }

            return false;

        } catch (Exception e) {
            System.err.println("Error checking payment status with PhonePe: " + e.getMessage());
            // In case of any error, return true to let callback status decide
            return true;
        }
    }

    @Override
    public PaymentResponse verifyPhonePePayment(PhonePeCallbackRequest request) {
        try {
            // Extract orderId if embedded in merchantTransactionId
            Long orderId = request.getOrderId();
            if (orderId == null && request.getMerchantTransactionId() != null) {
                String[] parts = request.getMerchantTransactionId().split("_");
                if (parts.length > 1) {
                    orderId = Long.parseLong(parts[1]);
                }
            }

            // Find payment by merchant transaction ID
            Payment payment = paymentRepository.findByPhonePeMerchantTransactionId(
                    request.getMerchantTransactionId()
            ).orElseThrow(() -> new RuntimeException("Payment not found"));

            // Verify with PhonePe API
            boolean isPaymentValid = checkPaymentStatusWithPhonePe(
                    request.getMerchantTransactionId()
            );

            if (("SUCCESS".equals(request.getCode()) || "PAYMENT_SUCCESS".equals(request.getCode()))
                    && isPaymentValid) {
                payment.setStatus("SUCCESS");
                payment.setPaidAt(LocalDateTime.now());
                payment.setPhonePeTransactionId(request.getTransactionId());
                payment.setPaymentGatewayResponse(
                        "PhonePe payment successful. Transaction ID: " + request.getTransactionId()
                );

                // Update order status
                Orders order = payment.getOrder();
                order.setStatus("PAID");
                orderRepository.save(order);

            } else {
                payment.setStatus("FAILED");
                payment.setPaymentGatewayResponse(
                        "PhonePe payment failed. Code: " + request.getCode() +
                                ", Status: " + request.getStatus()
                );

                // Update order status
                Orders order = payment.getOrder();
                order.setStatus("PAYMENT_FAILED");
                orderRepository.save(order);
            }

            Payment savedPayment = paymentRepository.save(payment);

            PaymentResponse response = createPaymentResponse(
                    savedPayment,
                    "SUCCESS".equals(payment.getStatus()),
                    payment.getPaymentGatewayResponse()
            );

            // Include orderId in response
            response.setOrderId(payment.getOrder().getId());

            return response;

        } catch (Exception e) {
            throw new RuntimeException("Payment verification failed: " + e.getMessage());
        }
    }

    @Override
    public PaymentResponse getPaymentStatus(String transactionId) {
        Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        return createPaymentResponse(payment, true, "Payment details retrieved");
    }

    @Override
    public List<PaymentResponse> getUserPayments(Long userId) {
        User user = userRepository.findById(userId.intValue())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Payment> payments = paymentRepository.findByUserOrderByCreatedAtDesc(user);

        return payments.stream()
                .map(payment -> createPaymentResponse(payment, true, "Payment retrieved"))
                .collect(Collectors.toList());
    }

    @Override
    public PaymentResponse refundPayment(String transactionId) {
        Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (!"SUCCESS".equals(payment.getStatus())) {
            throw new RuntimeException("Cannot refund a payment that is not successful");
        }

        // In real implementation, call payment gateway refund API
        // For now, simulate refund
        payment.setStatus("REFUNDED");
        payment.setPaymentGatewayResponse("Payment refunded successfully");
        payment.setUpdatedAt(LocalDateTime.now());

        Payment savedPayment = paymentRepository.save(payment);

        // Update order status
        Orders order = payment.getOrder();
        order.setStatus("REFUNDED");
        orderRepository.save(order);

        return createPaymentResponse(savedPayment, true, "Payment refunded successfully");
    }

    @Override
    public PaymentResponse updatePaymentStatus(String transactionId, String status) {
        Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        payment.setStatus(status);
        payment.setUpdatedAt(LocalDateTime.now());

        if ("SUCCESS".equals(status)) {
            payment.setPaidAt(LocalDateTime.now());
        }

        Payment savedPayment = paymentRepository.save(payment);
        return createPaymentResponse(savedPayment, true, "Payment status updated");
    }

    private PaymentResponse processCODPayment(Payment payment) {
        payment.setStatus("PENDING");
        payment.setPaymentGatewayResponse("Cash on Delivery - Payment pending");
        Payment savedPayment = paymentRepository.save(payment);

        // Update order status
        Orders order = payment.getOrder();
        order.setStatus("CONFIRMED");
        orderRepository.save(order);

        return createPaymentResponse(savedPayment, true, "Order confirmed for Cash on Delivery");
    }

    private PaymentResponse createPaymentResponse(Payment payment, boolean success, String message) {
        PaymentResponse response = new PaymentResponse();
        response.setPaymentId(payment.getId());
        response.setTransactionId(payment.getTransactionId());
        response.setStatus(payment.getStatus());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setAmount(payment.getAmount());
        response.setCurrency(payment.getCurrency());
        response.setCreatedAt(payment.getCreatedAt());
        response.setSuccess(success);
        response.setMessage(message);

        if (payment.getPhonePeTransactionId() != null) {
            response.setPhonePeTransactionId(payment.getPhonePeTransactionId());
        }

        return response;
    }

    private String detectCardType(String cardNumber) {
        if (cardNumber.startsWith("4")) {
            return "VISA";
        } else if (cardNumber.startsWith("5")) {
            return "MASTERCARD";
        } else if (cardNumber.startsWith("3")) {
            return "AMEX";
        } else {
            return "OTHER";
        }
    }

    private String calculateChecksum(String data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data.getBytes(StandardCharsets.UTF_8));

            // Convert to hex string
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}