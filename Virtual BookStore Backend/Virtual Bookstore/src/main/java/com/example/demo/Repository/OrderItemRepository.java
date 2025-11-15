package com.example.demo.Repository;

import com.example.demo.Entity.OrderItem;
import com.example.demo.Entity.Orders;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrders_Id(Long orderId);
    List<OrderItem> findByOrders(Orders orders);
}