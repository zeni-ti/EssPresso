package com.esscafe.backend.repository;

import com.esscafe.backend.model.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Long> {

    Optional<MenuCategory> findByName(String name);
    boolean existsByName(String name);
    List<MenuCategory> findAllByOrderByDisplayOrderAsc();
}