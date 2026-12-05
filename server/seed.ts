import { getDb, queryOne, queryMany } from "./db";
import { fetchDoctors, fetchService } from "./content";

const db = getDb();

// Demo doctor data - the existing IDs aravind, meera, kabir, nandita must be preserved
const demoDoctors = [
  {
    id: "aravind",
    name_en: "Dr. Aravind Rao",
    name_hi: "डॉ. अरविंद राव",
    specialty: "Endodontics",
    photo_path: "/images/dr-aravind.jpg",
    bio_en: "Specialist in root canal treatment and saving natural teeth",
    bio_hi: "मूल नली उपचार और प्राकृतिक दांत बचाने में विशेषज्ञ",
    active: true,
  },
  {
    id: "meera",
    name_en: "Dr. Meera Sharma",
    name_hi: "डॉ. mira शर्मा",
    specialty: "Paediatrics",
    photo_path: "/images/dr-meera.jpg",
    bio_en: "Gentle care for children's dental health",
    bio_hi: "बच्चों के dental स्वास्थ्य के लिए सौम्य देखभाल",
    active: true,
  },
  {
    id: "kabir",
    name_en: "Dr. Kabir Singh",
    name_hi: "डॉ. कबीर सिंह",
    specialty: "Oral Surgery & Implants",
    photo_path: "/images/dr-kabir.jpg",
    bio_en: "Expert in dental implants and surgical procedures",
    bio_hi: "डेंटल इंप्लांट्स और सर्जिकल प्रक्रियाओं में विशेषज्ञ",
    active: true,
  },
  {
    id: "nandita",
    name_en: "Dr. Nandita Roy",
    name_hi: "डॉ. नंदिता रॉय",
    specialty: "Orthodontics",
    photo_path: "/images/dr-nandita.jpg",
    bio_en: "Specialist in braces and teeth alignment",
    bio_hi: "ब्रेसिज़ और दांतों की स्थिति में विशेषज्ञ",
    active: true,
  },
];

// Demo services
const demoServices = [
  {
    id: "checkups",
    name_en: "Dental Checkup",
    name_hi: "दंत जांच",
    description_en: "Comprehensive oral examination and cleaning",
    description_hi: "पूरा मुख जांच और सफाई",
    price_en: "500",
    price_hi: "500",
    duration_minutes: 30,
    active: true,
  },
  {
    id: "root-canal",
    name_en: "Root Canal",
    name_hi: "रूट कैनल",
    description_en: "Infected tooth nerve treatment",
    description_hi: "संक्रमित tooth nerve उपचार",
    price_en: "3500",
    price_hi: "3500",
    duration_minutes: 60,
    active: true,
  },
  {
    id: "implants",
    name_en: "Dental Implants",
    name_hi: "डेंटल इंप्लांट्स",
    description_en: "Tooth replacement with titanium implants",
    description_hi: "टाइटेनियम इंप्लांट्स के साथ दांत बदलना",
    price_en: "25000",
    price_hi: "25000",
    duration_minutes: 90,
    active: true,
  },
  {
    id: "braces",
    name_en: "Braces",
    name_hi: "ब्रेसिज़",
    description_en: "Teeth straightening with orthodontic braces",
    description_hi: "ऑर्थोडॉन्टिक ब्रेसिज़ के साथ दांतों को सीधा करना",
    price_en: "45000",
    price_hi: "45000",
    duration_minutes: 60,
    active: true,
  },
  {
    id: "child-dentistry",
    name_en: "Child Dentistry",
    name_hi: "बाल दंत चिकित्सा",
    description_en: "Dental care for children and adolescents",
    description_hi: "बालक और तरुणों के लिए दंत देखभाल",
    price_en: "800",
    price_hi: "800",
    duration_minutes: 30,
    active: true,
  },
  {
    id: "cosmetic",
    name_en: "Cosmetic Dentistry",
    name_hi: "कॉस्मेटिक दंत चिकित्सा",
    description_en: "Teeth whitening and smile makeovers",
    description_hi: "दांतों की ब्लीचिंग और मुस्कुराहट में बदलाव",
    price_en: "6000",
    price_hi: "6000",
    duration_minutes: 45,
    active: true,
  },
];

// Demo FAQs
const demoFaqs = [
  {
    id: "faq-1",
    question_en: "What are your clinic hours?",
    question_hi: "हमारी क्लिनिक के घंटे क्या हैं?",
    answer_en: "Mon-Fri: 9 AM - 6 PM, Sat: 9 AM - 1 PM",
    answer_hi: "सोम-शुक्र: 9 AM - 6 PM, शनिवार: 9 AM - 1 PM",
    order_index: 1,
    active: true,
  },
  {
    id: "faq-2",
    question_en: "Do you accept dental insurance?",
    question_hi: "क्या आप दंत बीमा स्वीकार करते हैं?",
    answer_en: "We accept most major dental insurance plans. Please contact us to verify your coverage.",
    answer_hi: "हम सबसे लोकप्रिय दंत बीमा योजनाओं को स्वीकार करते हैं। कृपया हमसे संपर्क करें ताकि आपके कवरेज की पुष्टि करें।",
    order_index: 2,
    active: true,
  },
  {
    id: "faq-3",
    question_en: "How early should I arrive for my appointment?",
    question_hi: "मेरा अपॉइंटमेंट शुरू होने से पहले मुझे कितना पहले पहुंचना चाहिए?",
    answer_en: "Please arrive 10 minutes early to complete any necessary paperwork.",
    answer_hi: "कृपया आवश्यक कागजी कार्रवाई पूरी करने के लिए 10 मिनट पहले पहुंचें।",
    order_index: 3,
    active: true,
  },
  {
    id: "faq-4",
    question_en: "What payment methods do you accept?",
    question_hi: "आप कौन से भुगतान तरीके स्वीकार करते हैं?",
    answer_en: "We accept cash, credit/debit cards, and UPI. Payment is due at the time of service.",
    answer_hi: "हम नकद, क्रेडिट/डेबिट कार्ड, और UPI स्वीकार करते हैं। सेवा के समय भुगतान किया जाना है।",
    order_index: 4,
    active: true,
  },
  {
    id: "faq-5",
    question_en: "Do you offer emergency appointments?",
    question_hi: "क्या आपातकालीन अपॉइंटमेंट देते हैं?",
    answer_en: "Yes, we offer same-day emergency appointments. Please call our emergency line.",
    answer_hi: "नहीं, हम same-day आपातकालीन अपॉइंटमेंट देते हैं। हमारी आपातकालीन लाइन कॉल करें।",
    order_index: 5,
    active: true,
  },
  {
    id: "faq-6",
    question_en: "How do I reschedule or cancel my appointment?",
    question_hi: "मैं अपना अपॉइंटमेंट कैसे पुनर्निर्धारित या रद्द करूं?",
    answer_en: "You can reschedule or cancel up to 24 hours before your appointment. Contact us via phone or email.",
    answer_hi: "आप अपने अपॉइंटमेंट को नियुक्ति से 24 घंटे पहले पुनर्निर्धारित या रद्द कर सकते हैं। हमसे फोन या ईमेल के माध्यम से संपर्क करें।",
    order_index: 6,
    active: true,
  },
  {
    id: "faq-7",
    question_en: "What should I do before a root canal treatment?",
    question_hi: "एक रूट कैनल उपचार से पहले मुझे क्या करना चाहिए?",
    answer_en: "Eat a light meal beforehand and continue taking prescribed medications. Avoid alcohol.",
    answer_hi: "उपचार से पहले एक हल्का भोजन करें और निर्धारित दवाइयां लेना जारी रखें। शराब से बचें।",
    order_index: 7,
    active: true,
  },
];

// Demo settings
const demoSettings = {
  clinic: {
    key: "clinic",
    value_en: "CarePoint Dental",
    value_hi: "केयरपॉंट डेंटल",
  },
  tagline: {
    key: "tagline",
    value_en: "Compassionate dental care for your family",
    value_hi: "आपके परिवार के लिए संवेदनशील दंत चिकित्सा",
  },
  phone: {
    key: "phone",
    value_en: "+91 98765 43210",
    value_hi: "+91 98765 43210",
  },
  whatsapp: {
    key: "whatsapp",
    value_en: "+91 98765 43210",
    value_hi: "+91 98765 43210",
  },
  email: {
    key: "email",
    value_en: "info@carepointdental.example",
    value_hi: "info@carepointdental.example",
  },
  emergency: {
    key: "emergency",
    value_en: "+91 98765 43211",
    value_hi: "+91 98765 43211",
  },
  established: {
    key: "established",
    value_en: "Est. 2011",
    value_hi: "2011 में स्थापित",
  },
  address_lines: {
    key: "address_lines",
    value_en: "152, 2nd Floor, MG Road",
    value_hi: "152, एमजी रोड, दूसरी मंजिल",
  },
  address_lines_hi: {
    key: "address_lines_hi",
    value_en: "Near Indiranagar Police Station",
    value_hi: "नजदीक इंडिरानगर पुलिस स्टेशन",
  },
  landmark_en: {
    key: "landmark_en",
    value: "Near Indiranagar Police Station",
  },
  landmark_hi: {
    key: "landmark_hi",
    value: "नजदीक इंडिरानगर पुलिस स्टेशन",
  },
  maps_url: {
    key: "maps_url",
    value_en: "https://maps.google.com/",
    value_hi: "https://maps.google.com/",
  },
};

// Seed doctors if not already present
console.log("🌱 Checking doctors...");
for (const doc of demoDoctors) {
  const exists = queryOne<{ count: number }>(
    "SELECT COUNT(*) AS count FROM doctors WHERE id = ?",
    [doc.id]
  );
  if ((exists?.count ?? 0) === 0) {
    queryOne(
      "INSERT INTO doctors (id, name_en, name_hi, specialty, photo_path, bio_en, bio_hi, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))",
      [doc.id, doc.name_en, doc.name_hi, doc.specialty, doc.photo_path, doc.bio_en, doc.bio_hi, doc.active ? 1 : 0]
    );
    console.log(`  ✅ Seeded doctor: ${doc.id} - ${doc.name_en}`);
  } else {
    console.log(`  ⏭️ Doctor already exists: ${doc.id}`);
  }
}

// Seed services if not already present
console.log("🌱 Checking services...");
for (const svc of demoServices) {
  const exists = queryOne<{ count: number }>(
    "SELECT COUNT(*) AS count FROM services WHERE id = ?",
    [svc.id]
  );
  if ((exists?.count ?? 0) === 0) {
    queryOne(
      "INSERT INTO services (id, name_en, name_hi, description_en, description_hi, price_en, price_hi, duration_minutes, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))",
      [svc.id, svc.name_en, svc.name_hi, svc.description_en, svc.description_hi, svc.price_en, svc.price_hi, svc.duration_minutes, svc.active ? 1 : 0]
    );
    console.log(`  ✅ Seeded service: ${svc.id}`);
  } else {
    console.log(`  ⏭️ Service already exists: ${svc.id}`);
  }
}

// Seed FAQs if not already present
console.log("🌱 Checking FAQs...");
for (const faq of demoFaqs) {
  const exists = queryOne<{ count: number }>(
    "SELECT COUNT(*) AS count FROM faqs WHERE id = ?",
    [faq.id]
  );
  if ((exists?.count ?? 0) === 0) {
    queryOne(
      "INSERT INTO faqs (id, question_en, question_hi, answer_en, answer_hi, order_index, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))",
      [faq.id, faq.question_en, faq.question_hi, faq.answer_en, faq.answer_hi, faq.order_index, faq.active ? 1 : 0]
    );
    console.log(`  ✅ Seeded FAQ: ${faq.id}`);
  } else {
    console.log(`  ⏭️ FAQ already exists: ${faq.id}`);
  }
}

// Set default settings if not present
console.log("🌱 Checking settings...");
for (const setts of Object.values(demoSettings) as { key: string; value_en: string; value_hi: string }[]) {
  const exists = queryOne<{ count: number }>(
    "SELECT COUNT(*) AS count FROM settings WHERE key = ?",
    [setts.key]
  );
  if ((exists?.count ?? 0) === 0) {
    queryOne(
      "INSERT INTO settings (key, value_en, value_hi, updated_at) VALUES (?, ?, ?, datetime('now'))",
      [setts.key, setts.value_en, setts.value_hi]
    );
    console.log(`  ✅ Seeded setting: ${setts.key}`);
  } else {
    console.log(`  ⏭️ Setting already exists: ${setts.key}`);
  }
}

// Seed a demo appointment (avoiding the existing CP-3SZDJ8 slot)
console.log("🌱 Seeding demo appointment...");
const today = new Date();
today.setDate(today.getDate() + 1); // tomorrow
const demoDate = today.toISOString().split("T")[0];
const demoTime = "14:00";

const existingRef = queryOne<{ count: number }>(
  "SELECT COUNT(*) AS count FROM appointments WHERE reference = ?",
  ["CP-3SZDJ8"]
);
if ((existingRef?.count ?? 0) === 0) {
  // Find an available doctor slot
  const doctors = await fetchDoctors();
  const doc = doctors?.[0] || { id: "aravind" };
  const service = await fetchService("checkups");

  queryOne(
    "INSERT INTO appointments (reference, doctor_id, service_id, patient_name, patient_phone, patient_email, date, time, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'requested', datetime('now'), datetime('now'))",
    [
      "CP-3SZDJ9",
      doc.id,
      service?.id,
      "Demo Patient",
      "+91 98765 12345",
      "demo@carepoint.example",
      demoDate,
      demoTime,
    ]
  );
  console.log(`  ✅ Seeded demo appointment: CP-3SZDJ9`);
} else {
  console.log(`  ⏭️ Demo appointment already exists: CP-3SZDJ9`);
}

console.log("✅ Database seeding complete.");