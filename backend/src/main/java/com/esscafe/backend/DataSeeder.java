package com.esscafe.backend;

import com.esscafe.backend.model.CafeInfo;
import com.esscafe.backend.model.MenuItem;
import com.esscafe.backend.model.StoreHour;
import com.esscafe.backend.repository.CafeInfoRepository;
import com.esscafe.backend.repository.MenuItemRepository;
import com.esscafe.backend.repository.StoreHourRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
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

    public DataSeeder(MenuItemRepository menuRepo, StoreHourRepository hourRepo, CafeInfoRepository infoRepo) {
        this.menuRepo = menuRepo;
        this.hourRepo = hourRepo;
        this.infoRepo = infoRepo;
    }

    @Override
    public void run(String... args) {
        seedMenu();
        seedHours();
        seedInfo();
    }

    private void seedMenu() {
        if (menuRepo.count() > 0) return;

        menuRepo.saveAll(List.of(
                // Coffee
                new MenuItem("Spanish Latte", "Espresso with fresh milk and a touch of condensed milk. Our house favorite.",
                        165, "Coffee", IMG + "photo-1541167760496-1628856ab772" + SIZE, "Best Seller", true),
                new MenuItem("Caramel Macchiato", "Vanilla milk, bold espresso and a caramel drizzle on top.",
                        175, "Coffee", IMG + "photo-1485808191679-5f86510681a2" + SIZE, "Best Seller", true),
                new MenuItem("Americano", "Double shot of espresso with hot water. Clean and strong.",
                        120, "Coffee", IMG + "photo-1495474472287-4d71bcdd2085" + SIZE, "Vegan", true),
                new MenuItem("Cappuccino", "Equal parts espresso, steamed milk and silky foam.",
                        150, "Coffee", IMG + "photo-1572442388796-11668a67e53d" + SIZE, "", true),
                new MenuItem("Iced Sea Salt Latte", "Iced latte topped with a light, salty sweet cream.",
                        180, "Coffee", IMG + "photo-1461023058943-07fcbe16d735" + SIZE, "New", true),
                new MenuItem("Oat Milk Latte", "Smooth espresso with creamy oat milk.",
                        185, "Coffee", IMG + "photo-1509042239860-f550ce710b93" + SIZE, "Vegan", false),

                // Non-Coffee
                new MenuItem("Matcha Latte", "Ceremonial-grade matcha whisked with fresh milk.",
                        170, "Non-Coffee", IMG + "photo-1515823064-d6e0c04616a7" + SIZE, "Best Seller", true),
                new MenuItem("Tablea Hot Chocolate", "Rich Cebuano tablea chocolate, served warm.",
                        140, "Non-Coffee", IMG + "photo-1542990253-0d0f5be5f0ed" + SIZE, "", true),
                new MenuItem("Mango Yakult Shake", "Sweet Cebu mangoes blended with Yakult and ice.",
                        155, "Non-Coffee", IMG + "photo-1623065422902-30a2d299bbe4" + SIZE, "New", true),

                // Pastries
                new MenuItem("Butter Croissant", "Flaky, golden and baked fresh every morning.",
                        95, "Pastries", IMG + "photo-1555507036-ab1f4038808a" + SIZE, "Best Seller", true),
                new MenuItem("Ube Cheese Pandesal", "Soft purple ube bread with a melty cheese center.",
                        75, "Pastries", IMG + "photo-1608198093002-ad4e005484ec" + SIZE, "New", true),
                new MenuItem("Banana Walnut Muffin", "Moist, dairy-free muffin with toasted walnuts.",
                        85, "Pastries", IMG + "photo-1607958996333-41aef7caefaa" + SIZE, "Vegan", true),

                // Meals
                new MenuItem("Chicken Pesto Panini", "Grilled chicken, pesto and mozzarella on toasted ciabatta.",
                        245, "Meals", IMG + "photo-1528735602780-2552fd46c7af" + SIZE, "", true),
                new MenuItem("Longganisa Rice Bowl", "Sweet Cebu longganisa, garlic rice and sunny-side-up egg.",
                        220, "Meals", IMG + "photo-1512058564366-18510be2db19" + SIZE, "Best Seller", true),
                new MenuItem("Avocado Toast", "Sourdough, smashed avocado, cherry tomatoes and seeds.",
                        230, "Meals", IMG + "photo-1541519227354-08fa5d50c44d" + SIZE, "Vegan", false)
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
}
