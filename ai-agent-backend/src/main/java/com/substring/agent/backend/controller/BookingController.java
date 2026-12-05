package com.substring.agent.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.substring.agent.backend.model.Flight;
import com.substring.agent.backend.service.BookingService;
import com.substring.agent.backend.service.BookingService.Booking;
import com.substring.agent.backend.service.BookingService.Seat;

@RestController
@RequestMapping("/api")
public class BookingController {

    public record BookingRequest(String flightId, String passenger, String email, List<String> seats) {
    }

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/flights")
    public List<Flight> search(@RequestParam String from, @RequestParam String to, @RequestParam String date) {
        return bookingService.searchFlights(from, to, date);
    }

    @GetMapping("/flights/{flightId}/seats")
    public List<Seat> seats(@PathVariable String flightId) {
        return bookingService.getSeatMap(flightId);
    }

    @PostMapping("/bookings")
    public Booking book(@RequestBody BookingRequest request) {
        return bookingService.book(request.flightId(), request.passenger(), request.email(), request.seats());
    }
}
