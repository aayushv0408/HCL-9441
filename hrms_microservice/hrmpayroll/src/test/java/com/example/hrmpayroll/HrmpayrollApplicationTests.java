package com.example.hrmpayroll;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(classes = HrmpayrollApplication.class, properties = {
		"spring.datasource.url=jdbc:h2:mem:hrmspayrolltest;DB_CLOSE_DELAY=-1",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.jpa.hibernate.ddl-auto=create-drop",
		"eureka.client.enabled=false"
})
class HrmpayrollApplicationTests {

	@Test
	void contextLoads() {
	}

}
