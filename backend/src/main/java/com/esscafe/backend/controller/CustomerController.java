package com.esscafe.backend.controller;

import com.esscafe.backend.model.Customer;
import com.esscafe.backend.repository.CustomerRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

/** Customer management: register, lookup by phone, identify (find-or-create). */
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

    /** GET /api/customers/phone/{contactNumber} — legacy, kept for compatibility */
    @GetMapping("/phone/{contactNumber}")
    public ResponseEntity<Customer> getByPhone(@PathVariable String contactNumber) {
        return customerRepo.findByContactNumber(contactNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /** POST /api/customers/identify — find or create customer by phone.
     *  Body: { "phone": "09171234567", "name": "Optional Name" }
     *  Returns: { "customerId": 1, "isNew": false }
     *  Atomic: uses pessimistic lock to avoid duplicate creation race.
     */
    @PostMapping("/identify")
    @Transactional
    public ResponseEntity<IdentifyResponse> identify(@Valid @RequestBody IdentifyRequest request) {
        String normalized = Customer.normalizePhone(request.phone());
        final java.util.concurrent.atomic.AtomicBoolean isNew = new java.util.concurrent.atomic.AtomicBoolean(false);
        Customer customer = customerRepo.findByPhoneNormalizedForUpdate(normalized)
                .orElseGet(() -> {
                    isNew.set(true);
                    Customer c = new Customer(request.name() != null && !request.name().isBlank() ? request.name() : "Customer", request.phone());
                    return customerRepo.save(c);
                });
        // Update name if provided and different (for returning customers who gave a name)
        if (request.name() != null && !request.name().isBlank() && !request.name().equals(customer.getCustomerName())) {
            customer.setCustomerName(request.name());
            customer = customerRepo.save(customer);
        }
        return ResponseEntity.ok(new IdentifyResponse(customer.getCustomerId(), isNew.get()));
    }

    public record IdentifyRequest(
            @NotBlank(message = "Phone is required")
            @Pattern(regexp = "^[0-9+\\-\\s]{10,15}$", message = "Invalid phone format")
            String phone,
            String name
    ) {}

    public record IdentifyResponse(Long customerId, boolean isNew) {}
}