package com.esscafe.backend.controller;

import com.esscafe.backend.model.Customer;
import com.esscafe.backend.repository.CustomerRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

/** Customer management: register, lookup by phone. */
@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerRepository customerRepo;

    public CustomerController(CustomerRepository customerRepo) {
        this.customerRepo = customerRepo;
    }

    /** POST /api/customers  { "customerName": "...", "contactNumber": "..." } */
    @PostMapping
    public ResponseEntity<Customer> create(@Valid @RequestBody Customer customer) {
        if (customerRepo.existsByContactNumber(customer.getContactNumber())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(customerRepo.save(customer));
    }

    /** GET /api/customers -> all customers */
    @GetMapping
    public List<Customer> getAll() {
        return customerRepo.findAll();
    }

    /** GET /api/customers/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Customer> getById(@PathVariable Long id) {
        return customerRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /** GET /api/customers/phone/{contactNumber} */
    @GetMapping("/phone/{contactNumber}")
    public ResponseEntity<Customer> getByPhone(@PathVariable String contactNumber) {
        return customerRepo.findByContactNumber(contactNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}