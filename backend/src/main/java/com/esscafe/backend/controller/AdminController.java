package com.esscafe.backend.controller;

import com.esscafe.backend.model.Admin;
import com.esscafe.backend.repository.AdminRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/** Admin authentication (simple login for now). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminRepository adminRepo;
    private final PasswordEncoder passwordEncoder;

    public AdminController(AdminRepository adminRepo, PasswordEncoder passwordEncoder) {
        this.adminRepo = adminRepo;
        this.passwordEncoder = passwordEncoder;
    }

    /** POST /api/admin/login  { "username": "admin", "password": "admin123" } */
    @PostMapping("/login")
    public ResponseEntity<AdminResponse> login(@RequestBody LoginRequest request) {
        return adminRepo.findByUsername(request.username())
                .filter(admin -> passwordEncoder.matches(request.password(), admin.getPassword()))
                .map(admin -> ResponseEntity.ok(new AdminResponse(admin.getAdminId(), admin.getUsername())))
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    /** POST /api/admin/register  { "username": "admin2", "password": "secret" } */
    @PostMapping("/register")
    public ResponseEntity<AdminResponse> register(@RequestBody LoginRequest request) {
        if (adminRepo.existsByUsername(request.username())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        Admin admin = new Admin(request.username(), passwordEncoder.encode(request.password()));
        admin = adminRepo.save(admin);
        return ResponseEntity.status(HttpStatus.CREATED).body(new AdminResponse(admin.getAdminId(), admin.getUsername()));
    }

    public record LoginRequest(String username, String password) {}
    public record AdminResponse(Long adminId, String username) {}
}