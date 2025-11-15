package com.example.demo.SeriviceDaoImpl;


import com.example.demo.Entity.CartItem;
import com.example.demo.Entity.User;
import com.example.demo.Repository.CartItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartItemService {

    private final CartItemRepository cartItemRepository;

    @Autowired
    public CartItemService(CartItemRepository cartItemRepository) {
        this.cartItemRepository = cartItemRepository;
    }

    public List<CartItem> getAllCartItems() {
        return cartItemRepository.findAll();
    }

    public CartItem getCartItemById(Long id) {
        return cartItemRepository.findById(id).orElse(null);
    }

    public List<CartItem> getCartItemsByUser(User user) {
        return cartItemRepository.findByUser(user);
    }

    public CartItem saveCartItem(CartItem cartItem) {
        CartItem existing = cartItemRepository.findByUserAndBook(cartItem.getUser(), cartItem.getBook());
        if (existing != null) {
            existing.setQuantity(existing.getQuantity() + cartItem.getQuantity());
            return cartItemRepository.save(existing);
        }
        return cartItemRepository.save(cartItem);
    }

    public void deleteCartItem(Long id) {
        cartItemRepository.deleteById(id);
    }
}
