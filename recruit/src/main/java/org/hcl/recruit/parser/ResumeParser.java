package org.hcl.recruit.parser;

import org.apache.tika.exception.TikaException;
import org.apache.tika.io.TikaInputStream;
import org.apache.tika.metadata.Metadata;
import org.apache.tika.metadata.TikaCoreProperties;
import org.apache.tika.parser.AutoDetectParser;
import org.apache.tika.parser.ParseContext;
import org.apache.tika.parser.Parser;
import org.apache.tika.sax.BodyContentHandler;
import org.hcl.recruit.exception.InvalidFileException;
import org.springframework.stereotype.Service;
import org.xml.sax.SAXException;

import java.io.IOException;

@Service
public class ResumeParser {

    private static final int MAX_WRITE_LIMIT_CHARS = 200_000;
    private static final int MIN_MEANINGFUL_CHARS = 30;
    private static final int MAX_OUTPUT_CHARS = 25_000;

    private final Parser autoDetectParser = new AutoDetectParser();

    public String extractText(byte[] fileBytes, String originalFilename) {
        if (fileBytes == null || fileBytes.length == 0) {
            throw new InvalidFileException("Cannot extract text from an empty resume");
        }

        BodyContentHandler handler = new BodyContentHandler(MAX_WRITE_LIMIT_CHARS);
        Metadata metadata = new Metadata();
        if (originalFilename != null && !originalFilename.isBlank()) {
            metadata.set(TikaCoreProperties.RESOURCE_NAME_KEY, originalFilename);
        }
        ParseContext context = new ParseContext();

        try (TikaInputStream stream = TikaInputStream.get(fileBytes)) {
            autoDetectParser.parse(stream, handler, metadata, context);
        } catch (IOException | SAXException | TikaException ex) {
            throw new InvalidFileException("Unable to parse resume document: " + ex.getMessage());
        }

        String normalized = normalizeText(handler.toString());
        if (normalized.length() < MIN_MEANINGFUL_CHARS) {
            throw new InvalidFileException(
                    "Could not extract enough readable text from resume. Please upload a text-based PDF or DOCX (not a scanned image)."
            );
        }

        return normalized.length() > MAX_OUTPUT_CHARS
                ? normalized.substring(0, MAX_OUTPUT_CHARS)
                : normalized;
    }

    private String normalizeText(String rawText) {
        if (rawText == null) {
            return "";
        }
        return rawText
                .replace("\r\n", "\n")
                .replace('\r', '\n')
                .replaceAll("[ \\t\\x0B\\f]+", " ")
                .replaceAll(" *\\n *", "\n")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
    }
}
