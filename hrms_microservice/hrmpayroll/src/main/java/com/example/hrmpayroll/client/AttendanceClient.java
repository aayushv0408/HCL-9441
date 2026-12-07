package com.example.hrmpayroll.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "hrmsdatabase")
public interface AttendanceClient {

    @GetMapping("/v1/user/api/attendance/employee/{empId}/monthly")
    AttendanceResponse getMonthlyAttendance(
            @PathVariable("empId") Long empId,
            @RequestParam("month") int month,
            @RequestParam("year") int year
    );
}