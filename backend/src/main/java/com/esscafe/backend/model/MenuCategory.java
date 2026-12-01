package com.esscafe.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

/** Category grouping for menu items (e.g., Coffee, Non-Coffee, Pastries, Meals). */
@Entity
@Table(name = "menu_categories")
public class MenuCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long categoryId;

    @NotBlank(message = "Category name is required")
    @Column(nullable = false, unique = true)
    private String name;

    private Integer displayOrder;

    public MenuCategory() {
    }

    public MenuCategory(String name) {
        this.name = name;
    }

    public MenuCategory(String name, Integer displayOrder) {
        this.name = name;
        this.displayOrder = displayOrder;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }
}