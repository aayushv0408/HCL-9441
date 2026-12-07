package com.abes.hrmsdatabase.repository;

import com.abes.hrmsdatabase.model.Attendance;
import com.abes.hrmsdatabase.model.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Collection;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance,Long> {
	//boolean existsByEmployeeEmpIdAndAttendanceDate(Long empId, LocalDate attendanceDate);

    @Query("""
            SELECT COUNT(DISTINCT a.attendancedate)
            FROM Attendance a
            WHERE a.employee.empId = :empId
            AND a.attendancedate BETWEEN :startDate AND :endDate
            AND a.status IN :statuses
            """)
    long countPresentDays(
            @Param("empId") long empId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("statuses") Collection<AttendanceStatus> statuses
    );


}