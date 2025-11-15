package com.example.demo.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data
@Table(name = "order_items") // Use snake_case for table names
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "orders_id", nullable = false) // Changed from "orders_id" to "order_id"
    private Orders orders; // Changed from "orders" to "order" (singular)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false) // Added explicit column name
    private Book book;

    @Column(nullable = false)
    private Integer quantity; // Changed from int to Integer

    @Column(nullable = false)
    private Double price; // Changed from double to Double


}