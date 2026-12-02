package com.esscafe.backend.repository;

import com.esscafe.backend.model.Customer;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByContactNumber(String contactNumber);

    boolean existsByContactNumber(String contactNumber);

    Optional<Customer> findByPhoneNormalized(String phoneNormalized);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM Customer c WHERE c.phoneNormalized = :phone")
    Optional<Customer> findByPhoneNormalizedForUpdate(String phone);
}