package com.substring.agent.backend.tools;

import java.util.Arrays;
import java.util.stream.Collectors;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import com.substring.agent.backend.service.BookingService;
import com.substring.agent.backend.service.BookingService.Booking;
import com.substring.agent.backend.service.BookingService.Seat;

@Component
public class BookingTools {

    private final BookingService bookingService;

    public BookingTools(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @Tool(name = "getAvailableSeats",
          description = "List available seats for a flight ID (from searchFlight results). Premium rows 1-3 cost extra, exit rows 12-13 cost a little extra.")
    public String getAvailableSeats(String flightId) {
        try {
            String seats = bookingService.getSeatMap(flightId).stream()
                    .filter(Seat::available)
                    .map(s -> s.number() + (s.extraFee() > 0 ? "(+" + s.extraFee() + ")" : ""))
                    .collect(Collectors.joining(", "));
            return seats.isEmpty() ? "No seats available." : "Available seats: " + seats;
        } catch (IllegalArgumentException e) {
            return e.getMessage();
        }
    }

    @Tool(name = "bookFlight",
          description = "Book seats on a flight. Only call after the user has confirmed the flight, passenger name and exact seats. seats is a comma-separated list such as 12A,12B.")
    public String bookFlight(String flightId, String passengerName, String seats) {
        try {
            Booking b = bookingService.book(flightId, passengerName, "", Arrays.asList(seats.split(",")));
            return "Booking confirmed. Reference " + b.bookingRef() + ", flight " + b.flightId()
                    + ", seats " + String.join(", ", b.seats()) + ", total INR " + b.totalPrice();
        } catch (IllegalArgumentException e) {
            return "Booking failed: " + e.getMessage();
        }
    }
}
