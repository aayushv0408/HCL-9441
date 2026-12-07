package com.abes.hrmsdatabase;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(classes = HrmsdatabaseApplication.class, properties = {
	"spring.datasource.url=jdbc:h2:mem:hrmsdatabase-test",
	"spring.datasource.username=sa",
	"spring.datasource.password=",
	"spring.datasource.driver-class-name=org.h2.Driver",
	"spring.jpa.hibernate.ddl-auto=create-drop",
	"eureka.client.enabled=false"
})
class HrmsdatabaseApplicationTests {

	@Test
	void contextLoads() {
	}

}
