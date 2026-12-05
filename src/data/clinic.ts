import type {
  ClinicHours,
  ClinicInfo,
  Doctor,
  Faq,
  Service,
  Testimonial,
} from "../lib/types";

/**
 * Seed / fallback clinic content.
 *
 * The running app reads live content from SQLite (`GET /api/content`) and
 * hydrates these exports on startup, so every list below is mutable on purpose:
 * the objects keep their identity while their contents are replaced.
 */
export const clinic: ClinicInfo = {
  name: "CarePoint Dental",
  shortName: "CarePoint",
  subtitle: { en: "Dental studio · Indiranagar", hi: "डेंटल स्टूडियो · इंदिरानगर" },
  tagline: {
    en: "A quiet dental studio in Indiranagar, Bengaluru.",
    hi: "इंदिरानगर, बेंगलुरु का एक शांत डेंटल स्टूडियो।",
  },
  phone: "+91 80 4123 8890",
  phoneHref: "tel:+918041238890",
  whatsapp: "+91 98450 22190",
  whatsappHref: "https://wa.me/919845022190",
  email: "hello@carepointdental.clinic",
  emergency: "108",
  established: 2011,
  address: {
    lines: ["24 Palm Grove Road", "Indiranagar 2nd Stage", "Bengaluru 560 038"],
    linesHi: ["24 पाम ग्रोव रोड", "इंदिरानगर 2nd स्टेज", "बेंगलुरु 560 038"],
    landmark: {
      en: "Two minutes from Indiranagar metro, opposite the Palm Grove park gate.",
      hi: "इंदिरानगर मेट्रो से दो मिनट, पाम ग्रोव पार्क के गेट के सामने।",
    },
    mapsUrl: "https://maps.google.com/?q=Indiranagar+2nd+Stage+Bengaluru",
  },
};

export const clinicHours: ClinicHours = {
  weekdays: { en: "Monday – Saturday", hi: "सोमवार – शनिवार" },
  morning: { en: "8:30 am – 1:00 pm", hi: "सुबह 8:30 – दोपहर 1:00" },
  evening: { en: "4:00 pm – 8:00 pm", hi: "शाम 4:00 – रात 8:00" },
  sunday: { en: "Closed", hi: "बंद" },
  reception: { en: "Reception 8:00 am – 8:30 pm", hi: "रिसेप्शन सुबह 8:00 – रात 8:30" },
};

export const stats = [
  { value: "2011", label: { en: "Caring for smiles since", hi: "मुस्कानों की देखभाल" } },
  { value: "4", label: { en: "Resident dentists", hi: "स्थायी दंत चिकित्सक" } },
  { value: "12,000+", label: { en: "Patients treated", hi: "मरीज़ों का इलाज" } },
  { value: "6", label: { en: "Days a week", hi: "दिन प्रति सप्ताह" } },
];

export const doctors: Doctor[] = [
  {
    id: "aravind",
    name: { en: "Dr. Aravind Rao", hi: "डॉ. अरविंद राव" },
    specialty: {
      en: "Endodontics & Root Canal Therapy",
      hi: "एंडोडोंटिक्स एवं रूट कैनाल थेरेपी",
    },
    shortSpecialty: { en: "Endodontics", hi: "एंडोडोंटिक्स" },
    years: 18,
    degrees: "BDS, MDS (Conservative Dentistry & Endodontics)",
    days: [1, 3, 5],
    languages: [
      { en: "English", hi: "अंग्रेज़ी" },
      { en: "Hindi", hi: "हिंदी" },
      { en: "Kannada", hi: "कन्नड़" },
    ],
    bio: {
      en: "Aravind saves teeth that other clinics would remove. He works under a surgical microscope, usually finishes a root canal in a single sitting, and talks you through each step before he starts so nothing on the chair is a surprise.",
      hi: "अरविंद उन दांतों को बचाते हैं जिन्हें दूसरे क्लिनिक निकाल देते। वे सर्जिकल माइक्रोस्कोप से काम करते हैं, आमतौर पर रूट कैनाल एक ही बैठक में पूरा करते हैं, और शुरू करने से पहले हर चरण समझाते हैं ताकि कुर्सी पर कोई अचानक बात न हो।",
    },
    focus: [
      { en: "Single-visit root canals", hi: "एक बैठक में रूट कैनाल" },
      { en: "Retreatment of failed canals", hi: "असफल रूट कैनाल का पुनः उपचार" },
      { en: "Deep fillings & crowns", hi: "गहरी फिलिंग और क्राउन" },
    ],
    photo: "/images/dr-aravind.jpg",
    fee: 900,
    active: true,
  },
  {
    id: "meera",
    name: { en: "Dr. Meera Iyer", hi: "डॉ. मीरा अय्यर" },
    specialty: { en: "Paediatric Dentistry", hi: "बाल दंत चिकित्सा" },
    shortSpecialty: { en: "Paediatric dentistry", hi: "बाल दंत चिकित्सा" },
    years: 12,
    degrees: "BDS, MDS (Paediatric & Preventive Dentistry)",
    days: [2, 4, 6],
    languages: [
      { en: "English", hi: "अंग्रेज़ी" },
      { en: "Hindi", hi: "हिंदी" },
      { en: "Tamil", hi: "तमिल" },
    ],
    bio: {
      en: "Meera sees children from the first tooth to the last teenage check-up. She explains everything to the child first and the parent second, keeps a drawer of stickers for brave patients, and books the first hour of the day for children who need a slower start.",
      hi: "मीरा पहले दांत से लेकर किशोरावस्था की आखिरी जाँच तक बच्चों को देखती हैं। वे पहले बच्चे को और फिर माता-पिता को समझाती हैं, बहादुर मरीज़ों के लिए स्टिकर रखती हैं, और जिन बच्चों को धीरे शुरुआत चाहिए उनके लिए दिन का पहला घंटा रखती हैं।",
    },
    focus: [
      { en: "First dental visits", hi: "पहली दंत जाँच" },
      { en: "Sealants & fluoride", hi: "सीलेंट और फ्लोराइड" },
      { en: "Habit correction & early braces", hi: "आदत सुधार और शुरुआती ब्रेसेस" },
    ],
    photo: "/images/dr-meera.jpg",
    fee: 850,
    active: true,
  },
  {
    id: "kabir",
    name: { en: "Dr. Kabir Shah", hi: "डॉ. कबीर शाह" },
    specialty: { en: "Oral Surgery & Dental Implants", hi: "ओरल सर्जरी एवं डेंटल इम्प्लांट" },
    shortSpecialty: { en: "Implant surgery", hi: "इम्प्लांट सर्जरी" },
    years: 15,
    degrees: "BDS, MDS (Oral & Maxillofacial Surgery)",
    days: [1, 2, 4],
    languages: [
      { en: "English", hi: "अंग्रेज़ी" },
      { en: "Hindi", hi: "हिंदी" },
      { en: "Gujarati", hi: "गुजराती" },
    ],
    bio: {
      en: "Kabir handles implants, wisdom teeth and the extractions that need a steady hand. He plans every implant on a CBCT scan before touching a chair, and prefers a staged, predictable plan over a rushed one.",
      hi: "कबीर इम्प्लांट, अक्ल दाढ़ और उन निकासी को संभालते हैं जिनके लिए स्थिर हाथ चाहिए। वे कुर्सी पर बैठाने से पहले हर इम्प्लांट की योजना CBCT स्कैन पर बनाते हैं और जल्दबाज़ी वाली योजना से चरणबद्ध, भरोसेमंद योजना पसंद करते हैं।",
    },
    focus: [
      { en: "Single & multiple implants", hi: "एक और कई इम्प्लांट" },
      { en: "Wisdom tooth surgery", hi: "अक्ल दाढ़ की सर्जरी" },
      { en: "Bone grafting", hi: "बोन ग्राफ्टिंग" },
    ],
    photo: "/images/dr-kabir.jpg",
    fee: 1000,
    active: true,
  },
  {
    id: "nandita",
    name: { en: "Dr. Nandita Bose", hi: "डॉ. नंदिता बोस" },
    specialty: { en: "Orthodontics & Smile Design", hi: "ऑर्थोडोंटिक्स एवं स्माइल डिज़ाइन" },
    shortSpecialty: { en: "Orthodontics", hi: "ऑर्थोडोंटिक्स" },
    years: 20,
    degrees: "BDS, MDS (Orthodontics & Dentofacial Orthopaedics)",
    days: [3, 5, 6],
    languages: [
      { en: "English", hi: "अंग्रेज़ी" },
      { en: "Hindi", hi: "हिंदी" },
      { en: "Bengali", hi: "बांग्ला" },
    ],
    bio: {
      en: "Nandita plans braces and clear aligners for teenagers and adults, and cosmetic work that still looks like your own teeth. She shows a digital preview of the finish before treatment begins, then holds you to the retainer schedule afterwards.",
      hi: "नंदिता किशोरों और वयस्कों के लिए ब्रेसेस और क्लियर एलाइनर की योजना बनाती हैं, और ऐसा कॉस्मेटिक काम करती हैं जो आपके अपने दांतों जैसा लगे। शुरुआत से पहले वे डिजिटल प्रीव्यू दिखाती हैं और बाद में रिटेनर का समय पालन कराती हैं।",
    },
    focus: [
      { en: "Metal & ceramic braces", hi: "मेटल और सेरामिक ब्रेसेस" },
      { en: "Clear aligners", hi: "क्लियर एलाइनर" },
      { en: "Whitening & veneers", hi: "व्हाइटनिंग और विनीयर" },
    ],
    photo: "/images/dr-nandita.jpg",
    fee: 1100,
    active: true,
  },
];

export const services: Service[] = [
  {
    id: "checkups",
    title: { en: "Check-ups & hygiene", hi: "जाँच एवं दंत स्वच्छता" },
    blurb: {
      en: "A careful look at every tooth, a proper clean, digital X-rays and a written plan — before anything needs to hurt.",
      hi: "हर दांत की सावधानी से जाँच, उचित सफ़ाई, डिजिटल एक्स-रे और लिखित योजना — इससे पहले कि कुछ दर्द करे।",
    },
    icon: "stethoscope",
    includes: [
      { en: "Scaling & polishing", hi: "स्केलिंग और पॉलिशिंग" },
      { en: "Tooth-coloured fillings", hi: "दांत के रंग की फिलिंग" },
      { en: "Digital X-rays in-house", hi: "क्लिनिक में डिजिटल एक्स-रे" },
    ],
    active: true,
  },
  {
    id: "root-canal",
    title: { en: "Root canal treatment", hi: "रूट कैनाल उपचार" },
    blurb: {
      en: "Microscope-assisted root canals, usually in one sitting, with a crown planned so the tooth keeps working for years.",
      hi: "माइक्रोस्कोप की मदद से रूट कैनाल, आमतौर पर एक ही बैठक में, और साथ में क्राउन की योजना ताकि दांत सालों काम करे।",
    },
    icon: "shield",
    includes: [
      { en: "Painless anaesthesia protocol", hi: "दर्द रहित एनेस्थीसिया प्रोटोकॉल" },
      { en: "Single-visit treatment", hi: "एक बैठक में उपचार" },
      { en: "Zirconia & ceramic crowns", hi: "ज़िरकोनिया और सेरामिक क्राउन" },
    ],
    active: true,
  },
  {
    id: "implants",
    title: { en: "Implants & replacements", hi: "इम्प्लांट एवं दांत बदलना" },
    blurb: {
      en: "A missing tooth replaced with an implant, bridge or denture — planned on a scan so the bite stays even.",
      hi: "खोए दांत की जगह इम्प्लांट, ब्रिज या डेन्चर — स्कैन पर योजना ताकि काटने का संतुलन बना रहे।",
    },
    icon: "bone",
    includes: [
      { en: "CBCT-guided planning", hi: "CBCT आधारित योजना" },
      { en: "Single & full-arch implants", hi: "एक और पूरे जबड़े के इम्प्लांट" },
      { en: "Bridges & dentures", hi: "ब्रिज और डेन्चर" },
    ],
    active: true,
  },
  {
    id: "braces",
    title: { en: "Braces & clear aligners", hi: "ब्रेसेस एवं क्लियर एलाइनर" },
    blurb: {
      en: "Straightening for teenagers and adults, with a digital preview of the result before you commit.",
      hi: "किशोरों और वयस्कों के लिए दांत सीधे करना, शुरू करने से पहले नतीजे का डिजिटल प्रीव्यू।",
    },
    icon: "sparkle",
    includes: [
      { en: "Metal & ceramic braces", hi: "मेटल और सेरामिक ब्रेसेस" },
      { en: "Invisible aligners", hi: "अदृश्य एलाइनर" },
      { en: "Retainers & reviews", hi: "रिटेनर और समीक्षा" },
    ],
    active: true,
  },
  {
    id: "child-dentistry",
    title: { en: "Children's dentistry", hi: "बच्चों की दंत चिकित्सा" },
    blurb: {
      en: "First visits, sealants and gentle fillings, at a pace that suits a nervous six-year-old.",
      hi: "पहली विज़िट, सीलेंट और कोमल फिलिंग, घबराए छह साल के बच्चे की रफ़्तार से।",
    },
    icon: "baby",
    includes: [
      { en: "Child's first check-up", hi: "बच्चे की पहली जाँच" },
      { en: "Sealants & fluoride", hi: "सीलेंट और फ्लोराइड" },
      { en: "Milk-tooth crowns", hi: "दूध के दांतों के क्राउन" },
    ],
    active: true,
  },
  {
    id: "cosmetic",
    title: { en: "Whitening & smile design", hi: "व्हाइटनिंग एवं स्माइल डिज़ाइन" },
    blurb: {
      en: "Stains lifted, chips repaired and veneers shaped to your face — brighter, not unnaturally white.",
      hi: "दाग हटाना, टूटा किनारा सुधारना और चेहरे के अनुसार विनीयर — चमकीला, कृत्रिम सफ़ेद नहीं।",
    },
    icon: "flower",
    includes: [
      { en: "In-chair whitening", hi: "क्लिनिक में व्हाइटनिंग" },
      { en: "Composite bonding", hi: "कम्पोज़िट बॉन्डिंग" },
      { en: "Porcelain veneers", hi: "पोर्सलीन विनीयर" },
    ],
    active: true,
  },
];

export const faqs: Faq[] = [
  {
    id: "faq-walkin",
    q: { en: "Do I need an appointment, or can I walk in?", hi: "क्या अपॉइंटमेंट ज़रूरी है या सीधे आ सकते हैं?" },
    a: {
      en: "Walk-ins are welcome between 9 and 11 am and again from 5 to 7 pm for emergencies, though booked patients are seen first. Requesting a slot here takes about a minute and saves you the wait.",
      hi: "आपात स्थिति के लिए सुबह 9 से 11 और शाम 5 से 7 बजे के बीच सीधे भी आ सकते हैं, लेकिन बुक किए गए मरीज़ों को पहले देखा जाता है। यहाँ समय माँगने में लगभग एक मिनट लगता है और इंतज़ार बचता है।",
    },
    active: true,
  },
  {
    id: "faq-cost",
    q: { en: "What does a check-up cost?", hi: "जाँच का खर्च कितना है?" },
    a: {
      en: "A first consultation with X-rays is ₹500, adjusted against treatment if you go ahead the same month. A scaling and polish is ₹1,500. You always get a written estimate before treatment starts — no surprises at the desk.",
      hi: "एक्स-रे के साथ पहला परामर्श ₹500 है, जो उसी महीने इलाज कराने पर समायोजित हो जाता है। स्केलिंग और पॉलिश ₹1,500 है। इलाज शुरू होने से पहले लिखित अनुमान मिलता है — डेस्क पर कोई अचानक खर्च नहीं।",
    },
    active: true,
  },
  {
    id: "faq-insurance",
    q: { en: "Does dental insurance cover treatment?", hi: "क्या दंत बीमा इलाज कवर करता है?" },
    a: {
      en: "Many Indian health policies cover extractions, root canals and accidents but exclude cosmetic work and implants. We are cashless with Star Health, HDFC Ergo, Niva Bupa and ICICI Lombard; the desk checks your policy before treatment, not after.",
      hi: "कई भारतीय स्वास्थ्य पॉलिसियाँ निकासी, रूट कैनाल और दुर्घटना कवर करती हैं, लेकिन कॉस्मेटिक काम और इम्प्लांट शामिल नहीं होते। हम Star Health, HDFC Ergo, Niva Bupa और ICICI Lombard के साथ कैशलेस हैं; डेस्क इलाज से पहले पॉलिसी जाँचता है।",
    },
    active: true,
  },
  {
    id: "faq-pain",
    q: { en: "Will a root canal hurt?", hi: "क्या रूट कैनाल में दर्द होता है?" },
    a: {
      en: "The tooth is numbed before we start, and most patients describe the appointment as long but not painful. Expect mild soreness for two or three days, managed with the painkiller we prescribe. If pain increases after 48 hours, call us.",
      hi: "शुरू करने से पहले दांत सुन्न किया जाता है, और ज़्यादातर मरीज़ इसे लंबा पर दर्द रहित बताते हैं। दो-तीन दिन हल्की संवेदनशीलता रह सकती है, जिसके लिए हम दर्द निवारक देते हैं। 48 घंटे बाद दर्द बढ़े तो हमें बताएँ।",
    },
    active: true,
  },
  {
    id: "faq-whitening",
    q: { en: "Is teeth whitening safe for enamel?", hi: "क्या दांत सफ़ेद करना इनेमल के लिए सुरक्षित है?" },
    a: {
      en: "Professional whitening at controlled strength does not damage enamel. You may feel sensitivity for a day or two. We check for cavities and gum disease first, because whitening over an untreated problem only makes it worse.",
      hi: "नियंत्रित ताकत से पेशेवर व्हाइटनिंग इनेमल को नुकसान नहीं पहुँचाती। एक-दो दिन संवेदनशीलता हो सकती है। पहले कैविटी और मसूड़ों की बीमारी जाँची जाती है, क्योंकि बिना इलाज वाली समस्या पर व्हाइटनिंग उसे बढ़ा देती है।",
    },
    active: true,
  },
  {
    id: "faq-child",
    q: { en: "When should my child first see a dentist?", hi: "बच्चे को पहली बार दंत चिकित्सक कब दिखाएँ?" },
    a: {
      en: "By the first birthday, or within six months of the first tooth. The first visit is a short, friendly look — no drilling, no needles — so the chair never becomes a frightening place.",
      hi: "पहले जन्मदिन तक, या पहले दांत आने के छह महीने के भीतर। पहली विज़िट छोटी और दोस्ताना जाँच होती है — कोई ड्रिल नहीं, कोई सुई नहीं — ताकि कुर्सी कभी डरावनी जगह न बने।",
    },
    active: true,
  },
  {
    id: "faq-cancel",
    q: { en: "What is your cancellation policy?", hi: "रद्द करने का नियम क्या है?" },
    a: {
      en: "You can reschedule or cancel free of charge up to four hours before the appointment. Call the desk or reply to the confirmation message; long treatments need a little more notice so the slot can be offered to someone in pain.",
      hi: "अपॉइंटमेंट से चार घंटे पहले तक आप बिना शुल्क बदल या रद्द कर सकते हैं। डेस्क पर कॉल करें या पुष्टि संदेश का जवाब दें; लंबे इलाज के लिए थोड़ा अधिक समय दें ताकि वह समय किसी दर्द वाले मरीज़ को मिल सके।",
    },
    active: true,
  },
];

export const testimonials: Testimonial[] = [
  {
    name: { en: "Ritu S.", hi: "रितु एस." },
    context: { en: "Patient since 2019 · Indiranagar", hi: "2019 से मरीज़ · इंदिरानगर" },
    quote: {
      en: "I came in convinced I needed an implant. Dr. Rao showed me the X-ray, saved the tooth with a root canal instead, and it has been fine for two years.",
      hi: "मैं इम्प्लांट के लिए तैयार होकर आई थी। डॉ. राव ने एक्स-रे दिखाया, रूट कैनाल से दांत बचा लिया, और दो साल से सब ठीक है।",
    },
  },
  {
    name: { en: "Anil M.", hi: "अनिल एम." },
    context: { en: "Clear aligners · 2025", hi: "क्लियर एलाइनर · 2025" },
    quote: {
      en: "Fourteen months of aligners and nobody at work noticed. Dr. Bose sent a reminder before every tray change, which is the only reason I finished on time.",
      hi: "चौदह महीने एलाइनर और ऑफ़िस में किसी ने नहीं देखा। डॉ. बोस हर ट्रे बदलने से पहले याद दिलाती थीं, इसीलिए मैं समय पर पूरा कर पाया।",
    },
  },
  {
    name: { en: "Priya K.", hi: "प्रिया के." },
    context: { en: "Mother of two · New patient", hi: "दो बच्चों की माँ · नई मरीज़" },
    quote: {
      en: "My six-year-old asked when we could go back. Dr. Iyer let him hold the mirror and count his own teeth before she looked at anything.",
      hi: "मेरे छह साल के बेटे ने पूछा कि हम फिर कब जाएँगे। डॉ. अय्यर ने कुछ देखने से पहले उसे आईना पकड़ने और अपने दांत गिनने दिए।",
    },
  },
];
