package com.expense.service.service;

import com.expense.service.dto.ExpenseDto;
import com.expense.service.entities.Expense;
import com.expense.service.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    @Transactional
    public ExpenseDto createOrUpdateExpense(ExpenseDto expenseDto) {
        validate(expenseDto);
        setDefaults(expenseDto);

        return expenseRepository
                .findByUserIdAndExternalId(expenseDto.getUserId(), expenseDto.getExternalId())
                .map(expense -> updateExpenseEntity(expense, expenseDto).transformToDto())
                .orElseGet(() -> createExpenseEntity(expenseDto).transformToDto());
    }

    @Transactional
    public boolean createExpense(ExpenseDto expenseDto) {
        createOrUpdateExpense(expenseDto);
        return true;
    }

    @Transactional
    public boolean updateExpense(ExpenseDto expenseDto) {
        validate(expenseDto);
        if (isBlank(expenseDto.getExternalId())) {
            return false;
        }

        return expenseRepository
                .findByUserIdAndExternalId(expenseDto.getUserId(), expenseDto.getExternalId())
                .map(expense -> {
                    updateExpenseEntity(expense, expenseDto);
                    return true;
                })
                .orElse(false);
    }

    @Transactional(readOnly = true)
    public List<ExpenseDto> getExpenses(String userId) {
        if (isBlank(userId)) {
            throw new IllegalArgumentException("user_id is required");
        }

        return expenseRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(Expense::transformToDto)
                .toList();
    }

    private Expense createExpenseEntity(ExpenseDto expenseDto) {
        Expense expense = new Expense();
        expense.setExternalId(expenseDto.getExternalId());
        expense.setUserId(expenseDto.getUserId());
        expense.setAmount(expenseDto.getAmount());
        expense.setMerchant(expenseDto.getMerchant());
        expense.setCurrency(expenseDto.getCurrency());
        expense.setCreatedAt(expenseDto.getCreatedAt());
        return expenseRepository.save(expense);
    }

    private Expense updateExpenseEntity(Expense expense, ExpenseDto expenseDto) {
        if (!isBlank(expenseDto.getAmount())) {
            expense.setAmount(expenseDto.getAmount());
        }
        if (!isBlank(expenseDto.getMerchant())) {
            expense.setMerchant(expenseDto.getMerchant());
        }
        if (!isBlank(expenseDto.getCurrency())) {
            expense.setCurrency(expenseDto.getCurrency());
        }
        if (expenseDto.getCreatedAt() != null) {
            expense.setCreatedAt(expenseDto.getCreatedAt());
        }
        return expenseRepository.save(expense);
    }

    private void setDefaults(ExpenseDto expenseDto) {
        if (isBlank(expenseDto.getExternalId())) {
            expenseDto.setExternalId(UUID.randomUUID().toString());
        }
        if (isBlank(expenseDto.getCurrency())) {
            expenseDto.setCurrency("inr");
        }
        if (expenseDto.getCreatedAt() == null) {
            expenseDto.setCreatedAt(java.time.Instant.now().toString());
        }
    }

    private void validate(ExpenseDto expenseDto) {
        if (expenseDto == null || isBlank(expenseDto.getUserId())) {
            throw new IllegalArgumentException("user_id is required");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
