package com.example.demo.ServiceDao;

import com.example.demo.Entity.OrderItem;

import java.util.List;

public interface OrderItemService {
    OrderItem createOrderItem(OrderItem item);
    List<OrderItem> getAllOrderItems();
    OrderItem getOrderItemById(Long id);
    List<OrderItem> getOrderItemsByOrderId(Long orderId);
    void deleteOrderItem(Long id);
}