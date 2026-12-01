package com.esscafe.backend.repository;

import com.esscafe.backend.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByContactNumber(String contactNumber);

    boolean existsByContactNumber(String contactNumber);
}