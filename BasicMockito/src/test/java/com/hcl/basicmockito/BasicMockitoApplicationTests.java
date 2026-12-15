package com.hcl.basicmockito;

import com.hcl.basicmockito.entity.Student;
import com.hcl.basicmockito.repository.StudentRepository;
import com.hcl.basicmockito.service.StudentService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BasicMockitoApplicationTests {

    @Mock
    StudentRepository studentRepository;

    @InjectMocks
    StudentService studentService;

    @Test
    public void testAddEmp() {

        Student student = new Student(101, "Aayush", "aayush@gmail.com");

        when(studentRepository.save(student)).thenReturn(student);

        Student result = studentService.saveStudent(student);

        System.out.println(result.getName());

        verify(studentRepository).save(student);
    }

    @Test
    public void testGetStudent() {

        Student student = new Student(101, "Aayush", "aayush@gmail.com");

        when(studentRepository.existByEmail("aayush@gmail.com"))
                .thenReturn(java.util.Optional.of(student));

        Student result = studentService
                .getStudentByEmail("aayush@gmail.com").get();

        System.out.println(result.getName());

        verify(studentRepository).existByEmail("aayush@gmail.com");
    }

    @Test
    public void testDeleteStudent() {

        when(studentRepository.deleteById(101)).thenReturn(true);

        boolean result = studentService.deleteStudent(101);

        System.out.println(result);

        verify(studentRepository).deleteById(101);
    }
}