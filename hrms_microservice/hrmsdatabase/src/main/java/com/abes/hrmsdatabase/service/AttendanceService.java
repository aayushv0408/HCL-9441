package com.abes.hrmsdatabase.service;

import com.abes.hrmsdatabase.dto.MonthlyAttendanceResponse;
import com.abes.hrmsdatabase.model.Attendance;
import com.abes.hrmsdatabase.model.AttendanceStatus;
import com.abes.hrmsdatabase.model.Employee;
import com.abes.hrmsdatabase.repository.AttendanceRepository;
import com.abes.hrmsdatabase.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class AttendanceService {
    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private EmployeeRepository employeeRepository;


    public String markAttendance(Attendance attendance){
        long emp_id=attendance.getEmployee().getEmpId();
        if(employeeRepository.existsById(emp_id)){
//           if(attendanceRepository.existsByEmployeeEmpIdAndAttendanceDate(emp_id, LocalDate.now()))
          
        	   attendanceRepository.save(attendance);
        }
        return  "Attendance marked successfully!!!";
    }


    public MonthlyAttendanceResponse getMonthlyAttendance(
            long empId, int month, int year) {
        if (month < 1 || month > 12) {
            throw new IllegalArgumentException("Invalid month");
        }

        YearMonth yearMonth = YearMonth.of(year, month);

        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();
        Employee employee = employeeRepository.findById(empId)
            .orElseThrow(() ->
                new RuntimeException("Employee not found"));

        long presentDays =
            attendanceRepository.countPresentDays(
                empId,
                startDate,
                endDate,
                List.of(AttendanceStatus.PRESENT, AttendanceStatus.LATE)
            );
        return new MonthlyAttendanceResponse(
            employee.getEmpId(),
            employee.getEmp_name(),
            employee.getDesignation(),
            month,
            year,
            Math.toIntExact(presentDays)
        );
    }
    
    
}