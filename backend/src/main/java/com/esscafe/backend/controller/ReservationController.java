package com.esscafe.backend.controller;

import com.esscafe.backend.model.Reservation;
import com.esscafe.backend.repository.CustomerRepository;
import com.esscafe.backend.repository.ReservationRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** Reservation management: create, list, update status. */
@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationRepository reservationRepo;
    private final CustomerRepository customerRepo;

    public ReservationController(ReservationRepository reservationRepo, CustomerRepository customerRepo) {
        this.reservationRepo = reservationRepo;
        this.customerRepo = customerRepo;
    }

    /** POST /api/reservations
     *  { "reservationDate": "2026-12-15", "reservationTime": "14:00:00", "numberOfGuests": 4, "customerId": 1 } */
    @PostMapping
    public ResponseEntity<Reservation> create(@Valid @RequestBody Reservation reservation) {
        if (reservation.getCustomer() == null || reservation.getCustomer().getCustomerId() == null) {
            return ResponseEntity.badRequest().build();
        }
        return customerRepo.findById(reservation.getCustomer().getCustomerId())
                .map(customer -> {
                    reservation.setCustomer(customer);
                    reservation.setStatus("PENDING");
                    return ResponseEntity.status(HttpStatus.CREATED).body(reservationRepo.save(reservation));
                })
                .orElse(ResponseEntity.badRequest().build());
    }

    /** GET /api/reservations?date=2026-12-15&status=PENDING */
    @GetMapping
    public List<Reservation> getAll(
            @RequestParam(required = false) LocalDate date,
            @RequestParam(required = false) String status) {
        if (date != null && status != null) {
            return reservationRepo.findByReservationDate(date).stream()
                    .filter(r -> r.getStatus().equalsIgnoreCase(status))
                    .toList();
        } else if (date != null) {
            return reservationRepo.findByReservationDate(date);
        } else if (status != null) {
            return reservationRepo.findByStatus(status);
        }
        return reservationRepo.findAll();
    }

    /** GET /api/reservations/customer/{customerId} */
    @GetMapping("/customer/{customerId}")
    public List<Reservation> getByCustomer(@PathVariable Long customerId) {
        return reservationRepo.findByCustomer_CustomerId(customerId);
    }

    /** GET /api/reservations/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Reservation> getById(@PathVariable Long id) {
        return reservationRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /** PATCH /api/reservations/{id}/status  { "status": "CONFIRMED" } */
    @PatchMapping("/{id}/status")
    public ResponseEntity<Reservation> updateStatus(@PathVariable Long id, @RequestBody StatusRequest request) {
        return reservationRepo.findById(id)
                .map(reservation -> {
                    reservation.setStatus(request.getStatus());
                    return ResponseEntity.ok(reservationRepo.save(reservation));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /** DELETE /api/reservations/{id} */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!reservationRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        reservationRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    public record StatusRequest(String status) {}
}