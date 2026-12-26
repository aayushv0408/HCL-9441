package org.hcl.recruit.parser;

import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.hcl.recruit.exception.InvalidFileException;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class ResumeParserTest {

    private final ResumeParser resumeParser = new ResumeParser();

    @Test
    void extractTextFromValidDocxReturnsNormalizedContent() throws Exception {
        byte[] docxBytes = createSampleDocx(
                "Aayush Sharma    -    Java   Spring Boot   Developer.\r\n\r\n\r\nExperience: MySQL, REST APIs, Docker."
        );

        String extracted = resumeParser.extractText(docxBytes, "resume.docx");

        assertTrue(extracted.contains("Java Spring Boot Developer."));
        assertTrue(extracted.contains("Experience: MySQL, REST APIs, Docker."));
        assertFalse(extracted.contains("    "));
    }

    @Test
    void extractTextRejectsTooShortOrEmptyContent() {
        byte[] tinyText = "Hi".getBytes(StandardCharsets.UTF_8);
        assertThrows(InvalidFileException.class, () -> resumeParser.extractText(tinyText, "empty.txt"));
        assertThrows(InvalidFileException.class, () -> resumeParser.extractText(new byte[0], "empty.pdf"));
    }

    private byte[] createSampleDocx(String text) throws Exception {
        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.createParagraph().createRun().setText(text);
            doc.write(out);
            return out.toByteArray();
        }
    }
}
