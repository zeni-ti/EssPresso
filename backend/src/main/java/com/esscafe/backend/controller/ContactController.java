package com.esscafe.backend.controller;

import com.esscafe.backend.model.ContactMessage;
import com.esscafe.backend.repository.ContactMessageRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Contact form: customers send a message, which is saved for the owner/staff. */
@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactMessageRepository messageRepo;

    public ContactController(ContactMessageRepository messageRepo) {
        this.messageRepo = messageRepo;
    }

    /** POST /api/contact  { "name": "...", "email": "...", "message": "..." } */
    @PostMapping
    public ResponseEntity<ContactMessage> send(@Valid @RequestBody ContactMessage msg) {
        // Never trust the browser: save the values without spaces at both ends
        msg.setId(null);
        msg.setName(msg.getName().trim());
        msg.setEmail(msg.getEmail().trim());
        msg.setMessage(msg.getMessage().trim());
        msg.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.CREATED).body(messageRepo.save(msg));
    }

    /** GET /api/contact -> all messages (for the admin page) */
    @GetMapping
    public List<ContactMessage> getAll() {
        return messageRepo.findAll();
    }

    /** If the form is invalid, send back { "email": "Please enter a valid email", ... } */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleInvalid(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }
        return ResponseEntity.badRequest().body(errors);
    }
}
