package com.esscafe.backend.repository;

import com.esscafe.backend.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByCustomer_CustomerId(Long customerId);

    List<Reservation> findByStatus(String status);

    List<Reservation> findByReservationDate(LocalDate date);

    @Query("SELECT r FROM Reservation r WHERE r.reservationDate = :date AND r.status != 'CANCELLED'")
    List<Reservation> findByDateAndNotCancelled(@Param("date") LocalDate date);

    Optional<Reservation> findByReservationIdAndCustomer_CustomerId(Long reservationId, Long customerId);
}