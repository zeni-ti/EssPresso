# ☕ Ess Cafe Web App

Pages in this part: **Home**, **Menu**, **Location & Contact**

| Layer    | Tech                                  |
|----------|---------------------------------------|
| Frontend | React + Vite + Tailwind CSS v4        |
| Backend  | Spring Boot 3 (Java 17) + Spring Data JPA |
| Database | MySQL (view it in MySQL Workbench)    |

---

## 1. What you need installed
- **Java 17+** and **Maven** (or just open `backend` in IntelliJ / VS Code)
- **Node.js 18+**
- **MySQL Server** + **MySQL Workbench**

## 2. Database (MySQL Workbench)
1. Open MySQL Workbench and connect to your local server.
2. If your MySQL username/password is not `root` / `root`, open
   `backend/src/main/resources/application.properties` and change:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=root
   ```
3. You don't have to create tables yourself. When the backend starts, it creates the
   `esscafe` database and its tables, then fills them with starter data.
   (`database/esscafe.sql` has the optional SQL and some useful queries.)

## 3. Run the backend
```bash
cd backend
mvn spring-boot:run
```
The API runs at **http://localhost:8080**. Test it with http://localhost:8080/api/menu.

## 4. Run the frontend
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## API endpoints

| Method | URL                         | What it does                                   |
|--------|-----------------------------|------------------------------------------------|
| GET    | `/api/menu?category=Coffee` | Menu items (leave out `category` for all)      |
| GET    | `/api/menu/categories`      | List of categories                             |
| GET    | `/api/menu/featured`        | Best sellers for the Home page                 |
| GET    | `/api/cafe/info`            | Address, phone, email, socials                 |
| GET    | `/api/cafe/hours`           | Opening hours, Monday to Sunday                |
| GET    | `/api/cafe/status`          | Whether the cafe is open now (Cebu time)       |
| POST   | `/api/contact`              | Save a message from the contact form           |
| GET    | `/api/contact`              | All contact messages (for the admin page)      |

## How it matches our Functional Requirements
- **Digital Menu, T1:** browse items with photos and prices, filtered by category (Menu page, with search added).
- **Digital Menu, T2:** tags (Best Seller, Vegan, New) and Sold Out shown on each card.
- **Location, Hours & Contact, T1:** address, map, hours and contact details (Location & Contact page).
- **Location, Hours & Contact, T2:** live "Open now / Closed" badge, worked out by the backend in Asia/Manila time.

## Project structure
```
backend/src/main/java/com/esscafe/backend/
  model/        MenuItem, StoreHour, CafeInfo, ContactMessage  (= database tables)
  repository/   database access (Spring Data JPA)
  controller/   REST API (MenuController, CafeController, ContactController)
  config/       CORS so React can call the API
  DataSeeder    starter data (runs only when the tables are empty)

frontend/src/
  api.js        every backend call + small helpers (peso, time format)
  components/   Navbar, Footer, MenuCard, OpenBadge
  pages/        Home, Menu, Contact
  index.css     theme colors, fonts and reusable button/card classes
```

## ⚠️ Change before presenting
The real address, phone and email of Ess Cafe were not available, so **placeholders** are used.
You can change them in either place:
- **MySQL Workbench:** edit the row in the `cafe_info` table (no restart needed), or
- `DataSeeder.java` → `seedInfo()` (only takes effect on an empty database).

Menu photos are Unsplash links. If one doesn't load, the card shows a category emoji instead.
Replace them with real Ess Cafe photos by editing `image_url` in the `menu_items` table.

## For teammates (Reserve / Pre-order / Admin)
- Add your pages in `frontend/src/pages/` and the routes in `App.jsx`.
- Add the links to the `links` list in `components/Navbar.jsx`.
- Admin menu management can reuse `MenuItemRepository`. When `available` is set to false,
  the item shows as **Sold Out** right away.

## Theme colors (`index.css`)
| Name     | Hex       | Used for                    |
|----------|-----------|-----------------------------|
| espresso | `#2B1710` | navbar, headers, footer     |
| cream    | `#FFF8EE` | page background             |
| latte    | `#F1E1CB` | soft sections, borders      |
| caramel  | `#E8873A` | buttons, highlights         |
| matcha   | `#3F7D58` | "Open now", Vegan tag       |
| berry    | `#B8325A` | "Closed", New tag           |
