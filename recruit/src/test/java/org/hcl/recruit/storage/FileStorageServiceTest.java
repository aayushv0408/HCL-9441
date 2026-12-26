package org.hcl.recruit.storage;

import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.hcl.recruit.exception.InvalidFileException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class FileStorageServiceTest {

    @TempDir
    Path tempDir;

    private FileStorageService storageService;

    @BeforeEach
    void setUp() {
        storageService = new FileStorageService(tempDir.toString());
        storageService.init();
    }

    @Test
    void storeValidDocxSavesFileAndReturnsMetadata() throws Exception {
        byte[] docxBytes = createSampleDocx("Candidate Name: Aayush Sharma\nSkills: Java, Spring Boot, MySQL");
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "../../resume.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                docxBytes
        );

        StoredFileMetadata metadata = storageService.store(file);

        assertEquals("resume.docx", metadata.originalFileName());
        assertTrue(metadata.storedFileKey().endsWith(".docx"));
        assertNotEquals("resume.docx", metadata.storedFileKey());
        assertEquals(64, metadata.sha256Hash().length());
        assertArrayEquals(docxBytes, storageService.loadBytes(metadata.storedFileKey()));
    }

    @Test
    void storeRejectsDisguisedTextFileWithPdfExtension() {
        MockMultipartFile fakePdf = new MockMultipartFile(
                "file",
                "fake-resume.pdf",
                "application/pdf",
                "This is actually plain text, not a real PDF".getBytes(StandardCharsets.UTF_8)
        );

        assertThrows(InvalidFileException.class, () -> storageService.store(fakePdf));
    }

    @Test
    void storeRejectsUnsupportedExtension() {
        MockMultipartFile txtFile = new MockMultipartFile(
                "file",
                "resume.txt",
                "text/plain",
                "Java developer".getBytes(StandardCharsets.UTF_8)
        );

        assertThrows(InvalidFileException.class, () -> storageService.store(txtFile));
    }

    @Test
    void loadBytesRejectsPathTraversal() {
        assertThrows(InvalidFileException.class, () -> storageService.loadBytes("../secret.txt"));
    }

    private byte[] createSampleDocx(String text) throws Exception {
        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.createParagraph().createRun().setText(text);
            doc.write(out);
            return out.toByteArray();
        }
    }
}
