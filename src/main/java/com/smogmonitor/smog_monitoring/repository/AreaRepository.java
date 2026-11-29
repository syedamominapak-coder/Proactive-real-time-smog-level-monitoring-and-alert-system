package com.smogmonitor.smog_monitoring.repository;

import com.smogmonitor.smog_monitoring.entity.Area;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AreaRepository extends JpaRepository<Area, Long> {
    List<Area> findByActiveTrue();
    Optional<Area> findByNameIgnoreCase(String name);
}
