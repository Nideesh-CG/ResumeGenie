package com.resumegenie.dto.resume;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class EducationDTO {
    private Long id;
    private String institution;
    private String degree;
    private String fieldOfStudy;
    private String startDate;
    private String endDate;
    private String gpa;
    private String description;
    private Integer sortOrder;
}
