package com.ebookstore.dto.response;

import java.util.List;

public class CartResponse {
    
    private Long cartId;
    private Long userId;
    private List<CartItemResponse> items;
    private Double subtotal;
    private Integer itemCount;

    // Constructors
    public CartResponse() {
    }

    public CartResponse(Long cartId, Long userId, List<CartItemResponse> items,
                       Double subtotal, Integer itemCount) {
        this.cartId = cartId;
        this.userId = userId;
        this.items = items;
        this.subtotal = subtotal;
        this.itemCount = itemCount;
    }

    // Getters and Setters
    public Long getCartId() {
        return cartId;
    }

    public void setCartId(Long cartId) {
        this.cartId = cartId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public List<CartItemResponse> getItems() {
        return items;
    }

    public void setItems(List<CartItemResponse> items) {
        this.items = items;
    }

    public Double getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(Double subtotal) {
        this.subtotal = subtotal;
    }

    public Integer getItemCount() {
        return itemCount;
    }

    public void setItemCount(Integer itemCount) {
        this.itemCount = itemCount;
    }
}

// Made with Bob
