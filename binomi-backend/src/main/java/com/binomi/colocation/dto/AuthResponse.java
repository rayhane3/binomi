package com.binomi.colocation.dto;

import java.util.Map;
import java.util.Set;

// ── Auth Response ─────────────────────────────────────────────────────────────
public class AuthResponse {
    private String token;
    private UserDto user;

    public AuthResponse(String token, UserDto user) {
        this.token = token;
        this.user  = user;
    }

    public String getToken() { return token; }
    public UserDto getUser()  { return user;  }

    // ── Nested UserDto ─────────────────────────────────────
    public static class UserDto {
        private String id;
        private String email;
        private String firstName;
        private String lastName;
        private String ville;
        private String role;
        private Set<String> roles;
        private int profileComplete;

        public UserDto(String id, String email, String firstName,
                       String lastName, String ville, String role,
                       Set<String> roles, int profileComplete) {
            this.id              = id;
            this.email           = email;
            this.firstName       = firstName;
            this.lastName        = lastName;
            this.ville           = ville;
            this.role            = role;
            this.roles           = roles;
            this.profileComplete = profileComplete;
        }

        public String getId()            { return id; }
        public String getEmail()         { return email; }
        public String getFirstName()     { return firstName; }
        public String getLastName()      { return lastName; }
        public String getVille()         { return ville; }
        public String getRole()          { return role; }
        public Set<String> getRoles()    { return roles; }
        public int getProfileComplete()  { return profileComplete; }
    }
}
