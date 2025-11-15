package com.example.demo.SeriviceDaoImpl;

import com.example.demo.DTO.RazorpayOrderRequest;
import com.example.demo.DTO.RazorpayVerifyRequest;
import com.example.demo.Entity.Orders;
import com.example.demo.Entity.Payment;
import com.example.demo.Entity.User;
import com.example.demo.Repository.OrderRepository;
import com.example.demo.Repository.PaymentRepository;
import com.example.demo.Repository.UserRepository;
import com.example.demo.ServiceDao.RazorpayService;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@Transactional
public class RazorpayServiceImpl implements RazorpayService {

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    private RazorpayClient getRazorpayClient() throws RazorpayException {
        return new RazorpayClient(razorpayKeyId, razorpayKeySecret);
    }

    @Override
    public Map<String, Object> createOrder(RazorpayOrderRequest request) throws Exception {
        try {
            System.out.println("Creating Razorpay order for orderId: " + request.getOrderId());

            // Get order from database
            Orders dbOrder = orderRepository.findById(request.getOrderId())
                    .orElseThrow(() -> new RuntimeException("Order not found with ID: " + request.getOrderId()));

            User user = userRepository.findById(request.getUserId().intValue())
                    .orElseThrow(() -> new RuntimeException("User not found with ID: " + request.getUserId()));

            // Create or update payment record
            Payment payment = paymentRepository.findByOrder(dbOrder)
                    .orElseGet(() -> {
                        Payment newPayment = new Payment();
                        newPayment.setOrder(dbOrder);
                        newPayment.setUser(user);
                        newPayment.setAmount(request.getAmount());
                        newPayment.setStatus("PENDING");
                        newPayment.setPaymentMethod("RAZORPAY");
                        newPayment.setCreatedAt(LocalDateTime.now());
                        newPayment.setUpdatedAt(LocalDateTime.now());
                        return paymentRepository.save(newPayment);
                    });

            // Create Razorpay order
            RazorpayClient razorpay = getRazorpayClient();

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (request.getAmount() * 100)); // Amount in paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "order_" + request.getOrderId());

            System.out.println("Razorpay order request: " + orderRequest.toString());

            Order razorpayOrder = razorpay.orders.create(orderRequest);

            System.out.println("Razorpay order created: " + razorpayOrder.toString());

            // Update payment with Razorpay order ID
            payment.setPaymentGatewayResponse(razorpayOrder.toString());
            payment.setPhonePeMerchantTransactionId(razorpayOrder.get("id")); // Using this field for Razorpay order ID
            paymentRepository.save(payment);

            // Prepare response
            Map<String, Object> response = new HashMap<>();
            response.put("razorpayOrderId", razorpayOrder.get("id"));
            response.put("amount", razorpayOrder.get("amount"));
            response.put("currency", razorpayOrder.get("currency"));
            response.put("orderId", request.getOrderId());

            return response;

        } catch (RazorpayException e) {
            e.printStackTrace();
            throw new Exception("Razorpay error: " + e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            throw new Exception("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> verifyPayment(RazorpayVerifyRequest request) throws Exception {
        try {
            // Verify signature
            String generatedSignature = calculateSignature(
                    request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId(),
                    razorpayKeySecret
            );

            if (!generatedSignature.equals(request.getRazorpaySignature())) {
                throw new RuntimeException("Invalid payment signature");
            }

            // Get order and payment
            Orders order = orderRepository.findById(request.getOrderId())
                    .orElseThrow(() -> new RuntimeException("Order not found"));

            Payment payment = paymentRepository.findByOrder(order)
                    .orElseThrow(() -> new RuntimeException("Payment not found"));

            // Update payment status
            payment.setStatus("SUCCESS");
            payment.setPaidAt(LocalDateTime.now());
            payment.setPhonePeTransactionId(request.getRazorpayPaymentId()); // Using this field for Razorpay payment ID
            payment.setPaymentGatewayResponse("Payment successful via Razorpay");
            payment.setUpdatedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            // Update order status
            order.setStatus("PAID");
            orderRepository.save(order);

            // Prepare response
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Payment verified successfully");
            response.put("orderId", order.getId());
            response.put("paymentId", payment.getId());

            return response;

        } catch (Exception e) {
            // Update payment as failed
            Orders order = orderRepository.findById(request.getOrderId()).orElse(null);
            if (order != null) {
                Payment payment = paymentRepository.findByOrder(order).orElse(null);
                if (payment != null) {
                    payment.setStatus("FAILED");
                    payment.setPaymentGatewayResponse("Payment verification failed: " + e.getMessage());
                    payment.setUpdatedAt(LocalDateTime.now());
                    paymentRepository.save(payment);
                }

                order.setStatus("PAYMENT_FAILED");
                orderRepository.save(order);
            }

            throw new Exception("Payment verification failed: " + e.getMessage());
        }
    }

    private String calculateSignature(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        mac.init(secretKeySpec);
        byte[] hash = mac.doFinal(data.getBytes());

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
    }
}