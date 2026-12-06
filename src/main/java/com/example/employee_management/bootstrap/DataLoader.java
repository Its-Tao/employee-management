package com.example.employee_management.bootstrap;

import com.example.employee_management.model.Employee;
import com.example.employee_management.model.Role;
import com.example.employee_management.model.User;
import com.example.employee_management.repository.EmployeeRepository;
import com.example.employee_management.repository.RoleRepository;
import com.example.employee_management.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner initData(RoleRepository roleRepository,
                               EmployeeRepository employeeRepository,
                               UserRepository userRepository,
                               PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed default roles if missing
            Role adminRole = roleRepository.findByName("ADMIN").orElseGet(() ->
                    roleRepository.save(new Role("ADMIN", "Administrator")));
            roleRepository.findByName("HR").orElseGet(() ->
                    roleRepository.save(new Role("HR", "Human Resources")));
            roleRepository.findByName("EMPLOYEE").orElseGet(() ->
                    roleRepository.save(new Role("EMPLOYEE", "Employee")));

            // Seed a default admin user if missing so frontend can log in immediately
            if (userRepository.findByUsername("admin").isEmpty()
                    && userRepository.findByEmail("admin@company.com").isEmpty()) {
                Employee emp = employeeRepository.findByEmail("admin@company.com").orElseGet(() -> {
                    Employee newEmp = new Employee();
                    newEmp.setFirstName("System");
                    newEmp.setLastName("Admin");
                    newEmp.setEmail("admin@company.com");
                    newEmp.setPosition("System Administrator");
                    newEmp.setSalary(new BigDecimal("100000.00"));
                    return employeeRepository.save(newEmp);
                });

                User user = new User();
                user.setUsername("admin");
                user.setPassword(passwordEncoder.encode("admin123"));
                user.setEmail("admin@company.com");
                user.setEmployee(emp);
                user.setRole(adminRole);
                userRepository.save(user);
            }
        };
    }
}
