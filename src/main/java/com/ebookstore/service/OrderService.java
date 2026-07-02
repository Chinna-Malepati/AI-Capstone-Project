package com.ebookstore.service;

import com.ebookstore.dto.request.CreateOrderRequest;
import com.ebookstore.dto.request.PaymentRequest;
import com.ebookstore.dto.response.*;
import com.ebookstore.entity.*;
import com.ebookstore.exception.BadRequestException;
import com.ebookstore.exception.ResourceNotFoundException;
import com.ebookstore.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    /**
     * Place a new order from the user's current cart.
     * Deducts stock, applies gift points, and creates order + order items.
     */
    public OrderResponse placeOrder(Long userId, CreateOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Cart cart = cartRepository.findByUserUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "userId", userId));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot place order with an empty cart");
        }

        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", request.getAddressId()));

        if (!address.getUser().getUserId().equals(userId)) {
            throw new BadRequestException("Address does not belong to user");
        }

        // Calculate totals
        double totalAmount = cart.getSubtotal();

        // Validate and apply gift points
        double giftPointsToUse = request.getGiftPointsToUse() != null ? request.getGiftPointsToUse() : 0.0;
        if (giftPointsToUse > user.getGiftPoints()) {
            throw new BadRequestException("Insufficient gift points. Available: " + user.getGiftPoints());
        }
        if (giftPointsToUse > totalAmount) {
            giftPointsToUse = totalAmount;
        }

        double finalAmount = totalAmount - giftPointsToUse;

        // Create order
        Order order = new Order();
        order.setUser(user);
        order.setAddress(address);
        order.setTotalAmount(totalAmount);
        order.setDiscountAmount(0.0);
        order.setGiftPointsUsed(giftPointsToUse);
        order.setFinalAmount(finalAmount);
        order.setOrderStatus(Order.OrderStatus.PENDING);
        order.setCancellationDeadline(LocalDateTime.now().plusHours(48));

        Order savedOrder = orderRepository.save(order);

        // Create order items and deduct stock
        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();

            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new BadRequestException("Insufficient stock for product: " + product.getTitle());
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setProduct(product);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPriceAtPurchase(cartItem.getPriceAtAdd());
            orderItem.calculateSubtotal();
            savedOrder.getItems().add(orderItem);

            // Deduct stock
            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);
        }

        orderRepository.save(savedOrder);

        // Deduct gift points from user & award new points (1% of finalAmount)
        user.setGiftPoints(user.getGiftPoints() - giftPointsToUse + (finalAmount * 0.01));
        userRepository.save(user);

        // Clear the cart — clear the collection so orphanRemoval deletes all items
        cart.getItems().clear();
        cartRepository.save(cart);

        return mapToOrderResponse(savedOrder);
    }

    /**
     * Confirm payment for an order (simulated payment gateway integration).
     */
    public OrderResponse confirmPayment(Long userId, Long orderId, PaymentRequest paymentRequest) {
        Order order = getOrderForUser(userId, orderId);

        if (order.getOrderStatus() != Order.OrderStatus.PENDING) {
            throw new BadRequestException("Order is not in PENDING state");
        }

        // Check transaction ID is unique
        if (paymentRepository.findByTransactionId(paymentRequest.getTransactionId()).isPresent()) {
            throw new BadRequestException("Transaction ID already used");
        }

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(Payment.PaymentMethod.valueOf(paymentRequest.getPaymentMethod().toUpperCase()));
        payment.setPaymentStatus(Payment.PaymentStatus.COMPLETED);
        payment.setTransactionId(paymentRequest.getTransactionId());
        payment.setAmount(order.getFinalAmount());
        payment.setCardLastFourDigits(paymentRequest.getCardLastFourDigits());
        paymentRepository.save(payment);

        order.setOrderStatus(Order.OrderStatus.CONFIRMED);
        order.setPayment(payment);
        orderRepository.save(order);

        return mapToOrderResponse(order);
    }

    /**
     * Get paginated order history for a user.
     */
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrdersByUser(Long userId, int page, int size) {
        return orderRepository.findByUserUserId(userId, PageRequest.of(page, size))
                .map(this::mapToOrderResponse);
    }

    /**
     * Get a single order by ID (user must own it).
     */
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long userId, Long orderId) {
        return mapToOrderResponse(getOrderForUser(userId, orderId));
    }

    /**
     * Cancel an order (only within 48-hour window and if not already delivered/cancelled).
     */
    public OrderResponse cancelOrder(Long userId, Long orderId) {
        Order order = getOrderForUser(userId, orderId);

        if (order.getOrderStatus() == Order.OrderStatus.DELIVERED
                || order.getOrderStatus() == Order.OrderStatus.CANCELLED) {
            throw new BadRequestException("Order cannot be cancelled");
        }

        if (LocalDateTime.now().isAfter(order.getCancellationDeadline())) {
            throw new BadRequestException("Cancellation window of 48 hours has passed");
        }

        // Restore stock
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
            productRepository.save(product);
        }

        // Refund gift points if used
        if (order.getGiftPointsUsed() > 0) {
            User user = order.getUser();
            user.setGiftPoints(user.getGiftPoints() + order.getGiftPointsUsed());
            userRepository.save(user);
        }

        // Mark payment as refunded if exists
        if (order.getPayment() != null) {
            Payment payment = order.getPayment();
            payment.setPaymentStatus(Payment.PaymentStatus.REFUNDED);
            paymentRepository.save(payment);
        }

        order.setOrderStatus(Order.OrderStatus.CANCELLED);
        orderRepository.save(order);

        return mapToOrderResponse(order);
    }

    /**
     * Buy again — re-adds items from a past order to the current cart.
     */
    public CartResponse buyAgain(Long userId, Long orderId) {
        Order order = getOrderForUser(userId, orderId);

        Cart cart = cartRepository.findByUserUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "userId", userId));

        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();

            if (product.getStockQuantity() <= 0) {
                continue; // skip out-of-stock items
            }

            int quantityToAdd = Math.min(item.getQuantity(), product.getStockQuantity());

            cartItemRepository.findByCartCartIdAndProductProductId(cart.getCartId(), product.getProductId())
                    .ifPresentOrElse(
                            existing -> {
                                int newQty = Math.min(existing.getQuantity() + quantityToAdd, product.getStockQuantity());
                                existing.setQuantity(newQty);
                                cartItemRepository.save(existing);
                            },
                            () -> {
                                CartItem cartItem = new CartItem();
                                cartItem.setCart(cart);
                                cartItem.setProduct(product);
                                cartItem.setQuantity(quantityToAdd);
                                cartItem.setPriceAtAdd(product.getDiscountPrice() != null
                                        ? product.getDiscountPrice() : product.getPrice());
                                cartItemRepository.save(cartItem);
                            }
                    );
        }

        // Return updated cart
        Cart updatedCart = cartRepository.findByUserUserId(userId).orElse(cart);
        return mapToCartResponse(updatedCart);
    }

    /**
     * Recommend products based on order history — returns products from categories
     * the user has previously purchased, excluding already-purchased product IDs.
     */
    @Transactional(readOnly = true)
    public List<ProductResponse> getRecommendations(Long userId) {
        List<Order> orders = orderRepository.findByUserUserIdOrderByOrderDateDesc(userId);

        // Collect category IDs from past purchases
        Set<Long> purchasedProductIds = orders.stream()
                .flatMap(o -> o.getItems().stream())
                .map(item -> item.getProduct().getProductId())
                .collect(Collectors.toSet());

        Set<Long> categoryIds = orders.stream()
                .flatMap(o -> o.getItems().stream())
                .map(item -> item.getProduct().getCategory().getCategoryId())
                .collect(Collectors.toSet());

        if (categoryIds.isEmpty()) {
            // No order history — return top rated
            return productRepository.findTop10ByOrderByRatingDesc()
                    .stream()
                    .map(this::mapToProductResponse)
                    .collect(Collectors.toList());
        }

        // Return top-rated products from those categories, excluding already purchased
        return productRepository.findAll().stream()
                .filter(p -> categoryIds.contains(p.getCategory().getCategoryId()))
                .filter(p -> !purchasedProductIds.contains(p.getProductId()))
                .sorted((a, b) -> Double.compare(b.getRating(), a.getRating()))
                .limit(10)
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    // ---- private helpers ----

    private Order getOrderForUser(Long userId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));
        if (!order.getUser().getUserId().equals(userId)) {
            throw new BadRequestException("Order does not belong to user");
        }
        return order;
    }

    private OrderResponse mapToOrderResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setOrderId(order.getOrderId());
        response.setUserId(order.getUser().getUserId());
        response.setOrderDate(order.getOrderDate());
        response.setTotalAmount(order.getTotalAmount());
        response.setDiscountAmount(order.getDiscountAmount());
        response.setGiftPointsUsed(order.getGiftPointsUsed());
        response.setFinalAmount(order.getFinalAmount());
        response.setOrderStatus(order.getOrderStatus().name());
        response.setCancellationDeadline(order.getCancellationDeadline());

        // Address
        if (order.getAddress() != null) {
            response.setAddress(mapToAddressResponse(order.getAddress()));
        }

        // Items
        List<OrderItemResponse> items = order.getItems().stream()
                .map(this::mapToOrderItemResponse)
                .collect(Collectors.toList());
        response.setItems(items);

        // Payment
        if (order.getPayment() != null) {
            response.setPayment(mapToPaymentResponse(order.getPayment()));
        }

        return response;
    }

    private OrderItemResponse mapToOrderItemResponse(OrderItem item) {
        OrderItemResponse r = new OrderItemResponse();
        r.setOrderItemId(item.getOrderItemId());
        r.setProductId(item.getProduct().getProductId());
        r.setProductTitle(item.getProduct().getTitle());
        r.setProductAuthor(item.getProduct().getAuthor());
        r.setImageUrl(item.getProduct().getImageUrl());
        r.setQuantity(item.getQuantity());
        r.setPriceAtPurchase(item.getPriceAtPurchase());
        r.setSubtotal(item.getSubtotal());
        return r;
    }

    private AddressResponse mapToAddressResponse(Address address) {
        AddressResponse r = new AddressResponse();
        r.setAddressId(address.getAddressId());
        r.setFullName(address.getFullName());
        r.setAddressLine1(address.getAddressLine1());
        r.setAddressLine2(address.getAddressLine2());
        r.setCity(address.getCity());
        r.setState(address.getState());
        r.setCountry(address.getCountry());
        r.setPostalCode(address.getPostalCode());
        r.setPhoneNumber(address.getPhoneNumber());
        r.setAddressType(address.getAddressType().name());
        r.setIsDefault(address.getIsDefault());
        return r;
    }

    private PaymentResponse mapToPaymentResponse(Payment payment) {
        PaymentResponse r = new PaymentResponse();
        r.setPaymentId(payment.getPaymentId());
        r.setPaymentMethod(payment.getPaymentMethod().name());
        r.setPaymentStatus(payment.getPaymentStatus().name());
        r.setTransactionId(payment.getTransactionId());
        r.setAmount(payment.getAmount());
        r.setPaymentDate(payment.getPaymentDate());
        r.setCardLastFourDigits(payment.getCardLastFourDigits());
        return r;
    }

    private ProductResponse mapToProductResponse(com.ebookstore.entity.Product product) {
        ProductResponse response = new ProductResponse();
        response.setProductId(product.getProductId());
        response.setTitle(product.getTitle());
        response.setAuthor(product.getAuthor());
        response.setIsbn(product.getIsbn());
        response.setDescription(product.getDescription());
        response.setPrice(product.getPrice());
        response.setDiscountPrice(product.getDiscountPrice());
        response.setCategoryId(product.getCategory().getCategoryId());
        response.setCategoryName(product.getCategory().getCategoryName());
        response.setBrandId(product.getBrand().getBrandId());
        response.setBrandName(product.getBrand().getBrandName());
        response.setStockQuantity(product.getStockQuantity());
        response.setImageUrl(product.getImageUrl());
        response.setTentativeDeliveryDays(product.getTentativeDeliveryDays());
        response.setRating(product.getRating());
        return response;
    }

    private CartResponse mapToCartResponse(Cart cart) {
        CartResponse response = new CartResponse();
        response.setCartId(cart.getCartId());
        response.setUserId(cart.getUser().getUserId());
        List<CartItemResponse> items = cart.getItems().stream()
                .map(this::mapToCartItemResponse)
                .collect(Collectors.toList());
        response.setItems(items);
        response.setSubtotal(cart.getSubtotal());
        response.setItemCount(cart.getItemCount());
        return response;
    }

    private CartItemResponse mapToCartItemResponse(CartItem cartItem) {
        CartItemResponse r = new CartItemResponse();
        r.setCartItemId(cartItem.getCartItemId());
        r.setQuantity(cartItem.getQuantity());
        r.setPriceAtAdd(cartItem.getPriceAtAdd());
        r.setSubtotal(cartItem.getSubtotal());
        ProductResponse pr = new ProductResponse();
        pr.setProductId(cartItem.getProduct().getProductId());
        pr.setTitle(cartItem.getProduct().getTitle());
        pr.setAuthor(cartItem.getProduct().getAuthor());
        pr.setPrice(cartItem.getProduct().getPrice());
        pr.setDiscountPrice(cartItem.getProduct().getDiscountPrice());
        pr.setImageUrl(cartItem.getProduct().getImageUrl());
        pr.setStockQuantity(cartItem.getProduct().getStockQuantity());
        r.setProduct(pr);
        return r;
    }
}

// Made with Bob
