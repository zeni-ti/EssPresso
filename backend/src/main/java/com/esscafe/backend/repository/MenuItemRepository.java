package com.esscafe.backend.repository;

import com.esscafe.backend.model.MenuCategory;
import com.esscafe.backend.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findByCategoryIgnoreCase(String category);

    List<MenuItem> findByTagsContainingIgnoreCaseAndAvailableTrue(String tag);

    List<MenuItem> findByCategoryEntity(MenuCategory category);

    @Query("SELECT m FROM MenuItem m WHERE m.categoryEntity.name = :categoryName")
    List<MenuItem> findByCategoryEntityName(String categoryName);

    List<MenuItem> findByCategoryEntityAndAvailableTrue(MenuCategory category);

    Optional<MenuItem> findByName(String name);
}