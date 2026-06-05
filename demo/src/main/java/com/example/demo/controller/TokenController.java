package com.example.demo.controller;

import com.example.demo.entity.RefreshToken;
import com.example.demo.request.RefreshTokenRequestDTO;
import com.example.demo.response.JwtResponseDTO;
import com.example.demo.service.CustomerUserDetailsService;
import com.example.demo.service.JwtService;
import com.example.demo.service.RefreshTokenService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/token")
public class TokenController {

    private final RefreshTokenService refreshTokenService;
    private final CustomerUserDetailsService userDetailsService;
    private final JwtService jwtService;

    public TokenController(
            RefreshTokenService refreshTokenService,
            CustomerUserDetailsService userDetailsService,
            JwtService jwtService
    ) {
        this.refreshTokenService = refreshTokenService;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    @PostMapping("/refresh")
    public ResponseEntity<JwtResponseDTO> refreshToken(@RequestBody RefreshTokenRequestDTO refreshTokenRequestDTO) {
        RefreshToken refreshToken = refreshTokenService.findByToken(refreshTokenRequestDTO.getToken())
                .map(refreshTokenService::verifyExpiration)
                .orElseThrow(() -> new RuntimeException("Refresh token is not in database"));

        String username = refreshToken.getUserInfo().getUsername();
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);

        return ResponseEntity.ok(
                JwtResponseDTO.builder()
                        .accessToken(jwtService.generateToken(userDetails))
                        .token(refreshTokenRequestDTO.getToken())
                        .build()
        );
    }
}
