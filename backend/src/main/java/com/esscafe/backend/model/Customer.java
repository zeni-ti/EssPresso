package com.esscafe.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** A customer who can make reservations and pre-orders. */
@Entity
@Table(name = "customers", uniqueConstraints = @UniqueConstraint(name = "uk_customers_phone_normalized", columnNames = "phone_normalized"))
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long customerId;

    @NotBlank(message = "Customer name is required")
    @Column(nullable = false)
    private String customerName;

    @NotBlank(message = "Contact number is required")
    @Pattern(regexp = "^[0-9+\\-\\s]{10,15}$", message = "Invalid contact number format")
    @Column(name = "contact_number", nullable = false, unique = false)
    private String contactNumber;

    /** E.164 normalized phone (e.g. +639171234567) — used for lookups & unique constraint. */
    @Column(name = "phone_normalized", nullable = false, unique = true, length = 20)
    private String phoneNormalized;

    public Customer() {
    }

    public Customer(String customerName, String contactNumber) {
        this.customerName = customerName;
        this.contactNumber = contactNumber;
        this.phoneNormalized = normalizePhone(contactNumber);
    }

    /** Normalize PH phone to E.164: +639XXXXXXXXX */
    public static String normalizePhone(String raw) {
        if (raw == null) return null;
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.startsWith("09")) {
            digits = "63" + digits.substring(1);
        } else if (digits.startsWith("639")) {
            // already 639...
        } else if (digits.startsWith("+639")) {
            digits = digits.substring(1);
        }
        return "+" + digits;
    }

    @PrePersist
    @PreUpdate
    protected void normalize() {
        this.phoneNormalized = normalizePhone(this.contactNumber);
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public String getPhoneNormalized() {
        return phoneNormalized;
    }

    public void setPhoneNormalized(String phoneNormalized) {
        this.phoneNormalized = phoneNormalized;
    }
}