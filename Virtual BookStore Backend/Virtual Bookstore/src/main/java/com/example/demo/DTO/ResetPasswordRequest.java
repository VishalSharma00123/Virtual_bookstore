package com.example.demo.DTO;


import lombok.Data;

@Data
public class ResetPasswordRequest {
    private String username;
    private String newPassword;
}