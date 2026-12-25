import uuid
import httpx
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.models.models import AIConversation
from app.schemas.schemas import AIChatRequest, AIChatResponse

router = APIRouter(prefix="/ai-assistant", tags=["AI Farming Assistant"])

AGRONOMIC_KNOWLEDGE_BASE = {
    "crop_choice": {
        "en": "🌱 **Crop Selection Guidance:** For Kharif (Monsoon), Paddy, Cotton, Soybean, and Maize thrive. In Rabi (Winter), Wheat, Mustard, Gram/Chickpea, and Potato perform best. In Zaid (Summer), Watermelon, Cucumber, and Moong give quick returns. Test your soil pH first: pH 6.0-7.5 is ideal for most commercial crops.",
        "te": "🌱 **పంట ఎంపిక సలహా:** ఖరీఫ్ (వర్షాకాలం) లో వరి, పత్తి, సోయాబీన్, మొక్కజొన్న అనుకూలం. రబీ (శీతాకాలం) లో గోధుమ, శనగ, ఆవాలు, కూరగాయలు మంచి దిగుబడినిస్తాయి. వేసవిలో పుచ్చకాయ, పెసర మరియు దోసకాయ వేసుకోవచ్చు. మీ నేల pH 6.0 నుండి 7.5 మధ్య ఉంటే పంట పెరుగుదల బాగుంటుంది.",
        "hi": "🌱 **फसल चयन सलाह:** खरीफ (मानसून) में धान, कपास, मक्का और सोयाबीन बेहतरीन हैं। रबी (सर्दियों) में गेहूं, चना, सरसों और आलू सबसे अच्छा उत्पादन देते हैं। जायद (गर्मी) में मूंग, तरबूज और खीरा कम समय में अच्छा मुनाफा देते हैं।"
    },
    "pest": {
        "en": "🛡️ **Pest & Disease Control:** For sucking pests (aphids, thrips, whiteflies), spray cold-pressed Neem Oil (5ml/L + 1ml liquid soap) early morning. For caterpillars and stem borers, install pheromone traps (4-5 per acre). For leaf spots and fungal diseases, spray Trichoderma viride bio-fungicide or Copper Oxychloride (2.5g/L).",
        "te": "🛡️ **పురుగులు & తెగుళ్ల నివారణ:** రసం పీల్చే పురుగుల (తెల్లదోమ, పేనుబంక, తామర పురుగులు) నివారణకు లీటరు నీటికి 5 మి.లీ వేప నూనెను కలిపి ఉదయం పూట పిచికారీ చేయండి. కాండం తొలుచు పురుగుకు ఎకరానికి 4-5 లింగాకర్షక బుట్టలు పెట్టండి. శిలీంధ్ర తెగుళ్లకు ట్రైకోడెర్మా విరిడే లేదా కాపర్ ఆక్సిక్లోరైడ్ వాడండి.",
        "hi": "🛡️ **कीट व रोग प्रबंधन:** रस चूसने वाले कीटों (माहू, सफेद मक्खी) के लिए 5ml नीम का तेल प्रति लीटर पानी में मिलाकर सुबह छिड़कें। तना छेदक के लिए 4-5 फेरोमोन ट्रैप प्रति एकड़ लगाएं। फफूंद जनित रोगों के लिए ट्राइकोडर्मा विरिडी या कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) का प्रयोग करें।"
    },
    "fertilizer": {
        "en": "🧪 **Fertilizer & Nutrition Schedule:** Always apply balanced NPK nutrients. Apply full Phosphorus (DAP/SSP) and Potassium (MOP) as basal dose at sowing time. Split Nitrogen (Urea) into 2-3 applications during tillering/branching and flowering stages. Add 2-3 tons of Vermicompost per acre to double microbial activity.",
        "te": "🧪 **సమతుల్య ఎరువుల యాజమాన్యం:** విత్తే సమయంలో భాస్వరం (DAP/SSP) మరియు పొటాష్ పూర్తి మోతాదులో వేయండి. నత్రజని (యూరియా) ని 2 లేదా 3 విడతలుగా పంట పెరుగుదల మరియు పూత దశల్లో అందించండి. ఎకరానికి 2-3 టన్నుల వర్మీ కంపోస్ట్ వేయడం ద్వారా నేల సారం గణనీయంగా పెరుగుతుంది.",
        "hi": "🧪 **उर्वरक प्रबंधन:** संतुलित NPK का प्रयोग करें। बुवाई के समय फॉस्फोरस और पोटाश की पूरी मात्रा बेसल डोज के रूप में दें। यूरिया (नाइट्रोजन) को फसल बढ़वार और फूल आने के समय 2-3 किश्तों में दें। प्रति एकड़ 2-3 टन केंचुआ खाद डालने से मिट्टी में सूक्ष्मजीव बढ़ते हैं।"
    },
    "irrigation": {
        "en": "💧 **Smart Irrigation Practices:** Drip irrigation saves 45-60% water while increasing yield by delivering moisture and liquid fertilizers straight to root zones. Irrigate early morning or evening to reduce evaporation loss. Ensure laser land leveling to avoid stagnant water rot.",
        "te": "💧 **నీటి యాజమాన్యం:** బిందు సేద్యం (డ్రిప్) ద్వారా 45-60% నీరు ఆదా అవుతుంది మరియు ఎరువులు నేరుగా వేర్లకే అందుతాయి. మధ్యాహ్నం ఎండలో నీరు పెట్టకుండా ఉదయం లేదా సాయంత్రం వేళల్లో పెట్టండి. పొలంలో నీరు నిల్వ ఉండకుండా చూసుకోండి.",
        "hi": "💧 **सिंचाई प्रबंधन:** ड्रिप (टपक) सिंचाई 45-60% पानी बचाती है और पैदावार बढ़ाती है। दोपहर की तेज धूप में पानी न लगाएं; सुबह या शाम के समय सिंचाई करें ताकि वाष्पीकरण से नुकसान न हो।"
    },
    "tips": {
        "en": "🌾 **Modern Farming Pro-Tips:** 1) Treat seeds with bio-inoculants before sowing for 20% higher germination. 2) Practice intercropping (e.g. Maize with Cowpea or Chickpea) to suppress weeds and fix nitrogen. 3) Mulch crop rows with straw or plastic sheets to retain soil moisture during dry spells.",
        "te": "🌾 **ఆధునిక వ్యవసాయ చిట్కాలు:** 1) విత్తే ముందు విత్తన శుద్ధి తప్పక చేయండి. 2) అంతర పంటలు (ఉదాహరణకు మొక్కజొన్నతో అలసందలు లేదా కందులు) వేయడం ద్వారా నేలలో నత్రజని పెరుగుతుంది మరియు కలుపు తగ్గుతుంది. 3) నేలలో తేమ ఆరిపోకుండా రక్షక పొర (మల్చింగ్) వాడండి.",
        "hi": "🌾 **प्रगतिशील खेती के सुझाव:** 1) बुवाई से पहले बीजोपचार अवश्य करें, इससे अंकुरण बेहतर होता है और रोग कम लगते हैं। 2) अंतःफसल (जैसे मक्का के साथ लोबिया या दलहन) अपनाएं जिससे मिट्टी को नाइट्रोजन मिले। 3) नमी बनाए रखने के लिए पुआल या प्लास्टिक मल्चिंग का प्रयोग करें।"
    },
    "general": {
        "en": "🌾 AgriVanta AI is ready to assist! Ask me any specific question about crop selection, pest symptoms, fertilizer dosage, organic farming, soil health testing, or seasonal sowing calendars.",
        "te": "🌾 అగ్రివాంటా AI సహాయకుడు సిద్ధంగా ఉన్నాడు! విత్తనాలు, తెగుళ్లు, ఎరువులు, సేంద్రీయ వ్యవసాయం లేదా నేల పరీక్ష గురించి ఏదైనా సందేహం అడగండి.",
        "hi": "🌾 एग्रीवांटा AI सहायक तैयार है! फसल चयन, कीट नियंत्रण, खाद-उर्वरक की मात्रा, जैविक खेती या मिट्टी जांच के बारे में कोई भी प्रश्न पूछें।"
    }
}

@router.post("/chat", response_model=AIChatResponse)
async def chat_with_agri_ai(req: AIChatRequest, db: Session = Depends(get_db)):
    lang = req.language.lower() if req.language in ["en", "te", "hi"] else "en"
    conv_id = req.conversation_id or str(uuid.uuid4())[:8]

    # Check if external AI provider is configured (support either env var name)
    ai_key = settings.OPENAI_API_KEY or settings.AI_API_KEY
    if ai_key and ai_key.strip() != "":
        try:
            language_instructions = {
                "en": "Respond in English in a friendly, practical, farmer-focused tone using bullet points.",
                "te": "Respond completely in natural Telugu (తెలుగు) using friendly farmer terminology.",
                "hi": "Respond completely in clear Hindi (हिंदी) using friendly farmer terminology."
            }
            lang_instruction = language_instructions.get(lang, language_instructions["en"])
            prompt = (
                f"You are AgriVanta AI Assistant, an experienced, friendly agronomy expert and agricultural scientist. "
                f"{lang_instruction} "
                f"Answer the farmer's question practically, concisely, and safely. "
                f"Farmer query: {req.message}"
            )
            async with httpx.AsyncClient(timeout=12.0) as client:
                res = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {ai_key}", "Content-Type": "application/json"},
                    json={
                        "model": "gpt-3.5-turbo",
                        "messages": [{"role": "user", "content": prompt}],
                        "max_tokens": 400,
                        "temperature": 0.3
                    }
                )
                if res.status_code == 200:
                    ai_text = res.json()["choices"][0]["message"]["content"]
                    db_conv = AIConversation(
                        conversation_id=conv_id,
                        user_message=req.message,
                        bot_response=ai_text,
                        language=lang
                    )
                    db.add(db_conv)
                    db.commit()

                    return AIChatResponse(
                        response=ai_text,
                        language=lang,
                        conversation_id=conv_id,
                        provider="OpenAI / AgriVanta AI Engine",
                        is_live_ai=True
                    )
        except Exception:
            pass  # Fall back gracefully

    # Internal Agronomic Response Engine
    msg_lower = req.message.lower()
    chosen_topic = "general"

    if any(k in msg_lower for k in ["which crop", "what crop", "grow", "crop should", "ఏ పంట", "పంట ఎంపిక", "कौन सी फसल", "फसल उगाएं", "फसल"]):
        chosen_topic = "crop_choice"
    elif any(k in msg_lower for k in ["pest", "disease", "insect", "worm", "fungus", "blight", "pests", "పురుగు", "కీటక", "తెగులు", "రోగ", "కీటకాలు", "कीट", "दवा", "कीड़ा", "रोकथाम", "रोग"]):
        chosen_topic = "pest"
    elif any(k in msg_lower for k in ["fertilizer", "npk", "urea", "manure", "dap", "nutrients", "ఎరువు", "రసాయన", "యూరియా", "खाद", "उर्वरक", "यूरिया"]):
        chosen_topic = "fertilizer"
    elif any(k in msg_lower for k in ["water", "irrigation", "drip", "sprinkler", "నీరు", "నీటి", "పారుదల", "డ్రిప్", "पानी", "सिंचाई", "ड्रिप"]):
        chosen_topic = "irrigation"
    elif any(k in msg_lower for k in ["tip", "advice", "methods", "practices", "చిట్కా", "సూచన", "సలహా", "सुझाव", "सलाह", "तरीका"]):
        chosen_topic = "tips"

    response_text = AGRONOMIC_KNOWLEDGE_BASE[chosen_topic].get(lang, AGRONOMIC_KNOWLEDGE_BASE[chosen_topic]["en"])

    if lang == "te":
        disclaimer = "\n\n💡 మీ పొలంలోని నేల రకం మరియు స్థానిక వాతావరణం కోసం సమీపంలోని కృషి విజ్ఞాన కేంద్రం (KVK) ని సంప్రదించండి."
    elif lang == "hi":
        disclaimer = "\n\n💡 सटीक दवा की मात्रा व स्थानीय मौसम अनुसार अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से भी सलाह लें।"
    else:
        disclaimer = "\n\n💡 Consult your local Krishi Vigyan Kendra (KVK) officer for field-specific chemical dosages."

    full_response = response_text + disclaimer

    # Save conversation in DB
    db_conv = AIConversation(
        conversation_id=conv_id,
        user_message=req.message,
        bot_response=full_response,
        language=lang
    )
    db.add(db_conv)
    db.commit()

    return AIChatResponse(
        response=full_response,
        language=lang,
        conversation_id=conv_id,
        provider="AgriVanta Agronomy Rule Engine (Local Baseline)",
        is_live_ai=False
    )
