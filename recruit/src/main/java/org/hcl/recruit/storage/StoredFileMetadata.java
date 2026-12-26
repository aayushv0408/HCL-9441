package org.hcl.recruit.storage;

public record StoredFileMetadata(
        String originalFileName,
        String storedFileKey,
        String contentType,
        long fileSizeBytes,
        String sha256Hash
) {
}
