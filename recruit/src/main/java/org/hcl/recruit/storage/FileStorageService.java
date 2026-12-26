package org.hcl.recruit.storage;

import jakarta.annotation.PostConstruct;
import org.apache.tika.Tika;
import org.hcl.recruit.exception.InvalidFileException;
import org.hcl.recruit.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024; // 5 MB

    private static final String PDF_MIME = "application/pdf";
    private static final String DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    private static final Map<String, Set<String>> ALLOWED_EXTENSIONS_TO_MIMES = Map.of(
            "pdf", Set.of(PDF_MIME),
            "docx", Set.of(DOCX_MIME, "application/x-tika-ooxml")
    );

    private final Path uploadRoot;
    private final Tika tika = new Tika();

    public FileStorageService(@Value("${app.storage.upload-dir:./uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(uploadRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize resume upload directory: " + uploadRoot, ex);
        }
    }

    public StoredFileMetadata store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidFileException("Resume file cannot be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new InvalidFileException("Resume file exceeds 5 MB limit");
        }

        String sanitizedName = sanitizeFilename(file.getOriginalFilename());
        String extension = extractExtension(sanitizedName);
        Set<String> allowedMimes = ALLOWED_EXTENSIONS_TO_MIMES.get(extension);
        if (allowedMimes == null) {
            throw new InvalidFileException("Only PDF and DOCX resume files are supported");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new InvalidFileException("Failed to read uploaded resume file");
        }

        String detectedMime = tika.detect(bytes, sanitizedName);
        if (!allowedMimes.contains(detectedMime)) {
            throw new InvalidFileException(
                    "File content does not match allowed PDF/DOCX format (detected: " + detectedMime + ")"
            );
        }

        String canonicalMime = "pdf".equals(extension) ? PDF_MIME : DOCX_MIME;
        String sha256 = computeSha256(bytes);
        String storedKey = UUID.randomUUID() + "." + extension;

        Path targetPath = resolveSafePath(storedKey);
        try {
            Files.write(targetPath, bytes);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to save resume file to storage", ex);
        }

        return new StoredFileMetadata(
                sanitizedName,
                storedKey,
                canonicalMime,
                bytes.length,
                sha256
        );
    }

    public byte[] loadBytes(String storedFileKey) {
        Path path = resolveSafePath(storedFileKey);
        if (!Files.exists(path) || !Files.isRegularFile(path)) {
            throw new ResourceNotFoundException("Stored resume file not found");
        }
        try {
            return Files.readAllBytes(path);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read stored resume file", ex);
        }
    }

    private Path resolveSafePath(String storedFileKey) {
        if (storedFileKey == null || storedFileKey.isBlank()) {
            throw new InvalidFileException("Invalid storage key");
        }
        Path resolved = uploadRoot.resolve(storedFileKey).normalize();
        if (!resolved.startsWith(uploadRoot)) {
            throw new InvalidFileException("Invalid storage path");
        }
        return resolved;
    }

    private String sanitizeFilename(String rawName) {
        if (rawName == null || rawName.isBlank()) {
            throw new InvalidFileException("Resume filename is missing");
        }
        String fileName = Paths.get(rawName).getFileName().toString().trim();
        if (fileName.isEmpty() || fileName.length() > 255) {
            throw new InvalidFileException("Invalid resume filename");
        }
        return fileName;
    }

    private String extractExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex <= 0 || dotIndex == filename.length() - 1) {
            throw new InvalidFileException("Resume file must have a .pdf or .docx extension");
        }
        return filename.substring(dotIndex + 1).toLowerCase();
    }

    private String computeSha256(byte[] bytes) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(bytes);
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", ex);
        }
    }
}
