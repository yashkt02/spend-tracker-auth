package com.expense.service.repository;

import com.expense.service.entities.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    Optional<Expense> findByUserIdAndExternalId(String userId, String externalId);

    List<Expense> findByUserIdOrderByCreatedAtDesc(String userId);
}
