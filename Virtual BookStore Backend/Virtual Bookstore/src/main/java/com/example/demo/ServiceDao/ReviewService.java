package com.example.demo.ServiceDao;

import com.example.demo.DTO.CreateReviewRequest;
import com.example.demo.DTO.ReviewDTO;
import java.util.List;

public interface ReviewService {
    ReviewDTO createReview(CreateReviewRequest request, String username);
    List<ReviewDTO> getReviewsByBookId(Long bookId);
    List<ReviewDTO> getReviewsByUsername(String username);
    ReviewDTO getReviewById(Long id);
    void deleteReview(Long id, String username);
    Double getAverageRatingForBook(Long bookId);
    Long getReviewCountForBook(Long bookId);
    boolean hasUserReviewedBook(String username, Long bookId);
}