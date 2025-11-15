package com.example.demo.ServiceDao;

import com.example.demo.Entity.Orders;
import java.util.List;

public interface OrderService {
    Orders createOrder(Orders order);
    Orders getOrderById(Long id);
    List<Orders> getAllOrders();
    List<Orders> getOrdersByUserId(Long userId);
    List<Orders> getOrdersByUserName(String userName);
    void deleteOrder(Long id);
    Orders updateOrder(Orders order);
}
