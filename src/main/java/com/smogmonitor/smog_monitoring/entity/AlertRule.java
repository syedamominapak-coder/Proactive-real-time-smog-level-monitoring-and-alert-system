package com.smogmonitor.smog_monitoring.entity;

import jakarta.persistence.*;

/** Configurable alert threshold rule (used by Admin page, future). */
@Entity
@Table(name = "alert_rules")
public class AlertRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "aqi_threshold", nullable = false)
    private Integer aqiThreshold;

    @Column(nullable = false)
    private Boolean enabled = true;

    @Column(name = "location_name")
    private String locationName; // null = global rule

    public AlertRule() {}

    public AlertRule(String name, Integer aqiThreshold, Boolean enabled, String locationName) {
        this.name = name;
        this.aqiThreshold = aqiThreshold;
        this.enabled = enabled;
        this.locationName = locationName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Integer getAqiThreshold() { return aqiThreshold; }
    public void setAqiThreshold(Integer aqiThreshold) { this.aqiThreshold = aqiThreshold; }
    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public String getLocationName() { return locationName; }
    public void setLocationName(String locationName) { this.locationName = locationName; }
}
