package com.ebookstore.service;

import com.ebookstore.dto.request.ReviewRequest;
import com.ebookstore.dto.response.ReviewResponse;
import com.ebookstore.entity.Order;
import com.ebookstore.entity.Product;
import com.ebookstore.entity.Review;
import com.ebookstore.entity.User;
import com.ebookstore.exception.BadRequestException;
import com.ebookstore.exception.ResourceNotFoundException;
import com.ebookstore.repository.OrderRepository;
import com.ebookstore.repository.ProductRepository;
import com.ebookstore.repository.ReviewRepository;
import com.ebookstore.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    public Page<ReviewResponse> getReviewsByProduct(Long productId, int page, int size) {
        return reviewRepository.findByProductProductId(productId, PageRequest.of(page, size))
                .map(this::mapToResponse);
    }

    public ReviewResponse addReview(Long userId, ReviewRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", request.getProductId()));

        // Check if user already reviewed this product
        reviewRepository.findByProductProductIdAndUserUserId(request.getProductId(), userId)
                .ifPresent(r -> { throw new BadRequestException("You have already reviewed this product"); });

        // Check if user has purchased this product (verified purchase)
        boolean isVerifiedPurchase = orderRepository.findByUserUserIdOrderByOrderDateDesc(userId)
                .stream()
                .filter(o -> o.getOrderStatus() == Order.OrderStatus.DELIVERED)
                .flatMap(o -> o.getItems().stream())
                .anyMatch(item -> item.getProduct().getProductId().equals(request.getProductId()));

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        review.setRating(request.getRating());
        review.setReviewText(request.getReviewText());
        review.setIsVerifiedPurchase(isVerifiedPurchase);

        Review saved = reviewRepository.save(review);

        // Update product average rating
        Double avgRating = reviewRepository.getAverageRatingByProductId(product.getProductId());
        product.setRating(avgRating != null ? avgRating : 0.0);
        productRepository.save(product);

        return mapToResponse(saved);
    }

    public void deleteReview(Long userId, Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));

        if (!review.getUser().getUserId().equals(userId)) {
            throw new BadRequestException("Review does not belong to user");
        }

        Long productId = review.getProduct().getProductId();
        reviewRepository.delete(review);

        // Recalculate product rating
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
        Double avgRating = reviewRepository.getAverageRatingByProductId(productId);
        product.setRating(avgRating != null ? avgRating : 0.0);
        productRepository.save(product);
    }

    private ReviewResponse mapToResponse(Review review) {
        ReviewResponse response = new ReviewResponse();
        response.setReviewId(review.getReviewId());
        response.setProductId(review.getProduct().getProductId());
        response.setUserId(review.getUser().getUserId());
        response.setUsername(review.getUser().getUsername());
        response.setRating(review.getRating());
        response.setReviewText(review.getReviewText());
        response.setReviewDate(review.getReviewDate());
        response.setIsVerifiedPurchase(review.getIsVerifiedPurchase());
        return response;
    }
}

// Made with Bob
