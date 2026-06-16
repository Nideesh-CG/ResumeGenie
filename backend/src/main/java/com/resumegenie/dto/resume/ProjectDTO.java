package com.resumegenie.dto.resume;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProjectDTO {
    private Long id;
    private String name;
    private String description;
    private String technologies;
    private String liveUrl;
    private String repoUrl;
    private String startDate;
    private String endDate;
    private List<String> bulletPoints;
    private Integer sortOrder;
}
