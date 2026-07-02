package com.ebookstore.dto.response;

public class ProductResponse {
    
    private Long productId;
    private String title;
    private String author;
    private String isbn;
    private String description;
    private Double price;
    private Double discountPrice;
    private Long categoryId;
    private String categoryName;
    private Long brandId;
    private String brandName;
    private Integer stockQuantity;
    private String imageUrl;
    private Integer tentativeDeliveryDays;
    private Double rating;

    // Constructors
    public ProductResponse() {
    }

    public ProductResponse(Long productId, String title, String author, String isbn,
                          String description, Double price, Double discountPrice,
                          Long categoryId, String categoryName, Long brandId, String brandName,
                          Integer stockQuantity, String imageUrl, Integer tentativeDeliveryDays,
                          Double rating) {
        this.productId = productId;
        this.title = title;
        this.author = author;
        this.isbn = isbn;
        this.description = description;
        this.price = price;
        this.discountPrice = discountPrice;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.brandId = brandId;
        this.brandName = brandName;
        this.stockQuantity = stockQuantity;
        this.imageUrl = imageUrl;
        this.tentativeDeliveryDays = tentativeDeliveryDays;
        this.rating = rating;
    }

    // Getters and Setters
    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public String getIsbn() {
        return isbn;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Double getDiscountPrice() {
        return discountPrice;
    }

    public void setDiscountPrice(Double discountPrice) {
        this.discountPrice = discountPrice;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public Long getBrandId() {
        return brandId;
    }

    public void setBrandId(Long brandId) {
        this.brandId = brandId;
    }

    public String getBrandName() {
        return brandName;
    }

    public void setBrandName(String brandName) {
        this.brandName = brandName;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Integer getTentativeDeliveryDays() {
        return tentativeDeliveryDays;
    }

    public void setTentativeDeliveryDays(Integer tentativeDeliveryDays) {
        this.tentativeDeliveryDays = tentativeDeliveryDays;
    }

    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }
}

// Made with Bob
