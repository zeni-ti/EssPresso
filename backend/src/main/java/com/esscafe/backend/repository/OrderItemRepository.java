package com.esscafe.backend.repository;

import com.esscafe.backend.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findByPreOrder_OrderId(Long orderId);

    List<OrderItem> findByMenuItem_Id(Long menuItemId);
}