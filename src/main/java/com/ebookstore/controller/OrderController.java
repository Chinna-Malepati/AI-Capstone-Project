package com.ebookstore.controller;

import com.ebookstore.dto.request.CreateOrderRequest;
import com.ebookstore.dto.request.PaymentRequest;
import com.ebookstore.dto.response.CartResponse;
import com.ebookstore.dto.response.OrderResponse;
import com.ebookstore.dto.response.ProductResponse;
import com.ebookstore.security.UserPrincipal;
import com.ebookstore.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Orders", description = "Order management APIs")
@SecurityRequirement(name = "bearerAuth")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    @Operation(summary = "Place order", description = "Place a new order from the current cart. Specify delivery address and optionally redeem gift points.")
    public ResponseEntity<OrderResponse> placeOrder(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.placeOrder(userPrincipal.getUserId(), request));
    }

    @PostMapping("/{orderId}/payment")
    @Operation(summary = "Confirm payment", description = "Initiate and confirm payment for a placed order (CREDIT_CARD, DEBIT_CARD, UPI, WALLET)")
    public ResponseEntity<OrderResponse> confirmPayment(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long orderId,
            @Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(orderService.confirmPayment(userPrincipal.getUserId(), orderId, request));
    }

    @GetMapping
    @Operation(summary = "Get order history", description = "Get paginated order history for the current user")
    public ResponseEntity<Page<OrderResponse>> getOrders(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(orderService.getOrdersByUser(userPrincipal.getUserId(), page, size));
    }

    @GetMapping("/{orderId}")
    @Operation(summary = "Get order by ID", description = "Get full details of a specific order including items, address and payment")
    public ResponseEntity<OrderResponse> getOrderById(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(userPrincipal.getUserId(), orderId));
    }

    @PostMapping("/{orderId}/cancel")
    @Operation(summary = "Cancel order", description = "Cancel an order within 48 hours of placement. Stock is restored and gift points refunded.")
    public ResponseEntity<OrderResponse> cancelOrder(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.cancelOrder(userPrincipal.getUserId(), orderId));
    }

    @PostMapping("/{orderId}/buy-again")
    @Operation(summary = "Buy again", description = "Re-add all items from a past order back into the cart")
    public ResponseEntity<CartResponse> buyAgain(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.buyAgain(userPrincipal.getUserId(), orderId));
    }

    @GetMapping("/recommendations")
    @Operation(summary = "Get recommendations", description = "Get product recommendations based on order history (personalised). Falls back to top-rated if no history.")
    public ResponseEntity<List<ProductResponse>> getRecommendations(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(orderService.getRecommendations(userPrincipal.getUserId()));
    }
}

// Made with Bob
