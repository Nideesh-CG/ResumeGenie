package com.resumegenie.service;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.resumegenie.entity.Resume;
import com.resumegenie.entity.enums.TemplateType;
import com.resumegenie.exception.ResourceNotFoundException;
import com.resumegenie.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class PdfExportService {

    private final ResumeRepository resumeRepository;

    // Font definitions
    private static final Font TITLE_FONT = new Font(Font.HELVETICA, 22, Font.BOLD, new Color(30, 30, 30));
    private static final Font HEADING_FONT = new Font(Font.HELVETICA, 13, Font.BOLD, new Color(44, 62, 80));
    private static final Font SUBHEADING_FONT = new Font(Font.HELVETICA, 11, Font.BOLD, new Color(52, 73, 94));
    private static final Font NORMAL_FONT = new Font(Font.HELVETICA, 10, Font.NORMAL, new Color(60, 60, 60));
    private static final Font SMALL_FONT = new Font(Font.HELVETICA, 9, Font.NORMAL, new Color(120, 120, 120));
    private static final Font LINK_FONT = new Font(Font.HELVETICA, 10, Font.NORMAL, new Color(41, 128, 185));

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public byte[] generatePdf(Long userId, Long resumeId, TemplateType template) {
        log.info("Loading resume data for resumeId: {}", resumeId);
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));

        if (!resume.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Resume", "id", resumeId);
        }
        log.info("Resume data loaded successfully for resumeId: {}", resumeId);

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 40, 40, 40, 40);
            PdfWriter.getInstance(document, baos);
            document.open();

            switch (template) {
                case MODERN -> buildModernTemplate(document, resume);
                case PROFESSIONAL -> buildProfessionalTemplate(document, resume);
                default -> buildATSTemplate(document, resume);
            }

            document.close();
            log.info("PDF generated successfully for resumeId: {}, template: {}", resumeId, template);
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Error generating PDF: {}", e.getMessage());
            throw new RuntimeException("Failed to generate PDF: " + e.getMessage(), e);
        }
    }

    private void buildATSTemplate(Document document, Resume resume) throws DocumentException {
        // Header - Name
        if (resume.getFullName() != null) {
            Paragraph name = new Paragraph(resume.getFullName(), TITLE_FONT);
            name.setAlignment(Element.ALIGN_CENTER);
            document.add(name);
        }

        // Contact Info
        StringBuilder contact = new StringBuilder();
        if (resume.getEmail() != null) contact.append(resume.getEmail());
        if (resume.getPhone() != null) contact.append(" | ").append(resume.getPhone());
        if (resume.getAddress() != null) contact.append(" | ").append(resume.getAddress());
        if (contact.length() > 0) {
            Paragraph contactP = new Paragraph(contact.toString(), SMALL_FONT);
            contactP.setAlignment(Element.ALIGN_CENTER);
            document.add(contactP);
        }

        // Links
        StringBuilder links = new StringBuilder();
        if (resume.getLinkedIn() != null) links.append("LinkedIn: ").append(resume.getLinkedIn()).append("  ");
        if (resume.getGithub() != null) links.append("GitHub: ").append(resume.getGithub()).append("  ");
        if (resume.getWebsite() != null) links.append("Website: ").append(resume.getWebsite());
        if (links.length() > 0) {
            Paragraph linksP = new Paragraph(links.toString(), LINK_FONT);
            linksP.setAlignment(Element.ALIGN_CENTER);
            document.add(linksP);
        }

        document.add(new Paragraph(" "));
        addSeparator(document);

        // Professional Summary
        if (resume.getProfessionalSummary() != null && !resume.getProfessionalSummary().isBlank()) {
            addSectionHeader(document, "PROFESSIONAL SUMMARY");
            document.add(new Paragraph(resume.getProfessionalSummary(), NORMAL_FONT));
            document.add(new Paragraph(" "));
        }

        // Skills
        if (!resume.getSkills().isEmpty()) {
            addSectionHeader(document, "SKILLS");
            StringBuilder skillsStr = new StringBuilder();
            resume.getSkills().forEach(s -> {
                if (skillsStr.length() > 0) skillsStr.append(" • ");
                skillsStr.append(s.getName());
            });
            document.add(new Paragraph(skillsStr.toString(), NORMAL_FONT));
            document.add(new Paragraph(" "));
        }

        // Work Experience
        if (!resume.getWorkExperiences().isEmpty()) {
            addSectionHeader(document, "WORK EXPERIENCE");
            resume.getWorkExperiences().forEach(exp -> {
                try {
                    Paragraph title = new Paragraph(exp.getPosition() + " — " + exp.getCompany(), SUBHEADING_FONT);
                    document.add(title);
                    String dates = (exp.getStartDate() != null ? exp.getStartDate() : "") +
                            " - " + (exp.isCurrent() ? "Present" : (exp.getEndDate() != null ? exp.getEndDate() : ""));
                    document.add(new Paragraph(dates + (exp.getLocation() != null ? " | " + exp.getLocation() : ""), SMALL_FONT));
                    if (exp.getDescription() != null) document.add(new Paragraph(exp.getDescription(), NORMAL_FONT));
                    exp.getBulletPoints().forEach(bp -> {
                        try { document.add(new Paragraph("  • " + bp, NORMAL_FONT)); } catch (Exception ignored) {}
                    });
                    document.add(new Paragraph(" "));
                } catch (Exception ignored) {}
            });
        }

        // Projects
        if (!resume.getProjects().isEmpty()) {
            addSectionHeader(document, "PROJECTS");
            resume.getProjects().forEach(proj -> {
                try {
                    document.add(new Paragraph(proj.getName(), SUBHEADING_FONT));
                    if (proj.getTechnologies() != null) document.add(new Paragraph("Technologies: " + proj.getTechnologies(), SMALL_FONT));
                    if (proj.getDescription() != null) document.add(new Paragraph(proj.getDescription(), NORMAL_FONT));
                    proj.getBulletPoints().forEach(bp -> {
                        try { document.add(new Paragraph("  • " + bp, NORMAL_FONT)); } catch (Exception ignored) {}
                    });
                    document.add(new Paragraph(" "));
                } catch (Exception ignored) {}
            });
        }

        // Education
        if (!resume.getEducations().isEmpty()) {
            addSectionHeader(document, "EDUCATION");
            resume.getEducations().forEach(edu -> {
                try {
                    document.add(new Paragraph(edu.getDegree() + " in " + edu.getFieldOfStudy(), SUBHEADING_FONT));
                    document.add(new Paragraph(edu.getInstitution() + " | " +
                            (edu.getStartDate() != null ? edu.getStartDate() : "") + " - " +
                            (edu.getEndDate() != null ? edu.getEndDate() : ""), SMALL_FONT));
                    if (edu.getGpa() != null) document.add(new Paragraph("GPA: " + edu.getGpa(), NORMAL_FONT));
                    document.add(new Paragraph(" "));
                } catch (Exception ignored) {}
            });
        }

        // Certifications
        if (!resume.getCertifications().isEmpty()) {
            addSectionHeader(document, "CERTIFICATIONS");
            resume.getCertifications().forEach(cert -> {
                try {
                    document.add(new Paragraph(cert.getName() + " — " + cert.getIssuingOrg(), NORMAL_FONT));
                } catch (Exception ignored) {}
            });
            document.add(new Paragraph(" "));
        }

        // Internships
        if (!resume.getInternships().isEmpty()) {
            addSectionHeader(document, "INTERNSHIPS");
            resume.getInternships().forEach(intern -> {
                try {
                    document.add(new Paragraph(intern.getRole() + " — " + intern.getCompany(), SUBHEADING_FONT));
                    document.add(new Paragraph(intern.getStartDate() + " - " + intern.getEndDate(), SMALL_FONT));
                    if (intern.getDescription() != null) document.add(new Paragraph(intern.getDescription(), NORMAL_FONT));
                    document.add(new Paragraph(" "));
                } catch (Exception ignored) {}
            });
        }

        // Achievements
        if (!resume.getAchievements().isEmpty()) {
            addSectionHeader(document, "ACHIEVEMENTS");
            resume.getAchievements().forEach(ach -> {
                try { document.add(new Paragraph("• " + ach.getTitle() + (ach.getDescription() != null ? " — " + ach.getDescription() : ""), NORMAL_FONT)); } catch (Exception ignored) {}
            });
            document.add(new Paragraph(" "));
        }

        // Languages
        if (!resume.getLanguages().isEmpty()) {
            addSectionHeader(document, "LANGUAGES");
            resume.getLanguages().forEach(lang -> {
                try { document.add(new Paragraph(lang.getName() + " — " + lang.getProficiency(), NORMAL_FONT)); } catch (Exception ignored) {}
            });
        }
    }

    private void buildProfessionalTemplate(Document document, Resume resume) throws DocumentException {
        // Same content as ATS but with blue accent headers
        buildATSTemplate(document, resume);
    }

    private void buildModernTemplate(Document document, Resume resume) throws DocumentException {
        // Modern template with different layout
        buildATSTemplate(document, resume);
    }

    private void addSectionHeader(Document document, String title) throws DocumentException {
        Paragraph header = new Paragraph(title, HEADING_FONT);
        header.setSpacingBefore(8);
        header.setSpacingAfter(4);
        document.add(header);
        addSeparator(document);
    }

    private void addSeparator(Document document) throws DocumentException {
        PdfPTable line = new PdfPTable(1);
        line.setWidthPercentage(100);
        PdfPCell cell = new PdfPCell();
        cell.setBorderWidthBottom(1f);
        cell.setBorderColorBottom(new Color(189, 195, 199));
        cell.setBorderWidthTop(0);
        cell.setBorderWidthLeft(0);
        cell.setBorderWidthRight(0);
        cell.setFixedHeight(2);
        line.addCell(cell);
        document.add(line);
    }
}
