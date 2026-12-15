package com.hcl.basicmockito.service;

import com.hcl.basicmockito.entity.Student;
import com.hcl.basicmockito.repository.StudentRepository;

import java.util.Optional;

public class StudentService {

    private StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    // Save Student
    public Student saveStudent(Student student) {
        return studentRepository.save(student);
    }

    // Check Student by Email
    public Optional<Student> getStudentByEmail(String email) {
        return studentRepository.existByEmail(email);
    }

    // Delete Student by ID
    public boolean deleteStudent(Integer id) {
        return studentRepository.deleteById(id);
    }
}