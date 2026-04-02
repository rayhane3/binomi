package com.binomi.colocation.controller;

import com.binomi.colocation.model.ColocPost;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.ColocPostRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/coloc-posts")
public class ColocPostController {

    private final ColocPostRepository colocPostRepository;
    private final UserRepository      userRepository;

    public ColocPostController(ColocPostRepository colocPostRepository,
                               UserRepository userRepository) {
        this.colocPostRepository = colocPostRepository;
        this.userRepository      = userRepository;
    }

    // ── Get all visible posts (with optional filters) ──────
    @GetMapping
    public ResponseEntity<List<ColocPost>> getAll(
            @RequestParam(required = false) String ville,
            @RequestParam(required = false) String search) {

        List<ColocPost> posts;

        if (ville != null && !ville.isBlank()) {
            posts = colocPostRepository.findByVilleAndVisibleTrueAndDisponibleTrue(ville);
        } else {
            posts = colocPostRepository.findByVisibleTrueAndDisponibleTrue();
        }

        // Enrich with proprietaire info
        posts = posts.stream().map(this::enrichPost).collect(Collectors.toList());

        // Optional text search
        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            posts = posts.stream().filter(p ->
                    (p.getTitre()       != null && p.getTitre().toLowerCase().contains(q)) ||
                    (p.getDescription() != null && p.getDescription().toLowerCase().contains(q)) ||
                    (p.getVille()       != null && p.getVille().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }

        return ResponseEntity.ok(posts);
    }

    // ── Get by ID ──────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<ColocPost> getById(@PathVariable String id) {
        return colocPostRepository.findById(id)
                .map(p -> ResponseEntity.ok(enrichPost(p)))
                .orElse(ResponseEntity.notFound().build());
    }

    // ── Create ─────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<ColocPost> create(@RequestBody ColocPost post,
                                             Authentication auth) {
        User user = getAuthUser(auth);
        post.setProprietaireId(user.getId());
        post.setProprietaireNom(user.getLastName());
        post.setProprietairePrenom(user.getFirstName());
        post.setCreatedAt(LocalDateTime.now());
        post.setUpdatedAt(LocalDateTime.now());
        post.setVisible(true);
        post.setDisponible(true);
        return ResponseEntity.ok(colocPostRepository.save(post));
    }

    // ── Update ─────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable String id,
                                     @RequestBody ColocPost updated,
                                     Authentication auth) {
        User user = getAuthUser(auth);
        return colocPostRepository.findById(id).map(post -> {
            if (!post.getProprietaireId().equals(user.getId())
                    && !user.getRoles().contains("ROLE_ADMIN")) {
                return ResponseEntity.status(403).body("Non autorisé");
            }
            post.setTitre(updated.getTitre());
            post.setDescription(updated.getDescription());
            post.setVille(updated.getVille());
            post.setLoyer(updated.getLoyer());
            post.setNombreColoc(updated.getNombreColoc());
            post.setTypeChambre(updated.getTypeChambre());
            post.setSuperficie(updated.getSuperficie());
            post.setUpdatedAt(LocalDateTime.now());
            return ResponseEntity.ok(colocPostRepository.save(post));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Delete ─────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id, Authentication auth) {
        User user = getAuthUser(auth);
        return colocPostRepository.findById(id).map(post -> {
            if (!post.getProprietaireId().equals(user.getId())
                    && !user.getRoles().contains("ROLE_ADMIN")) {
                return ResponseEntity.status(403).body("Non autorisé");
            }
            colocPostRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Annonce supprimée"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Apply to a coloc ───────────────────────────────────
    @PostMapping("/{id}/apply")
    public ResponseEntity<?> apply(@PathVariable String id, Authentication auth) {
        User user = getAuthUser(auth);
        return colocPostRepository.findById(id).map(post -> {
            List<String> candidates = post.getCandidatureIds() != null
                    ? post.getCandidatureIds()
                    : new java.util.ArrayList<>();
            if (!candidates.contains(user.getId())) {
                candidates.add(user.getId());
                post.setCandidatureIds(candidates);
                colocPostRepository.save(post);
            }
            return ResponseEntity.ok(Map.of("message", "Candidature envoyée"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── AI Matching: return posts matching user preferences ─
    @GetMapping("/matches")
    public ResponseEntity<List<ColocPost>> getMatches(Authentication auth) {
        User user = getAuthUser(auth);
        List<ColocPost> allPosts = colocPostRepository.findByVisibleTrueAndDisponibleTrue();

        // Simple preference-based matching
        Map<String, String> prefs = user.getPreferences();
        if (prefs == null || prefs.isEmpty()) {
            return ResponseEntity.ok(allPosts.stream()
                    .limit(3).map(this::enrichPost).collect(Collectors.toList()));
        }

        String prefVille  = prefs.getOrDefault("ville", "");
        String prefBudget = prefs.getOrDefault("budget", "");

        List<ColocPost> matched = allPosts.stream()
                .filter(p -> prefVille.isBlank() || p.getVille().toLowerCase().contains(prefVille.toLowerCase()))
                .filter(p -> matchesBudget(p.getLoyer(), prefBudget))
                .limit(6)
                .map(this::enrichPost)
                .collect(Collectors.toList());

        return ResponseEntity.ok(matched);
    }

    // ── Helpers ────────────────────────────────────────────
    private ColocPost enrichPost(ColocPost post) {
        if (post.getProprietaireId() != null) {
            userRepository.findById(post.getProprietaireId()).ifPresent(u ->
                    post.setProprietaire(new ColocPost.ProprietaireInfo(u.getFirstName(), u.getLastName())));
        }
        return post;
    }

    private User getAuthUser(Authentication auth) {
        return (User) auth.getPrincipal();
    }

    private boolean matchesBudget(double loyer, String budget) {
        if (budget == null || budget.isBlank()) return true;
        if (budget.contains("300")) return loyer < 300;
        if (budget.contains("500")) return loyer >= 300 && loyer <= 500;
        if (budget.contains("800")) return loyer > 500 && loyer <= 800;
        if (budget.contains("800+") || budget.contains("Plus")) return loyer > 800;
        return true;
    }
}
