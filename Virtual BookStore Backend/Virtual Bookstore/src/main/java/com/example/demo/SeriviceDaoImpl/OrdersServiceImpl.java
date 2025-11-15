package com.example.demo.SeriviceDaoImpl;

import com.example.demo.Entity.Orders;
import com.example.demo.Repository.OrderRepository;
import com.example.demo.ServiceDao.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class OrdersServiceImpl implements OrderService {

    @Autowired
    private OrderRepository ordersRepository;

    @Override
    public Orders createOrder(Orders order) {
        return ordersRepository.save(order);
    }

    @Override
    public Orders getOrderById(Long id) {
        return ordersRepository.findById(id).orElse(null);
    }

    @Override
    public List<Orders> getAllOrders() {
        return ordersRepository.findAll();
    }

    @Override
    public List<Orders> getOrdersByUserId(Long userId) {
        return ordersRepository.findByUserId(userId);
    }

    @Override
    public List<Orders> getOrdersByUserName(String userName) {
        return ordersRepository.findByUserUsername(userName);
    }

    @Override
    public void deleteOrder(Long id) {
        ordersRepository.deleteById(id);
    }

    @Override
    public Orders updateOrder(Orders order) {
        return ordersRepository.save(order);
    }
}
