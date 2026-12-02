package com.esscafe.backend.controller;

import com.esscafe.backend.model.MenuItem;
import com.esscafe.backend.model.OrderItem;
import com.esscafe.backend.model.PreOrder;
import com.esscafe.backend.repository.CustomerRepository;
import com.esscafe.backend.repository.MenuItemRepository;
import com.esscafe.backend.repository.PreOrderRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/** Pre-order management: create, add items, update status. */
@RestController
@RequestMapping("/api/pre-orders")
public class PreOrderController {

    private final PreOrderRepository preOrderRepo;
    private final CustomerRepository customerRepo;
    private final MenuItemRepository menuItemRepo;

    public PreOrderController(PreOrderRepository preOrderRepo,
                              CustomerRepository customerRepo,
                              MenuItemRepository menuItemRepo) {
        this.preOrderRepo = preOrderRepo;
        this.customerRepo = customerRepo;
        this.menuItemRepo = menuItemRepo;
    }

    /** POST /api/pre-orders
     *  { "pickupTime": "10:00:00", "customerId": 1 } */
    @PostMapping
    public ResponseEntity<PreOrder> create(@Valid @RequestBody PreOrder preOrder) {
        if (preOrder.getCustomer() == null || preOrder.getCustomer().getCustomerId() == null) {
            return ResponseEntity.badRequest().build();
        }
        return customerRepo.findById(preOrder.getCustomer().getCustomerId())
                .map(customer -> {
                    preOrder.setCustomer(customer);
                    preOrder.setStatus("PENDING");
                    return ResponseEntity.status(HttpStatus.CREATED).body(preOrderRepo.save(preOrder));
                })
                .orElse(ResponseEntity.badRequest().build());
    }

    /** POST /api/pre-orders/{orderId}/items
     *  { "menuItemId": 1, "quantity": 2 } */
    @PostMapping("/{orderId}/items")
    public ResponseEntity<PreOrder> addItem(@PathVariable Long orderId, @RequestBody OrderItemRequest request) {
        return preOrderRepo.findById(orderId)
                .flatMap(preOrder -> menuItemRepo.findById(request.getMenuItemId())
                        .map(menuItem -> {
                            if (!menuItem.isAvailable()) {
                                throw new IllegalStateException("Menu item is not available");
                            }
                            preOrder.addOrderItem(new OrderItem(request.getQuantity(), menuItem));
                            return ResponseEntity.ok(preOrderRepo.save(preOrder));
                        }))
                .orElse(ResponseEntity.notFound().build());
    }

    /** GET /api/pre-orders?status=PENDING */
    @GetMapping
    public List<PreOrder> getAll(@RequestParam(required = false) String status) {
        if (status != null) {
            return preOrderRepo.findByStatus(status);
        }
        return preOrderRepo.findAll();
    }

    /** GET /api/pre-orders/customer/{customerId} */
    @GetMapping("/customer/{customerId}")
    public List<PreOrder> getByCustomer(@PathVariable Long customerId) {
        return preOrderRepo.findByCustomer_CustomerId(customerId);
    }

    /** GET /api/pre-orders/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<PreOrder> getById(@PathVariable Long id) {
        return preOrderRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /** PATCH /api/pre-orders/{id}/status  { "status": "PREPARING" } */
    @PatchMapping("/{id}/status")
    public ResponseEntity<PreOrder> updateStatus(@PathVariable Long id, @RequestBody StatusRequest request) {
        return preOrderRepo.findById(id)
                .map(preOrder -> {
                    preOrder.setStatus(request.getStatus());
                    return ResponseEntity.ok(preOrderRepo.save(preOrder));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /** DELETE /api/pre-orders/{id} */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!preOrderRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        preOrderRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    public record OrderItemRequest(Long menuItemId, Integer quantity) {}
    public record StatusRequest(String status) {}
}