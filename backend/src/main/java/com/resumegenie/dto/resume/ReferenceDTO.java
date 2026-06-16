package com.resumegenie.dto.resume;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReferenceDTO {
    private Long id;
    private String name;
    private String position;
    private String company;
    private String email;
    private String phone;
    private Integer sortOrder;
}
