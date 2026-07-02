package com.ebookstore.controller;

import com.ebookstore.dto.response.CategoryResponse;
import com.ebookstore.service.CategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@Tag(name = "Categories", description = "Book category catalog APIs")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @GetMapping
    @Operation(summary = "Get all categories", description = "Get all book categories")
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/root")
    @Operation(summary = "Get root categories", description = "Get top-level categories (no parent)")
    public ResponseEntity<List<CategoryResponse>> getRootCategories() {
        return ResponseEntity.ok(categoryService.getRootCategories());
    }

    @GetMapping("/{categoryId}")
    @Operation(summary = "Get category by ID", description = "Get details of a specific category")
    public ResponseEntity<CategoryResponse> getCategoryById(@PathVariable Long categoryId) {
        return ResponseEntity.ok(categoryService.getCategoryById(categoryId));
    }

    @GetMapping("/{categoryId}/subcategories")
    @Operation(summary = "Get subcategories", description = "Get subcategories under a parent category")
    public ResponseEntity<List<CategoryResponse>> getSubcategories(@PathVariable Long categoryId) {
        return ResponseEntity.ok(categoryService.getSubcategories(categoryId));
    }
}

// Made with Bob
