-- Ess Cafe database (MySQL Workbench)
-- NOTE: Spring Boot creates the tables and starter data automatically.
-- Use this file only to create the database by hand or to look at the data.

CREATE DATABASE IF NOT EXISTS esscafe;
USE esscafe;

-- ===== Useful queries (run these AFTER the backend has started once) =====

-- See the menu
SELECT id, name, category, price, tags, available FROM menu_items;

-- Mark an item as Sold Out / back in stock
-- UPDATE menu_items SET available = 0 WHERE name = 'Spanish Latte';
-- UPDATE menu_items SET available = 1 WHERE name = 'Spanish Latte';

-- Put in Ess Cafe's real contact details
-- UPDATE cafe_info SET address = 'Your real address, Cebu City', phone = '09XX XXX XXXX', email = 'real@email.com' WHERE id = 1;

-- Change opening hours
-- UPDATE store_hours SET open_time = '08:00:00', close_time = '20:00:00' WHERE day_of_week = 'SUNDAY';

-- Messages sent from the Contact page
SELECT * FROM contact_messages ORDER BY created_at DESC;
