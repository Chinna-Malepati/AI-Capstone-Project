package com.ebookstore.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class CreateOrderRequest {
    
    @NotNull(message = "Address ID is required")
    private Long addressId;
    
    @Min(value = 0, message = "Gift points to use cannot be negative")
    private Double giftPointsToUse = 0.0;

    // Constructors
    public CreateOrderRequest() {
    }

    public CreateOrderRequest(Long addressId, Double giftPointsToUse) {
        this.addressId = addressId;
        this.giftPointsToUse = giftPointsToUse;
    }

    // Getters and Setters
    public Long getAddressId() {
        return addressId;
    }

    public void setAddressId(Long addressId) {
        this.addressId = addressId;
    }

    public Double getGiftPointsToUse() {
        return giftPointsToUse;
    }

    public void setGiftPointsToUse(Double giftPointsToUse) {
        this.giftPointsToUse = giftPointsToUse;
    }
}

// Made with Bob
