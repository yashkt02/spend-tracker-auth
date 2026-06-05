package com.example.demo.service;

import com.example.demo.entity.UserInfo;
import com.example.demo.entity.UserRole;
import com.example.demo.event.UserInfoEvent;
import com.example.demo.eventProducer.UserInfoProducer;
import com.example.demo.model.UserInfoDto;
import com.example.demo.repository.UserRoleRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Optional;
import java.util.UUID;

@Service
public class CustomerUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserInfoProducer userInfoProducer;

    public CustomerUserDetailsService(
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            PasswordEncoder passwordEncoder,
            UserInfoProducer userInfoProducer
    ) {
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.passwordEncoder = passwordEncoder;
        this.userInfoProducer = userInfoProducer;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        UserInfo userInfo = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("could not found user..!!"));

        return new CustomerUserDetails(userInfo);
    }

    public Optional<UserInfo> checkIfUserAlreadyExist(UserInfoDto userInfoDto) {
        return userRepository.findByUsername(userInfoDto.getUsername());
    }

    public Boolean signupUser(UserInfoDto userInfoDto) {
        if (checkIfUserAlreadyExist(userInfoDto).isPresent()) {
            return false;
        }

        String userId = UUID.randomUUID().toString();
        HashSet<UserRole> roles = new HashSet<>();
        userRoleRepository.findByName("ROLE_USER").ifPresent(roles::add);

        UserInfo userInfo = new UserInfo(
                userId,
                userInfoDto.getUsername(),
                passwordEncoder.encode(userInfoDto.getPassword()),
                roles
        );
        userRepository.save(userInfo);
        userInfoProducer.sendEventToKafka(userInfoEventToPublish(userInfoDto, userId));

        return true;
    }

    private UserInfoEvent userInfoEventToPublish(UserInfoDto userInfoDto, String userId) {
        return UserInfoEvent.builder()
                .userId(userId)
                .username(userInfoDto.getUsername())
                .firstName(userInfoDto.getFirstName())
                .lastName(userInfoDto.getLastName())
                .email(userInfoDto.getEmail())
                .phoneNumber(userInfoDto.getPhoneNumber())
                .build();
    }
}
