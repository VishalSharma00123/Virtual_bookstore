package com.example.demo.Repository;

import com.example.demo.Entity.Address;
import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {

    // Find all addresses for a specific user by user ID
    List<Address> findByUserId(long userId);

    // Find all addresses for a specific user entity
    List<Address> findByUser(User user);

    // Find a specific address by ID and user ID (for security - ensures user owns the address)
    Optional<Address> findByIdAndUserId(Long id, Long userId);

    // Find the default address for a user
    Optional<Address> findByUserIdAndIsDefaultTrue(Long userId);

    // Find all addresses for a user ordered by creation date
    List<Address> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Count addresses for a user
    long countByUserId(Long userId);

    // Check if an address exists for a user
    boolean existsByIdAndUserId(Long id, Long userId);

    // Find addresses by city for a user
    List<Address> findByUserIdAndCity(Long userId, String city);

    // Find addresses by state for a user
    List<Address> findByUserIdAndState(Long userId, String state);

    // Custom query to find addresses with user details
    @Query("SELECT a FROM Address a JOIN FETCH a.user WHERE a.user.id = :userId")
    List<Address> findByUserIdWithUser(@Param("userId") Long userId);

    // Update all addresses to non-default for a user
    @Query("UPDATE Address a SET a.isDefault = false WHERE a.user.id = :userId")
    void unsetDefaultAddressesForUser(@Param("userId") Long userId);

    // Find addresses by zipcode
    List<Address> findByZipCode(String zipCode);

    // Delete all addresses for a user
    void deleteByUserId(Long userId);
}
