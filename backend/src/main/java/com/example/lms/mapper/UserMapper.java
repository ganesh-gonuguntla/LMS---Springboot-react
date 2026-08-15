package com.example.lms.mapper;

import com.example.lms.dto.response.UserResponse;
import com.example.lms.entity.User;
import com.example.lms.enums.Role;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.stream.Collectors;

// @Component makes the mapper available for dependency injection.
// Mapping logic is kept here so the service layer stays focused on business rules.
@Component
public class UserMapper {

    public UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getRoles().stream().map(Role::name).collect(Collectors.toSet()),
                user.getCreatedAt()
        );
    }

    public Set<String> toRoleNames(Set<Role> roles) {
        return roles.stream().map(Role::name).collect(Collectors.toSet());
    }
}
