package com.resumegenie.dto.resume;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class InternshipDTO {
    private Long id;
    private String company;
    private String role;
    private String location;
    private String startDate;
    private String endDate;
    private String description;
    private List<String> bulletPoints;
    private Integer sortOrder;
}
