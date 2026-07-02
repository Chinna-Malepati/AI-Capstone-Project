package com.ebookstore.service;

import com.ebookstore.dto.response.BrandResponse;
import com.ebookstore.entity.Brand;
import com.ebookstore.exception.ResourceNotFoundException;
import com.ebookstore.repository.BrandRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class BrandService {

    @Autowired
    private BrandRepository brandRepository;

    public List<BrandResponse> getAllBrands() {
        return brandRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BrandResponse getBrandById(Long brandId) {
        Brand brand = brandRepository.findById(brandId)
                .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", brandId));
        return mapToResponse(brand);
    }

    private BrandResponse mapToResponse(Brand brand) {
        BrandResponse response = new BrandResponse();
        response.setBrandId(brand.getBrandId());
        response.setBrandName(brand.getBrandName());
        response.setDescription(brand.getDescription());
        response.setLogoUrl(brand.getLogoUrl());
        return response;
    }
}

// Made with Bob
