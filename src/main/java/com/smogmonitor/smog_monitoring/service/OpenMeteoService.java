package com.smogmonitor.smog_monitoring.service;

import com.smogmonitor.smog_monitoring.entity.AirQualityReading;
import com.smogmonitor.smog_monitoring.repository.AirQualityReadingRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Fetches current air-quality data from the Open-Meteo Air Quality API
 * and persists each reading to the database.
 *
 * API documentation: https://open-meteo.com/en/docs/air-quality-api
 */
@Service
public class OpenMeteoService {

    private static final Logger log = LoggerFactory.getLogger(OpenMeteoService.class);

    private static final String BASE_URL =
            "https://air-quality-api.open-meteo.com/v1/air-quality";

    private static final String SOURCE = "Open-Meteo";

    @Value("${openmeteo.location.name:Lahore}")
    private String locationName;

    @Value("${openmeteo.location.latitude:31.5497}")
    private double latitude;

    @Value("${openmeteo.location.longitude:74.3436}")
    private double longitude;

    private final RestClient restClient;
    private final AirQualityReadingRepository repository;

    public OpenMeteoService(AirQualityReadingRepository repository) {
        this.repository = repository;
        this.restClient = RestClient.create();
    }

    /**
     * Fetches the current reading from Open-Meteo, saves it to the DB and
     * returns it.  Returns an empty Optional if the API call fails or the
     * response contains no usable data.
     */
    @SuppressWarnings("unchecked")
    public Optional<AirQualityReading> fetchAndSave() {
        try {
            String url = BASE_URL
                    + "?latitude=" + latitude
                    + "&longitude=" + longitude
                    + "&hourly=us_aqi,pm2_5,pm10"
                    + "&timezone=auto"
                    + "&forecast_days=1";

            Map<String, Object> body = restClient.get()
                    .uri(url)
                    .retrieve()
                    .body(Map.class);

            if (body == null || !body.containsKey("hourly")) {
                log.warn("Open-Meteo returned no hourly data");
                return Optional.empty();
            }

            Map<String, Object> hourly = (Map<String, Object>) body.get("hourly");
            List<String> times   = (List<String>) hourly.get("time");
            List<Number> aqiList  = (List<Number>) hourly.get("us_aqi");
            List<Number> pm25List = (List<Number>) hourly.get("pm2_5");
            List<Number> pm10List = (List<Number>) hourly.get("pm10");

            if (times == null || times.isEmpty()) {
                log.warn("Open-Meteo hourly time list is empty");
                return Optional.empty();
            }

            // Find the most recent non-null AQI slot
            int bestIdx = -1;
            for (int i = times.size() - 1; i >= 0; i--) {
                if (aqiList != null && i < aqiList.size() && aqiList.get(i) != null) {
                    bestIdx = i;
                    break;
                }
            }

            if (bestIdx < 0) {
                log.warn("Open-Meteo returned no non-null AQI values");
                return Optional.empty();
            }

            LocalDateTime recordedAt = LocalDateTime.parse(
                    times.get(bestIdx),
                    DateTimeFormatter.ISO_LOCAL_DATE_TIME);

            Integer aqi  = aqiList.get(bestIdx)  != null ? aqiList.get(bestIdx).intValue()   : null;
            Double  pm25 = (pm25List != null && bestIdx < pm25List.size() && pm25List.get(bestIdx) != null)
                           ? pm25List.get(bestIdx).doubleValue() : null;
            Double  pm10 = (pm10List != null && bestIdx < pm10List.size() && pm10List.get(bestIdx) != null)
                           ? pm10List.get(bestIdx).doubleValue() : null;

            AirQualityReading reading = new AirQualityReading(
                    locationName, latitude, longitude, aqi, pm25, pm10, recordedAt, SOURCE);

            AirQualityReading saved = repository.save(reading);
            log.info("Saved reading id={} location={} aqi={} pm25={} pm10={} at {}",
                    saved.getId(), saved.getLocationName(),
                    saved.getAqi(), saved.getPm25(), saved.getPm10(),
                    saved.getRecordedAt());
            return Optional.of(saved);

        } catch (Exception ex) {
            log.error("Failed to fetch data from Open-Meteo: {}", ex.getMessage(), ex);
            return Optional.empty();
        }
    }
}
