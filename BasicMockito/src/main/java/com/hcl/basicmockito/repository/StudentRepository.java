package com.hcl.basicmockito.repository;
import com.hcl.basicmockito.entity.Student;

import java.util.Optional;

public interface StudentRepository {
    Student save(Student student);
    Optional<Student> existByEmail(String email);
    boolean deleteById(Integer id);
}
