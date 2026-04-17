package com.lms;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.controller.BookController;
import com.lms.dto.BookRequest;
import com.lms.service.BookService;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

@WebMvcTest(BookController.class)
public class BookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BookService bookService;

    private ObjectMapper mapper = new ObjectMapper();

    @Test
    void testAddBook() throws Exception {

        // ✅ FIXED: Use correct constructor OR setters
        BookRequest req = new BookRequest();
        req.setTitle("Java");
        req.setAuthor("James");
        req.setIsbn("1234567890");
        req.setPrice(500.0);
        req.setTotalCopies(10);
        req.setGenre("Programming");
        req.setPublisher("Sun");
        req.setPremium(true);

        // ✅ Mock service to avoid errors
        doNothing().when(bookService).addBook(any(BookRequest.class));

        mockMvc.perform(MockMvcRequestBuilders.post("/api/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(req)))
                .andExpect(status().isCreated());
    }

    @Test
    void testUpdateAvailability() throws Exception {

        // ✅ Mock service (optional but safe)
        doNothing().when(bookService).updateAvailability(anyLong(), anyString());

        mockMvc.perform(MockMvcRequestBuilders.patch("/api/books/1/availability")
                        .param("status", "AVAILABLE"))
                .andExpect(status().isOk());
    }
}