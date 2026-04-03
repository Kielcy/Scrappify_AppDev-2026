package com.scrappify.config;

import com.scrappify.entity.Material;
import com.scrappify.repository.MaterialRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seeds the default scrap material master list on first startup.
 * Only inserts materials that don't already exist (by name).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final MaterialRepository materialRepository;

    // { name, category, unit, description, defaultPrice }
    private static final Object[][] DEFAULTS = {
        { "Steel",                  "Metal",       "kg",  "General steel scrap",              1.00 },
        { "2x2 Bottles",            "Glass",       "pcs", "Standard 2x2 glass bottles",       0.50 },
        { "Aluminum",               "Metal",       "kg",  "Aluminum scrap",                   5.00 },
        { "Copper Wire",            "Metal",       "kg",  "Copper wire scrap",               30.00 },
        { "Plastic Bottles",        "Plastic",     "pcs", "PET plastic bottles",              0.25 },
        { "Plastics",               "Plastic",     "kg",  "Mixed plastic scrap",              2.00 },
        { "Lata (Cans)",            "Metal",       "kg",  "Tin cans / lata",                  3.00 },
        { "In-can",                 "Metal",       "kg",  "In-can metal scrap",               2.50 },
        { "Long-neck Bottles",      "Glass",       "pcs", "Long-neck glass bottles",          1.00 },
        { "Ketchup Bottle",         "Glass",       "pcs", "Ketchup glass bottles",            0.75 },
        { "Brass",                  "Metal",       "kg",  "Brass scrap",                     25.00 },
        { "TV Boards",              "Electronic",  "pcs", "TV circuit boards",               10.00 },
        { "IC Boards",              "Electronic",  "pcs", "Integrated circuit boards",       15.00 },
        { "Motherboards",           "Electronic",  "pcs", "Computer motherboards",           20.00 },
        { "Mineral Bottle (Clean)", "Plastic",     "pcs", "Clean mineral water bottles",      0.30 },
        { "Tansan",                 "Metal",       "kg",  "Tansan / bottle caps",             2.00 },
        { "Takip",                  "Metal",       "kg",  "Metal takip / lids",               1.50 },
    };

    @Override
    public void run(ApplicationArguments args) {
        int inserted = 0;
        for (Object[] row : DEFAULTS) {
            String name = (String) row[0];
            boolean exists = materialRepository.findByNameContainingIgnoreCase(name)
                    .stream().anyMatch(m -> m.getName().equalsIgnoreCase(name));
            if (!exists) {
                Material m = Material.builder()
                        .name(name)
                        .category((String) row[1])
                        .unit((String) row[2])
                        .description((String) row[3])
                        .defaultPrice(BigDecimal.valueOf((Double) row[4]))
                        .currentStock(BigDecimal.ZERO)
                        .minStockLevel(BigDecimal.ZERO)
                        .status(Material.Status.ACTIVE)
                        .build();
                materialRepository.save(m);
                inserted++;
            }
        }
        if (inserted > 0) {
            log.info("DataInitializer: inserted {} default material(s)", inserted);
        }
    }
}
