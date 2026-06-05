package com.example.demo.config;

import com.example.demo.entity.UserRole;
import com.example.demo.repository.UserRoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RoleSeeder {

    @Bean
    CommandLineRunner seedDefaultRoles(UserRoleRepository userRoleRepository) {
        return args -> userRoleRepository.findByName("ROLE_USER")
                .orElseGet(() -> userRoleRepository.save(new UserRole(null, "ROLE_USER")));
    }
}
