package com.substring.agent.backend.tools;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import com.substring.agent.backend.model.Flight;
import com.substring.agent.backend.service.BookingService;

@Component 
public class FlightTools {

    private final BookingService bookingService;

    public FlightTools(BookingService bookingService) {
        this.bookingService = bookingService;
    }

@Tool(
    name = "searchFlight",
    description = "Search for flights based on source, destination and date. Returns a list of matching flights with flight IDs."
)
public String searchFlight(String source, String destination, String date) {

    List<Flight> filteredFlights = bookingService.searchFlights(source, destination, date);

    if (filteredFlights.isEmpty()) {
        return "No flights found for the given criteria.";
    }

    return filteredFlights.stream()
            .map(f -> f.getFlightId() + " " + f.getAirline() + " departs " + f.getDeparture() + " : INR " + f.getPrice())
            .collect(Collectors.joining(", "));
}

    // search flight
    // apis to search flight

    // flight status

    // flight booking
}

    

