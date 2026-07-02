package com.ebookstore.service;

import com.ebookstore.dto.request.ProductRequest;
import com.ebookstore.dto.response.ProductResponse;
import com.ebookstore.entity.Brand;
import com.ebookstore.entity.Category;
import com.ebookstore.entity.Product;
import com.ebookstore.exception.ResourceNotFoundException;
import com.ebookstore.repository.BrandRepository;
import com.ebookstore.repository.CategoryRepository;
import com.ebookstore.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    public Page<ProductResponse> getAllProducts(int page, int size, String sortBy, String sortOrder) {
        Sort sort = sortOrder.equalsIgnoreCase("desc")
            ? Sort.by(sortBy).descending()
            : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return productRepository.findAll(pageable).map(this::mapToProductResponse);
    }

    public ProductResponse getProductById(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
        return mapToProductResponse(product);
    }

    public Page<ProductResponse> searchProducts(String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.searchProducts(search, pageable)
                .map(this::mapToProductResponse);
    }

    public Page<ProductResponse> getProductsByCategory(Long categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findByCategoryCategoryId(categoryId, pageable)
                .map(this::mapToProductResponse);
    }

    public Page<ProductResponse> getProductsByBrand(Long brandId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findByBrandBrandId(brandId, pageable)
                .map(this::mapToProductResponse);
    }

    public Page<ProductResponse> filterProducts(Long categoryId, Long brandId,
                                                 Double minPrice, Double maxPrice,
                                                 String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findByFilters(categoryId, brandId, minPrice, maxPrice, search, pageable)
                .map(this::mapToProductResponse);
    }

    public List<ProductResponse> getRelatedProducts(Long productId, int limit) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));

        Pageable pageable = PageRequest.of(0, limit);
        return productRepository.findRelatedProducts(product.getCategory().getCategoryId(), productId, pageable)
                .stream()
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getTopRatedProducts() {
        return productRepository.findTop10ByOrderByRatingDesc()
                .stream()
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    public List<ProductResponse> getNewArrivals() {
        return productRepository.findTop10ByOrderByCreatedDateDesc()
                .stream()
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    // ---- Admin operations ----

    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", request.getBrandId()));

        Product product = new Product();
        applyRequest(product, request, category, brand);
        return mapToProductResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateProduct(Long productId, ProductRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", request.getBrandId()));

        applyRequest(product, request, category, brand);
        return mapToProductResponse(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
        productRepository.delete(product);
    }

    // ---- helpers ----

    private void applyRequest(Product product, ProductRequest request, Category category, Brand brand) {
        product.setTitle(request.getTitle());
        product.setAuthor(request.getAuthor());
        // Convert empty string ISBN to null to avoid unique constraint violations
        String isbn = request.getIsbn();
        product.setIsbn((isbn != null && isbn.trim().isEmpty()) ? null : isbn);
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setCategory(category);
        product.setBrand(brand);
        product.setStockQuantity(request.getStockQuantity());
        product.setImageUrl(request.getImageUrl());
        product.setTentativeDeliveryDays(
                request.getTentativeDeliveryDays() != null ? request.getTentativeDeliveryDays() : 7);
    }

    public ProductResponse mapToProductResponse(Product product) {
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
}

// Made with Bob
