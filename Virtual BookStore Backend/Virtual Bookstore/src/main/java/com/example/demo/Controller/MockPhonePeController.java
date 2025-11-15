package com.example.demo.Controller;


import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/api/payment/phonepe")
public class MockPhonePeController {

    @GetMapping("/mock")
    public String showMockPaymentPage(@RequestParam String mtxnId,
                                      @RequestParam Double amount,
                                      @RequestParam Long orderId,
                                      Model model) {
        model.addAttribute("merchantTransactionId", mtxnId);
        model.addAttribute("amount", amount);
        model.addAttribute("orderId", orderId);
        return "phonepe-mock";
    }

    @PostMapping("/mock/process")
    public String processMockPayment(@RequestParam String action,
                                     @RequestParam String merchantTransactionId,
                                     @RequestParam Long orderId) {

        String code = "success".equals(action) ? "PAYMENT_SUCCESS" : "PAYMENT_ERROR";
        String transactionId = "T" + System.currentTimeMillis();

        // Redirect back to your React app with payment status
        return "redirect:http://localhost:5173/payment/callback" +
                "?merchantTransactionId=" + merchantTransactionId +
                "&transactionId=" + transactionId +
                "&code=" + code +
                "&orderId=" + orderId;
    }
}