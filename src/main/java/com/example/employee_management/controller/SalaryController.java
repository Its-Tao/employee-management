package com.example.employee_management.controller;

import com.example.employee_management.dto.SalaryResponseDTO;
import com.example.employee_management.dto.SalaryRequestDTO;
import com.example.employee_management.service.SalaryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Salaries", description = "Salary/payment record endpoints")
@RestController
@RequestMapping("/salaries")
public class SalaryController {

    private final SalaryService salaryService;

    public SalaryController(SalaryService salaryService) {
        this.salaryService = salaryService;
    }

    @Operation(summary = "Get all salary records")
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<SalaryResponseDTO>> getAllSalaries() {
        return ResponseEntity.ok(salaryService.getAllSalaries());
    }

    @Operation(summary = "Get salary record by ID")
    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<SalaryResponseDTO> getSalaryById(@PathVariable Long id) {
        return ResponseEntity.ok(salaryService.getSalaryById(id));
    }

    @Operation(summary = "Get all salary records for an employee")
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<SalaryResponseDTO>> getSalariesByEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(salaryService.getSalariesByEmployee(employeeId));
    }

    @Operation(summary = "Create a new salary record")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<SalaryResponseDTO> createSalary(@Valid @RequestBody SalaryRequestDTO dto) {
        return ResponseEntity.ok(salaryService.addSalary(dto));
    }

    @Operation(summary = "Update an existing salary record")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<SalaryResponseDTO> updateSalary(@PathVariable Long id,
                                                          @Valid @RequestBody SalaryRequestDTO dto) {
        return ResponseEntity.ok(salaryService.updateSalary(id, dto));
    }

    @Operation(summary = "Delete a salary record")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSalary(@PathVariable Long id) {
        salaryService.deleteSalary(id);
        return ResponseEntity.noContent().build();
    }
}
