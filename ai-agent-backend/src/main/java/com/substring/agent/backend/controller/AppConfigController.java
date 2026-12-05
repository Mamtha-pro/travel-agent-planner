package com.substring.agent.backend.controller;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Serves the UI bootstrap data that used to be injected into chat.html by Thymeleaf. */
@RestController
@RequestMapping("/api")
public class AppConfigController {

    // Kept in sync with the sample data in FlightTools / HotelTools so example prompts return results.
    private static final String ORIGIN = "Delhi";
    private static final String TRAVEL_DATE = "2026-08-21";
    private static final String RUPEE = "\u20B9";

    private static final List<Destination> DESTINATIONS = List.of(
            new Destination("Goa", "Beaches, shacks & golden sunsets", "\uD83C\uDFD6\uFE0F"),
            new Destination("Mumbai", "City lights, sea face & street food", "\uD83C\uDF06"));

    private static final List<PromptGroup> PROMPT_GROUPS = List.of(
            new PromptGroup("Flights", "\u2708\uFE0F", List.of(
                    "Find the cheapest flight from " + ORIGIN + " to Goa on " + TRAVEL_DATE,
                    "Compare all flights from " + ORIGIN + " to Mumbai on " + TRAVEL_DATE)),
            new PromptGroup("Hotels", "\uD83C\uDFE8", List.of(
                    "Show hotels in Goa under " + RUPEE + "2,500 per night",
                    "Which is the best-rated hotel in Mumbai under " + RUPEE + "5,000 per night?")),
            new PromptGroup("Weather", "\u26C5", List.of(
                    "What's the weather in Goa on " + TRAVEL_DATE + "?",
                    "Do I need an umbrella in Mumbai on " + TRAVEL_DATE + "?")),
            new PromptGroup("Budget trips", "\uD83D\uDCB0", List.of(
                    "Plan a 3-night Goa trip from " + ORIGIN + " on " + TRAVEL_DATE + " for 1 person with "
                            + RUPEE + "12,000",
                    "2 people, 2 nights in Mumbai from " + ORIGIN + " on " + TRAVEL_DATE
                            + " with a total budget of " + RUPEE + "25,000. What fits?")));

    private static final List<BudgetPreset> BUDGET_PRESETS = List.of(
            new BudgetPreset("Goa beach weekend", "\uD83C\uDFD6\uFE0F", "Goa", 2, 2, 20000, "budget"),
            new BudgetPreset("Mumbai city break", "\uD83C\uDF06", "Mumbai", 3, 1, 18000, "comfort"),
            new BudgetPreset("Luxury Goa escape", "\uD83C\uDF34", "Goa", 4, 2, 50000, "luxury"));

    @GetMapping("/config")
    public AppConfig config() {
        return new AppConfig(
                "Wanderly",
                "AI Travel Agent",
                ORIGIN,
                TRAVEL_DATE,
                LocalDate.parse(TRAVEL_DATE).format(DateTimeFormatter.ofPattern("d MMM yyyy", Locale.ENGLISH)),
                DESTINATIONS,
                PROMPT_GROUPS,
                BUDGET_PRESETS);
    }

    public record AppConfig(String appName, String tagline, String origin, String travelDate,
                            String travelDateLabel, List<Destination> destinations,
                            List<PromptGroup> promptGroups, List<BudgetPreset> budgetPresets) {
    }

    public record Destination(String name, String tagline, String emoji) {
    }

    public record PromptGroup(String label, String emoji, List<String> prompts) {
    }

    public record BudgetPreset(String title, String emoji, String destination,
                               int nights, int travellers, int budget, String style) {
    }
}
