package com.binomi.colocation.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DBRef;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "coloc_posts")
public class ColocPost {

    @Id
    private String id;

    private String titre;
    private String description; // Used by AI for matching
    private String ville;
    private double loyer;
    private int nombreColoc;
    private String typeChambre; // Studio | Chambre | Appartement
    private int superficie;
    private boolean disponible = true;
    private boolean visible = true;

    // Owner reference
    private String proprietaireId;
    private String proprietaireNom;
    private String proprietairePrenom;

    // Applicants
    private List<String> candidatureIds;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    // ── Getters & Setters ──────────────────────────────────

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVille() { return ville; }
    public void setVille(String ville) { this.ville = ville; }

    public double getLoyer() { return loyer; }
    public void setLoyer(double loyer) { this.loyer = loyer; }

    public int getNombreColoc() { return nombreColoc; }
    public void setNombreColoc(int nombreColoc) { this.nombreColoc = nombreColoc; }

    public String getTypeChambre() { return typeChambre; }
    public void setTypeChambre(String typeChambre) { this.typeChambre = typeChambre; }

    public int getSuperficie() { return superficie; }
    public void setSuperficie(int superficie) { this.superficie = superficie; }

    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }

    public boolean isVisible() { return visible; }
    public void setVisible(boolean visible) { this.visible = visible; }

    public String getProprietaireId() { return proprietaireId; }
    public void setProprietaireId(String proprietaireId) { this.proprietaireId = proprietaireId; }

    public String getProprietaireNom() { return proprietaireNom; }
    public void setProprietaireNom(String proprietaireNom) { this.proprietaireNom = proprietaireNom; }

    public String getProprietairePrenom() { return proprietairePrenom; }
    public void setProprietairePrenom(String proprietairePrenom) { this.proprietairePrenom = proprietairePrenom; }

    public List<String> getCandidatureIds() { return candidatureIds; }
    public void setCandidatureIds(List<String> candidatureIds) { this.candidatureIds = candidatureIds; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Transient field to return proprietaire info to frontend
    private transient ProprietaireInfo proprietaire;

    public ProprietaireInfo getProprietaire() { return proprietaire; }
    public void setProprietaire(ProprietaireInfo proprietaire) { this.proprietaire = proprietaire; }

    public static class ProprietaireInfo {
        private String firstName;
        private String lastName;
        public ProprietaireInfo(String firstName, String lastName) {
            this.firstName = firstName;
            this.lastName = lastName;
        }
        public String getFirstName() { return firstName; }
        public String getLastName() { return lastName; }
    }
}
