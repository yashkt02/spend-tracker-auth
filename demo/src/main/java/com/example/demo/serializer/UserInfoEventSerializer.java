package com.example.demo.serializer;

import com.example.demo.event.UserInfoEvent;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.kafka.common.serialization.Serializer;

public class UserInfoEventSerializer implements Serializer<UserInfoEvent> {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public byte[] serialize(String topic, UserInfoEvent data) {
        if (data == null) {
            return null;
        }

        try {
            return objectMapper.writeValueAsBytes(data);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to serialize user info event", ex);
        }
    }
}
