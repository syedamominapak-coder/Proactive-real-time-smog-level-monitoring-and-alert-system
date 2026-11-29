package com.smogmonitor.smog_monitoring.controller;

import com.smogmonitor.smog_monitoring.entity.AirQualityReading;
import com.smogmonitor.smog_monitoring.repository.AirQualityReadingRepository;
import com.smogmonitor.smog_monitoring.service.OpenMeteoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * REST endpoints for the air-quality dashboard.
 *
 *   GET /api/air-quality/current   – latest reading (fetches fresh data if needed)
 *   GET /api/air-quality/refresh   – force-fetch a new reading from Open-Meteo
 *   GET /api/air-quality/history   – last 48 stored readings
 */
@RestController
@RequestMapping("/api/air-quality")
public class AirQualityController {

    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_LOCAL_DATE_TIME;
    private static final int STALE_MINUTES = 60; // reading older than this is "stale"

    private final AirQualityReadingRepository repository;
    private final OpenMeteoService openMeteoService;

    public AirQualityController(AirQualityReadingRepository repository,
                                OpenMeteoService openMeteoService) {
        this.repository = repository;
        this.openMeteoService = openMeteoService;
    }

    // ── /current ────────────────────────────────────────────────────────────

    @GetMapping("/current")
    public ResponseEntity<Map<String, Object>> getCurrent() {
        // Try the DB first; if empty or stale, fetch fresh data
        Optional<AirQualityReading> latest = repository.findTopByOrderByRecordedAtDesc();

        boolean needsFresh = latest.isEmpty()
                || latest.get().getRecordedAt().isBefore(LocalDateTime.now().minusMinutes(STALE_MINUTES));

        if (needsFresh) {
            Optional<AirQualityReading> fresh = openMeteoService.fetchAndSave();
            if (fresh.isPresent()) {
                latest = fresh;
            }
        }

        if (latest.isEmpty()) {
            return ResponseEntity.ok(unavailableResponse("No air-quality data available. Open-Meteo API may be unreachable."));
        }

        AirQualityReading r = latest.get();
        boolean stale = r.getRecordedAt().isBefore(LocalDateTime.now().minusMinutes(STALE_MINUTES));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", stale ? "stale" : "current");
        body.put("location", r.getLocationName());
        body.put("latitude",  r.getLatitude());
        body.put("longitude", r.getLongitude());
        body.put("aqi",       r.getAqi());
        body.put("pm25",      r.getPm25());
        body.put("pm10",      r.getPm10());
        body.put("category",  aqiCategory(r.getAqi()));
        body.put("source",    r.getSource());
        body.put("recordedAt", r.getRecordedAt() != null ? r.getRecordedAt().format(ISO) : null);
        body.put("updatedAt",  r.getCreatedAt()  != null ? r.getCreatedAt().format(ISO)  : null);
        body.put("stale",     stale);
        return ResponseEntity.ok(body);
    }

    // ── /refresh ─────────────────────────────────────────────────────────────

    @GetMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refresh() {
        Optional<AirQualityReading> fresh = openMeteoService.fetchAndSave();
        if (fresh.isEmpty()) {
            return ResponseEntity.ok(unavailableResponse("Failed to fetch data from Open-Meteo. Check network or API availability."));
        }
        AirQualityReading r = fresh.get();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status",    "refreshed");
        body.put("location",  r.getLocationName());
        body.put("aqi",       r.getAqi());
        body.put("pm25",      r.getPm25());
        body.put("pm10",      r.getPm10());
        body.put("category",  aqiCategory(r.getAqi()));
        body.put("source",    r.getSource());
        body.put("recordedAt", r.getRecordedAt() != null ? r.getRecordedAt().format(ISO) : null);
        body.put("savedId",   r.getId());
        return ResponseEntity.ok(body);
    }

    // ── /history ─────────────────────────────────────────────────────────────

    @GetMapping("/history")
    public ResponseEntity<Map<String, Object>> getHistory() {
        List<AirQualityReading> rows = repository.findTop48ByOrderByRecordedAtDesc();
        List<Map<String, Object>> list = new ArrayList<>();
        for (AirQualityReading r : rows) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id",         r.getId());
            entry.put("location",   r.getLocationName());
            entry.put("aqi",        r.getAqi());
            entry.put("pm25",       r.getPm25());
            entry.put("pm10",       r.getPm10());
            entry.put("category",   aqiCategory(r.getAqi()));
            entry.put("source",     r.getSource());
            entry.put("recordedAt", r.getRecordedAt() != null ? r.getRecordedAt().format(ISO) : null);
            list.add(entry);
        }
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("count",   list.size());
        body.put("readings", list);
        return ResponseEntity.ok(body);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String aqiCategory(Integer aqi) {
        if (aqi == null)   return "Unknown";
        if (aqi <= 50)     return "Good";
        if (aqi <= 100)    return "Moderate";
        if (aqi <= 150)    return "Unhealthy for Sensitive Groups";
        if (aqi <= 200)    return "Unhealthy";
        if (aqi <= 300)    return "Very Unhealthy";
        return "Hazardous";
    }

    private Map<String, Object> unavailableResponse(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status",   "unavailable");
        body.put("message",  message);
        body.put("aqi",      null);
        body.put("pm25",     null);
        body.put("pm10",     null);
        body.put("category", "Unknown");
        body.put("stale",    true);
        return body;
    }
}
