package com.example.demo.Controller;

import com.example.demo.DTO.AuthRequest;
import com.example.demo.DTO.AuthResponse;
import com.example.demo.DTO.RegisterRequest;
import com.example.demo.DTO.ResetPasswordRequest;
import com.example.demo.Entity.User;
import com.example.demo.JWT.JwtUtil;
import com.example.demo.SeriviceDaoImpl.CustomUserDetailsService;
import com.example.demo.ServiceDao.UserDTO;
import com.example.demo.ServiceDao.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/bookstore")
public class UserController {
    @Autowired
    private AuthenticationManager authenticationManager;
    @Autowired
    private CustomUserDetailsService userDetailsService;
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder; // used to convert the password into hashcode
    UserService userService;
    @Autowired
    public UserController(UserService userService){
        this.userService = userService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        try {
            System.out.println("=== Login Attempt ===");
            System.out.println("Username: " + request.getUsername());

            // Check if user exists
            Optional<User> userOpt = userService.getUserByUsername(request.getUsername());
            if (userOpt.isEmpty()) {
                System.out.println("User not found in database!");
                return ResponseEntity.status(401).body("User not found");
            }

            User user = userOpt.get();

//          Checks the authentication of the user
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );

            System.out.println("Authentication successful!");

            UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
            String token = jwtUtil.generateToken(userDetails.getUsername());

            UserDTO userDTO = new UserDTO(user.getId(), user.getUsername(), user.getRole());
            // Create response with token AND user ID
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("userId", user.getId());
            response.put("username", user.getUsername());
            response.put("role", user.getRole());
            response.put("user", userDTO);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.out.println("Authentication failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(401).body("Invalid username or password: " + e.getMessage());
        }
    }

    @PostMapping("/Register")
    public ResponseEntity<?> createUser(@RequestBody RegisterRequest request) {
        try {
            User user = new User();
            user.setUsername(request.getUsername());
            user.setEmail(request.getEmail());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setRole("USER");

            userService.saveUser(user);
            return ResponseEntity.ok("User registered successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Registration failed: " + e.getMessage());
        }
    }

    @GetMapping("/User")
    public List<User> getAllUser(){
        return userService.getAllUser();
    }

    @GetMapping("/User/{userId}")
    public User getUserById(@PathVariable int id){
        return userService.getUserById(id);
    }

    @DeleteMapping("/User/{userId}")
    public void deleteUserById(@PathVariable int id){
        userService.deleteUser(id);
    }

    @PutMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            // Validate input
            if (request.getUsername() == null || request.getNewPassword() == null) {
                return ResponseEntity.badRequest().body("Username and new password are required");
            }

            // Find user
            Optional<User> userOptional = userService.getUserByUsername(request.getUsername());
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(404).body("User not found");
            }

            // Update password
            User user = userOptional.get();
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userService.saveUser(user);

            return ResponseEntity.ok(Map.of(
                    "message", "Password reset successfully",
                    "username", user.getUsername()
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error resetting password: " + e.getMessage());
        }
    }
    @PatchMapping("/User")
    public void updateUser(@RequestBody User user) {
        if (user.getId() == 0) {
            throw new IllegalArgumentException("User ID must be provided for update.");
        }

        User existingUser = userService.getUserById(user.getId());
        if (existingUser == null) {
            throw new RuntimeException("User not found with ID: " + user.getId());
        }

        // Update only non-null fields (ignoring collections for now)
        if (user.getUsername() != null) {
            existingUser.setUsername(user.getUsername());
        }
        if (user.getEmail() != null) {
            existingUser.setEmail(user.getEmail());
        }
        if (user.getPassword() != null) {
            existingUser.setPassword(user.getPassword());
        }
        if (user.getRole() != null) {
            existingUser.setRole(user.getRole());
        }

        userService.saveUser(existingUser);
    }

    @GetMapping("/searchByUsername")
    public ResponseEntity<?> getUserByUsername(@RequestParam String username) {
        try {
            Optional<User> userOpt = userService.getUserByUsername(username);

            if (userOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            User user = userOpt.get();

            // Create a simple response to avoid circular reference issues
            Map<String, Object> response = new HashMap<>();
            response.put("id", user.getId());
            response.put("username", user.getUsername());
            response.put("email", user.getEmail());
            response.put("role", user.getRole());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error fetching user: " + e.getMessage());
        }
    }

    @GetMapping("/searchByEmail")
    public Optional<User> getUserByEmail(@RequestParam String email) {
        return userService.getUserByEmail(email);
    }

    @GetMapping("/search")
    public Optional<User> getUserByUsernameAndEmail(@RequestParam String username,
                                                    @RequestParam String email) {
        return userService.getUserByUsernameAndEmail(username, email);
    }
}