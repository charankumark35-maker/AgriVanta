from sqlalchemy.orm import Session
from app.models.models import User, UserRole, Crop, Product, ProductCategory, Post, PostCategory
from app.core.security import get_password_hash

def seed_database(db: Session):
    # 1. Admin & Test Farmer Users
    admin_user = db.query(User).filter(User.email == "admin@agrivanta.com").first()
    if not admin_user:
        admin_user = User(
            name="AgriVanta Admin",
            email="admin@agrivanta.com",
            hashed_password=get_password_hash("Admin@12345"),
            phone="+91 98765 43210",
            location="Hyderabad, Telangana",
            role=UserRole.ADMIN,
            is_active=True
        )
        db.add(admin_user)

    farmer_user = db.query(User).filter(User.email == "farmer@agrivanta.com").first()
    if not farmer_user:
        farmer_user = User(
            name="Ramesh Patel",
            email="farmer@agrivanta.com",
            hashed_password=get_password_hash("Farmer@12345"),
            phone="+91 91234 56789",
            location="Guntur, Andhra Pradesh",
            role=UserRole.FARMER,
            is_active=True
        )
        db.add(farmer_user)
    
    db.commit()

    # 2. Crops Data (Verified agronomy)
    crops_count = db.query(Crop).count()
    if crops_count == 0:
        sample_crops = [
            Crop(
                name="Basmati Rice (Pusa 1121)",
                scientific_name="Oryza sativa",
                category="Rice",
                image_url="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
                soil_requirement="Clayey or clay loam with high water retention, pH 5.5 to 7.0",
                water_requirement="High: 1200 - 1500 mm with standing water during vegetative stage",
                growing_season="Kharif (June - November)",
                climate_suitability="Hot and humid climate, 22°C - 32°C",
                farming_tips="Implement System of Rice Intensification (SRI) for 30% water saving. Monitor for stem borer.",
                planting_info="Transplant 21-25 day old seedlings with 20x15 cm spacing.",
                watering_info="Maintain 2-5 cm shallow submergence until dough stage.",
                fertilizer_info="NPK ratio 120:60:40 kg/ha with basal zinc sulphate application.",
                pest_management_info="Pheromone traps for yellow stem borer; avoid excessive nitrogen.",
                harvesting_info="Harvest when 80% grains turn golden yellow and moisture is around 20%."
            ),
            Crop(
                name="Durum Wheat (Sharbati)",
                scientific_name="Triticum durum",
                category="Wheat",
                image_url="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80",
                soil_requirement="Well-drained fertile loamy to clay loam soil, pH 6.0 to 7.5",
                water_requirement="Moderate: 450 - 650 mm (Critical at Crown Root Initiation stage)",
                growing_season="Rabi (November - April)",
                climate_suitability="Cool growing season (15°C - 20°C) with dry warm harvesting weather",
                farming_tips="Sow using zero-tillage seed drill to preserve soil moisture and reduce weeds.",
                planting_info="Sowing depth 4-5 cm with row spacing of 20-22.5 cm.",
                watering_info="4 to 6 irrigations at CRI, tillering, jointing, flowering, and milk stages.",
                fertilizer_info="NPK 120:60:40 kg/ha; apply half nitrogen as basal, half at first irrigation.",
                pest_management_info="Inspect for yellow rust; use bio-fungicide Trichoderma for seed treatment.",
                harvesting_info="Harvest when straw turns yellow-dry and grains feel hard (12% moisture)."
            ),
            Crop(
                name="Roma Tomato",
                scientific_name="Solanum lycopersicum",
                category="Vegetables",
                image_url="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
                soil_requirement="Deep, rich, well-draining sandy loam with high organic matter, pH 6.0 - 6.8",
                water_requirement="Moderate to Regular: Drip irrigation 20-25 mm per week",
                growing_season="Year-round (Autumn & Spring peaks)",
                climate_suitability="Mild warm weather, 20°C - 27°C, sensitive to frost",
                farming_tips="Prune suckers and stake plants to avoid fruit rot and optimize air circulation.",
                planting_info="Raise nursery seedlings for 25 days before field transplanting.",
                watering_info="Consistent moisture is critical; irregular watering causes blossom end rot.",
                fertilizer_info="Rich organic compost + NPK 100:60:60 kg/ha + calcium supplements.",
                pest_management_info="Install yellow sticky cards for whiteflies; neem oil spray for leaf miners.",
                harvesting_info="Harvest at breaker to pink stage for distant shipping, red ripe for local sale."
            ),
            Crop(
                name="Alphonso Mango",
                scientific_name="Mangifera indica",
                category="Fruits",
                image_url="https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80",
                soil_requirement="Deep alluvial or well-drained red lateritic soil, pH 5.5 - 7.5",
                water_requirement="Low to Moderate: Basin or drip irrigation during fruit set",
                growing_season="Perennial / Summer Harvest (March - June)",
                climate_suitability="Tropical and sub-tropical, frost-free, dry period before flowering",
                farming_tips="Withhold water 2 months before flowering to induce profuse flower buds.",
                planting_info="Grafted saplings spaced 8x8 or 10x10 meters in well-manured pits.",
                watering_info="Irrigate weekly during fruit development; discontinue 15 days before harvest.",
                fertilizer_info="Aged farmyard manure + 1000g N, 500g P, 1000g K per mature tree annually.",
                pest_management_info="Control mango hopper with light traps and entomopathogenic fungi.",
                harvesting_info="Hand-pick with stem cutter when fruit shoulders rise above stem insertion."
            ),
            Crop(
                name="Organic Turmeric (Prathibha)",
                scientific_name="Curcuma longa",
                category="Organic Crops",
                image_url="https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80",
                soil_requirement="Loose, friable loamy soil rich in humus, pH 5.0 - 7.5",
                water_requirement="Moderate: 15-20 irrigations in total, avoid waterlogging",
                growing_season="Kharif (May/June - January/February)",
                climate_suitability="Warm and humid, 20°C - 35°C, high rainfall zone or irrigated",
                farming_tips="Heavy green leaf mulching at planting (12-15 tonnes/ha) suppresses weeds and adds organic carbon.",
                planting_info="Healthy mother rhizomes planted 4 cm deep at 30x20 cm spacing.",
                watering_info="Irrigate every 7-10 days depending on soil moisture and ambient temperature.",
                fertilizer_info="100% Organic: Vermicompost 5 t/ha, Neem cake 2 t/ha, Jeevamrutha drenches.",
                pest_management_info="Rhizome rot prevention via bio-control Trichoderma viride treatment.",
                harvesting_info="Ready in 7-9 months when leaves turn dry and yellow."
            )
        ]
        db.add_all(sample_crops)
        db.commit()

    # 3. Marketplace Products
    product_count = db.query(Product).count()
    if product_count == 0:
        sample_products = [
            Product(
                name="Certified Hybrid Rice Seed Pusa 1121",
                category=ProductCategory.SEEDS,
                description="High yielding basmati seed with 98% germination rate. Treated with bio-fungicide.",
                price=850.00,
                unit="10 kg bag",
                image_url="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
                stock_quantity=45,
                seller_name="ICAR Certified Seed Station",
                is_available=True
            ),
            Product(
                name="Bio-NPK Organic Fertilizer Granules",
                category=ProductCategory.FERTILIZERS,
                description="100% natural microbial bio-fertilizer enriched with nitrogen-fixing bacteria and mycorrhizae.",
                price=620.00,
                unit="25 kg bag",
                image_url="https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80",
                stock_quantity=60,
                seller_name="EcoAgri Naturals",
                is_available=True
            ),
            Product(
                name="Solar-Powered IoT Soil Sensor Node",
                category=ProductCategory.EQUIPMENT,
                description="Continuous telemetry for Soil Moisture, NPK estimates, pH, and ground temperature via 4G/LoRa.",
                price=3499.00,
                unit="per unit",
                image_url="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
                stock_quantity=20,
                seller_name="AgriVanta Hardware Labs",
                is_available=True
            ),
            Product(
                name="Cold-Pressed Pure Neem Oil Pesticide (10,000 ppm)",
                category=ProductCategory.ORGANIC,
                description="Natural broad-spectrum pest repellent. Safe for beneficial pollinators, certified organic.",
                price=450.00,
                unit="1 Liter bottle",
                image_url="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80",
                stock_quantity=80,
                seller_name="Krishi BioTech",
                is_available=True
            ),
            Product(
                name="Precision Battery Backpack Sprayer (16L)",
                category=ProductCategory.EQUIPMENT,
                description="12V lithium-ion powered sprayer with adjustable brass nozzle and dual pressure regulator.",
                price=2199.00,
                unit="per piece",
                image_url="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80",
                stock_quantity=15,
                seller_name="Kisan Tools India",
                is_available=True
            )
        ]
        db.add_all(sample_products)
        db.commit()

    # 4. Farmer Hub Posts
    posts_count = db.query(Post).count()
    if posts_count == 0:
        first_user = db.query(User).filter(User.email == "farmer@agrivanta.com").first()
        author_id = first_user.id if first_user else 1
        sample_posts = [
            Post(
                title="Drip Irrigation Setup for 2 Acres: Water Saving Experience",
                category=PostCategory.TUTORIALS,
                content="Transitioned from flood furrow to inline drip irrigation last month. Observed a 45% drop in electricity and pumping hours while tomato flowering increased noticeably. Sharing full cost and subsidy breakdown.",
                author_id=author_id,
                is_reported=False
            ),
            Post(
                title="Organic Neem Spray Schedule for Early Whitefly Management",
                category=PostCategory.PEST_CONTROL,
                content="Don't wait for heavy infestation. Spray cold-pressed neem oil (5ml/L + 1ml liquid soap) every 10 days during dawn. Keeps sucking pests completely under control without burning tender leaves.",
                author_id=author_id,
                is_reported=False
            ),
            Post(
                title="PM-KUSUM Solar Pump Subsidy: Application Guide for 2026",
                category=PostCategory.SCHEMES,
                content="State agriculture portals have opened Phase-4 applications for 5HP & 7.5HP solar pumps with up to 60% government subsidy. Make sure your land patta and electricity no-objection certificate are uploaded in advance.",
                author_id=author_id,
                is_reported=False
            )
        ]
        db.add_all(sample_posts)
        db.commit()

    # 5. Baseline Farm Transactions & Budgets
    from datetime import datetime, timedelta
    from app.models.models import FarmTransaction, FarmBudget, TransactionType
    tx_count = db.query(FarmTransaction).count()
    if tx_count == 0:
        farmer = db.query(User).filter(User.email == "farmer@agrivanta.com").first()
        if farmer:
            now = datetime.utcnow()
            baseline_txs = [
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.EXPENSE,
                    title="Certified Hybrid Basmati Paddy Seeds (Pusa 1121)",
                    amount=4800.0,
                    category="seeds",
                    transaction_date=now - timedelta(days=22),
                    farm_field="North Field Plot A",
                    associated_crop="Paddy",
                    quantity=10.0,
                    unit="bags",
                    vendor_buyer="ICAR Seed Station",
                    payment_method="UPI",
                    notes="Purchased 10 bags treated with bio-fungicide"
                ),
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.EXPENSE,
                    title="Bio-NPK & DAP Fertilizer Application",
                    amount=6200.0,
                    category="fertilizers",
                    transaction_date=now - timedelta(days=18),
                    farm_field="North Field Plot A",
                    associated_crop="Paddy",
                    quantity=8.0,
                    unit="bags",
                    vendor_buyer="Kisan Agri Centre",
                    payment_method="Cash",
                    notes="Basal dose application prior to transplanting"
                ),
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.EXPENSE,
                    title="Roma Tomato Seedlings & Tray Nurseries",
                    amount=2800.0,
                    category="seeds",
                    transaction_date=now - timedelta(days=15),
                    farm_field="South Polyhouse Plot B",
                    associated_crop="Tomato",
                    quantity=1200.0,
                    unit="seedlings",
                    vendor_buyer="GreenGrow Nurseries",
                    payment_method="Bank Transfer",
                    notes="25-day hardened tomato seedlings"
                ),
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.EXPENSE,
                    title="Transplanting & Weeding Farm Labour Wages",
                    amount=7500.0,
                    category="labour",
                    transaction_date=now - timedelta(days=10),
                    farm_field="North Field Plot A",
                    associated_crop="Paddy",
                    quantity=15.0,
                    unit="person-days",
                    vendor_buyer="Village Labour Group",
                    payment_method="Cash",
                    notes="Paid wage rate of Rs. 500/day for 15 worker shifts"
                ),
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.EXPENSE,
                    title="Cold-Pressed Bio Neem Oil (10,000 ppm)",
                    amount=1850.0,
                    category="pesticides",
                    transaction_date=now - timedelta(days=5),
                    farm_field="South Polyhouse Plot B",
                    associated_crop="Tomato",
                    quantity=4.0,
                    unit="liters",
                    vendor_buyer="Krishi BioTech",
                    payment_method="UPI",
                    notes="Prophylactic spray against leaf curl virus"
                ),
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.EXPENSE,
                    title="Tractor Rotary Tiller Fuel (Diesel)",
                    amount=3400.0,
                    category="fuel_electricity",
                    transaction_date=now - timedelta(days=2),
                    farm_field="Main Farm",
                    associated_crop=None,
                    quantity=38.0,
                    unit="liters",
                    vendor_buyer="HP Petrol Pump",
                    payment_method="UPI",
                    notes="Deep ploughing preparation across plots"
                ),
                # Incomes
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.INCOME,
                    title="Early Harvest Cherry & Roma Tomatoes Sale",
                    amount=38500.0,
                    category="crop_sales",
                    transaction_date=now - timedelta(days=4),
                    farm_field="South Polyhouse Plot B",
                    associated_crop="Tomato",
                    quantity=1400.0,
                    unit="kg",
                    vendor_buyer="Warangal APMC Mandi",
                    payment_method="Bank Transfer",
                    notes="Grade-A produce @ Rs. 27.50/kg",
                    is_estimate=False
                ),
                FarmTransaction(
                    user_id=farmer.id,
                    transaction_type=TransactionType.INCOME,
                    title="Contract Advance for Basmati Paddy",
                    amount=25000.0,
                    category="crop_sales",
                    transaction_date=now - timedelta(days=1),
                    farm_field="North Field Plot A",
                    associated_crop="Paddy",
                    quantity=50.0,
                    unit="quintals",
                    vendor_buyer="AgriExport Collective",
                    payment_method="Bank Transfer",
                    notes="Initial procurement advance agreement",
                    is_estimate=False
                )
            ]
            db.add_all(baseline_txs)

            # Baseline budget
            cur_month = now.strftime("%Y-%m")
            baseline_budgets = [
                FarmBudget(
                    user_id=farmer.id,
                    budget_period="monthly",
                    period_label=cur_month,
                    category=None,
                    associated_crop=None,
                    budget_limit=40000.0,
                    warning_threshold_pct=80.0,
                    notes="Overall farm monthly operating budget"
                ),
                FarmBudget(
                    user_id=farmer.id,
                    budget_period="monthly",
                    period_label=cur_month,
                    category="fertilizers",
                    associated_crop=None,
                    budget_limit=10000.0,
                    warning_threshold_pct=75.0,
                    notes="Monthly fertilizer expense cap"
                )
            ]
            db.add_all(baseline_budgets)
            db.commit()
