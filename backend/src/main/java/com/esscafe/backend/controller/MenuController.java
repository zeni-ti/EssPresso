package com.esscafe.backend.controller;

import com.esscafe.backend.model.MenuItem;
import com.esscafe.backend.repository.MenuItemRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

/** Digital Menu: customers browse items with photos, prices, tags and availability. */
@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuItemRepository menuRepo;

    public MenuController(MenuItemRepository menuRepo) {
        this.menuRepo = menuRepo;
    }

    /** GET /api/menu  or  /api/menu?category=Coffee */
    @GetMapping
    public List<MenuItem> getMenu(@RequestParam(required = false) String category) {
        if (category == null || category.isBlank() || category.equalsIgnoreCase("All")) {
            return menuRepo.findAll();
        }
        return menuRepo.findByCategoryIgnoreCase(category);
    }

    /** GET /api/menu/featured -> best sellers shown on the Home page */
    @GetMapping("/featured")
    public List<MenuItem> getFeatured() {
        return menuRepo.findByTagsContainingIgnoreCaseAndAvailableTrue("Best Seller").stream()
                .sorted(Comparator.comparing(MenuItem::getId))
                .limit(4)
                .toList();
    }

    /** GET /api/menu/{id} -> one item, or 404 if there is no item with that id (Menu item page) */
    @GetMapping("/{id}")
    public ResponseEntity<MenuItem> getOne(@PathVariable Long id) {
        return menuRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
