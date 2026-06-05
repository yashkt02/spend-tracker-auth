package com.example.userservice.deserializer;

import com.example.userservice.event.UserInfoEvent;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.kafka.common.serialization.Deserializer;

public class UserInfoEventDeserializer implements Deserializer<UserInfoEvent> {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public UserInfoEvent deserialize(String topic, byte[] data) {
        if (data == null || data.length == 0) {
            return null;
        }

        try {
            return objectMapper.readValue(data, UserInfoEvent.class);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to deserialize user info event", ex);
        }
    }
}
