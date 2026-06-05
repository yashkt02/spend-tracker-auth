package com.example.userservice.consumer;

import com.example.userservice.entity.UserInfoDto;
import com.example.userservice.event.UserInfoEvent;
import com.example.userservice.services.UserService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceConsumer {

    private final UserService userService;

    public AuthServiceConsumer(UserService userService) {
        this.userService = userService;
    }

    @KafkaListener(
            topics = "${spring.kafka.topic.name:userinfo-events}",
            groupId = "${spring.kafka.consumer.group-id:userinfo-consumer-group}"
    )
    public void listen(UserInfoEvent eventData) {
        if (eventData == null || eventData.getUserId() == null) {
            return;
        }

        userService.createOrUpdateUser(UserInfoDto.builder()
                .userId(eventData.getUserId())
                .username(eventData.getUsername())
                .firstName(eventData.getFirstName())
                .lastName(eventData.getLastName())
                .email(eventData.getEmail())
                .phoneNumber(eventData.getPhoneNumber())
                .build());
    }
}
