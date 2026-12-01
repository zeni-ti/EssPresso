package com.esscafe.backend.repository;

import com.esscafe.backend.model.PreOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PreOrderRepository extends JpaRepository<PreOrder, Long> {

    List<PreOrder> findByCustomer_CustomerId(Long customerId);

    List<PreOrder> findByStatus(String status);

    List<PreOrder> findByPickupTimeBetween(LocalDateTime start, LocalDateTime end);

    Optional<PreOrder> findByOrderIdAndCustomer_CustomerId(Long orderId, Long customerId);

    List<PreOrder> findByCreatedAtAfter(LocalDateTime dateTime);
}