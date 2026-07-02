package com.ebookstore.dto.response;

public class CartItemResponse {
    
    private Long cartItemId;
    private ProductResponse product;
    private Integer quantity;
    private Double priceAtAdd;
    private Double subtotal;

    // Constructors
    public CartItemResponse() {
    }

    public CartItemResponse(Long cartItemId, ProductResponse product, Integer quantity,
                           Double priceAtAdd, Double subtotal) {
        this.cartItemId = cartItemId;
        this.product = product;
        this.quantity = quantity;
        this.priceAtAdd = priceAtAdd;
        this.subtotal = subtotal;
    }

    // Getters and Setters
    public Long getCartItemId() {
        return cartItemId;
    }

    public void setCartItemId(Long cartItemId) {
        this.cartItemId = cartItemId;
    }

    public ProductResponse getProduct() {
        return product;
    }

    public void setProduct(ProductResponse product) {
        this.product = product;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Double getPriceAtAdd() {
        return priceAtAdd;
    }

    public void setPriceAtAdd(Double priceAtAdd) {
        this.priceAtAdd = priceAtAdd;
    }

    public Double getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(Double subtotal) {
        this.subtotal = subtotal;
    }
}

// Made with Bob
