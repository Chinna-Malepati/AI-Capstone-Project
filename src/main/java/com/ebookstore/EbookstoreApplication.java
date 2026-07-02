package com.ebookstore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class EbookstoreApplication {

    public static void main(String[] args) {
        SpringApplication.run(EbookstoreApplication.class, args);
        System.out.println("E-Commerce Bookstore Backend Application Started Successfully!");
        System.out.println("Swagger UI: http://localhost:8080/swagger-ui.html");
        System.out.println("API Docs: http://localhost:8080/api-docs");
    }
}

// Made with Bob
