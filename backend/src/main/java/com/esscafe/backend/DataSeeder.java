package com.esscafe.backend;

import com.esscafe.backend.model.Admin;
import com.esscafe.backend.model.CafeInfo;
import com.esscafe.backend.model.Customer;
import com.esscafe.backend.model.MenuCategory;
import com.esscafe.backend.model.MenuItem;
import com.esscafe.backend.model.OrderItem;
import com.esscafe.backend.model.PreOrder;
import com.esscafe.backend.model.Reservation;
import com.esscafe.backend.model.StoreHour;
import com.esscafe.backend.repository.AdminRepository;
import com.esscafe.backend.repository.CafeInfoRepository;
import com.esscafe.backend.repository.CustomerRepository;
import com.esscafe.backend.repository.MenuCategoryRepository;
import com.esscafe.backend.repository.MenuItemRepository;
import com.esscafe.backend.repository.OrderItemRepository;
import com.esscafe.backend.repository.PreOrderRepository;
import com.esscafe.backend.repository.ReservationRepository;
import com.esscafe.backend.repository.StoreHourRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

/**
 * Fills the database with starter data the FIRST time the app runs
 * (only when the tables are empty, so your own edits are never overwritten).
 *
 * TODO: replace the placeholder address / phone / email with Ess Cafe's real details.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final String IMG = "https://images.unsplash.com/";
    private static final String SIZE = "?w=600&q=80&auto=format&fit=crop";

    private final MenuItemRepository menuRepo;
    private final StoreHourRepository hourRepo;
    private final CafeInfoRepository infoRepo;
    private final MenuCategoryRepository categoryRepo;
    private final AdminRepository adminRepo;
    private final CustomerRepository customerRepo;
    private final ReservationRepository reservationRepo;
    private final PreOrderRepository preOrderRepo;
    private final OrderItemRepository orderItemRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(MenuItemRepository menuRepo, StoreHourRepository hourRepo,
                      CafeInfoRepository infoRepo, MenuCategoryRepository categoryRepo,
                      AdminRepository adminRepo, CustomerRepository customerRepo,
                      ReservationRepository reservationRepo, PreOrderRepository preOrderRepo,
                      OrderItemRepository orderItemRepo, PasswordEncoder passwordEncoder) {
        this.menuRepo = menuRepo;
        this.hourRepo = hourRepo;
        this.infoRepo = infoRepo;
        this.categoryRepo = categoryRepo;
        this.adminRepo = adminRepo;
        this.customerRepo = customerRepo;
        this.reservationRepo = reservationRepo;
        this.preOrderRepo = preOrderRepo;
        this.orderItemRepo = orderItemRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedCategories();
        seedMenu();
        seedHours();
        seedInfo();
        seedAdmin();
        seedSampleCustomerData();
    }

    private void seedCategories() {
        if (categoryRepo.count() > 0) return;

        categoryRepo.saveAll(List.of(
                new MenuCategory("Coffee", 1),
                new MenuCategory("Non-Coffee", 2),
                new MenuCategory("Pastries", 3),
                new MenuCategory("Meals", 4)
        ));
    }

    private void seedMenu() {
        if (menuRepo.count() > 0) return;

        MenuCategory coffee = categoryRepo.findByName("Coffee").orElseThrow();
        MenuCategory nonCoffee = categoryRepo.findByName("Non-Coffee").orElseThrow();
        MenuCategory pastries = categoryRepo.findByName("Pastries").orElseThrow();
        MenuCategory meals = categoryRepo.findByName("Meals").orElseThrow();

        menuRepo.saveAll(List.of(
                // Coffee
                new MenuItem("Spanish Latte", "Espresso with fresh milk and a touch of condensed milk. Our house favorite.",
                        165, "Coffee", IMG + "photo-1541167760496-1628856ab772" + SIZE, "Best Seller", true)
                        .withCategoryEntity(coffee),
                new MenuItem("Caramel Macchiato", "Vanilla milk, bold espresso and a caramel drizzle on top.",
                        175, "Coffee", IMG + "photo-1485808191679-5f86510681a2" + SIZE, "Best Seller", true)
                        .withCategoryEntity(coffee),
                new MenuItem("Americano", "Double shot of espresso with hot water. Clean and strong.",
                        120, "Coffee", IMG + "photo-1495474472287-4d71bcdd2085" + SIZE, "Vegan", true)
                        .withCategoryEntity(coffee),
                new MenuItem("Cappuccino", "Equal parts espresso, steamed milk and silky foam.",
                        150, "Coffee", IMG + "photo-1572442388796-11668a67e53d" + SIZE, "", true)
                        .withCategoryEntity(coffee),
                new MenuItem("Iced Sea Salt Latte", "Iced latte topped with a light, salty sweet cream.",
                        180, "Coffee", IMG + "photo-1461023058943-07fcbe16d735" + SIZE, "New", true)
                        .withCategoryEntity(coffee),
                new MenuItem("Oat Milk Latte", "Smooth espresso with creamy oat milk.",
                        185, "Coffee", IMG + "photo-1509042239860-f550ce710b93" + SIZE, "Vegan", false)
                        .withCategoryEntity(coffee),

                // Non-Coffee
                new MenuItem("Matcha Latte", "Ceremonial-grade matcha whisked with fresh milk.",
                        170, "Non-Coffee", IMG + "photo-1515823064-d6e0c04616a7" + SIZE, "Best Seller", true)
                        .withCategoryEntity(nonCoffee),
                new MenuItem("Tablea Hot Chocolate", "Rich Cebuano tablea chocolate, served warm.",
                        140, "Non-Coffee", IMG + "photo-1542990253-0d0f5be5f0ed" + SIZE, "", true)
                        .withCategoryEntity(nonCoffee),
                new MenuItem("Mango Yakult Shake", "Sweet Cebu mangoes blended with Yakult and ice.",
                        155, "Non-Coffee", IMG + "photo-1623065422902-30a2d299bbe4" + SIZE, "New", true)
                        .withCategoryEntity(nonCoffee),

                // Pastries
                new MenuItem("Butter Croissant", "Flaky, golden and baked fresh every morning.",
                        95, "Pastries", IMG + "photo-1555507036-ab1f4038808a" + SIZE, "Best Seller", true)
                        .withCategoryEntity(pastries),
                new MenuItem("Ube Cheese Pandesal", "Soft purple ube bread with a melty cheese center.",
                        75, "Pastries", IMG + "photo-1608198093002-ad4e005484ec" + SIZE, "New", true)
                        .withCategoryEntity(pastries),
                new MenuItem("Banana Walnut Muffin", "Moist, dairy-free muffin with toasted walnuts.",
                        85, "Pastries", IMG + "photo-1607958996333-41aef7caefaa" + SIZE, "Vegan", true)
                        .withCategoryEntity(pastries),

                // Meals
                new MenuItem("Chicken Pesto Panini", "Grilled chicken, pesto and mozzarella on toasted ciabatta.",
                        245, "Meals", IMG + "photo-1528735602780-2552fd46c7af" + SIZE, "", true)
                        .withCategoryEntity(meals),
                new MenuItem("Longganisa Rice Bowl", "Sweet Cebu longganisa, garlic rice and sunny-side-up egg.",
                        220, "Meals", IMG + "photo-1512058564366-18510be2db19" + SIZE, "Best Seller", true)
                        .withCategoryEntity(meals),
                new MenuItem("Avocado Toast", "Sourdough, smashed avocado, cherry tomatoes and seeds.",
                        230, "Meals", IMG + "photo-1541519227354-08fa5d50c44d" + SIZE, "Vegan", false)
                        .withCategoryEntity(meals)
        ));
    }

    private void seedHours() {
        if (hourRepo.count() > 0) return;

        LocalTime weekdayOpen = LocalTime.of(7, 0);
        LocalTime weekdayClose = LocalTime.of(21, 0);
        LocalTime weekendOpen = LocalTime.of(8, 0);
        LocalTime weekendClose = LocalTime.of(22, 0);

        hourRepo.saveAll(List.of(
                new StoreHour(DayOfWeek.MONDAY, weekdayOpen, weekdayClose, false),
                new StoreHour(DayOfWeek.TUESDAY, weekdayOpen, weekdayClose, false),
                new StoreHour(DayOfWeek.WEDNESDAY, weekdayOpen, weekdayClose, false),
                new StoreHour(DayOfWeek.THURSDAY, weekdayOpen, weekdayClose, false),
                new StoreHour(DayOfWeek.FRIDAY, weekdayOpen, weekdayClose, false),
                new StoreHour(DayOfWeek.SATURDAY, weekendOpen, weekendClose, false),
                new StoreHour(DayOfWeek.SUNDAY, weekendOpen, weekendClose, false)
        ));
    }

    private void seedInfo() {
        if (infoRepo.count() > 0) return;

        CafeInfo info = new CafeInfo();
        info.setName("Ess Cafe");
        info.setTagline("Slow sips, warm moments.");
        // Placeholders: change these to Ess Cafe's real details
        info.setAddress("Cebu City, Cebu, Philippines");
        info.setPhone("0912 345 6789");
        info.setEmail("hello@esscafe.ph");
        info.setFacebookUrl("https://www.facebook.com/");
        info.setInstagramUrl("https://www.instagram.com/");
        infoRepo.save(info);
    }

    private void seedAdmin() {
        if (adminRepo.count() > 0) return;

        Admin admin = new Admin("admin", passwordEncoder.encode("admin123"));
        adminRepo.save(admin);
    }

    private void seedSampleCustomerData() {
        if (customerRepo.count() > 0) return;

        // Sample customer
        Customer customer = new Customer("Juan Dela Cruz", "09171234567");
        customerRepo.save(customer);

        // Sample reservation (for tomorrow)
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        Reservation reservation = new Reservation(tomorrow, LocalTime.of(14, 0), 4, customer);
        reservation.setStatus("CONFIRMED");
        reservationRepo.save(reservation);

        // Sample pre-order
        PreOrder preOrder = new PreOrder(LocalTime.of(10, 0), customer);
        preOrder.setStatus("PENDING");

        MenuItem latte = menuRepo.findByName("Spanish Latte").orElse(null);
        MenuItem croissant = menuRepo.findByName("Butter Croissant").orElse(null);

        if (latte != null) {
            preOrder.addOrderItem(new OrderItem(2, latte));
        }
        if (croissant != null) {
            preOrder.addOrderItem(new OrderItem(1, croissant));
        }

        preOrderRepo.save(preOrder);
    }
}