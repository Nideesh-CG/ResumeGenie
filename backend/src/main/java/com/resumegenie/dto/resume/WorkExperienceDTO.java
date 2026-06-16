package com.resumegenie.dto.resume;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class WorkExperienceDTO {
    private Long id;
    private String company;
    private String position;
    private String location;
    private String startDate;
    private String endDate;
    private boolean current;
    private String description;
    private List<String> bulletPoints;
    private Integer sortOrder;
}
