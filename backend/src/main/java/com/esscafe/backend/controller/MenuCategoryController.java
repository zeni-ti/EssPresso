package com.esscafe.backend.controller;

import com.esscafe.backend.model.MenuCategory;
import com.esscafe.backend.repository.MenuCategoryRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

/** Menu category management (admin only in production). */
@RestController
@RequestMapping("/api/menu/categories")
public class MenuCategoryController {

    private final MenuCategoryRepository categoryRepo;

    public MenuCategoryController(MenuCategoryRepository categoryRepo) {
        this.categoryRepo = categoryRepo;
    }

    /** POST /api/menu/categories  { "name": "Coffee", "displayOrder": 1 } */
    @PostMapping
    public ResponseEntity<MenuCategory> create(@Valid @RequestBody MenuCategory category) {
        if (categoryRepo.existsByName(category.getName())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryRepo.save(category));
    }

    /** GET /api/menu/categories -> ordered by displayOrder */
    @GetMapping
    public List<MenuCategory> getAll() {
        return categoryRepo.findAllByOrderByDisplayOrderAsc();
    }

    /** GET /api/menu/categories/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<MenuCategory> getById(@PathVariable Long id) {
        return categoryRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /** PUT /api/menu/categories/{id} */
    @PutMapping("/{id}")
    public ResponseEntity<MenuCategory> update(@PathVariable Long id, @Valid @RequestBody MenuCategory updated) {
        return categoryRepo.findById(id)
                .map(category -> {
                    category.setName(updated.getName());
                    category.setDisplayOrder(updated.getDisplayOrder());
                    return ResponseEntity.ok(categoryRepo.save(category));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /** DELETE /api/menu/categories/{id} */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!categoryRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        categoryRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}