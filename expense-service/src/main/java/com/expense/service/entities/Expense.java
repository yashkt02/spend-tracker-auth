package com.expense.service.entities;

import com.expense.service.dto.ExpenseDto;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Entity
@Table(
        name = "expenses",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_expenses_user_external",
                columnNames = {"user_id", "external_id"}
        )
)
public class Expense {

    @Id
    @Column(name = "id")
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "external_id", nullable = false)
    private String externalId;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "amount")
    private String amount;

    @Column(name = "merchant")
    private String merchant;

    @Column(name = "currency")
    private String currency;

    @Column(name = "created_at")
    private String createdAt;

    @PrePersist
    @PreUpdate
    private void generateDefaults() {
        if (isBlank(this.externalId)) {
            this.externalId = UUID.randomUUID().toString();
        }
        if (isBlank(this.currency)) {
            this.currency = "inr";
        }
        if (this.createdAt == null) {
            this.createdAt = java.time.Instant.now().toString();
        }
    }

    public ExpenseDto transformToDto() {
        return ExpenseDto.builder()
                .externalId(externalId)
                .userId(userId)
                .amount(amount)
                .merchant(merchant)
                .currency(currency)
                .createdAt(createdAt)
                .build();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
