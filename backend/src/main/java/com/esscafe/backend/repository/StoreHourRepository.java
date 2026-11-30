package com.esscafe.backend.repository;

import com.esscafe.backend.model.StoreHour;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.DayOfWeek;
import java.util.Optional;

public interface StoreHourRepository extends JpaRepository<StoreHour, Long> {

    Optional<StoreHour> findByDayOfWeek(DayOfWeek dayOfWeek);
}
