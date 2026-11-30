package com.esscafe.backend.controller;

import com.esscafe.backend.model.MenuItem;
import com.esscafe.backend.repository.MenuItemRepository;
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

    /** GET /api/menu/categories -> ["Coffee", "Non-Coffee", ...] */
    @GetMapping("/categories")
    public List<String> getCategories() {
        return menuRepo.findAll().stream()
                .map(MenuItem::getCategory)
                .distinct()
                .toList();
    }

    /** GET /api/menu/featured -> best sellers shown on the Home page */
    @GetMapping("/featured")
    public List<MenuItem> getFeatured() {
        return menuRepo.findByTagsContainingIgnoreCaseAndAvailableTrue("Best Seller").stream()
                .sorted(Comparator.comparing(MenuItem::getId))
                .limit(4)
                .toList();
    }
}
