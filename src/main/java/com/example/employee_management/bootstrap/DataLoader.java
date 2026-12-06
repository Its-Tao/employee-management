package com.example.employee_management.bootstrap;

import com.example.employee_management.model.Department;
import com.example.employee_management.model.Employee;
import com.example.employee_management.model.Role;
import com.example.employee_management.model.User;
import com.example.employee_management.repository.DepartmentRepository;
import com.example.employee_management.repository.EmployeeRepository;
import com.example.employee_management.repository.RoleRepository;
import com.example.employee_management.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataLoader {

    /**
     * Seeds system reference data (roles, departments) and a default admin user so the
     * application is usable out of the box.
     *
     * Default credentials: username=admin, password=admin123
     */
    @Bean
    CommandLineRunner initData(
            RoleRepository roleRepository,
            DepartmentRepository departmentRepository,
            EmployeeRepository employeeRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // --- Roles ---
            Role adminRole = roleRepository.findByName("ADMIN").orElseGet(() ->
                    roleRepository.save(new Role("ADMIN", "Administrator")));
            roleRepository.findByName("HR").orElseGet(() ->
                    roleRepository.save(new Role("HR", "Human Resources")));
            roleRepository.findByName("EMPLOYEE").orElseGet(() ->
                    roleRepository.save(new Role("EMPLOYEE", "Employee")));

            // --- Departments ---
            departmentRepository.findByName("Engineering").orElseGet(() ->
                    departmentRepository.save(new Department("Engineering", "Software development team")));
            departmentRepository.findByName("Human Resources").orElseGet(() ->
                    departmentRepository.save(new Department("Human Resources", "People and culture team")));
            departmentRepository.findByName("Sales").orElseGet(() ->
                    departmentRepository.save(new Department("Sales", "Revenue and business development")));

            // --- Default admin user ---
            if (userRepository.findByUsername("admin").isEmpty()) {
                Employee adminEmployee = new Employee();
                adminEmployee.setFirstName("Admin");
                adminEmployee.setLastName("User");
                adminEmployee.setEmail("admin@company.com");
                adminEmployee.setPosition("System Administrator");
                adminEmployee.setSalary(new java.math.BigDecimal("90000.00"));
                adminEmployee.setDepartment(departmentRepository.findByName("Engineering").orElse(null));
                adminEmployee = employeeRepository.save(adminEmployee);

                User adminUser = new User();
                adminUser.setUsername("admin");
                adminUser.setPassword(passwordEncoder.encode("admin123"));
                adminUser.setEmail("admin@company.com");
                adminUser.setRole(adminRole);
                adminUser.setEmployee(adminEmployee);
                userRepository.save(adminUser);
            }
        };
    }
}
