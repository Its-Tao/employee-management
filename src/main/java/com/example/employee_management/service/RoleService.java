package com.example.employee_management.service;

import com.example.employee_management.dto.RoleResponseDTO;
import com.example.employee_management.exception.ResourceNotFoundException;
import com.example.employee_management.model.Role;
import com.example.employee_management.repository.RoleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class RoleService {

    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    public List<RoleResponseDTO> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    public RoleResponseDTO getRoleById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with ID: " + id));
        return toResponseDTO(role);
    }

    public RoleResponseDTO createRole(com.example.employee_management.dto.RoleRequestDTO dto) {
        if (roleRepository.existsByName(dto.getName())) {
            throw new RuntimeException("Role already exists: " + dto.getName());
        }
        Role role = new Role();
        role.setName(dto.getName());
        role.setDescription(dto.getDescription());
        return toResponseDTO(roleRepository.save(role));
    }

    public RoleResponseDTO updateRole(Long id, com.example.employee_management.dto.RoleRequestDTO dto) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with ID: " + id));

        if (!role.getName().equalsIgnoreCase(dto.getName()) && roleRepository.existsByName(dto.getName())) {
            throw new RuntimeException("Role already exists: " + dto.getName());
        }

        role.setName(dto.getName());
        role.setDescription(dto.getDescription());
        return toResponseDTO(roleRepository.save(role));
    }

    public void deleteRole(Long id) {
        if (!roleRepository.existsById(id)) {
            throw new ResourceNotFoundException("Role not found with ID: " + id);
        }
        roleRepository.deleteById(id);
    }

    private RoleResponseDTO toResponseDTO(Role r) {
        RoleResponseDTO dto = new RoleResponseDTO();
        dto.setId(r.getId());
        dto.setName(r.getName());
        dto.setDescription(r.getDescription());
        return dto;
    }
}
