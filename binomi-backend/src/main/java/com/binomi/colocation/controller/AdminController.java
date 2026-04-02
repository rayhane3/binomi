package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.ColocPostRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository      userRepository;
    private final ColocPostRepository colocPostRepository;

    public AdminController(UserRepository userRepository,
                           ColocPostRepository colocPostRepository) {
        this.userRepository      = userRepository;
        this.colocPostRepository = colocPostRepository;
    }

    // ── Global stats ───────────────────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        long totalUsers      = userRepository.count();
        long activePosts     = colocPostRepository.countByVisibleTrue();
        List<User> allUsers  = userRepository.findAll();

        long students = allUsers.stream().filter(u -> "STUDENT".equals(u.getRole())).count();
        long workers  = allUsers.stream().filter(u -> "WORKER".equals(u.getRole())).count();
        long total    = students + workers;

        // Group users by city
        Map<String, Long> cityMap = allUsers.stream()
                .filter(u -> u.getVille() != null)
                .collect(Collectors.groupingBy(User::getVille, Collectors.counting()));

        List<Map<String, Object>> byCity = cityMap.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(e -> Map.<String, Object>of("ville", e.getKey(), "count", e.getValue()))
                .collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalUsers",      totalUsers);
        response.put("activePosts",      activePosts);
        response.put("pendingRequests",  7); // placeholder
        response.put("matchings",        14); // placeholder
        response.put("students",         total > 0 ? (int)((students * 100) / total) : 0);
        response.put("workers",          total > 0 ? (int)((workers  * 100) / total) : 0);
        response.put("byCity",           byCity);
        response.put("recentActivity",   getRecentActivity(allUsers));

        return ResponseEntity.ok(response);
    }

    // ── Get all users ──────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userRepository.findAll();
        // Clear sensitive data
        users.forEach(u -> { u.setPassword(null); u.setVerificationCode(null); });
        return ResponseEntity.ok(users);
    }

    // ── Toggle user active/inactive ────────────────────────
    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<?> toggleUser(@PathVariable String id) {
        return userRepository.findById(id).map(user -> {
            user.setActive(!user.isActive());
            userRepository.save(user);
            return ResponseEntity.ok(Map.of(
                    "message", user.isActive() ? "Utilisateur activé" : "Utilisateur désactivé",
                    "active", user.isActive()
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Delete user ────────────────────────────────────────
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (!userRepository.existsById(id))
            return ResponseEntity.notFound().build();
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Utilisateur supprimé"));
    }

    // ── Get all coloc posts ────────────────────────────────
    @GetMapping("/coloc-posts")
    public ResponseEntity<List<ColocPost>> getAllPosts() {
        return ResponseEntity.ok(colocPostRepository.findAll());
    }

    // ── Toggle post visibility ─────────────────────────────
    @PutMapping("/coloc-posts/{id}/toggle")
    public ResponseEntity<?> togglePost(@PathVariable String id) {
        return colocPostRepository.findById(id).map(post -> {
            post.setVisible(!post.isVisible());
            colocPostRepository.save(post);
            return ResponseEntity.ok(Map.of(
                    "message", post.isVisible() ? "Annonce visible" : "Annonce masquée",
                    "visible", post.isVisible()
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Delete post ────────────────────────────────────────
    @DeleteMapping("/coloc-posts/{id}")
    public ResponseEntity<?> deletePost(@PathVariable String id) {
        if (!colocPostRepository.existsById(id))
            return ResponseEntity.notFound().build();
        colocPostRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Annonce supprimée"));
    }

    // ── Helper: recent activity ────────────────────────────
    private List<Map<String, Object>> getRecentActivity(List<User> users) {
        List<Map<String, Object>> activity = new ArrayList<>();
        users.stream()
                .sorted(Comparator.comparing(User::getCreatedAt).reversed())
                .limit(4)
                .forEach(u -> activity.add(Map.of(
                        "type", "user",
                        "text", "Nouvel utilisateur : " + u.getFirstName() + " " + u.getLastName(),
                        "time", "Récemment"
                )));
        return activity;
    }
}
