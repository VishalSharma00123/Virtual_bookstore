package com.example.demo.Repository;

import com.example.demo.Entity.Payment;
import com.example.demo.Entity.Orders;
import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByTransactionId(String transactionId);

    Optional<Payment> findByOrder(Orders order);

    List<Payment> findByUser(User user);

    List<Payment> findByStatus(String status);

    Optional<Payment> findByPhonePeTransactionId(String phonePeTransactionId);

    // Add this method for finding by merchant transaction ID
    Optional<Payment> findByPhonePeMerchantTransactionId(String phonePeMerchantTransactionId);

    @Query("SELECT p FROM Payment p WHERE p.user = :user ORDER BY p.createdAt DESC")
    List<Payment> findByUserOrderByCreatedAtDesc(@Param("user") User user);

    @Query("SELECT p FROM Payment p WHERE p.createdAt BETWEEN :startDate AND :endDate")
    List<Payment> findPaymentsBetweenDates(@Param("startDate") LocalDateTime startDate,
                                           @Param("endDate") LocalDateTime endDate);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'SUCCESS' AND p.createdAt BETWEEN :startDate AND :endDate")
    Double getTotalRevenueBetweenDates(@Param("startDate") LocalDateTime startDate,
                                       @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(p) FROM Payment p WHERE p.paymentMethod = :method AND p.status = 'SUCCESS'")
    Long countSuccessfulPaymentsByMethod(@Param("method") String method);

    // Additional useful methods for PhonePe transactions
    @Query("SELECT p FROM Payment p WHERE p.phonePeMerchantTransactionId = :merchantTxnId AND p.user = :user")
    Optional<Payment> findByPhonePeMerchantTransactionIdAndUser(@Param("merchantTxnId") String merchantTxnId,
                                                                @Param("user") User user);

    @Query("SELECT p FROM Payment p WHERE p.paymentMethod = 'PHONEPE' AND p.status = 'PENDING' AND p.createdAt < :cutoffTime")
    List<Payment> findPendingPhonePePayments(@Param("cutoffTime") LocalDateTime cutoffTime);
}