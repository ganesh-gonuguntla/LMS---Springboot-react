package com.example.lms.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

// @Constraint links this annotation to the validator implementation.
@Documented
@Constraint(validatedBy = ValidUserRoleValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidUserRole {

    String message() default "Role must be TEACHER or STUDENT";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
