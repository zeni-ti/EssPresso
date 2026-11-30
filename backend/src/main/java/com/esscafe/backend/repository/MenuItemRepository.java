package com.esscafe.backend.repository;

import com.esscafe.backend.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findByCategoryIgnoreCase(String category);

    List<MenuItem> findByTagsContainingIgnoreCaseAndAvailableTrue(String tag);
}
