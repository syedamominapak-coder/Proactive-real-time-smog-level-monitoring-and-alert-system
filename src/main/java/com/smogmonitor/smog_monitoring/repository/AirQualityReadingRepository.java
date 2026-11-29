package com.smogmonitor.smog_monitoring.repository;

import com.smogmonitor.smog_monitoring.entity.AirQualityReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AirQualityReadingRepository extends JpaRepository<AirQualityReading, Long> {

    /** Latest reading regardless of location. */
    Optional<AirQualityReading> findTopByOrderByRecordedAtDesc();

    /** Latest reading for a specific location name. */
    Optional<AirQualityReading> findTopByLocationNameOrderByRecordedAtDesc(String locationName);

    /** All readings for a location, newest first. */
    List<AirQualityReading> findByLocationNameOrderByRecordedAtDesc(String locationName);

    /** Time-range query for historical charts. */
    List<AirQualityReading> findByLocationNameAndRecordedAtBetweenOrderByRecordedAtAsc(
            String locationName, LocalDateTime start, LocalDateTime end);

    /** All readings, newest first (used by /history endpoint). */
    List<AirQualityReading> findTop48ByOrderByRecordedAtDesc();
}
