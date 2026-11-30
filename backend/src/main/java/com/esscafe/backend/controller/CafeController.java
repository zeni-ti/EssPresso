package com.esscafe.backend.controller;

import com.esscafe.backend.model.CafeInfo;
import com.esscafe.backend.model.StoreHour;
import com.esscafe.backend.repository.CafeInfoRepository;
import com.esscafe.backend.repository.StoreHourRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

/** Location, Hours and Contact: address, opening hours and "open now" status. */
@RestController
@RequestMapping("/api/cafe")
public class CafeController {

    private static final ZoneId CEBU_TIME = ZoneId.of("Asia/Manila");
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("h:mm a");

    private final CafeInfoRepository infoRepo;
    private final StoreHourRepository hourRepo;

    public CafeController(CafeInfoRepository infoRepo, StoreHourRepository hourRepo) {
        this.infoRepo = infoRepo;
        this.hourRepo = hourRepo;
    }

    /** GET /api/cafe/info -> address, phone, email, socials */
    @GetMapping("/info")
    public CafeInfo getInfo() {
        return infoRepo.findAll().stream().findFirst().orElse(new CafeInfo());
    }

    /** GET /api/cafe/hours -> Monday to Sunday */
    @GetMapping("/hours")
    public List<StoreHour> getHours() {
        return hourRepo.findAll().stream()
                .sorted(Comparator.comparing(StoreHour::getDayOfWeek))
                .toList();
    }

    /** GET /api/cafe/status -> { "open": true, "message": "Open now · Closes at 9:00 PM" } */
    @GetMapping("/status")
    public Map<String, Object> getStatus() {
        ZonedDateTime now = ZonedDateTime.now(CEBU_TIME);
        LocalTime time = now.toLocalTime();
        StoreHour today = hourRepo.findByDayOfWeek(now.getDayOfWeek()).orElse(null);

        if (today == null || today.isClosed()) {
            return Map.of("open", false, "message", "Closed today");
        }
        if (time.isBefore(today.getOpenTime())) {
            return Map.of("open", false, "message", "Closed · Opens at " + today.getOpenTime().format(TIME_FORMAT));
        }
        if (time.isBefore(today.getCloseTime())) {
            return Map.of("open", true, "message", "Open now · Closes at " + today.getCloseTime().format(TIME_FORMAT));
        }
        return Map.of("open", false, "message", "Closed for today");
    }
}
