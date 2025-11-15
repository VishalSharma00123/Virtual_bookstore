package com.example.demo.SeriviceDaoImpl;


import com.example.demo.Entity.User;
import com.example.demo.Repository.UserRepository;
import com.example.demo.ServiceDao.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {
    private UserRepository userRepository;

    @Autowired
    public UserServiceImpl(UserRepository userRepository){
        this.userRepository = userRepository;
    }

//    Get all the user

    public List<User> getAllUser(){
        return userRepository.findAll();
    }

//    Get a specific user

    public User getUserById(int id){
        Optional<User> user = userRepository.findById(id);
        if(user.isPresent()){
            return user.get();
        }
        else{
            throw new RuntimeException("user with "+id+" not found");
        }
    }

    //    Create the user
    public void saveUser(User user){
        userRepository.save(user);
    }

//    delete the user

    public void deleteUser(int id){
        userRepository.deleteById(id);
    }

    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public Optional<User> getUserByUsernameAndEmail(String username, String email) {
        return userRepository.findByUsernameAndEmail(username, email);
    }
}
