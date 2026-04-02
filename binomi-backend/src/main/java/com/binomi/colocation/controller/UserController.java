package com.binomi.colocation.controller;

import com.binomi.colocation.dto.AuthResponse;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // ── Get current user ───────────────────────────────────
    @GetMapping("/me")
    public ResponseEntity<?> getMe(Authentication auth) {
        User user = getAuthUser(auth);
        AuthResponse.UserDto dto = new AuthResponse.UserDto(
                user.getId(), user.getEmail(), user.getFirstName(),
                user.getLastName(), user.getVille(), user.getRole(),
                user.getRoles(), user.getProfileComplete()
        );
        return ResponseEntity.ok(dto);
    }

    // ── Update profile ─────────────────────────────────────
    @PutMapping("/me/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> updates,
                                            Authentication auth) {
        User user = getAuthUser(auth);
        if (updates.containsKey("firstName")) user.setFirstName(updates.get("firstName"));
        if (updates.containsKey("lastName"))  user.setLastName(updates.get("lastName"));
        if (updates.containsKey("phone"))     user.setPhone(updates.get("phone"));
        if (updates.containsKey("ville"))     user.setVille(updates.get("ville"));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Profil mis à jour"));
    }

    // ── Update preferences (from chatbot) ─────────────────
    @PutMapping("/me/preferences")
    public ResponseEntity<?> updatePreferences(@RequestBody Map<String, String> preferences,
                                                Authentication auth) {
        User user = getAuthUser(auth);
        user.setPreferences(preferences);

        // Calculate completion percentage
        int filled = (int) preferences.values().stream()
                .filter(v -> v != null && !v.isBlank()).count();
        int total  = 10; // number of chatbot questions
        user.setProfileComplete(Math.min(100, (filled * 100) / total));

        userRepository.save(user);
        return ResponseEntity.ok(Map.of(
                "message", "Préférences mises à jour",
                "profileComplete", user.getProfileComplete()
        ));
    }

    private User getAuthUser(Authentication auth) {
        return (User) auth.getPrincipal();
    }
}
