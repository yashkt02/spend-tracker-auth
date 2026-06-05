package com.example.userservice.services;

import com.example.userservice.entity.UserInfo;
import com.example.userservice.entity.UserInfoDto;
import com.example.userservice.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.function.Function;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserInfoDto createOrUpdateUser(UserInfoDto userInfoDto) {
        UnaryOperator<UserInfo> updatingUser = user -> {
            user.setUsername(userInfoDto.getUsername());
            user.setFirstName(userInfoDto.getFirstName());
            user.setLastName(userInfoDto.getLastName());
            user.setEmail(userInfoDto.getEmail());
            user.setPhoneNumber(userInfoDto.getPhoneNumber());
            return userRepository.save(user);
        };

        Supplier<UserInfo> createUser = () -> userRepository.save(userInfoDto.transformToUserInfo());

        UserInfo userInfo = userRepository.findByUserId(userInfoDto.getUserId())
                .map(updatingUser)
                .orElseGet(createUser);

        return userInfo.transformToUserInfoDto();
    }

    public UserInfoDto getUser(UserInfoDto userInfoDto) {
        Function<UserInfo, UserInfoDto> userInfoToDto = UserInfo::transformToUserInfoDto;

        return userRepository.findByUserId(userInfoDto.getUserId())
                .map(userInfoToDto)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userInfoDto.getUserId()));
    }
}
