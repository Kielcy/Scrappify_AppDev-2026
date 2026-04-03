package com.scrappify.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BuyerRequest {
    @NotBlank(message = "Name is required")
    private String name;
    private String phone;
    private String email;
    private String address;
    private String status = "ACTIVE";
}
