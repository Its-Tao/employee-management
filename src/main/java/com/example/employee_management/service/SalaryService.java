package com.example.employee_management.service;

import com.example.employee_management.dto.SalaryResponseDTO;
import com.example.employee_management.exception.ResourceNotFoundException;
import com.example.employee_management.model.Employee;
import com.example.employee_management.model.Salary;
import com.example.employee_management.repository.EmployeeRepository;
import com.example.employee_management.repository.SalaryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class SalaryService {

    private final SalaryRepository salaryRepository;
    private final EmployeeRepository employeeRepository;

    public SalaryService(SalaryRepository salaryRepository,
                         EmployeeRepository employeeRepository) {
        this.salaryRepository = salaryRepository;
        this.employeeRepository = employeeRepository;
    }

    public SalaryResponseDTO addSalary(com.example.employee_management.dto.SalaryRequestDTO dto) {
        Employee employee = employeeRepository.findById(dto.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + dto.getEmployeeId()));

        Salary salary = new Salary();
        salary.setAmount(dto.getAmount());
        salary.setPaymentDate(dto.getPaymentDate());
        salary.setEmployee(employee);

        return toResponseDTO(salaryRepository.save(salary));
    }

    public List<SalaryResponseDTO> getAllSalaries() {
        return salaryRepository.findAll().stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    public List<SalaryResponseDTO> getSalariesByEmployee(Long employeeId) {
        if (!employeeRepository.existsById(employeeId)) {
            throw new ResourceNotFoundException("Employee not found with ID: " + employeeId);
        }
        return salaryRepository.findByEmployeeId(employeeId).stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    public SalaryResponseDTO getSalaryById(Long id) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Salary not found with ID: " + id));
        return toResponseDTO(salary);
    }

    public SalaryResponseDTO updateSalary(Long id, com.example.employee_management.dto.SalaryRequestDTO dto) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Salary not found with ID: " + id));

        Employee employee = employeeRepository.findById(dto.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + dto.getEmployeeId()));

        salary.setAmount(dto.getAmount());
        salary.setPaymentDate(dto.getPaymentDate());
        salary.setEmployee(employee);

        return toResponseDTO(salaryRepository.save(salary));
    }

    public void deleteSalary(Long id) {
        if (!salaryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Salary not found with ID: " + id);
        }
        salaryRepository.deleteById(id);
    }

    private SalaryResponseDTO toResponseDTO(Salary s) {
        SalaryResponseDTO dto = new SalaryResponseDTO();
        dto.setId(s.getId());
        dto.setAmount(s.getAmount());
        dto.setPaymentDate(s.getPaymentDate());
        if (s.getEmployee() != null) {
            dto.setEmployeeId(s.getEmployee().getId());
        }
        return dto;
    }
}
