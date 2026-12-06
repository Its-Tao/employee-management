package com.example.employee_management.bootstrap;

import com.example.employee_management.model.Role;
import com.example.employee_management.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataLoader {

    /**
     * Seeds only the system reference roles (ADMIN, HR, EMPLOYEE) if they are missing.
     *
     * No employees, users or salaries are hardcoded anymore. All business data must be
     * created through the REST API so the admin sees only real data they have added.
     */
    @Bean
    CommandLineRunner initData(RoleRepository roleRepository) {
        return args -> {
            roleRepository.findByName("ADMIN").orElseGet(() ->
                    roleRepository.save(new Role("ADMIN", "Administrator")));
            roleRepository.findByName("HR").orElseGet(() ->
                    roleRepository.save(new Role("HR", "Human Resources")));
            roleRepository.findByName("EMPLOYEE").orElseGet(() ->
                    roleRepository.save(new Role("EMPLOYEE", "Employee")));
        };
    }
}
