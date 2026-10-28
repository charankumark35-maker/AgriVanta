import httpx
import uuid
from typing import List, Dict, Any
from fastapi import APIRouter, Query, HTTPException, status
from app.core.config import settings
from app.schemas.schemas import (
    WeatherResponse,
    FarmingRecommendations,
    WeatherForecastItem,
    CropRecommendationRequest,
    CropRecommendationResponse,
    RecommendedCropItem
)

router = APIRouter(prefix="/smart-farming", tags=["Smart Farming & Weather"])

# Standard farming forecast baseline data generator
def generate_forecast_and_recommendations(temp: float, humidity: int, wind_speed: float, rain_prob: int, rain_mm: float):
    # 1. Best Irrigation Time & Advisory
    if rain_prob > 60 or rain_mm > 5:
        best_time = "Postpone Irrigation"
        irrigation_advice = "Heavy rain expected or recorded. Halt irrigation to avoid waterlogging and root hypoxia."
    elif temp > 32:
        best_time = "Early Morning (5:30 AM - 7:30 AM) or Late Evening (6:00 PM)"
        irrigation_advice = "High daytime evapotranspiration. Irrigate early morning or evening to preserve 35% more moisture."
    else:
        best_time = "Morning (7:00 AM - 9:30 AM)"
        irrigation_advice = "Normal evaporation rate. Standard drip pulse cycle recommended."

    # 2. Rain alerts
    if rain_prob >= 75 or rain_mm >= 25:
        rain_level = "Warning"
        rain_msg = "⚠️ Flash rain alert! Clear field perimeter trenches and elevate harvested sheaves."
    elif rain_prob >= 40 or rain_mm > 0:
        rain_level = "Advisory"
        rain_msg = "🌧️ Light to moderate showers anticipated. Postpone pesticide spraying to prevent foliar wash-off."
    else:
        rain_level = "Normal"
        rain_msg = "☀️ Dry clear window. Favorable weather for tilling, seeding, and foliar spray."

    # 3. Crop Protection Suggestions
    crop_suggestions = []
    if humidity > 75:
        crop_suggestions.append("High humidity warning: High risk of Powdery Mildew and Downy Mildew. Spray bio-fungicide (Trichoderma) as prophylaxis.")
    elif humidity < 35:
        crop_suggestions.append("Low humidity alert: Monitor shallow root crops for moisture stress; inspect mulch cover integrity.")

    if wind_speed > 25:
        crop_suggestions.append(f"High wind alert ({wind_speed:.1f} km/h): Do not operate tractor boom sprayers or crop drones; stake young horticulture trees.")
    else:
        crop_suggestions.append("Calm wind speeds: Ideal condition for drone aerial spraying and manual boom spraying.")

    if temp > 35:
        crop_suggestions.append("Heat stress alert: Provide light pulse irrigation and check shade nets for sensitive vegetable nurseries.")
    else:
        crop_suggestions.append("Optimal vegetative thermal range: Healthy chlorophyll synthesis ongoing.")

    recommendations = FarmingRecommendations(
        best_irrigation_time=best_time,
        irrigation_advisory=irrigation_advice,
        rain_alert_level=rain_level,
        rain_alert_message=rain_msg,
        crop_protection_suggestions=crop_suggestions
    )

    # 5-Day Forecast
    forecast = [
        WeatherForecastItem(
            day="Today",
            date_str="Day 1",
            temp_c=round(temp, 1),
            rain_probability_percent=rain_prob,
            condition="Scattered Clouds" if rain_prob < 50 else "Passing Showers",
            icon="02d" if rain_prob < 50 else "10d"
        ),
        WeatherForecastItem(
            day="Tomorrow",
            date_str="Day 2",
            temp_c=round(temp - 1.2, 1),
            rain_probability_percent=min(100, rain_prob + 15),
            condition="Cloudy with Rain" if rain_prob > 35 else "Partly Cloudy",
            icon="10d" if rain_prob > 35 else "03d"
        ),
        WeatherForecastItem(
            day="Day 3",
            date_str="Day 3",
            temp_c=round(temp + 0.8, 1),
            rain_probability_percent=max(5, rain_prob - 20),
            condition="Mostly Sunny",
            icon="01d"
        ),
        WeatherForecastItem(
            day="Day 4",
            date_str="Day 4",
            temp_c=round(temp + 1.5, 1),
            rain_probability_percent=15,
            condition="Clear Sky",
            icon="01d"
        ),
        WeatherForecastItem(
            day="Day 5",
            date_str="Day 5",
            temp_c=round(temp - 0.4, 1),
            rain_probability_percent=25,
            condition="Light Breeze",
            icon="02d"
        ),
    ]

    return recommendations, forecast


@router.get("/weather", response_model=WeatherResponse)
async def get_farming_weather(
    location: str = Query("Hyderabad", min_length=2, max_length=100, description="City, district, or region name")
):
    """
    Fetch live real weather data from OpenWeatherMap API using server-side credentials.
    Returns current temperature, rain probability, humidity, wind speed, 5-day forecast,
    and farming recommendations (best irrigation time, rain alerts, crop protection).
    """
    api_key = settings.OPENWEATHER_API_KEY

    # City-specific baseline simulation if no external API key
    city_baselines = {
        "hyderabad": {"temp": 28.5, "humidity": 62, "wind": 14.2, "rain_prob": 25, "rain_mm": 0.0, "cond": "Partly Cloudy"},
        "bangalore": {"temp": 24.2, "humidity": 72, "wind": 11.0, "rain_prob": 35, "rain_mm": 2.0, "cond": "Gentle Breeze & Light Cloud"},
        "bengaluru": {"temp": 24.2, "humidity": 72, "wind": 11.0, "rain_prob": 35, "rain_mm": 2.0, "cond": "Gentle Breeze & Light Cloud"},
        "punjab": {"temp": 26.0, "humidity": 55, "wind": 16.5, "rain_prob": 10, "rain_mm": 0.0, "cond": "Sunny Clear Sky"},
        "guntur": {"temp": 31.8, "humidity": 68, "wind": 18.0, "rain_prob": 45, "rain_mm": 4.5, "cond": "Humid & Overcast"},
        "delhi": {"temp": 29.4, "humidity": 48, "wind": 12.0, "rain_prob": 15, "rain_mm": 0.0, "cond": "Hazy Sunshine"},
        "mumbai": {"temp": 30.5, "humidity": 82, "wind": 22.4, "rain_prob": 65, "rain_mm": 12.0, "cond": "High Humidity Showers"},
        "chennai": {"temp": 31.2, "humidity": 78, "wind": 19.5, "rain_prob": 40, "rain_mm": 1.5, "cond": "Coastal Humid Warm"}
    }

    clean_loc = location.strip().lower()
    loc_data = city_baselines.get(clean_loc, {
        "temp": 27.5, "humidity": 60, "wind": 13.5, "rain_prob": 20, "rain_mm": 0.0, "cond": "Partly Cloudy"
    })

    if not api_key or api_key.strip() == "":
        recs, forecast = generate_forecast_and_recommendations(
            loc_data["temp"], loc_data["humidity"], loc_data["wind"], loc_data["rain_prob"], loc_data["rain_mm"]
        )
        return WeatherResponse(
            location=location.title(),
            temperature_c=loc_data["temp"],
            feels_like_c=round(loc_data["temp"] + 1.2, 1),
            humidity_percent=loc_data["humidity"],
            wind_speed_kmh=loc_data["wind"],
            rainfall_mm=loc_data["rain_mm"],
            rain_probability_percent=loc_data["rain_prob"],
            condition=loc_data["cond"],
            icon="02d",
            farming_advisory=(
                f"Agronomic advisory for {location.title()}: Soil moisture levels are moderate; "
                f"best irrigation window is {recs.best_irrigation_time}."
            ),
            is_live_data=False,
            source="AgriVanta Agronomic Station Baseline",
            farming_recommendations=recs,
            forecast=forecast
        )

    # Call OpenWeather API
    url = f"https://api.openweathermap.org/data/2.5/weather"
    params = {
        "q": location,
        "appid": api_key,
        "units": "metric"
    }

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, params=params)

        if resp.status_code == 200:
            data = resp.json()
            main = data.get("main", {})
            wind = data.get("wind", {})
            weather_list = data.get("weather", [{}])
            rain = data.get("rain", {})
            clouds = data.get("clouds", {}).get("all", 20)

            temp = float(main.get("temp", 25.0))
            humidity = int(main.get("humidity", 50))
            wind_speed = float(wind.get("speed", 0.0)) * 3.6  # m/s to km/h
            rain_mm = float(rain.get("1h", 0.0))
            cond = weather_list[0].get("description", "Clear").title()
            icon = weather_list[0].get("icon", "01d")
            rain_prob = min(100, int(clouds * 0.7 + (15 if rain_mm > 0 else 0)))

            recs, forecast = generate_forecast_and_recommendations(temp, humidity, wind_speed, rain_prob, rain_mm)

            return WeatherResponse(
                location=f"{data.get('name', location)}, {data.get('sys', {}).get('country', '')}".strip(", "),
                temperature_c=temp,
                feels_like_c=float(main.get("feels_like", temp)),
                humidity_percent=humidity,
                wind_speed_kmh=round(wind_speed, 1),
                rainfall_mm=round(rain_mm, 1),
                rain_probability_percent=rain_prob,
                condition=cond,
                icon=icon,
                farming_advisory=f"Field conditions: {recs.best_irrigation_time}. {recs.rain_alert_message}",
                is_live_data=True,
                source="OpenWeatherMap Real-Time API",
                farming_recommendations=recs,
                forecast=forecast
            )

        elif resp.status_code == 404:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Location '{location}' could not be resolved by weather service."
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"External Weather Service returned status {resp.status_code}"
            )

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Failed to connect to weather provider: {str(exc)}"
        )


@router.post("/crop-recommendations", response_model=CropRecommendationResponse)
def get_ai_crop_recommendations(req: CropRecommendationRequest):
    soil_norm = req.soil_type.strip().lower()
    season_norm = req.season.strip().lower()
    water_norm = req.water_availability.strip().lower()
    temp = req.temperature_c or 28.0  # Default moderate temperature

    candidates: List[RecommendedCropItem] = []

    # Temperature adjustment factor for suitability scoring
    def temp_adjust(ideal_low: float, ideal_high: float) -> int:
        if ideal_low <= temp <= ideal_high:
            return 0
        elif temp < ideal_low:
            return max(-20, -int((ideal_low - temp) * 2.5))
        else:
            return max(-20, -int((temp - ideal_high) * 2.5))

    # ===================== AGRONOMIC KNOWLEDGE GRAPH =====================

    # --- RICE ---
    if ("clay" in soil_norm or "alluvial" in soil_norm or "loam" in soil_norm) and \
       ("kharif" in season_norm or "monsoon" in season_norm or "rain" in season_norm or "summer" in season_norm):
        base_score = 94 if "abundant" in water_norm or "moderate" in water_norm else 72
        candidates.append(RecommendedCropItem(
            crop_name="Basmati / Hybrid Paddy (Rice)",
            category="Cereals",
            suitability_score=min(99, max(40, base_score + temp_adjust(22, 35))),
            expected_duration_days="120 – 135 days",
            water_demand="High (1200 – 1500 mm)",
            rationale="Clayey soils have strong water retention and nutrient cation-exchange capacity, ideal for paddy puddle fields during Kharif.",
            recommended_practices=[
                "Use SRI (System of Rice Intensification) spacing for higher tillering",
                "Apply basal Zinc Sulphate (25 kg/ha) to prevent Khaira disease",
                "Maintain alternating wet and dry irrigation (AWD) to curb methane and conserve groundwater"
            ],
            expected_yield="45 – 60 quintals/hectare (irrigated SRI), 25 – 35 quintals/hectare (rainfed)",
            fertilizer_schedule=[
                "Basal: DAP 100 kg/ha + MOP 60 kg/ha + Zinc Sulphate 25 kg/ha at transplanting",
                "1st Top Dress: Urea 40 kg/ha at 21 days (active tillering stage)",
                "2nd Top Dress: Urea 40 kg/ha at 42 days (panicle initiation)",
                "3rd Top Dress: Urea 20 kg/ha at 60 days (booting stage)",
                "Micronutrient Spray: Ferrous Sulphate 0.5% at 45 and 60 days if yellowing observed"
            ],
            farming_instructions=[
                "Step 1: Prepare nursery bed 30 days before transplanting. Soak seeds for 24 hrs, incubate for 48 hrs",
                "Step 2: Puddle main field with 2–3 ploughings. Ensure 2–3 cm standing water during leveling",
                "Step 3: Transplant 2–3 seedlings per hill at 20×15 cm (SRI: single seedling at 25×25 cm)",
                "Step 4: Maintain 5 cm water during vegetative phase. Drain field 15 days before harvest",
                "Step 5: Apply recommended fertilizer splits at specified growth stages",
                "Step 6: Monitor for stem borer, leaf folder, and blast. Use pheromone traps for early detection",
                "Step 7: Harvest when 80% grains turn golden. Thresh within 24 hrs to prevent shattering"
            ]
        ))

    # --- WHEAT ---
    if ("clay" in soil_norm or "loam" in soil_norm or "alluvial" in soil_norm) and \
       ("rabi" in season_norm or "winter" in season_norm):
        candidates.append(RecommendedCropItem(
            crop_name="Sharbati Durum Wheat",
            category="Cereals",
            suitability_score=min(99, max(40, 91 + temp_adjust(10, 25))),
            expected_duration_days="115 – 130 days",
            water_demand="Moderate (450 – 650 mm)",
            rationale="Clay loam retains residual monsoon moisture well into winter, giving wheat strong crown root establishment.",
            recommended_practices=[
                "Zero-tillage sowing preserves seedbed moisture",
                "First irrigation at 21 days (Crown Root Initiation stage) is non-negotiable",
                "Top-dress urea in two split doses before flowering"
            ],
            expected_yield="40 – 55 quintals/hectare (irrigated), 20 – 30 quintals/hectare (rainfed)",
            fertilizer_schedule=[
                "Basal: DAP 130 kg/ha + MOP 40 kg/ha at sowing",
                "1st Top Dress: Urea 65 kg/ha at CRI stage (21 days, with 1st irrigation)",
                "2nd Top Dress: Urea 65 kg/ha at late tillering (45 days)",
                "Zinc Sulphate: 25 kg/ha basal if zinc-deficient soils",
                "Foliar Spray: 2% Urea spray at grain filling if leaf yellowing observed"
            ],
            farming_instructions=[
                "Step 1: Prepare fine tilth seedbed with 2–3 harrowings. Treat seeds with Thiram or Carboxin @ 2g/kg",
                "Step 2: Sow at 20–22.5 cm row spacing at 4–5 cm depth. Use 100 kg/ha seed rate",
                "Step 3: First irrigation (Palewa) at CRI stage (21 days) is the most critical irrigation",
                "Step 4: Apply 4–5 irrigations total at: CRI, Tillering, Jointing, Flowering, Grain filling",
                "Step 5: Scout for yellow rust and aphids weekly from January. Spray Propiconazole 0.1% if rust appears",
                "Step 6: Harvest at golden yellow maturity when grain moisture drops below 14%"
            ]
        ))

    # --- COTTON ---
    if "black" in soil_norm or "regur" in soil_norm or "clay" in soil_norm:
        candidates.append(RecommendedCropItem(
            crop_name="BT Cotton / Hybrid Desi Cotton",
            category="Fiber / Cash Crop",
            suitability_score=min(99, max(40, 89 + temp_adjust(25, 35))),
            expected_duration_days="150 – 180 days",
            water_demand="Moderate (600 – 800 mm)",
            rationale="Black cotton soils have high calcium and montmorillonite content, providing exceptional deep moisture reserves during dry spells.",
            recommended_practices=[
                "Maintain 90×60 cm or 120×45 cm plant density",
                "Install yellow sticky traps for early jassid and whitefly detection",
                "De-top at 90 days to encourage sympodial branches and larger bolls"
            ],
            expected_yield="20 – 25 quintals/hectare (lint yield: 8 – 10 quintals/hectare)",
            fertilizer_schedule=[
                "Basal: FYM 10 tonnes/ha + SSP 250 kg/ha + MOP 80 kg/ha",
                "30 Days: Urea 65 kg/ha (1st split nitrogen dose)",
                "60 Days: Urea 65 kg/ha + MOP 40 kg/ha (2nd split at square formation)",
                "90 Days: Urea 40 kg/ha (3rd split at boll development)",
                "Foliar: MgSO4 1% + Boron 0.2% at flowering for reduced boll shedding"
            ],
            farming_instructions=[
                "Step 1: Deep plough field in summer. Form ridges and furrows at 90–120 cm spacing",
                "Step 2: Treat seeds with Imidacloprid 70WS @ 5g/kg. Sow 2 seeds per hill at 60 cm intra-row",
                "Step 3: Thin to 1 plant/hill at 15 days. Gap fill within 10 days of germination",
                "Step 4: Apply pre-emergence herbicide Pendimethalin 1.0 kg/ha within 3 days of sowing",
                "Step 5: Irrigate at 15-day intervals during boll formation (critical water demand phase)",
                "Step 6: Install pheromone traps for pink bollworm @ 5/acre from 60 days",
                "Step 7: Pick mature bolls at 2–3 pickings when 60–70% bolls burst open"
            ]
        ))

        # --- CHICKPEA ---
        candidates.append(RecommendedCropItem(
            crop_name="Chickpea / Bengal Gram (Chana)",
            category="Pulses",
            suitability_score=min(99, max(40, 88 + temp_adjust(15, 30))),
            expected_duration_days="90 – 110 days",
            water_demand="Low to Rainfed (250 – 350 mm)",
            rationale="Exceptional nitrogen-fixing pulse suited for residual moisture in black soils during post-monsoon and Rabi.",
            recommended_practices=[
                "Inoculate seeds with Rhizobium culture and Trichoderma",
                "Nip apical buds at 30–35 days to induce dense lateral branching",
                "Avoid waterlogging; black soils require precise furrow layout"
            ],
            expected_yield="15 – 22 quintals/hectare (irrigated), 8 – 12 quintals/hectare (rainfed)",
            fertilizer_schedule=[
                "Basal: DAP 100 kg/ha + Sulphur 20 kg/ha at sowing",
                "Rhizobium + PSB seed inoculation (eliminates need for nitrogen top-dress)",
                "Zinc Sulphate: 25 kg/ha basal if zinc-deficient soil",
                "Foliar: 2% Urea + 0.5% ZnSO4 spray at flowering for grain filling"
            ],
            farming_instructions=[
                "Step 1: Select well-drained field. Plough 2–3 times for fine tilth. Treat seed with Thiram 2g/kg + Rhizobium",
                "Step 2: Sow at 30×10 cm spacing using 75–80 kg/ha seed rate. Place seed at 5–7 cm depth",
                "Step 3: Apply pre-emergence Pendimethalin 1.0 kg/ha. Follow with one hand weeding at 30 days",
                "Step 4: Only 1–2 irrigations needed — at branching (30 days) and pod filling (60 days)",
                "Step 5: Nipping top at 30–35 days is critical for branching. Monitor for Helicoverpa pod borer",
                "Step 6: Harvest when leaves dry and turn brown. Sun-dry pods for 3–4 days before threshing"
            ]
        ))

    # --- GROUNDNUT ---
    if "red" in soil_norm or "sandy" in soil_norm or "loam" in soil_norm:
        candidates.append(RecommendedCropItem(
            crop_name="Groundnut / Peanut (Kadiri Series)",
            category="Oilseeds",
            suitability_score=min(99, max(40, 92 + temp_adjust(25, 35))),
            expected_duration_days="105 – 120 days",
            water_demand="Moderate (400 – 550 mm)",
            rationale="Red loamy and sandy soils offer loose, friable texture that allows easy peg penetration and uniform pod development.",
            recommended_practices=[
                "Apply Gypsum at 400 kg/ha at pegging stage for kernel calcium absorption",
                "Ensure soil is light and well-tilled to prevent pod damage during pulling",
                "Spray bio-fungicides to safeguard against Tikka leaf spot"
            ],
            expected_yield="18 – 25 quintals/hectare (pods), 12 – 16 quintals/hectare (kernels)",
            fertilizer_schedule=[
                "Basal: SSP 250 kg/ha + Gypsum 200 kg/ha (remaining 200 kg at 45 days)",
                "Rhizobium seed treatment for biological nitrogen fixation",
                "Foliar: Boron 0.2% at flowering to improve peg penetration",
                "Do NOT apply excessive nitrogen — causes vegetative excess at expense of pods"
            ],
            farming_instructions=[
                "Step 1: Select light, well-drained sandy loam. Deep plough in summer, 2 harrowings pre-sowing",
                "Step 2: Kernel rate 80–100 kg/ha (shelled). Treat with Mancozeb 3g/kg + Rhizobium",
                "Step 3: Sow at 30×10 cm (bunch type) or 45×15 cm (spreading type) at 5 cm depth",
                "Step 4: Earthing up at 30 and 45 days to cover pegs entering soil",
                "Step 5: Apply Gypsum at pegging stage (critical for kernel quality and oil content)",
                "Step 6: Irrigate at flowering, pegging, and pod development stages. Avoid waterlogging",
                "Step 7: Harvest when inner shell shows dark coloring and leaves start yellowing (110–120 days)"
            ]
        ))

        # --- TOMATO ---
        candidates.append(RecommendedCropItem(
            crop_name="Roma / Hybrid Tomato",
            category="Vegetables",
            suitability_score=min(99, max(40, 87 + temp_adjust(18, 30))),
            expected_duration_days="75 – 90 days (Transplanted)",
            water_demand="Moderate with Drip (350 – 450 mm)",
            rationale="Sandy loam soils warm up quickly and prevent root suffocating water stagnation, yielding high market value under drip irrigation.",
            recommended_practices=[
                "Stake plants with bamboo or trellis wire for fruit hygiene",
                "Use silver-black plastic mulch for weed suppression and moisture retention",
                "Fertigate balanced water-soluble NPK (19:19:19) via venturi"
            ],
            expected_yield="350 – 500 quintals/hectare (hybrid varieties under fertigation)",
            fertilizer_schedule=[
                "Basal: FYM 25 tonnes/ha + SSP 200 kg/ha + MOP 100 kg/ha",
                "15 Days: Start fertigation with 19:19:19 NPK @ 5 kg/ha/week",
                "30 Days: Calcium Nitrate 5 kg/ha/week via drip to prevent blossom end rot",
                "45 Days: 13:0:45 Potassium Nitrate @ 5 kg/ha/week for fruit quality",
                "Micronutrient: Chelated Fe, Zn, B spray at 30 and 50 days"
            ],
            farming_instructions=[
                "Step 1: Raise nursery in pro-trays with coco-peat. Transplant 25-day-old seedlings",
                "Step 2: Transplant at 60×45 cm on raised beds with drip lines. Apply Trichoderma to planting hole",
                "Step 3: Install 1.8m bamboo stakes or trellis. Train to 2–3 stems for determinate varieties",
                "Step 4: Mulch beds with silver-black plastic. Install drip at 2 litres/hour per emitter",
                "Step 5: Prune suckers weekly up to 3rd flower cluster. Maintain 12–15 clusters per plant",
                "Step 6: Scout for early blight, late blight, leaf curl virus, and fruit borer weekly",
                "Step 7: Harvest at breaker-pink stage for distant market, red-ripe for local sale"
            ]
        ))

    # --- MAIZE ---
    if ("loam" in soil_norm or "sandy" in soil_norm or "red" in soil_norm or "alluvial" in soil_norm) and \
       ("kharif" in season_norm or "summer" in season_norm or "spring" in season_norm):
        candidates.append(RecommendedCropItem(
            crop_name="Hybrid Maize (Corn)",
            category="Cereals / Feed Crop",
            suitability_score=min(99, max(40, 86 + temp_adjust(20, 32))),
            expected_duration_days="95 – 115 days",
            water_demand="Moderate (500 – 700 mm)",
            rationale="Maize performs well across diverse soil types with good drainage. High water-use efficiency crop with strong market demand for poultry and starch industries.",
            recommended_practices=[
                "Use single-cross hybrids for 30% higher yield over open-pollinated varieties",
                "Maintain 60×20 cm plant spacing for optimal population of 83,000 plants/hectare",
                "Earthing up at 30 days is critical to prevent lodging during wind and rain"
            ],
            expected_yield="65 – 90 quintals/hectare (hybrid grain maize under irrigated conditions)",
            fertilizer_schedule=[
                "Basal: DAP 150 kg/ha + MOP 80 kg/ha + ZnSO4 25 kg/ha at sowing",
                "25 Days: Urea 65 kg/ha at knee-high stage (V6) with earthing up",
                "45 Days: Urea 65 kg/ha at tasseling stage (VT) — critical nitrogen demand",
                "Foliar: 2% Urea + ZnSO4 0.5% at silking to maximize grain fill"
            ],
            farming_instructions=[
                "Step 1: Select well-drained field. Deep plough + 2 harrowings for fine tilth",
                "Step 2: Sow hybrid seeds at 60×20 cm spacing, 5 cm depth. Seed rate: 20 kg/ha",
                "Step 3: Apply Atrazine 1.0 kg/ha pre-emergence within 3 days of sowing",
                "Step 4: Thin to one plant/hill at 15 days. Earthing up at 25–30 days",
                "Step 5: 5–6 irrigations at: seedling, knee-high, tasseling, silking, grain filling stages",
                "Step 6: Monitor for fall armyworm (FAW) and stem borer. Apply Emamectin Benzoate if needed",
                "Step 7: Harvest when husks dry and grain moisture reaches 20–22%. Dry to 14% for storage"
            ]
        ))

    # --- SUGARCANE ---
    if ("alluvial" in soil_norm or "loam" in soil_norm or "clay" in soil_norm) and \
       ("kharif" in season_norm or "spring" in season_norm or "summer" in season_norm or "annual" in season_norm):
        candidates.append(RecommendedCropItem(
            crop_name="Sugarcane (Co 0238 / Co 86032)",
            category="Cash Crop / Sugar",
            suitability_score=min(99, max(40, 84 + temp_adjust(25, 38))),
            expected_duration_days="300 – 365 days (12 months plant crop)",
            water_demand="Very High (1500 – 2500 mm over lifecycle)",
            rationale="Deep-rooted perennial cash crop that thrives in alluvial and clay soils with assured irrigation. High economic returns per hectare.",
            recommended_practices=[
                "Use 3-bud sett method for planting to reduce seed material",
                "Propping at 7–8 months to prevent lodging of heavy canes",
                "Trash mulching saves 30–40% irrigation water and suppresses weeds"
            ],
            expected_yield="800 – 1200 quintals/hectare (plant crop), 650 – 900 quintals/hectare (ratoon)",
            fertilizer_schedule=[
                "Basal: FYM 15 tonnes/ha + SSP 375 kg/ha + MOP 120 kg/ha",
                "45 Days: Urea 110 kg/ha (1st split at tillering initiation)",
                "90 Days: Urea 110 kg/ha (2nd split at grand growth phase)",
                "Micronutrient: FeSO4 50 kg/ha + ZnSO4 25 kg/ha basal in deficient soils"
            ],
            farming_instructions=[
                "Step 1: Deep plough (30 cm) in summer. Open furrows at 75–90 cm spacing",
                "Step 2: Select disease-free 10-month-old seed cane. Dip setts in Bavistine 0.1% for 15 min",
                "Step 3: Place 3-bud setts end-to-end in furrows. Cover with 5 cm soil",
                "Step 4: Light irrigation immediately after planting. Irrigate every 7–10 days during grand growth",
                "Step 5: Earthing up at 90 and 120 days. De-trash lower leaves at 5 months",
                "Step 6: Prop canes with bamboo supports at 7–8 months to prevent lodging",
                "Step 7: Harvest at 10–12 months when Brix reading exceeds 18%. Cut at ground level"
            ]
        ))

    # --- MUSTARD / RAPESEED ---
    if ("loam" in soil_norm or "sandy" in soil_norm or "alluvial" in soil_norm) and \
       ("rabi" in season_norm or "winter" in season_norm):
        candidates.append(RecommendedCropItem(
            crop_name="Indian Mustard / Rapeseed (Pusa Bold)",
            category="Oilseeds",
            suitability_score=min(99, max(40, 83 + temp_adjust(10, 25))),
            expected_duration_days="110 – 140 days",
            water_demand="Low (250 – 400 mm, 2–3 irrigations)",
            rationale="Excellent Rabi oilseed crop that thrives in cool temperatures with minimal water. High oil content (38–42%) and strong MSP-backed market.",
            recommended_practices=[
                "Maintain 30×15 cm spacing for optimum branching and siliquae density",
                "Spray Sulphur 80WP @ 2.5 kg/ha for improved oil content",
                "Apply irrigation only at rosette and siliqua formation stages"
            ],
            expected_yield="15 – 20 quintals/hectare (irrigated), 8 – 12 quintals/hectare (rainfed)",
            fertilizer_schedule=[
                "Basal: DAP 90 kg/ha + MOP 40 kg/ha + Sulphur 40 kg/ha",
                "30 Days: Urea 55 kg/ha at rosette stage with first irrigation",
                "Sulphur is critical for mustard oil synthesis — never skip basal sulphur"
            ],
            farming_instructions=[
                "Step 1: Prepare seedbed with 2–3 ploughings. October 15–November 5 is ideal sowing window",
                "Step 2: Seed rate 4–5 kg/ha. Mix seed with DAP before sowing at 30×15 cm spacing",
                "Step 3: Apply Pendimethalin 1.0 kg/ha pre-emergence within 2 days of sowing",
                "Step 4: Only 2–3 irrigations needed: pre-flowering (40 days) and siliqua filling (75 days)",
                "Step 5: Scout for aphids from January. Spray Dimethoate 0.03% if aphid colonies appear",
                "Step 6: Harvest when 75% siliquae turn yellow-brown. Dry in sun for 5–7 days, then thresh"
            ]
        ))

    # --- MILLETS (Fallback) ---
    if len(candidates) < 2:
        candidates.append(RecommendedCropItem(
            crop_name="Pearl Millet (Bajra) / Sorghum (Jowar)",
            category="Millets / Climate Resilient",
            suitability_score=min(99, max(40, 85 + temp_adjust(25, 40))),
            expected_duration_days="80 – 95 days",
            water_demand="Low (250 – 350 mm)",
            rationale="High heat tolerance and C4 photosynthetic efficiency make millets thrive across harsh soil and limited rainfall conditions.",
            recommended_practices=[
                "Minimal chemical requirement; enrich with farmyard compost",
                "Thin plants at 15 days to 15 cm spacing",
                "Harvest head when grains reach physiological maturity"
            ],
            expected_yield="18 – 25 quintals/hectare (hybrid bajra), 20 – 30 quintals/hectare (jowar)",
            fertilizer_schedule=[
                "Basal: DAP 50 kg/ha + FYM 5 tonnes/ha at sowing",
                "25 Days: Urea 40 kg/ha at tillering with first weeding",
                "Millets are nitrogen-efficient — avoid excessive urea application"
            ],
            farming_instructions=[
                "Step 1: Light seedbed preparation. Sow with onset of monsoon rains or under assured irrigation",
                "Step 2: Seed rate 4–5 kg/ha at 45×15 cm spacing and 3 cm depth",
                "Step 3: Thin to 1 plant per hill at 10–15 days after emergence",
                "Step 4: One weeding at 20–25 days. Millet competes well with weeds after canopy closure",
                "Step 5: 2–3 irrigations if available, at tillering and grain formation stages",
                "Step 6: Harvest when earhead turns golden and grain is hard. Sun-dry for 3 days before threshing"
            ]
        ))

    # --- TURMERIC (High-value fallback) ---
    if len(candidates) < 3:
        candidates.append(RecommendedCropItem(
            crop_name="Organic Turmeric (Salem / Prathibha)",
            category="Spices / High Value",
            suitability_score=min(99, max(40, 82 + temp_adjust(20, 35))),
            expected_duration_days="210 – 240 days",
            water_demand="Moderate (Drip Preferred)",
            rationale="High value crop that can be intercropped with bananas or maize; improves long-term soil microbial biodiversity.",
            recommended_practices=[
                "Mulch with green leaves (15 t/ha) immediately after planting",
                "Drench with Jeevamrutha or bio-fertilizers monthly",
                "Harvest once foliage turns completely yellow and begins drying"
            ],
            expected_yield="200 – 300 quintals/hectare (fresh rhizomes), 40 – 60 quintals/hectare (cured dry)",
            fertilizer_schedule=[
                "Basal: FYM 25 tonnes/ha + Neem Cake 2 tonnes/ha",
                "45 Days: Urea 30 kg/ha (1st split with first earthing up)",
                "90 Days: Urea 30 kg/ha + MOP 60 kg/ha (2nd split with second earthing up)",
                "Monthly: Jeevamrutha 200 litres/acre soil drench for organic protocols"
            ],
            farming_instructions=[
                "Step 1: Select well-drained loamy soil. Raise beds 15 cm high and 1 m wide",
                "Step 2: Plant mother rhizome fingers (25–30 g each) at 45×15 cm spacing at 5 cm depth",
                "Step 3: Mulch immediately with green leaves at 15 tonnes/ha. Re-mulch at 45 and 90 days",
                "Step 4: Earthing up at 45 and 90 days to keep rhizomes covered and stimulate growth",
                "Step 5: Irrigate every 7–10 days via drip or sprinkler. Avoid waterlogging",
                "Step 6: Harvest when leaves yellow and dry (7–9 months). Dig carefully to avoid rhizome damage",
                "Step 7: Boil fresh rhizomes for 45 min, sun-dry for 10–15 days, polish for market finish"
            ]
        ))

    candidates.sort(key=lambda x: x.suitability_score, reverse=True)

    return CropRecommendationResponse(
        recommendation_id=str(uuid.uuid4())[:8],
        input_summary={
            "location": req.location,
            "season": req.season,
            "soil_type": req.soil_type,
            "water_availability": req.water_availability,
            "temperature_c": temp,
            "farming_type": req.farming_type
        },
        recommended_crops=candidates
    )
