package com.example.demo.ServiceDao;

import com.example.demo.Entity.User;
import com.example.demo.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Optional;

public interface UserService {
    List<User> getAllUser();
    User getUserById(int id);
    void saveUser(User user);
    void deleteUser(int id);
    Optional<User> getUserByUsername(String username);
    Optional<User> getUserByEmail(String email);
    Optional<User> getUserByUsernameAndEmail(String username, String email);;
}
