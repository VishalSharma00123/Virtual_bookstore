package com.example.demo.Repository;

import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;


@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    // Search user by username
    Optional<User> findByUsername(String username);

    Optional<User> findById(long id);

    // Search user by email
    Optional<User> findByEmail(String email);

    // Search user by both username and email
    Optional<User> findByUsernameAndEmail(String username, String email);
}
