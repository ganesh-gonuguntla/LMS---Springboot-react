package com.example.lms.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

// A custom validator makes the role argument stricter than a generic String.
public class ValidUserRoleValidator implements ConstraintValidator<ValidUserRole, String> {

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null) {
            return false;
        }

        return value.equalsIgnoreCase("TEACHER") || value.equalsIgnoreCase("STUDENT");
    }
}
