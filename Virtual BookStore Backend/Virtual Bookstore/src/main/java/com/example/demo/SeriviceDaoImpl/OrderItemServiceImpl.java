package com.example.demo.SeriviceDaoImpl;
import com.example.demo.Entity.OrderItem;
import com.example.demo.Entity.Orders;
import com.example.demo.Repository.OrderItemRepository;
import com.example.demo.ServiceDao.OrderItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderItemServiceImpl implements OrderItemService {

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Override
    public OrderItem createOrderItem(OrderItem item) {
        return orderItemRepository.save(item);
    }

    @Override
    public List<OrderItem> getAllOrderItems() {
        return orderItemRepository.findAll();
    }

    @Override
    public OrderItem getOrderItemById(Long id) {
        return orderItemRepository.findById(id).orElse(null);
    }

    @Override
    public List<OrderItem> getOrderItemsByOrderId(Long orderId) {
        return orderItemRepository.findByOrders_Id(orderId);
    }

    public List<OrderItem> findByOrders(Orders orders){
        return orderItemRepository.findByOrders(orders);
    }

    @Override
    public void deleteOrderItem(Long id) {
        orderItemRepository.deleteById(id);
    }
}
