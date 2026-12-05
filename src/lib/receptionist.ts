import type { Lang, Localized } from "./types";
import { clinic, clinicHours, doctors, services } from "../data/clinic";
import { fetchAvailability } from "./api";

export type ReplyKind = "info" | "action" | "confirm" | "cancel" | "safety" | "emergency";

export interface ChatReply {
  text: string;
  suggestions: string[];
  kind: ReplyKind;
  cta?: "book" | "human";
}

export const STARTER_QUESTIONS: Localized[] = [
  { en: "What are your opening hours?", hi: "क्लिनिक कब खुलता है?" },
  { en: "Which doctors are available?", hi: "कौन से डॉक्टर उपलब्ध हैं?" },
  { en: "What services do you offer?", hi: "आप कौन-सी सेवाएँ देते हैं?" },
  { en: "How can I request an appointment?", hi: "अपॉइंटमेंट के लिए कैसे अनुरोध करें?" },
];

export const suggestions = {
  hours: (lang: Lang) => lang === "hi" ? "हमारी क्लिनिक के घंटे क्या हैं?" : "What are your opening hours?",
  doctors: (lang: Lang) => lang === "hi" ? "कौन से डॉक्टर उपलब्ध हैं?" : "Which doctors are available?",
  services: (lang: Lang) => lang === "hi" ? "आप कौन-सी सेवाएँ देते हैं?" : "What services do you offer?",
  book: (lang: Lang) => lang === "hi" ? "अपॉइंटमेंट के लिए कैसे अनुरोध करें?" : "How can I request an appointment?",
  location: (lang: Lang) => lang === "hi" ? "क्लिनिक तक कैसे पहुँचें?" : "How do I get to the clinic?",
  human: (lang: Lang) => lang === "hi" ? "कर्मचारी से बात करें" : "Speak to staff",
};

export function consultingDays(slots: Record<string, string[]>, lang: Lang): string {
  if (!slots) return "";
  const daysArray = Object.entries(slots)
    .filter(([, times]) => times.length > 0)
    .sort(([a], [b]) => a.localeCompare(b));
  if (daysArray.length === 0) return "";

  const dayStringsHindi = daysArray.slice(0, 5).map(([date]) => {
    const d = new Date(date);
    return "• " + d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
  });
  const dayStringsEnglish = daysArray.slice(0, 5).map(([date]) => {
    const d = new Date(date);
    return "• " + d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  });

  if (lang === "hi") {
    return "उपलब्ध तारीखें: " + dayStringsHindi.join(" ");
  }
  return "Available dates: " + dayStringsEnglish.join(" ");
}

export async function bookAppointment(): Promise<void> {
  const doctorId = doctors?.[0]?.id ?? "aravind";
  const today = new Date().toISOString().split("T")[0];
  const days = 21;

  try {
    await fetchAvailability(doctorId, today, days);
    // Availability fetched; slots used for validation in the AppointmentsPage component
  } catch (err) {
    console.error("Failed to fetch availability:", err);
  }
}

export function hoursReply(lang: Lang): { text: string; suggestions: string[] } {
  const morning = clinicHours.morning?.en ?? "9 AM - 12 PM";
  const evening = clinicHours.evening?.en ?? "1 PM - 6 PM";

  const textHindi = "हम सोमवार से शनिवार तक खुले रहते हैं:\n• सुबह का सत्र — " + (clinicHours.morning?.hi ?? "सुबह 9 बजे से दोपहर 12 बजे तक") + "\n• शाम का सत्र — " + (clinicHours.evening?.hi ?? "दोपहर 1 बजे से शाम 6 बजे तक") + "\nरविवार को क्लिनिक बंद रहता है। रिसेप्शन " + (clinicHours.reception?.hi ?? "रीसेप्शन सुबह 8:30 बजे तक फ़ोन उठाता है") + " तक फ़ोन उठाता है, और मैं चौबीसों घंटे यहाँ हूँ.";
  const textEnglish = "We're open Monday to Saturday:\n• Morning session — " + morning + "\n• Evening session — " + evening + "\nSundays the clinic is closed. The front desk answers phones until 8:30 pm, and I'm here around the clock.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.doctors(lang), suggestions.hours(lang)],
  };
}

export function doctorsReply(lang: Lang): { text: string; suggestions: string[] } {
  const docList = doctors.map((doctor) =>
    lang === "hi" ? "• " + doctor.name.hi + " — " + doctor.specialty.hi : "• " + doctor.name.en + " — " + doctor.specialty.en
  ).join("\n");

  const textHindi = "इस हफ़्ते हमारे चार स्थायी डॉक्टर उपलब्ध हैं:\n" + docList + "\n\nकिसी एक के लिए अनुरोध करना है? मुझे नाम बताएँ, या अपॉइंटमेंट पेज पर चुनें.";
  const textEnglish = "Four resident doctors are consulting this week:\n" + docList + "\n\nIf you'd like a slot with one of them, tell me the name or choose them on the Appointments page.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.services(lang), suggestions.hours(lang)],
  };
}

export function servicesReply(lang: Lang): { text: string; suggestions: string[] } {
  const svcList = services.slice(0, 6).map((service) =>
    lang === "hi" ? "• " + (service.title?.hi ?? "सेवा") : "• " + (service.title?.en ?? "Service")
  ).join("\n");

  const textHindi = "क्लिनिक में मुख्य सेवाएँ हैं:\n" + svcList + "\n\nसाथ ही टेलीकंसल्टेशन, घाव की देखभाल और यात्रा टीकाकरण भी। पूरी सूची \"सेवाएँ\" पेज पर है.";
  const textEnglish = "Our core services are:\n" + svcList + "\n\nWe also offer teleconsultation, wound care and travel vaccinations. The Services page has the full list.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.doctors(lang), suggestions.hours(lang)],
  };
}

export function locationReply(lang: Lang): { text: string; suggestions: string[] } {
  const address = clinic.address.lines?.join("\n") ?? "152, 2nd Floor, MG Road";
  const landmark = clinic.address.landmark?.en ?? "Near Indiranagar Police Station";

  const textHindi = "हम यहाँ हैं:\n" + address + "\n\n" + (clinic.address.landmark?.hi ?? landmark) + "\n\nपार्किंग: दो बेसमेंट स्तर, कामकाजी दिनों में शाम 5 बजे से वैले। प्रवेश द्वार बिना सीढ़ी का है.\nफ़ोन: " + clinic.phone;
  const textEnglish = "We're at:\n" + address + "\n\n" + landmark + "\n\nParking: two basement levels, with valet from 5 pm on weekdays. The entrance is step-free.\nPhone: " + clinic.phone;

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.hours(lang), suggestions.book(lang), suggestions.human(lang)],
  };
}

export function feesReply(lang: Lang): { text: string; suggestions: string[] } {
  const docFeeList = doctors.map((doctor) =>
    lang === "hi" ? "• " + doctor.name.hi + " — ₹" + (doctor.fee ?? "500") : "• " + doctor.name.en + " — ₹" + (doctor.fee ?? "500")
  ).join("\n");

  const textHindi = "परामर्श शुल्क:\n" + docFeeList + "\n\nहम 14 बीमा कंपनियों के साथ कैशलेस हैं, जिनमें Star Health, HDFC Ergo, Niva Bupa और ICICI Lombard शामिल हैं। पॉलिसी कार्ड और फ़ोटो ID लाएँ — फ्रंट डेस्क परामर्श से पहले पात्रता जाँच लेता है। UPI, कार्ड और नकद स्वीकार हैं.";
  const textEnglish = "Consultation fees:\n" + docFeeList + "\n\nWe're cashless with 14 insurers, including Star Health, HDFC Ergo, Niva Bupa and ICICI Lombard. Bring your policy card and photo ID — the desk verifies eligibility before the consultation. UPI, cards and cash are all accepted.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.services(lang), suggestions.hours(lang)],
  };
}

export function emergencyReply(lang: Lang): ChatReply {
  const textHindi = "यह आपात स्थिति जैसा लग रहा है। कृपया तुरंत **108** पर कॉल करें या नज़दीकी इमरजेंसी विभाग जाएँ — कॉलबैक का इंतज़ार न करें.\n\nकेयरपॉइंट क्लिनिक आपातकालीन सेवा नहीं है, इसलिए मुझे आपको क्लिनिक के लिए इंतज़ार करने की सलाह नहीं दूँगा। चिकित्सीय मदद के लिए क्लिनिक का नंबर " + clinic.phone + " है, लेकिन तुरंत मदद के लिए 108 ही सही है.";
  const textEnglish = "This sounds like an emergency. Please call **108** now, or go to the nearest emergency department — please do not wait for a callback.\n\nCarePoint is not an emergency service, so I won't keep you waiting on the clinic. For urgent medical help, 108 is the right call; our reception can be reached on " + clinic.phone + " afterwards.";

  return {
    kind: "info",
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.human(lang)],
  };
}

export function medicalSafetyReply(lang: Lang): ChatReply {
  const textHindi = "मैं इसमें मदद नहीं कर सकता — केयरपॉइंट का रिसेप्शनिस्ट होने के नाते मैं बीमारी नहीं बता सकता, रिपोर्ट नहीं समझा सकता और दवा नहीं सुझा सकता। यह सुरक्षा के लिए ज़रूरी है.";
  const textEnglish = "I'm not able to help with that one — as the clinic's receptionist I can't diagnose, interpret reports or suggest medication. That limit is deliberate.";

  return {
    kind: "info",
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.human(lang), suggestions.doctors(lang)],
  };
}

export function bookingReply(lang: Lang, slots?: Record<string, string[]>): { text: string; suggestions: string[] } {
  const nextLineHindi = slots && Object.keys(slots).length > 0
    ? "उदाहरण के लिए, उपलब्ध तारीखों में से चुनें: " + Object.keys(slots).slice(0, 3).map((d) => {
        const date = new Date(d);
        return date.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
      }).join(" ")
    : "";

  const nextLineEnglish = slots && Object.keys(slots).length > 0
    ? "For example, available dates: " + Object.keys(slots).slice(0, 3).map((d) => {
        const date = new Date(d);
        return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      }).join(" ")
    : "";

  const textHindi = "अपॉइंटमेंट का अनुरोध करना आसान है — ऊपर \"अपॉइंटमेंट\" पेज खोलें और बताएं:\n• आपका नाम और मोबाइल नंबर\n• पसंदीदा डॉक्टर (या \"कोई पसंद नहीं\")\n• पसंदीदा तारीख़ और समय\n\n" + nextLineHindi + "\nअनुरोध होता है, पक्की बुकिंग नहीं — रिसेप्शनिस्ट दो कामकाजी घंटों में कॉल करके पुष्टि करता है.";
  const textEnglish = "Requesting an appointment takes about a minute — open the Appointments page and tell us:\n• your name and mobile number\n• your preferred doctor (or \"no preference\")\n• a date and time that suits you\n\n" + nextLineEnglish + "\nIt's a request rather than a confirmed booking: a receptionist calls within two working hours to confirm.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.doctors(lang), suggestions.hours(lang), suggestions.human(lang)],
  };
}

export function hoursIntent(lang: Lang): ChatReply {
  return { ...hoursReply(lang), kind: "info" };
}

export function doctorsIntent(lang: Lang): ChatReply {
  return { ...doctorsReply(lang), kind: "info" };
}

export function servicesIntent(lang: Lang): ChatReply {
  return { ...servicesReply(lang), kind: "info" };
}

export function locationIntent(lang: Lang): ChatReply {
  return { ...locationReply(lang), kind: "info" };
}

export function feesIntent(lang: Lang): ChatReply {
  return { ...feesReply(lang), kind: "info" };
}

export function cancelReply(lang: Lang): ChatReply {
  const textHindi = "अपॉइंटमेंट से चार घंटे पहले तक बिना शुल्क बदलाव या रद्द किया जा सकता है.\n\nआप " + clinic.phone + " पर कॉल कर सकते हैं, WhatsApp (" + clinic.whatsapp + ") पर संदेश भेज सकते हैं, या मुझे बता सकते हैं — मैं संदेश फ्रंट डेस्क तक पहुँचा दूँगा. इस डेमो में संदेश वास्तविक क्लिनिक तक नहीं जाते.";
  const textEnglish = "You can change or cancel free of charge up to four hours before the appointment.\n\nCall " + clinic.phone + ", message us on WhatsApp (" + clinic.whatsapp + "), or tell me here and I'll pass a note to the front desk. In this demo, notes don't reach a real clinic.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.hours(lang), suggestions.human(lang)],
    kind: "info",
  };
}

export function humanReply(lang: Lang): ChatReply {
  const textHindi = "बिल्कुल — फ्रंट डेस्क सुबह 8 बजे से रात 8:30 बजे तक उपलब्ध है.\n\n• फ़ोन: " + clinic.phone + "\n• WhatsApp: " + clinic.whatsapp + "\n• ईमेल: " + clinic.email + "\n\nक्लिनिक सोमवार–शनिवार खुला है, दोपहर 1 से शाम 4 बजे तक बंद। आप \"संपर्क\" पेज पर सारी जानकारी पा सकते हैं.";
  const textEnglish = "Of course — the front desk is available from 8 am to 8:30 pm.\n\n• Phone: " + clinic.phone + "\n• WhatsApp: " + clinic.whatsapp + "\n• Email: " + clinic.email + "\n\nThe clinic is open Monday–Saturday, and closed between 1 pm and 4 pm. The Visit us page has everything in one place.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.hours(lang), suggestions.location(lang)],
    kind: "info",
  };
}

export function greeting(lang: Lang): ChatReply {
  const textHindi = "नमस्ते, मैं केयरपॉइंट की AI रिसेप्शनिस्ट हूँ। क्लिनिक का समय, डॉक्टर, सेवाएँ, पता या अपॉइंटमेंट — कुछ भी पूछें.\n\nध्यान दें: मैं चिकित्सीय सलाह नहीं दे सकती; वैसे सवाल डॉक्टर के लिए हैं.";
  const textEnglish = "Namaste — I'm the CarePoint AI receptionist. Ask me about our hours, doctors, services or an appointment request.\n\nOne thing to know: I can't give medical advice, but I can put clinical questions in front of a doctor.";

  return {
    kind: "info",
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: STARTER_QUESTIONS.map((q) => q[lang]),
  };
}

export function thanks(lang: Lang): ChatReply {
  const textHindi = "कोई बात नहीं — अच्छा दिन रहे। अगर कुछ और चाहिए तो मैं यहाँ हूँ, दिन हो या रात.";
  const textEnglish = "You're very welcome. If anything else comes up, I'm here — day or night.";

  return {
    text: lang === "hi" ? textHindi : textEnglish,
    suggestions: [suggestions.book(lang), suggestions.hours(lang)],
    kind: "info",
  };
}

export function respond(input: string, lang: Lang): ChatReply {
  const normalized = input.toLowerCase().replace(/[?!.,;:"'()[{\]}]/g, " ").replace(/\s+/g, " ").trim();

  if (!normalized) {
    return greeting(lang);
  }

  if (normalized.includes("namaste") || normalized.includes("नमस्ते") || normalized.includes("hello") || normalized.includes("hi") || normalized.includes("hey")) {
    return greeting(lang);
  }

  if (normalized.includes("thank") || normalized.includes("thanks") || normalized.includes("धन्यवाद") || normalized.includes("bye") || normalized.includes("goodbye") || normalized.includes("अलविदा")) {
    return thanks(lang);
  }

  if (normalized.includes("chest pain") || normalized.includes("heart attack") || normalized.includes("can't breathe") || normalized.includes("cannot breathe") || normalized.includes("breathless") || normalized.includes("unconscious") || normalized.includes("severe bleeding") || normalized.includes("stroke") || normalized.includes("सीने में दर्द") || normalized.includes("दिल का दौरा") || normalized.includes("सांस नहीं") || normalized.includes("आपात")) {
    return emergencyReply(lang);
  }

  if (normalized.includes("fever") || normalized.includes("temperature") || normalized.includes("pain") || normalized.includes("cough") || normalized.includes("cold") || normalized.includes("headache") || normalized.includes("migraine") || normalized.includes("vomit") || normalized.includes("नहीं") || normalized.includes("जुकाम")) {
    return medicalSafetyReply(lang);
  }

  if (normalized.includes("hour") || normalized.includes("hours") || normalized.includes("open") || normalized.includes("opening") || normalized.includes("timing") || normalized.includes("timings") || normalized.includes("कब") || normalized.includes("समय")) {
    return hoursIntent(lang);
  }

  if (normalized.includes("doctor") || normalized.includes("doctors") || normalized.includes("डॉक्टर") || normalized.includes("विशेषज्ञ") || normalized.includes("कौन")) {
    return doctorsIntent(lang);
  }

  if (normalized.includes("service") || normalized.includes("services") || normalized.includes("ट्रीट") || normalized.includes("facility") || normalized.includes("facilities") || normalized.includes("सेवा") || normalized.includes("सेवाएँ")) {
    return servicesIntent(lang);
  }

  if (normalized.includes("where") || normalized.includes("address") || normalized.includes("location") || normalized.includes("पता") || normalized.includes("कहाँ")) {
    return locationIntent(lang);
  }

  if (normalized.includes("insurance") || normalized.includes("fee") || normalized.includes("fees") || normalized.includes("cost") || normalized.includes("price") || normalized.includes("charge") || normalized.includes("payment") || normalized.includes("upi") || normalized.includes("card") || normalized.includes("बीमा") || normalized.includes("फीस") || normalized.includes("शुल्क")) {
    return feesIntent(lang);
  }

  if (normalized.includes("cancel") || normalized.includes("reschedule") || normalized.includes("रद्द") || normalized.includes("बदल") || normalized.includes("स्थगित")) {
    return cancelReply(lang);
  }

  if (normalized.includes("human") || normalized.includes("receptionist") || normalized.includes("कर्मचारी") || normalized.includes("कर्मचारी से बात")) {
    return humanReply(lang);
  }

  return {
    kind: "info",
    text: lang === "hi"
      ? "मैं ठीक से समझ नहीं पाया। मैं क्लिनिक के प्रशासनिक सवालों में मदद कर सकता हूँ: समय, डॉक्टर, सेवाएँ, पता, बीमा और अपॉइंटमेंट।\nचिकित्सीय सवाल के लिए मुझे डॉक्टर या क्लिनिक स्टाफ से जोड़ सकता हूँ, या आप " + clinic.phone + " पर कॉल कर सकते हैं."
      : "I didn't quite catch that. I can help with the clinic's administrative questions — hours, doctors, services, directions, insurance and appointment requests.\n\nFor anything clinical, I'll connect you with a doctor or our staff, and you can always call " + clinic.phone + ".",
    suggestions: [suggestions.book(lang), suggestions.hours(lang), suggestions.human(lang)],
  };
}