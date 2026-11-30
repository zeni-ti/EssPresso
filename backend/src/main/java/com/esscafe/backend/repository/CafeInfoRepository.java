package com.esscafe.backend.repository;

import com.esscafe.backend.model.CafeInfo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CafeInfoRepository extends JpaRepository<CafeInfo, Long> {
}
