package com.ebookstore.repository;

import com.ebookstore.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    
    Page<Order> findByUserUserId(Long userId, Pageable pageable);
    
    List<Order> findByUserUserIdOrderByOrderDateDesc(Long userId);
    
    @Query("SELECT o FROM Order o WHERE o.user.userId = :userId AND o.orderStatus = :status")
    List<Order> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") Order.OrderStatus status);
    
    @Query("SELECT o FROM Order o WHERE o.cancellationDeadline > :now AND o.orderStatus != 'CANCELLED'")
    List<Order> findCancellableOrders(@Param("now") LocalDateTime now);
}

// Made with Bob
