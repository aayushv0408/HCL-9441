package com.example.hrmpayroll.repository;



import java.util.List;
import java.util.Optional;

import com.example.hrmpayroll.entity.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;



public interface PayrollRepository
        extends JpaRepository<Payroll, Long> {

    Optional<Payroll> findByEmployeeIdAndMonthAndYear(
            Long employeeId, int month, int year
    );

    List<Payroll> findByEmployeeId(Long employeeId);
}