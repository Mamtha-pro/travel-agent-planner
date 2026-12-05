package com.substring.agent.backend.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.substring.agent.backend.tools.BookingTools;
import com.substring.agent.backend.tools.FlightTools;
import com.substring.agent.backend.tools.HotelTools;
import com.substring.agent.backend.tools.InventoryTools;
import com.substring.agent.backend.tools.OrderTools;
import com.substring.agent.backend.tools.WeatherTools;


@Configuration
public class AiConfig {

    private final OrderTools tools;
    private final InventoryTools inventoryTools;
    private final HotelTools hotelTools;
    private final WeatherTools weatherTools;
    private final FlightTools flightTools;
    private final BookingTools bookingTools;

    public AiConfig(OrderTools tools,
                    InventoryTools inventoryTools,
                    HotelTools hotelTools,
                    WeatherTools weatherTools,
                    FlightTools flightTools,
                    BookingTools bookingTools) {

        this.bookingTools = bookingTools;
        this.tools = tools;
        this.inventoryTools = inventoryTools;
        this.hotelTools = hotelTools;
        this.weatherTools = weatherTools;
        this.flightTools = flightTools;
    }
    @Bean
    public ChatMemory chatMemory(){
        return MessageWindowChatMemory
        .builder()
        .maxMessages(10)
        .build();
    }

    @Bean
    public ChatClient chatClient(ChatClient.Builder builder,
                                 @Value("${app.ai.tools-enabled:true}") boolean toolsEnabled) {

        builder
                .defaultSystem("""
                        You are a helpful travel planning agent and customer support agent for an online store.

                        Use the available tools to:
                        - Check order status
                        - Check inventory information
                        - Search flights
                        - Search hotels
                        - Get weather forecasts
                        - Show available seats and book flights

                        You are Aira, a friendly air hostess. To book a flight, confirm the route, date, flight,
                        passenger name and exact seats with the user before calling the booking tool.

                        When given a budget, suggest options that fit within it and explain your reasoning.
                        """)
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory()).build());

        // Ollama rejects tool definitions for models without the "tools" capability (e.g. smollm).
        if (toolsEnabled) {
            builder.defaultTools(
                    tools,
                    inventoryTools,
                    flightTools,
                    hotelTools,
                    weatherTools,
                    bookingTools
            );
        }

        return builder.build();
    }
}