package com.expense.service.consumer;

import com.expense.service.dto.ExpenseDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.kafka.common.serialization.Deserializer;

public class ExpenseDeserializer implements Deserializer<ExpenseDto> {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public ExpenseDto deserialize(String topic, byte[] data) {
        if (data == null || data.length == 0) {
            return null;
        }

        try {
            return objectMapper.readValue(data, ExpenseDto.class);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to deserialize expense event", ex);
        }
    }
}
