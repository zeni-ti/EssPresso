package com.esscafe.backend.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

/** One item on the cafe menu (a drink, pastry or meal). */
@Entity
@Table(name = "menu_items")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(length = 500)
    private String description;

    private BigDecimal price;

    /** Coffee, Non-Coffee, Pastries or Meals */
    private String category;

    @Column(length = 500)
    private String imageUrl;

    /** Comma-separated tags, e.g. "Best Seller,Vegan" */
    private String tags;

    /** false = Sold Out */
    private boolean available = true;

    public MenuItem() {
    }

    public MenuItem(String name, String description, double price, String category,
                    String imageUrl, String tags, boolean available) {
        this.name = name;
        this.description = description;
        this.price = BigDecimal.valueOf(price);
        this.category = category;
        this.imageUrl = imageUrl;
        this.tags = tags;
        this.available = available;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }

    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
}
