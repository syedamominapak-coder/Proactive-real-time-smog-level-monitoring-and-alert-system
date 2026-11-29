package com.smogmonitor.smog_monitoring.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores every air-quality reading fetched from Open-Meteo (or any source).
 * Each row is immutable after insertion — history is never overwritten.
 */
@Entity
@Table(name = "air_quality_readings")
public class AirQualityReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Human-readable location label (e.g. "Lahore"). */
    @Column(name = "location_name", nullable = false)
    private String locationName;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    /** US AQI — may be null if the API returns no value. */
    @Column
    private Integer aqi;

    /** PM2.5 concentration in µg/m³ */
    @Column
    private Double pm25;

    /** PM10 concentration in µg/m³ */
    @Column
    private Double pm10;

    /** Original timestamp from the API (UTC). */
    @Column(name = "recorded_at", nullable = false)
    private LocalDateTime recordedAt;

    /** Name of the external data source (e.g. "Open-Meteo"). */
    @Column(nullable = false)
    private String source;

    /** When this row was inserted into the database. */
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public AirQualityReading() {
    }

    public AirQualityReading(String locationName, Double latitude, Double longitude,
                             Integer aqi, Double pm25, Double pm10,
                             LocalDateTime recordedAt, String source) {
        this.locationName = locationName;
        this.latitude = latitude;
        this.longitude = longitude;
        this.aqi = aqi;
        this.pm25 = pm25;
        this.pm10 = pm10;
        this.recordedAt = recordedAt;
        this.source = source;
        this.createdAt = LocalDateTime.now();
    }

    // ── Getters & Setters ────────────────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLocationName() { return locationName; }
    public void setLocationName(String locationName) { this.locationName = locationName; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Integer getAqi() { return aqi; }
    public void setAqi(Integer aqi) { this.aqi = aqi; }

    public Double getPm25() { return pm25; }
    public void setPm25(Double pm25) { this.pm25 = pm25; }

    public Double getPm10() { return pm10; }
    public void setPm10(Double pm10) { this.pm10 = pm10; }

    public LocalDateTime getRecordedAt() { return recordedAt; }
    public void setRecordedAt(LocalDateTime recordedAt) { this.recordedAt = recordedAt; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
