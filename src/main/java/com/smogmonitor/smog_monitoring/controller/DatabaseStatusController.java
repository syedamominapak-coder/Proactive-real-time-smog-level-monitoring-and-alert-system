package com.smogmonitor.smog_monitoring.controller;

import com.smogmonitor.smog_monitoring.repository.AirQualityReadingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/database")
public class DatabaseStatusController {

    private final DataSource dataSource;
    private final AirQualityReadingRepository readingRepository;

    public DatabaseStatusController(DataSource dataSource,
                                    AirQualityReadingRepository readingRepository) {
        this.dataSource = dataSource;
        this.readingRepository = readingRepository;
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getDatabaseStatus() {
        Map<String, Object> response = new LinkedHashMap<>();
        try (Connection connection = dataSource.getConnection()) {
            DatabaseMetaData meta = connection.getMetaData();
            response.put("status",          "UP");
            response.put("connected",        true);
            response.put("database",         meta.getDatabaseProductName());
            response.put("databaseVersion",  meta.getDatabaseProductVersion());
            response.put("databaseName",     connection.getCatalog());
            response.put("readingsCount",    readingRepository.count());
            response.put("message",          "smog_db connection OK");
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            response.put("status",    "DOWN");
            response.put("connected", false);
            response.put("error",     ex.getMessage());
            response.put("hint",      "Ensure DB_PASSWORD env var is set and smog_db exists in PostgreSQL.");
            return ResponseEntity.ok(response);
        }
    }
}
