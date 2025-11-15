package com.example.demo.DTO;

import lombok.Data;
import java.util.List;

@Data
public class OrderRequest {
    private Long userId;
    private double totalAmount;
    private String paymentMethod;
    private String transactionId;
    private ShippingInfo shippingInfo;
    private List<CartItem> items;

    @Data
    public static class ShippingInfo {
        private String fullName;
        private String email;
        private String phone;
        private String address;
        private String city;
        private String state;
        private String zipCode;
        private String country;
    }

    @Data
    public static class CartItem {
        private Long id;
        private Long bookId;
        private String title;
        private String author;
        private String coverImage;
        private Double price;
        private Integer quantity;
    }
}