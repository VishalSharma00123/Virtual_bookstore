package com.example.demo.Controller;

import com.example.demo.ServiceDao.AddressDTO;
import com.example.demo.ServiceDao.AddressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/addresses")
@CrossOrigin(origins = "http://localhost:5173")
public class AddressController {

    @Autowired
    private AddressService addressService;

    // Get all addresses for a user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AddressDTO>> getUserAddresses(@PathVariable Long userId) {
        List<AddressDTO> addresses = addressService.getUserAddresses(userId);
        return ResponseEntity.ok(addresses);
    }

    // Create new address
    @PostMapping
    public ResponseEntity<?> createAddress(@RequestBody Map<String, Object> payload) {
        try {
            AddressDTO addressDTO = new AddressDTO();
            addressDTO.setStreet((String) payload.get("street"));
            addressDTO.setCity((String) payload.get("city"));
            addressDTO.setState((String) payload.get("state"));
            addressDTO.setZipCode((String) payload.get("zipCode"));
            addressDTO.setCountry((String) payload.get("country"));
            addressDTO.setDefault(false);

            // Extract user ID from the user object in payload
            Map<String, Object> userMap = (Map<String, Object>) payload.get("user");
            addressDTO.setUserId(((Number) userMap.get("id")).intValue());

            AddressDTO createdAddress = addressService.createAddress(addressDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdAddress);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Error creating address: " + e.getMessage());
        }
    }

    // Update address
    @PutMapping("/{addressId}")
    public ResponseEntity<?> updateAddress(@PathVariable Long addressId, @RequestBody AddressDTO addressDTO) {
        try {
            AddressDTO updatedAddress = addressService.updateAddress(addressId, addressDTO);
            return ResponseEntity.ok(updatedAddress);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Error updating address: " + e.getMessage());
        }
    }

    // Delete address
    @DeleteMapping("/{addressId}/user/{userId}")
    public ResponseEntity<?> deleteAddress(@PathVariable Long addressId, @PathVariable Long userId) {
        try {
            addressService.deleteAddress(addressId, userId);
            return ResponseEntity.ok("Address deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Error deleting address: " + e.getMessage());
        }
    }

    // Get single address
    @GetMapping("/{addressId}")
    public ResponseEntity<?> getAddress(@PathVariable Long addressId) {
        try {
            AddressDTO address = addressService.getAddressById(addressId);
            return ResponseEntity.ok(address);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Address not found");
        }
    }
}
