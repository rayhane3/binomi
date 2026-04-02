package com.binomi.colocation.repository;

import com.binomi.colocation.model.ColocPost;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ColocPostRepository extends MongoRepository<ColocPost, String> {
    List<ColocPost> findByVisibleTrueAndDisponibleTrue();
    List<ColocPost> findByVilleAndVisibleTrueAndDisponibleTrue(String ville);
    List<ColocPost> findByProprietaireId(String proprietaireId);
    List<ColocPost> findByVilleContainingIgnoreCaseAndVisibleTrue(String ville);
    long countByVisibleTrue();
}
