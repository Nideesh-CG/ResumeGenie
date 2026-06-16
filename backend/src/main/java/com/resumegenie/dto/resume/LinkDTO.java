package com.resumegenie.dto.resume;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LinkDTO {
    private Long id;
    private String label;
    private String url;
    private Integer sortOrder;
}
