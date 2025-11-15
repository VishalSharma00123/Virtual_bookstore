package com.example.demo.Controller;


import com.example.demo.DTO.CreateReviewRequest;
import com.example.demo.DTO.ReviewDTO;
import com.example.demo.JWT.JwtUtil;
import com.example.demo.ServiceDao.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bookstore/reviews")
@CrossOrigin(origins = "http://localhost:5174")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<?> createReview(@RequestBody CreateReviewRequest request,
                                          @RequestHeader("Authorization") String token) {
        try {
            // Extract username from JWT token
            String jwt = token.substring(7); // Remove "Bearer " prefix
            String username = jwtUtil.extractUsername(jwt);

            ReviewDTO review = reviewService.createReview(request, username);
            return ResponseEntity.ok(review);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/book/{bookId}")
    public ResponseEntity<List<ReviewDTO>> getReviewsByBook(@PathVariable Long bookId) {
        List<ReviewDTO> reviews = reviewService.getReviewsByBookId(bookId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/user")
    public ResponseEntity<List<ReviewDTO>> getReviewsByUser(@RequestHeader("Authorization") String token) {
        String jwt = token.substring(7);
        String username = jwtUtil.extractUsername(jwt);
        List<ReviewDTO> reviews = reviewService.getReviewsByUsername(username);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getReviewById(@PathVariable Long id) {
        try {
            ReviewDTO review = reviewService.getReviewById(id);
            return ResponseEntity.ok(review);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable Long id,
                                          @RequestHeader("Authorization") String token) {
        try {
            String jwt = token.substring(7);
            String username = jwtUtil.extractUsername(jwt);
            reviewService.deleteReview(id, username);
            return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/book/{bookId}/stats")
    public ResponseEntity<?> getBookReviewStats(@PathVariable Long bookId) {
        Double avgRating = reviewService.getAverageRatingForBook(bookId);
        Long reviewCount = reviewService.getReviewCountForBook(bookId);

        return ResponseEntity.ok(Map.of(
                "averageRating", avgRating != null ? avgRating : 0,
                "reviewCount", reviewCount
        ));
    }

    @GetMapping("/book/{bookId}/user-reviewed")
    public ResponseEntity<?> hasUserReviewedBook(@PathVariable Long bookId,
                                                 @RequestHeader("Authorization") String token) {
        String jwt = token.substring(7);
        String username = jwtUtil.extractUsername(jwt);
        boolean hasReviewed = reviewService.hasUserReviewedBook(username, bookId);
        return ResponseEntity.ok(Map.of("hasReviewed", hasReviewed));
    }
}