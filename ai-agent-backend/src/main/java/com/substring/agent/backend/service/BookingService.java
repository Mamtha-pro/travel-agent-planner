package com.substring.agent.backend.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import com.substring.agent.backend.model.Flight;

/** In-memory flight catalog, seat inventory and bookings (demo data). */
@Service
public class BookingService {

    public static final int ROWS = 20;
    public static final String COLUMNS = "ABCDEF";
    private static final int MAX_SEATS_PER_BOOKING = 6;

    public record Seat(String number, String type, int extraFee, boolean available) {
    }

    public record Booking(String bookingRef, String flightId, String passenger, String email,
                          List<String> seats, int totalPrice) {
    }

    private final List<Flight> flights = List.of(
            new Flight("6E-201", "IndiGo", "Delhi", "Goa", "2026-08-21", "06:15", 4200),
            new Flight("AI-887", "Air India", "Delhi", "Goa", "2026-08-21", "09:40", 5600),
            new Flight("SG-135", "SpiceJet", "Delhi", "Goa", "2026-08-21", "18:25", 3900),
            new Flight("6E-512", "IndiGo", "Delhi", "Mumbai", "2026-08-21", "07:05", 3500),
            new Flight("AI-101", "Air India", "Delhi", "Mumbai", "2026-08-21", "11:30", 4800),
            new Flight("SG-8721", "SpiceJet", "Delhi", "Mumbai", "2026-08-21", "20:10", 3200));

    private final Map<String, Set<String>> takenSeats = new ConcurrentHashMap<>();
    private final Map<String, Booking> bookings = new ConcurrentHashMap<>();

    public BookingService() {
        for (Flight f : flights) {
            Random random = new Random(f.getFlightId().hashCode());
            Set<String> taken = ConcurrentHashMap.newKeySet();
            for (int row = 1; row <= ROWS; row++) {
                for (char col : COLUMNS.toCharArray()) {
                    if (random.nextInt(100) < 35) {
                        taken.add(row + "" + col);
                    }
                }
            }
            takenSeats.put(f.getFlightId(), taken);
        }
    }

    public List<Flight> searchFlights(String source, String destination, String date) {
        return flights.stream()
                .filter(f -> f.getSource().equalsIgnoreCase(source.trim())
                        && f.getDestination().equalsIgnoreCase(destination.trim())
                        && f.getDate().equals(date.trim()))
                .toList();
    }

    public Flight getFlight(String flightId) {
        return flights.stream()
                .filter(f -> f.getFlightId().equalsIgnoreCase(flightId == null ? "" : flightId.trim()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Flight not found: " + flightId));
    }

    public List<Seat> getSeatMap(String flightId) {
        Flight flight = getFlight(flightId);
        Set<String> taken = takenSeats.get(flight.getFlightId());
        List<Seat> seats = new ArrayList<>();
        for (int row = 1; row <= ROWS; row++) {
            for (char col : COLUMNS.toCharArray()) {
                String number = row + "" + col;
                seats.add(new Seat(number, seatType(row), seatFee(row), !taken.contains(number)));
            }
        }
        return seats;
    }

    public synchronized Booking book(String flightId, String passenger, String email, List<String> requestedSeats) {
        Flight flight = getFlight(flightId);
        if (passenger == null || passenger.isBlank()) {
            throw new IllegalArgumentException("Passenger name is required.");
        }
        if (requestedSeats == null || requestedSeats.isEmpty()) {
            throw new IllegalArgumentException("Select at least one seat.");
        }
        Set<String> seats = new LinkedHashSet<>();
        for (String s : requestedSeats) {
            seats.add(s.trim().toUpperCase(Locale.ROOT));
        }
        if (seats.size() > MAX_SEATS_PER_BOOKING) {
            throw new IllegalArgumentException("You can book at most " + MAX_SEATS_PER_BOOKING + " seats at once.");
        }

        Set<String> taken = takenSeats.get(flight.getFlightId());
        Set<String> valid = new HashSet<>();
        int total = 0;
        for (Seat seat : getSeatMap(flight.getFlightId())) {
            valid.add(seat.number());
        }
        for (String seat : seats) {
            if (!valid.contains(seat)) {
                throw new IllegalArgumentException("Seat " + seat + " does not exist.");
            }
            if (taken.contains(seat)) {
                throw new IllegalArgumentException("Seat " + seat + " is already taken.");
            }
            total += flight.getPrice() + seatFee(Integer.parseInt(seat.substring(0, seat.length() - 1)));
        }

        taken.addAll(seats);
        Booking booking = new Booking("WND-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase(Locale.ROOT),
                flight.getFlightId(), passenger.trim(), email == null ? "" : email.trim(), List.copyOf(seats), total);
        bookings.put(booking.bookingRef(), booking);
        return booking;
    }

    private static String seatType(int row) {
        if (row <= 3) {
            return "premium";
        }
        return row == 12 || row == 13 ? "exit" : "standard";
    }

    private static int seatFee(int row) {
        return switch (seatType(row)) {
            case "premium" -> 1500;
            case "exit" -> 500;
            default -> 0;
        };
    }
}
