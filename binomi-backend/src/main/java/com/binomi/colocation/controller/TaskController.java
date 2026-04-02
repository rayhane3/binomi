package com.binomi.colocation.controller;

import com.binomi.colocation.model.Task;
import com.binomi.colocation.model.User;
import com.binomi.colocation.repository.TaskRepository;
import com.binomi.colocation.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskController(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    // ── GET all tasks for a house ──────────────────────────
    @GetMapping
    public ResponseEntity<List<Task>> getAll(@RequestParam String houseId) {
        return ResponseEntity.ok(taskRepository.findByHouseIdOrderByCreatedAtDesc(houseId));
    }

    // ── CREATE task ────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Task> create(@RequestBody TaskRequest req, Authentication auth) {
        User currentUser = (User) auth.getPrincipal();

        Task task = new Task();
        task.setTitle(req.title());
        task.setDone(false);
        task.setDueDate(req.dueDate());
        task.setHouseId(req.houseId());
        task.setCreatedById(currentUser.getId());

        // Resolve assignee info
        if (req.assignedToId() != null && !req.assignedToId().equals("all")) {
            userRepository.findById(req.assignedToId()).ifPresent(u -> {
                task.setAssignedToId(u.getId());
                task.setAssignedToName(u.getFirstName() + " " + u.getLastName());
                task.setAssignedToColor(req.assignedToColor() != null ? req.assignedToColor() : "#888780");
            });
        } else {
            task.setAssignedToId("all");
            task.setAssignedToName("Toute la maison");
            task.setAssignedToColor("#888780");
        }

        return ResponseEntity.ok(taskRepository.save(task));
    }

    // ── TOGGLE done/undone ─────────────────────────────────
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<?> toggle(@PathVariable String id) {
        return taskRepository.findById(id).map(task -> {
            task.setDone(!task.isDone());
            return ResponseEntity.ok(taskRepository.save(task));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── UPDATE task ────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable String id,
                                     @RequestBody TaskRequest req,
                                     Authentication auth) {
        return taskRepository.findById(id).map(task -> {
            if (req.title() != null)   task.setTitle(req.title());
            if (req.dueDate() != null) task.setDueDate(req.dueDate());

            if (req.assignedToId() != null && !req.assignedToId().equals("all")) {
                userRepository.findById(req.assignedToId()).ifPresent(u -> {
                    task.setAssignedToId(u.getId());
                    task.setAssignedToName(u.getFirstName() + " " + u.getLastName());
                    task.setAssignedToColor(req.assignedToColor() != null ? req.assignedToColor() : "#888780");
                });
            } else if ("all".equals(req.assignedToId())) {
                task.setAssignedToId("all");
                task.setAssignedToName("Toute la maison");
                task.setAssignedToColor("#888780");
            }

            return ResponseEntity.ok(taskRepository.save(task));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── DELETE task ────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id) {
        if (!taskRepository.existsById(id))
            return ResponseEntity.notFound().build();
        taskRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Tâche supprimée"));
    }

    // ── DTO ────────────────────────────────────────────────
    record TaskRequest(
            String title,
            String dueDate,
            String assignedToId,
            String assignedToColor,
            String houseId
    ) {}
}
