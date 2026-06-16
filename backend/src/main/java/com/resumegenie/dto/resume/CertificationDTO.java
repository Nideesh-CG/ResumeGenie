package com.resumegenie.dto.resume;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CertificationDTO {
    private Long id;
    private String name;
    private String issuingOrg;
    private String issueDate;
    private String expiryDate;
    private String credentialId;
    private String credentialUrl;
    private Integer sortOrder;
}
