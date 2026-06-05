package com.expense.service.consumer;

import com.expense.service.dto.ExpenseDto;
import com.expense.service.service.ExpenseService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class ExpenseConsumer {

    private final ExpenseService expenseService;

    public ExpenseConsumer(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @KafkaListener(
            topics = "${spring.kafka.topic.name:expense-events}",
            groupId = "${spring.kafka.consumer.group-id:expense-consumer-group}"
    )
    public void listen(ExpenseDto expenseDto) {
        if (expenseDto == null || expenseDto.getUserId() == null) {
            return;
        }

        expenseService.createOrUpdateExpense(expenseDto);
    }
}
