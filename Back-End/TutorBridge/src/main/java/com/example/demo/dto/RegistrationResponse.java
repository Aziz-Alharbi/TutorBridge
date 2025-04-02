//package com.example.demo.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.Setter;
//
//@Getter
//@Setter
//@AllArgsConstructor
//public class RegistrationResponse {
//    private String message;
//    private boolean success;
//}

package com.example.demo.dto;

public class RegistrationResponse {
    private String message;
    private boolean success;

    public RegistrationResponse(String message, boolean success) {
        this.message = message;
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public boolean isSuccess() {  // Ensure this method exists
        return success;
    }
}
