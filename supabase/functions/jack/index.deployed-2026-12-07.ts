// Jack function, exactly as deployed.
// Project aohuvtnukfkbeyrzdol, function jack, deployed 2026-12-07 18:46 EET.
// sha256 of the code below this comment block: 4c2276bb38788a3360f62714a3019d7545c0e10a205b5f2c4f4c549d7b8dd18a
// 70,576 characters. To roll back, deploy this file as-is; the comment lines are ignored by Deno.
// @ts-nocheck
// Jack Bot — ATLAS 19
// One endpoint for the site's chat. Keys live here, never in the page.
// Order: Gemini (key 1) -> Gemini (key 2) -> Groq. Same persona and the same
// source passages reach all three, so an answer does not change shape when a key runs out.
//
// Deploy:  supabase functions deploy jack        (verify_jwt stays ON)
// Books:   kept in the storage bucket below, seeded once from the site, read from memory
//          after that. The page never downloads a book to ask a question.
// Secrets: GEMINI_KEY_1, GEMINI_KEY_2, GROQ_KEY
//
// Caller check, before any book or model work: the request carries the same name + pin the
// app already signs in with, and this function asks the database's own atlas_login whether
// that account exists and is an admin. Not an admin, or no account: 403 and stop. The pin is
// never logged and never echoed.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const GEMINI_MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";
const GEMINI_MODEL_2 = Deno.env.get("GEMINI_MODEL_2") || "gemini-3.5-flash";
const GROQ_MODEL = Deno.env.get("GROQ_MODEL") || "openai/gpt-oss-120b";

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

type Body = {
  name?: string;
  pin?: string;
  sys?: string;
  user?: string;
  messages?: { role: string; content: string }[];
  image?: { mime: string; b64: string };
  temperature?: number;
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

// true only for a real account with admin rights; false for everyone else, including errors
async function isAdminCaller(name?: string, pin?: string) {
  if (!name || !pin || !SUPABASE_URL || !SERVICE_KEY) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/atlas_login`, {
      method: "POST",
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_name: name, p_pin: pin, p_create: false }),
    });
    if (!r.ok) return false;
    const j = await r.json();
    return j?.status === "ok" && j?.admin === true;
  } catch {
    return false;
  }
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

function parts(b: Body) {
  // the page sends a finished prompt; plain messages are accepted too
  if (b.sys || b.user) {
    const user = b.user ?? (b.messages ?? []).map((m) => m.content).join("\n");
    return { sys: b.sys ?? "", user };
  }
  const msgs = b.messages ?? [];
  const sys = msgs.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const user = msgs.filter((m) => m.role !== "system").map((m) => m.content).join("\n");
  return { sys, user };
}

async function gemini(key: string, model: string, sys: string, user: string, b: Body) {
  const payload = {
    system_instruction: sys ? { parts: [{ text: sys }] } : undefined,
    contents: [{
      role: "user",
      parts: b.image
        ? [{ text: user }, { inline_data: { mime_type: b.image.mime, data: b.image.b64 } }]
        : [{ text: user }],
    }],
    generationConfig: {
      temperature: b.temperature ?? 0.25,
      topP: 0.95,
      maxOutputTokens: 1024,
    },
  };
  const r = await fetch(
    `${GEMINI_BASE}/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) },
  );
  if (!r.ok || !r.body) throw new Error(`gemini ${model} ${r.status}`);
  return r;
}

async function groq(key: string, sys: string, user: string, b: Body, model?: string) {
  const messages: { role: string; content: string }[] = [];
  if (sys) messages.push({ role: "system", content: sys });
  messages.push({ role: "user", content: user });
  const r = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: model || GROQ_MODEL,
      messages,
      temperature: b.temperature ?? 0.25,
      max_tokens: 1024,
      stream: true,
    }),
  });
  if (!r.ok || !r.body) throw new Error(`groq ${r.status}`);
  return r;
}

// Turn each provider's stream into plain text chunks, so the page reads one shape.
function textStream(upstream: ReadableStream<Uint8Array>, kind: "gemini" | "groq") {
  const reader = upstream.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  return new ReadableStream({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        let out = "";
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const data = t.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try {
            const j = JSON.parse(data);
            if (kind === "gemini") {
              const p = j?.candidates?.[0]?.content?.parts ?? [];
              for (const part of p) if (part.text) out += part.text;
            } else {
              out += j?.choices?.[0]?.delta?.content ?? "";
            }
          } catch { /* a partial line: keep it for the next read */ }
        }
        if (out) {
          controller.enqueue(encoder.encode(out));
          return;
        }
      }
    },
    cancel(reason) {
      reader.cancel(reason);
    },
  });
}

// the same Arabic -> English term map the page carries, so a question worded the way a
// student talks still finds the English book text
const window = { ATLAS_GLOSSARY: {
 "حمض": "acid gastric acid",
 "اكل": "food eating meal",
 "الاكل": "food eating meal",
 "بتفرز": "secretion secrete",
 "تفرز": "secretion secrete",
 "بيفرز": "secretion secrete",
 "اكتر": "increase more",
 "زياده": "increase",
 "الاثنا": "duodenal duodenum",
 "الاثني": "duodenal duodenum",
 "فرق بين": "difference between",
 "مراحل": "stages",
 "أنواع": "types",
 "تركيب": "structure",
 "وظيفة": "function",
 "رسم": "diagram figure",
 "سلايد": "slide",
 "ملخص": "summary",
 "مذاكرة": "study",
 "امتحان": "exam",
 "الملوية البوابية": "helicobacter pylori",
 "بكتيريا": "bacteria",
 "فقر الدم": "anemia",
 "فقدان الوزن": "weight loss",
 "انتفاخ": "bloating",
 "غثيان": "nausea",
 "قيء": "vomiting",
 "حرقان": "heartburn",
 "نزيف": "hemorrhage bleeding",
 "حاصرات": "blockers antagonists",
 "مثبطات مضخة البروتون": "proton pump inhibitors PPIs",
 "مضادات الحموضة": "antacids",
 "أدوية": "drugs",
 "دواء": "drug",
 "جرعة": "dose",
 "أسباب": "causes",
 "هرمون": "hormone",
 "البيكربونات": "bicarbonate",
 "المخاط": "mucus",
 "الببسين": "pepsin",
 "حمض المعدة": "gastric acid",
 "الانقباض": "contraction",
 "التقلصات": "contractions peristalsis",
 "الحركة": "motility movement",
 "إفراز": "secretion",
 "المرارة": "gallbladder",
 "المستقيم": "rectum",
 "الشرج": "anus",
 "الأمعاء الغليظة": "large intestine",
 "الأمعاء الدقيقة": "small intestine",
 "المريء": "esophagus",
 "الاثني عشر": "duodenum",
 "قرحة المعدة": "gastric ulcer peptic ulcer",
 "قرحة الاثني عشر": "duodenal ulcer",
 "قرح": "ulcers",
 "عضلات": "muscles",
 "عضلة": "muscle",
 "الجدار": "wall",
 "جدار": "wall",
 "الخلفي": "posterior",
 "خلفي": "posterior",
 "البطن": "abdomen abdominal",
 "بطن": "abdomen",
 "الأمامي": "anterior",
 "الرباط": "ligament",
 "رباط": "ligament",
 "الأربية": "inguinal",
 "أربية": "inguinal",
 "الشريان": "artery",
 "شريان": "artery",
 "العصب": "nerve",
 "عصب": "nerve",
 "الوريد": "vein",
 "وريد": "vein",
 "الألياف": "fibers",
 "الأعصاب": "nerves",
 "الأوعية": "vessels",
 "الجلوكوز": "glucose",
 "سكر": "glucose sugar",
 "السكريات": "carbohydrate sugar",
 "الامتصاص": "absorption",
 "امتصاص": "absorption",
 "الهضم": "digestion",
 "هضم": "digestion",
 "البنكرياس": "pancreas",
 "الكبد": "liver",
 "المعده": "stomach",
 "المعده المعويه": "gastrointestinal",
 "الامعاء": "intestine bowel",
 "الامعاء الدقيقه": "small intestine",
 "القولون": "colon",
 "الاثنا عشر": "duodenum",
 "اللعاب": "saliva",
 "الانزيم": "enzyme",
 "الانزيمات": "enzyme",
 "الهرمون": "hormone",
 "الهرمونات": "hormone",
 "المناعه": "immunity",
 "البكتيريا": "bacteria",
 "الفيروس": "virus",
 "الفيروسات": "virus",
 "الطفيليات": "parasites",
 "الفطريات": "fungi",
 "الالتهاب": "inflammation",
 "القرحه": "ulcer",
 "قرحه": "ulcer",
 "النزيف": "bleeding hemorrhage",
 "التليف": "fibrosis",
 "النخر": "necrosis",
 "الورم": "tumor",
 "الخلايا": "cells",
 "الانسجه": "tissue",
 "الدم": "blood",
 "الفم": "mouth oral",
 "البلع": "swallowing deglutition",
 "العصاره": "juice secretion",
 "الحمض": "acid",
 "المضاد الحيوي": "antibiotic",
 "المضادات": "antibiotics",
 "المسكن": "analgesic",
 "الدوا": "drug",
 "الادويه": "drug",
 "الجرعه": "dose",
 "الاسهال": "diarrhea",
 "القيء": "vomiting",
 "التسمم": "poisoning toxicity",
 "العدوى": "infection",
 "الحراره": "fever",
 "الصفراء": "bile",
 "الانسولين": "insulin",
 "الكوليسترول": "cholesterol",
 "البروتين": "protein",
 "الدهون": "fat lipid",
 "الكربوهيدرات": "carbohydrate",
 "الفيتامينات": "vitamins",
 "الحديد": "iron",
 "الكالسيوم": "calcium",
 "الماء": "water",
 "العضلات": "muscle",
 "الاعصاب": "nerve",
 "التنفس": "respiration",
 "القلب": "heart",
 "الكليه": "kidney",
 "الجلد": "skin",
 "اللثه": "gingiva gum",
 "الاسنان": "teeth dental",
 "اللسان": "tongue",
 "الحلق": "pharynx throat",
 "المرئ": "esophagus",
 "القناه الهضميه": "digestive tract",
 "السكري": "diabetes",
 "السرطان": "cancer",
 "الاحماض الامينيه": "amino acids",
 "الاملاح": "salts",
 "الجهاز الهضمي": "gastrointestinal digestive",
 "الغدد": "glands",
 "الافرازات": "secretion",
 "الشهيه": "appetite",
 "الغثيان": "nausea",
 "الام": "pain",
 "الجراحه": "surgery",
 "العلاج": "treatment therapy",
 "الاعراض": "symptoms",
 "التشخيص": "diagnosis",
 "الميكروب": "microbe",
 "المناعيه": "immune",
 "التهاب الكبد": "hepatitis",
 "الانسجه الضامه": "connective tissue",
 "الخليه": "cell",
 "الغشاء": "membrane",
 "النقل": "transport",
 "الايض": "metabolism",
 "أعراض": "symptoms symptom clinical picture manifestations",
 "اعراض": "symptoms symptom clinical picture manifestations",
 "علامات": "signs manifestations",
 "علاج": "treatment therapy",
 "العلاج": "treatment therapy",
 "بيعالج": "treatment",
 "تشخيص": "diagnosis",
 "المضاعفات": "complications",
 "مضاعفات": "complications",
 "انتقال": "transmission transmitted",
 "الانتقال": "transmission transmitted",
 "بيتنتقل": "transmission transmitted",
 "عدوى": "infection infected",
 "العدوى": "infection infected",
 "بيسبب": "causes cause",
 "بيسببوا": "causes",
 "دورة": "cycle",
 "الحياة": "life",
 "دورة الحياة": "life cycle",
 "مضيف": "host",
 "المضيف": "host",
 "نهائي": "definitive final",
 "وسيط": "intermediate",
 "بيوض": "eggs ova",
 "بيض": "eggs ova",
 "طور": "stage",
 "الطور": "stage",
 "معدي": "infective",
 "المعدي": "infective",
 "يرقة": "larva larvae",
 "يرقات": "larvae",
 "طفيل": "parasite",
 "طفيليات": "parasites",
 "دودة": "worm",
 "ديدان": "worms",
 "بلهارسيا": "schistosoma schistosomiasis bilharzia",
 "البلهارسيا": "schistosoma schistosomiasis bilharzia",
 "بلهارزيا": "schistosoma bilharzia",
 "اسكارس": "ascaris",
 "الاسكارس": "ascaris",
 "إسكارس": "ascaris",
 "إنتاميبا": "entamoeba",
 "انتاميبا": "entamoeba",
 "اميبا": "amoeba entamoeba",
 "أميبا": "amoeba entamoeba",
 "جيارديا": "giardia",
 "الجيارديا": "giardia",
 "كريبتوسبوريديوم": "cryptosporidium",
 "توكسوبلازما": "toxoplasma",
 "فاشيولا": "fasciola fascioliasis",
 "الفاشيولا": "fasciola fascioliasis",
 "اكينوكوكس": "echinococcus hydatid",
 "هيداتيد": "hydatid",
 "تينيا": "taenia",
 "التينيا": "taenia",
 "اسطوانية": "ascaris lumbricoides",
 "دبوسية": "enterobius vermicularis",
 "انتروبيوس": "enterobius",
 "شعرية": "trichuris trichiura whipworm",
 "هوك": "hook",
 "انكلوستوما": "ancylostoma",
 "نيكاتور": "necator",
 "سترونجيلويدس": "strongyloides",
 "كابيلاريا": "capillaria",
 "هيمينوليبس": "hymenolepis",
 "ديبيلوبوثريوم": "diphyllobothrium",
 "ديبيلديوم": "dipylidium",
 "هيتيروفيس": "heterophyes",
 "بالانتيديوم": "balantidium",
 "كبد": "liver hepatic",
 "الكبد": "liver hepatic",
 "امعاء": "intestine intestinal gut",
 "الأمعاء": "intestine intestinal gut",
 "القولون": "colon",
 "المعدة": "stomach gastric",
 "معدة": "stomach gastric",
 "قرحة": "ulcer",
 "القرحة": "ulcer",
 "سرطان": "cancer carcinoma",
 "فقر": "anemia anaemia",
 "الدم": "blood",
 "دم": "blood",
 "أنيميا": "anemia",
 "انيميا": "anemia",
 "حكة": "itching pruritus",
 "هرش": "itching pruritus",
 "إسهال": "diarrhea diarrhoea",
 "اسهال": "diarrhea diarrhoea",
 "إمساك": "constipation",
 "مغص": "colic pain",
 "ألم": "pain",
 "الم": "pain",
 "حرارة": "fever",
 "سخونة": "fever",
 "تضخم": "enlargement enlarged",
 "الطحال": "spleen",
 "طحال": "spleen",
 "الكبدية": "hepatic",
 "تشمع": "cirrhosis",
 "التهاب": "inflammation",
 "مناعي": "immune immunity",
 "مناعة": "immunity immune",
 "خطورة": "risk dangerous",
 "خطر": "risk",
 "الوقاية": "prevention prevention control",
 "وقاية": "prevention",
 "مكافحة": "control",
 "نظافة": "hygiene",
 "مياه": "water",
 "ماء": "water",
 "طعام": "food",
 "لحوم": "meat",
 "سمك": "fish",
 "خضار": "vegetables watercress",
 "بقول": "vegetation",
 "حلزون": "snail",
 "بعوض": "mosquito",
 "ذبابة": "fly",
 "صراصير": "cockroach",
 "تربة": "soil",
 "براز": "stool feces faeces",
 "البراز": "stool feces faeces",
 "فحص": "examination examination of",
 "تحليل": "analysis test",
 "عينة": "sample specimen",
 "صورة": "picture picture clinical",
 "دم خفي": "occult blood",
 "أعراض": "symptoms",
 "شرح": "explain",
 "اشرح": "explain",
 "اشرحلي": "explain",
 "فسر": "explain",
 "يعني": "meaning",
 "ايه": "what",
 "إيه": "what",
 "ليه": "why",
 "ازاي": "how",
 "إزاي": "how",
 "امتى": "when",
 "فين": "where",
 "مين": "who",
 "كام": "how many",
 "الفرق": "difference between",
 "فرق": "difference",
 "مقارنة": "comparison compare",
 "بين": "between",
 "كربوهيدرات": "carbohydrate carbohydrates",
 "الكربوهيدرات": "carbohydrate carbohydrates",
 "سكريات": "carbohydrates sugars",
 "السكريات": "carbohydrates sugars",
 "بروتين": "protein proteins",
 "البروتين": "protein proteins",
 "بروتينات": "proteins",
 "دهون": "fat lipids",
 "الدهون": "fat lipids",
 "إنزيم": "enzyme enzymes",
 "انزيم": "enzyme enzymes",
 "الإنزيمات": "enzymes",
 "هضم": "digestion digest",
 "الهضم": "digestion digest",
 "بتتهضم": "digestion digested",
 "امتصاص": "absorption absorbed",
 "الامتصاص": "absorption absorbed",
 "بيتمتص": "absorption absorbed",
 "امتصاصي": "absorption",
 "سكر": "sugar glucose",
 "الجلوكوز": "glucose",
 "جلوكوز": "glucose",
 "نشا": "starch",
 "النشا": "starch",
 "لاكتوز": "lactose",
 "اللاكتوز": "lactose",
 "سكروز": "sucrose",
 "مالتوز": "maltose",
 "فركتوز": "fructose",
 "جلايكوجين": "glycogen",
 "أيض": "metabolism",
 "الايض": "metabolism",
 "الأيض": "metabolism",
 "تمثيل": "metabolism",
 "بيليروبين": "bilirubin",
 "البيليروبين": "bilirubin",
 "صفراء": "jaundice bile",
 "الصفراء": "jaundice bile",
 "يرقان": "jaundice",
 "اليرقان": "jaundice",
 "كبدي": "hepatic liver",
 "الكبدي": "hepatic liver",
 "انزيمات": "enzymes",
 "بنكرياس": "pancreas pancreatic",
 "البنكرياس": "pancreas pancreatic",
 "أميلاز": "amylase",
 "اميليز": "amylase",
 "ليباز": "lipase",
 "ترايبسين": "trypsin",
 "بيبسين": "pepsin",
 "صوديوم": "sodium",
 "بوتاسيوم": "potassium",
 "نقل": "transport",
 "النقل": "transport",
 "بيت absorbed": "absorbed",
 "سوء": "mal",
 "امتصاصية": "absorption",

} as Record<string, string> };

// ---------------------------------------------------------------- books
// The book text lives in a storage bucket, not in the page. The first request that needs it
// seeds the bucket from the site's own copies and keeps them in this instance's memory; a
// warm instance answers a lookup without touching storage at all.
const BUCKET = Deno.env.get("JACK_BUCKET") || "jack-books";
const SITE = Deno.env.get("JACK_SITE") || "https://atlas19-qena.github.io";
const MAXC = 4, MINSCORE = 0.9;

type Books = {
  version: string;
  index: any;
  chunks: Record<string, any[]>;
  docs: any[];
  seededFrom: string;
  loadMs: number;
};
let BOOKS: Books | null = null;
let BOOKS_JOB: Promise<Books> | null = null;

function skey() {
  return { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` };
}

async function ensureBucket() {
  try {
    await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
      method: "POST",
      headers: { ...skey(), "Content-Type": "application/json" },
      body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }),
    });
  } catch { /* already there */ }
}

async function bucketGet(path: string) {
  if (!SUPABASE_URL || !SERVICE_KEY) return null;
  try {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, { headers: skey() });
    if (!r.ok) return null;
    return await r.text();
  } catch {
    return null;
  }
}

async function bucketPut(path: string, text: string) {
  if (!SUPABASE_URL || !SERVICE_KEY) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
      method: "POST",
      headers: { ...skey(), "Content-Type": "application/json", "x-upsert": "true" },
      body: text,
    });
    return r.ok;
  } catch {
    return false;
  }
}

async function siteGet(path: string) {
  const r = await fetch(`${SITE}/${path}`, { headers: { "Cache-Control": "no-cache" } });
  if (!r.ok) throw new Error(`site ${path} ${r.status}`);
  return await r.text();
}

// one index of every chunk: the text, its word counts and how garbled the scan is
function ensureDocs(all: any[]) {
  if (BOOKS && BOOKS.docs && BOOKS.docs.length === all.length) return BOOKS.docs;
  var N = all.length, avg = 0;
  const docs = all.map((c: any) => {
    const txt = norm(c.t), words = txt.split(" "), tf: Record<string, number> = {}, len = words.length;
    words.forEach((w: string) => { tf[w] = (tf[w] || 0) + 1; });
    avg += len;
    let bad = 0;
    words.forEach((w: string) => { if (w.length <= 2 || !/[aeiou]/.test(w)) bad++; });
    return { c, tf, len, txt, bad: len ? bad / len : 1 };
  });
  avg = avg / N;
  if (BOOKS) BOOKS.docs = docs;
  return docs;
}

async function loadBooks(): Promise<Books> {
  if (BOOKS) return BOOKS;
  if (BOOKS_JOB) return BOOKS_JOB;
  BOOKS_JOB = (async () => {
    const t0 = Date.now();
    /* v2 is the cleaned text: characters, bullets and line joins repaired, page numbers
       untouched. A versioned prefix means the new books are picked up on the next cold
       start without touching the files already in the bucket. */
    let indexText = await bucketGet("v2/index.json");
    let from = "bucket";
    if (!indexText) {
      indexText = await siteGet("books/v2/index.json");
      await ensureBucket();
      await bucketPut("v2/index.json", indexText);
      from = "site";
    }
    const index = JSON.parse(indexText);
    const chunks: Record<string, any[]> = {};
    const list: string[] = (index.subjects || []).map((s: any) => s.id);
    const files: Record<string, string> = {};
    (index.subjects || []).forEach((s: any) => { files[s.id] = String(s.file || `books/${s.id}.json`); });
    await Promise.all(list.map(async (id: string) => {
      let t = await bucketGet(`v2/${id}.json`);
      if (!t) {
        try {
          t = await siteGet(files[id]);
          await bucketPut(`v2/${id}.json`, t);
        } catch {
          return;
        }
      }
      try {
        const d = JSON.parse(t);
        chunks[id] = d.chunks || [];
      } catch { /* a broken book is skipped, not fatal */ }
    }));
    const books: Books = { version: String(index.built || "v1"), index, chunks, docs: [], seededFrom: from, loadMs: Date.now() - t0 };
    BOOKS = books;
    return books;
  })();
  try {
    return await BOOKS_JOB;
  } finally {
    BOOKS_JOB = null;
  }
}

// ---------------------------------------------------------------- retrieval
// The same search the page used to run, moved here so the page downloads no book.
var current = "all";
/* the book the router named for this question, empty when it did not name one */
var ROUTED = "";
/* what the router answered, so a wrong route can be read rather than guessed at */
var ROUTE_SAID = "";
/* ---------------------------------------------------------------- vectors
   Meaning, not letters. Every chunk is embedded once with gemini-embedding-001 and the
   vectors are kept in the bucket beside the text; a question is embedded the same way and
   matched by cosine. The keyword search stays as the fallback for a cold or empty index. */
const EMB_MODEL = "gemini-embedding-001";
const EMB_DIM = 3072;
const EMB_PARTS = 12;
type VecSet = { dim: number; keys: string[]; sc: number[]; q: Int8Array[]; byKey: Record<string, any> };
let VEC: VecSet | null = null;
let VEC_JOB: Promise<VecSet | null> | null = null;

function b64enc(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000) as any);
  }
  return btoa(s);
}
function b64dec(t: string) {
  const bin = atob(t);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
/* every chunk in one stable order: book id, then position in the book */
let GARBLE: Record<string, boolean> | null = null;
let GARBLE_N = 0;
/* the damaged flag in the book files was written by hand from what the page looked like, and it
   under-counts: physiology's contents page is unreadable and carries no flag. So garbled is
   measured instead of trusted: a chunk whose words are mostly ones the rest of the corpus never
   uses is OCR noise. Real words repeat across 778 chunks, mangled ones do not. */
function garbleMap(list: any[]) {
  if (GARBLE && GARBLE_N === list.length) return GARBLE;
  const df: Record<string, number> = {};
  list.forEach((c) => {
    const seen: Record<string, number> = {};
    (String(c.t).toLowerCase().match(/[a-z]{4,}/g) || []).forEach((w: string) => { if (!seen[w]) { seen[w] = 1; df[w] = (df[w] || 0) + 1; } });
  });
  const g: Record<string, boolean> = {};
  list.forEach((c) => {
    const toks = String(c.t).match(/[A-Za-z]{4,}/g) || [];
    if (!toks.length) { g[c.k] = true; return; }
    let good = 0;
    for (const w of toks) if ((df[w.toLowerCase()] || 0) >= 3) good++;
    g[c.k] = good / toks.length < 0.6;
  });
  GARBLE = g; GARBLE_N = list.length;
  return g;
}
function allChunks() {
  const out: any[] = [];
  Object.keys(LOADED).sort().forEach((id) => {
    (LOADED[id] || []).forEach((c: any, i: number) => {
      out.push({ k: `${id}|${i}`, id, p: c.p, t: String(c.t || ""), flag: !!c.damaged });
    });
  });
  const g = garbleMap(out);
  /* the old flag still counts: a page can read cleanly and still be the wrong text */
  out.forEach((c) => { c.dmg = c.flag || !!g[c.k]; });
  return out;
}
async function embCall(key: string, path: string, payload: any) {
  const r = await fetch(`${GEMINI_BASE}/models/${EMB_MODEL}:${path}?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${path} ${r.status} ${JSON.stringify(j).slice(0, 160)}`);
  return j;
}
function quant(v: number[]) {
  let m = 0;
  for (const x of v) m = Math.max(m, Math.abs(x));
  if (!m) return { s: 0, q: new Int8Array(v.length) };
  const q = new Int8Array(v.length);
  for (let i = 0; i < v.length; i++) q[i] = Math.max(-127, Math.min(127, Math.round((v[i] / m) * 127)));
  return { s: m, q };
}
/* a repeated or near-identical question costs nothing: the vector of every question this
   instance has already embedded is kept, keyed by the normalised text */
const QEMB: Map<string, number[]> = new Map();
var VEC_ERR = "";
async function embedOne(text: string) {
  const k = text.toLowerCase().replace(/\s+/g, " ").trim().slice(0, 400);
  const had = QEMB.get(k);
  if (had) return had;
  const keys = [Deno.env.get("GEMINI_KEY_1"), Deno.env.get("GEMINI_KEY_2")].filter(Boolean) as string[];
  if (!keys.length) { VEC_ERR = "no gemini key"; return null; }
  for (const key of keys) {
    try {
      const j = await embCall(key, "embedContent", {
        model: `models/${EMB_MODEL}`,
        content: { parts: [{ text: text.slice(0, 2000) }] },
        taskType: "RETRIEVAL_QUERY",
      });
      const v = j?.embedding?.values;
      if (Array.isArray(v)) {
        if (QEMB.size > 500) QEMB.clear();
        QEMB.set(k, v);
        VEC_ERR = "";
        return v;
      }
    } catch (e) {
      VEC_ERR = (e instanceof Error ? e.message : String(e)).slice(0, 90);
    }
  }
  return null;
}
/* the words the student actually named, English as typed and Arabic through the glossary
   the page already ships, so "البلهارسيا" can be found in the text as "schistosoma" */
function qTerms(q: string) {
  const FRAME: Record<string, number> = {};
  "symptoms symptom signs treatment therapy causes cause diagnosis complications transmission prevention types stages meaning difference explain definition mechanism clinical features management drugs dose effect picture manifestations metabolism role function acute chronic patient patients blood cell cells level levels increase decrease normal type drug".split(" ").forEach((w) => { FRAME[w] = 1; });
  const out: string[] = [];
  String(q || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).forEach((w) => {
    if (w.length >= 4 && !FRAME[w]) out.push(w);
  });
  const gloss: any = (window as any).ATLAS_GLOSSARY || {};
  String(q || "").split(/\s+/).forEach((tok) => {
    const k = tok.replace(/[^\u0600-\u06ff]/g, "");
    const hit = k ? (gloss[k] || gloss[tok]) : "";
    if (hit) String(hit).split(" ").forEach((w: string) => { if (w.length >= 4) out.push(w.toLowerCase()); });
  });
  return Array.from(new Set(out)).slice(0, 12);
}
/* a topic the books do not cover is one thing; a topic they mention in passing is another.
   This finds the book and page that at least carry the term, so the answer can say so. */
function findMention(q: string) {
  const terms = qTerms(q);
  if (!terms.length) return null;
  const all = allChunks();
  /* the rarest term the student named is the one that identifies the topic: "appendicitis"
     over "acute", "gabapentin" over "dose" */
  let pick = "", pickN = Infinity;
  for (const w of terms) {
    let n = 0;
    for (const c of all) if (String(c.t || "").toLowerCase().indexOf(w) >= 0) n++;
    if (n && n < pickN) { pickN = n; pick = w; }
  }
  if (!pick) return null;
  /* a common word is not a place. "life", "cycle", "bile" sit in dozens of chunks, and naming
     one of them as the page a topic lives on reads like a wrong citation, which is worse than
     saying nothing. Only a term the corpus itself treats as distinctive earns a page. */
  if (pickN > Math.max(4, Math.round(all.length * 0.015))) return null;
  const perBook: Record<string, { n: number; p: number; cp: number; term: string }> = {};
  for (const c of all) {
    if (String(c.t || "").toLowerCase().indexOf(pick) < 0) continue;
    const b = perBook[c.id] || { n: 0, p: c.p, cp: 0, term: pick };
    b.n++;
    if (c.p < b.p) b.p = c.p;
    /* where the term sits on a page that can actually be read: that page is the one named */
    if (!c.dmg && (!b.cp || c.p < b.cp)) b.cp = c.p;
    perBook[c.id] = b;
  }
  let best = "", bestN = 0;
  for (const k in perBook) if (perBook[k].n > bestN) { best = k; bestN = perBook[k].n; }
  if (!best) return null;
  const sub = (INDEX.subjects || []).find((x: any) => x.id === best);
  const bp = perBook[best];
  /* dmg: the only pages carrying this term are ones the scan mangled. The answer then says
     where it is and that the page is unclear, instead of staying silent or citing it. */
  return { id: best, book: sub ? String(sub.book || sub.name || best) : best, p: bp.cp || bp.p, term: bp.term, n: bestN, dmg: !bp.cp };
}

async function loadVec(): Promise<VecSet | null> {
  if (VEC) return VEC;
  if (VEC_JOB) return VEC_JOB;
  VEC_JOB = (async () => {
    const keys: string[] = [], sc: number[] = [], q: Int8Array[] = [];
    let dim = 0;
    /* the manifest lists the slices actually written, so a build can stop and resume at any
       granularity without the loader having to guess at part names */
    const seen: Record<string, number> = {};
    const paths: string[] = [];
    try {
      const man = await bucketGet("v2/emb/manifest.json");
      if (man) (JSON.parse(man).parts || []).forEach((x: any) => paths.push(String(x)));
    } catch { /* no manifest */ }
    /* the first build wrote p0..p7 before the manifest existed: keep reading them too, the
       key dedupe below makes an overlap harmless */
    for (let i = 0; i < EMB_PARTS; i++) paths.push(`v2/emb/p${i}.json`);
    for (const path of paths) {
      const t = await bucketGet(path);
      if (!t) continue;
      try {
        const part = JSON.parse(t);
        dim = part.dim || dim;
        for (const it of part.items || []) {
          const k = String(it.k);
          if (seen[k]) continue;
          seen[k] = 1;
          keys.push(k);
          sc.push(Number(it.s) || 0);
          q.push(new Int8Array(b64dec(String(it.v || ""))));
        }
      } catch { /* a broken part is skipped */ }
    }
    if (!keys.length) return null;
    const set: VecSet = { dim, keys, sc, q, byKey: {} };
    VEC = set;
    return set;
  })();
  try {
    return await VEC_JOB;
  } finally {
    VEC_JOB = null;
  }
}

var LOADED: Record<string, any[]> = {};
var BOOKFAIL: Record<string, number> = {};
var INDEX: any = { subjects: [] };
function bookChunks(id: string) {
  return Promise.resolve(LOADED[id] || []);
}
function activeBooks() {
  return (INDEX.subjects || []).map((s: any) => s.id);
}

  var TASHKEEL = /[\u064B-\u0652\u0670\u0640]/g;
  function norm(s) {
    return (s || "")
      .replace(TASHKEEL, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  var STOP = {};
  ("من في على عن الى إلى الي ان أن إن كان كانت هو هي هم ما لا لم لن قد كل بعض مع هذا هذه ذلك التي الذي اللي فيه فيها منه منها بين او أو ثم حتى لو كما لكن بس غير جدا كده كدا يعني ازاي إزاي ايه إيه ليه ليش متى اين أين هل ولا ويا يا اي أي عند لدي لدى لها له به بها").split(/\s+/).forEach(function (w) { STOP[w] = 1; });
  ("the a an of in on at to for from with and or is are was were be been being that this these those it its as by not no yes how what why when where which who whom do does did can could should would may might").split(/\s+/).forEach(function (w) { STOP[w] = 1; });

  /* an Arabic word is looked up in the glossary and its English terms are searched instead.
     The leading "ال" is dropped before the lookup, since Arabic glues the article on. */
  function gloss(w) {
    var g = window.ATLAS_GLOSSARY;
    if (!g) return null;
    if (g[w]) return g[w];
    if (w.length > 3 && w.indexOf("\u0627\u0644") === 0 && g[w.slice(2)]) return g[w.slice(2)];
    return null;
  }
  function terms(q) {
    var raw = norm(q).split(" "), seen = {}, out = [];
    raw.forEach(function (w) {
      if (w.length < 2 || STOP[w]) return;
      var g = gloss(w);
      var list = g ? g.split(" ").filter(function (x) { return x.length > 1 && !STOP[x]; }) : [w];
      list.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    });
    return out;
  }

  /* ---------- retrieval (bm25-lite) ---------- */
  function retrieve(q) {
    var allTerms = terms(q);
    if (!allTerms.length) return Promise.resolve({ hits: [], total: 0 });
    var nq = norm(q);
    return Promise.all(activeBooks().map(function (id) {
      /* a page the scan mangled is not evidence: it never enters the keyword pool, so it can
         never be cited. findMention still sees it, and says the page is unclear instead. */
      const bad = new Set(allChunks().filter((c: any) => c.dmg).map((c: any) => c.k));
      return bookChunks(id).then(function (ch) { return ch.filter(function (c, i) { return !bad.has(id + "|" + i); }).map(function (c) { return { id: id, p: c.p, t: c.t }; }); });
    })).then(function (groups) {
      var all = []; groups.forEach(function (g) { all = all.concat(g); });
      if (!all.length) return { hits: [], total: 0, net: Object.keys(BOOKFAIL).length > 0 };
      var N = all.length;
      /* the term index of every chunk is the same for every question, so it is built once
         when the books land and only copied here; a question pays for scoring, not parsing */
      var base = ensureDocs(all);
      var docs = new Array(N), avg = 0;
      for (var di = 0; di < N; di++) {
        var bd = base[di];
        docs[di] = { c: bd.c, tf: bd.tf, len: bd.len, txt: bd.txt, bad: bd.bad };
        avg += bd.len;
      }
      avg = avg / N;
      /* when the student names a subject, that book wins ties */
      var boost = {};
      (INDEX.subjects || []).forEach(function (sub) {
        var nm = norm(sub.name || ""), bk = norm(sub.book || "");
        if ((nm && nq.indexOf(nm) >= 0) || (bk && nq.indexOf(bk) >= 0)) boost[sub.id] = 1.7;
      });
      if (current !== "all") boost[current] = Math.max(boost[current] || 0, 1.35);
      /* which book owns this question: the book whose own text carries the most of the
         student's terms wins, so "insulin" lands in Biochemistry instead of wherever the
         word happened to appear once. Two terms minimum, and a clear winner only. */
      (function () {
        var qset: Record<string, number> = {};
        allTerms.forEach(function (w: string) { qset[w] = 1; });
        var cover: Record<string, number> = {};
        docs.forEach(function (d) {
          var c = 0;
          for (var w in d.tf) { if (qset[w]) c++; }
          if (c > (cover[d.c.id] || 0)) cover[d.c.id] = c;
        });
        var best = "", bestN = 0, tie = false;
        for (var k in cover) {
          if (cover[k] > bestN) { best = k; bestN = cover[k]; tie = false; }
          else if (cover[k] === bestN && cover[k] > 0) tie = true;
        }
        if (best && bestN >= 2 && !tie && !boost[best]) boost[best] = 1.6;
      })();
      /* when a book was named for this question, the search runs inside it first: a chunk
         that happens to hold one Latin word elsewhere in the corpus must not outrank the
         book that owns the topic */
      if (ROUTED) {
        var only = docs.filter(function (d) { return d.c.id === ROUTED; });
        if (only.length) { docs = only; N = docs.length; }
      }
      var RARE = Math.max(2, N * 0.12);
      var FRAME = {};
      ("symptoms symptom signs treatment therapy causes cause diagnosis complications transmission prevention types stages meaning difference explain definition mechanism clinical features management drugs dose effect picture manifestations").split(" ").forEach(function (w) { FRAME[w] = 1; });
      /* the English words the student actually typed: if one of those is missing from every
         chunk, the topic is not in the books and no reshuffling should answer it */
      var TYPED = norm(q).split(" ").filter(function (w) { return /^[a-z]{5,}$/.test(w) && !FRAME[w]; });
      /* the eight books on the picker are the source of truth; a hidden book is only
         consulted when the visible ones cannot answer, and then it still cites its page */
      var HID = {};
      (INDEX.subjects || []).forEach(function (sub) { if (sub.hidden) HID[sub.id] = 1; });
      docs.forEach(function (d) { if (HID[d.c.id]) d.hid = 1; });
      function score(qs, visibleOnly, W) {
        var pool = visibleOnly ? docs.filter(function (d) { return !d.hid; }) : docs;
        if (!pool.length) return { hits: [], top: 0, weak: true, bad: 1, df: {}, present: [] };
        var df = {};
        qs.forEach(function (w) { df[w] = 0; });
        pool.forEach(function (d) { qs.forEach(function (w) { if (d.tf[w]) df[w]++; }); });
        /* OCR splits or drops letters, so a long term also matches any word starting with
           its first four letters ("schistosoma" finds "schistosomiasis") */
        function tfOf(d, w) {
          var f = d.tf[w];
          if (f) return f;
          /* the books are scanned: plurals, "ulcers"/"ulcer", and OCR letters that differ in
             one place must not hide a term the page clearly carries */
          var alts = [w + "s", w + "es"];
          if (w.slice(-1) === "s") alts.push(w.slice(0, -1));
          if (/es$/.test(w)) alts.push(w.slice(0, -2));
          for (var a = 0; a < alts.length; a++) { if (d.tf[alts[a]]) return d.tf[alts[a]]; }
          if (w.length < 6) return 0;
          var pre = w.slice(0, 4);
          for (var k in d.tf) { if (k.indexOf(pre) === 0) return d.tf[k]; }
          return 0;
        }
        var rarest = null, bestIdf = -1;
        qs.forEach(function (w) {
          if (!df[w]) return;
          var idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
          if (idf > bestIdf) { bestIdf = idf; rarest = w; }
        });
        var present = qs.filter(function (w) { return df[w] > 0; });
        /* the frame of the question ("symptoms", "treatment") is what the student asked about
           the topic, not the topic itself: those words are everywhere, so they rank lower and
           a passage that only matches them cannot win */
        var topic = present.filter(function (w) { return !FRAME[w] && w.length >= 4; });
        pool.forEach(function (d) {
          var s = 0;
          if (rarest && !tfOf(d, rarest)) { d.score = 0; return; }
          if (topic.length && !topic.some(function (w) { return tfOf(d, w) > 0; })) { d.score = 0; return; }
          qs.forEach(function (w) {
            var f = tfOf(d, w); if (!f) return;
            var idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
            s += idf * idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.len / avg)) * (FRAME[w] ? 0.3 : 1) * (W && W[w] ? W[w] : 1);
          });
          /* a passage that covers more of what the question is actually about wins: the
             duodenal ulcer page carries both "ulcer" and "duodenal", the page that merely
             says "ulcer" once does not */
          var tm = topic.filter(function (w) { return tfOf(d, w) > 0; }).length;
          if (tm > 1) s *= 1 + 0.7 * (tm - 1);
          /* the topic is the words sitting together: "duodenal ulcer" in one sentence is the
             ulcer chapter, while "duodenum" on its own is a page about absorption */
          if (tm > 1) {
            var ws = d.txt.split(" "), at = {};
            ws.forEach(function (w, ix) { topic.forEach(function (q) { if ((q.length >= 6 ? w.indexOf(q.slice(0, 4)) === 0 : w === q) && at[q] == null) at[q] = ix; }); });
            var near = 999, keys = Object.keys(at);
            for (var a = 0; a < keys.length; a++) for (var b = a + 1; b < keys.length; b++) {
              var dd = Math.abs(at[keys[a]] - at[keys[b]]);
              if (dd < near) near = dd;
            }
            if (near <= 12) s *= 1.9;
          }
          if (nq.length > 8 && d.txt.indexOf(nq) >= 0) s += 6;
          /* a passage whose heading names the topic ("Digestion of carbohydrates") beats one
             that merely mentions the word somewhere in the body */
          var head = " " + d.txt.slice(0, 90) + " ";
          qs.forEach(function (w) { if (w.length >= 5 && head.indexOf(" " + w + " ") >= 0) s *= 1.4; });
          s *= Math.max(0.45, 1 - d.bad * 1.0);   /* OCR-garbled chunks rank lower, but a garbled page that names the topic still beats a clean page that does not */
          if (boost[d.c.id]) s *= boost[d.c.id];
          d.score = s;
        });
        pool.sort(function (a, b) { return b.score - a.score; });
        /* when the winner is a badly scanned page, a clean passage close behind it is the
           better answer: it can be quoted, and the reader can actually use it */
        if (pool[0] && pool[0].bad > 0.4) {
          for (var ci = 1; ci < Math.min(pool.length, 9); ci++) {
            if (pool[ci].bad <= 0.4 && pool[ci].score >= pool[0].score * 0.35) {
              var d0 = pool.splice(ci, 1)[0];
              pool.unshift(d0);
              break;
            }
          }
        }
        var top = pool[0] ? pool[0].score : 0;
        var keep = pool.filter(function (d) { return d.score >= Math.max(0.6, top * 0.35); }).slice(0, MAXC);
        /* the answer sits in a chapter, not on a single page: the page either side of a strong
           hit comes along, so the model reads the whole passage instead of one fragment */
        var cov = 0;
        if (keep[0] && present.length) {
          var m = 0; present.forEach(function (w) { if (tfOf(keep[0], w)) m++; });
          cov = m / present.length;
        }
        /* the question has to carry at least one specific term the books actually use.
           A word that only appears in thousands of chunks ("multiple") is not a hint,
           and a question made only of such words stays not-in-the-books. */
        var specific = present.some(function (w) { return w.length >= 5 && df[w] <= RARE; });
        var blocking = TYPED.filter(function (w) { return !df[w]; });
        /* one rare term the books do use, sitting in the winning passage, is enough to answer:
           "what are the symptoms of intestinal schistosomiasis" is the schistosomiasis page
           even though that page says it in different words than the question did */
        var rareHit = !!(rarest && keep[0] && tfOf(keep[0], rarest) > 0 && df[rarest] <= RARE);
        var weak = !specific || blocking.length > 0 || (present.length >= 2 && cov < 0.5 && !rareHit);
        /* the chapter around a hit costs prompt and model time, so it is only fetched when
           the hit itself is thin: a clean answer travels as four passages, a shaky one
           brings the pages either side of the two best so the model can read the whole run. */
        if (weak || (keep[0] && keep[0].bad > 0.25)) {
          var have = {};
          keep.forEach(function (d) { have[d.c.id + ":" + d.c.p] = 1; });
          var near = [];
          keep.slice(0, 2).forEach(function (d) {
            pool.forEach(function (o) {
              if (o.c.id !== d.c.id || Math.abs(o.c.p - d.c.p) > 1) return;
              if (have[o.c.id + ":" + o.c.p] || o.bad > 0.75) return;
              have[o.c.id + ":" + o.c.p] = 1; near.push(o);
            });
          });
          keep = keep.concat(near).slice(0, MAXC + 2);
        }
        return { hits: keep, top: top, weak: weak, bad: keep[0] ? keep[0].bad : 1, df: df, present: present };
      }
      function pack(r) { return { hits: r.hits, total: N, top: r.top, weak: r.weak, bad: r.bad }; }
      /* a passage that looks garbled only disqualifies itself when it is not clearly the best
         match: a strong score on a page full of species names is still the right page */
      var garb = function (r) { return (r.bad || 0) > 0.4 && (r.top || 0) < MINSCORE * 1.6; };
      var good = function (r) { return r.top >= MINSCORE && !r.weak && !garb(r); };
      /* visible books first: if the eight on the picker can answer, the hidden ones are never
         consulted at all */
      var rv = score(allTerms, true);
      if (good(rv)) return pack(rv);
      var r1 = score(allTerms);
      if (good(r1)) return pack(r1);
      /* second pass, the hint: keep only the words the books actually contain, and only
         when what is left is a specific term - so "أعراض البلهارسيا" still lands on the
         schistosoma page while "multiple sclerosis" still comes back not in the books */
      /* a word the books never use blocks the hint pass, unless it is just the frame of the
         question (symptoms, treatment, causes...). That is what keeps "multiple sclerosis"
         not-in-the-books while "أعراض البلهارسيا" still finds the page. */
      var blocking = allTerms.filter(function (w) { return !r1.df[w] && !FRAME[w] && w.length >= 5; });
      var rest = allTerms.filter(function (w) { return r1.df[w] > 0 && r1.df[w] <= RARE; });
      var blockingAll = TYPED.filter(function (w) { return !r1.df[w]; });
      if (!blockingAll.length && rest.length && rest.length < allTerms.length) {
        var r2 = score(rest);
        if (r2.top >= MINSCORE * 1.25 && !r2.weak && !garb(r2)) return pack(r2);
      }
      /* the student put it in their own words and the wording missed. Read the chapter the
         question landed closest to, then search again with the words that chapter itself
         uses: the subject is what he is asking about, not the phrase he happened to type.
         A term the books never use still blocks this, so "multiple sclerosis" stays not-in-
         the-books while "ليه الجاسترين بيزود الحمض" reaches the gastrin pages. */
      if (!blockingAll.length && r1.present && r1.present.length && r1.hits && r1.hits.length) {
        var qset = {}, i2;
        for (i2 = 0; i2 < allTerms.length; i2++) qset[allTerms[i2]] = 1;
        var freq = {}, top3 = r1.hits.slice(0, 3);
        top3.forEach(function (d) {
          var seen = {}, ws = norm(d.c.t).split(" ");
          for (var j = 0; j < ws.length; j++) {
            var w = ws[j];
            if (w.length < 5 || seen[w] || qset[w] || STOP[w] || FRAME[w]) continue;
            seen[w] = 1;
            freq[w] = (freq[w] || 0) + 1;
          }
        });
        var extra = Object.keys(freq).filter(function (w) { return freq[w] >= 2; }).slice(0, 12);
        if (extra.length) {
          var W = {};
          extra.forEach(function (w) { W[w] = 0.45; });
          var rc = score(allTerms.concat(extra), true, W);
          if (rc.top >= MINSCORE * 1.15 && !garb(rc)) return pack(rc);
          var rcAll = score(allTerms.concat(extra), false, W);
          if (rcAll.top >= MINSCORE * 1.15 && !garb(rcAll)) return pack(rcAll);
        }
      }
      return pack(r1);
    });
  }

// ---------------------------------------------------------------- handler
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "method" });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "bad json" });
  }
  const allowed = await isAdminCaller(body.name, body.pin);
  if (!allowed) {
    console.log("jack caller admin=false");
    return json(403, { error: "denied" });
  }

  // a lookup on its own: the page asks for the passages, then streams the answer, so the
  // first word does not wait for the books to come down to the device
  /* an overview question: the opening pages of a book, in page order, not a keyword lookup */
  if (body.action === "retrieve" && body.mode === "intro") {
    /* the books have to be in memory before the opening pages can be read: a cold instance
       has nothing loaded, and an empty answer here reads to the student as "no books" */
    const bks = await loadBooks();
    INDEX = bks.index;
    LOADED = bks.chunks;
    const id = body.subject && body.subject !== "all" ? String(body.subject) : "";
    const want = id ? [id] : Object.keys(LOADED);
    const out: any[] = [];
    for (const b of want) {
      const list = (LOADED[b] || []).slice().sort((x: any, y: any) => x.p - y.p);
      for (const c of list) {
        if (out.length >= 4) break;
        out.push({ id: b, p: c.p, t: c.t, score: 1 });
      }
    }
    return json(200, { hits: out, total: out.length, top: 99, weak: false, bad: 0, mode: "intro" });
  }

  if (body.action === "retrieve") {
    const t0 = Date.now();
    const q = String(body.q || "").slice(0, 500);
    if (!q.trim()) return json(400, { error: "empty question" });
    const books = await loadBooks();
    INDEX = books.index;
    LOADED = books.chunks;
    current = body.subject && body.subject !== "all" ? String(body.subject) : "all";
    ROUTED = "";
    ROUTE_SAID = "";
    /* which book does this question belong to: one cheap call names it from the eleven
       titles, then the search runs inside that book. Keyword scoring alone cannot know that
       "insulin" lives in Biochemistry. A failure here changes nothing. */
    if (current === "all" && body.route !== false) {
      try {
        const gk0 = Deno.env.get("GEMINI_KEY_1") || Deno.env.get("GEMINI_KEY_2");
        if (gk0) {
          const list = (INDEX.subjects || []).map((s: any) => `${s.id} = ${s.name || s.book || s.id}${s.book && s.name && s.book !== s.name ? " (" + s.book + ")" : ""}`).join("; ");
          const ask = `Books available: ${list}\n\nQuestion: ${q}\n\nWhich one book owns this question? A question about the gut itself, its nerves, its secretions or its motility belongs to the GIT book of the subject that asks it. Answer with one id from the list, exactly as written, or all if it genuinely spans books. Nothing else.`;
          const rr = await fetch(`${GEMINI_BASE}/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(gk0)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: ask }] }], generationConfig: { temperature: 0, maxOutputTokens: 16 } }),
          });
          const jj: any = await rr.json();
          const said = String(jj?.candidates?.[0]?.content?.parts?.[0]?.text || "").toLowerCase();
          /* every id, name and short book name is a key, longest first, so "physiology git"
             lands on the GIT book and a short id never shadows the book that matched */
          const flat = (x: string) => x.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").trim();
          const keys: { k: string; id: string }[] = [];
          (INDEX.subjects || []).forEach((sub: any) => {
            const id = String(sub.id);
            [id, flat(String(sub.name || "")), flat(String(sub.book || ""))].forEach((k) => {
              if (k && k.length >= 4) keys.push({ k, id });
            });
          });
          keys.sort((a, b) => b.k.length - a.k.length);
          const saidFlat = " " + flat(said) + " ";
          const found = keys.find((x) => saidFlat.indexOf(x.k) >= 0);
          if (found) { ROUTED = found.id; current = found.id; }
          ROUTE_SAID = said.slice(0, 80);
          console.log(`jack route said=${said.slice(0, 60)} hit=${found ? found.id : "none"}`);
        }
      } catch { /* routing is an improvement, never a requirement */ }
    }
    /* meaning first: cosine over the embedded chunks. The router no longer chooses the book,
       it lifts a near-equal candidate from the book it named. Keywords remain the fallback. */
    let vres: any = null;
    if (body.reload) VEC = null;
    if (body.vec !== false) {
      try {
        const vs = await loadVec();
        if (vs) {
          const qv = await embedOne(q);
          if (qv) {
            const byK: Record<string, any> = {};
            allChunks().forEach((c) => { byK[c.k] = c; });
            let qn = 0;
            for (const x of qv) qn += x * x;
            qn = Math.sqrt(qn) || 1;
            const scored: { k: string; s: number }[] = [];
            for (let i = 0; i < vs.keys.length; i++) {
              const v = vs.q[i];
              if (!v.length || !byK[vs.keys[i]]) continue;
              /* a garbled page is in the index, but it is never a citation: skip it here, at
                 scoring time, so it cannot reach the top 24 or the four sent back */
              if (byK[vs.keys[i]].dmg) continue;
              const sc = vs.sc[i];
              let d = 0;
              const n = Math.min(v.length, qv.length);
              for (let j = 0; j < n; j++) d += (v[j] / 127) * sc * qv[j];
              scored.push({ k: vs.keys[i], s: d / qn });
            }
            scored.sort((a, b) => b.s - a.s);
            /* term evidence: a chunk that carries the words the student named outranks a
               chunk that is merely close in meaning. This is what stops "bilharzia" citing the
               Heterophyes page, which is near in meaning and carries none of the terms. */
            /* a four-letter word only counts if the corpus rarely uses it: "beta" and "GIT"
               identify a topic, "type" and "cell" do not. Rare is measured, not listed. */
            const corpus = Object.keys(byK).map((k) => String(byK[k].t || "").toLowerCase());
            const terms = qTerms(q).filter((w) => {
              if (w.length >= 5) return true;
              let n = 0;
              for (const t of corpus) { if (t.indexOf(w) >= 0) { n++; if (n > 30) break; } }
              return n <= 30;
            });
            const top24Of = (list: { k: string; s: number }[]) => list.slice(0, 24).map((x) => {
              const c = byK[x.k];
              let hit = 0;
              if (terms.length) {
                const low = String(c.t || "").toLowerCase();
                for (const w of terms) if (low.indexOf(w) >= 0) { hit++; if (hit >= 2) break; }
              }
              /* the router's nudge is deliberately small: it answered "physgit" for one
                 question and "biogit" for the same question minutes later, and a 1.12 lift
                 was enough to flip the page. Meaning decides; the router only breaks ties. */
              const boost = (ROUTED && c.id === ROUTED ? 1.04 : 1) * (current !== "all" && c.id === current ? 1.15 : 1) * (1 + 0.25 * hit);
              return { c: { id: c.id, p: c.p, t: c.t }, score: x.s * boost, raw: x.s };
            });
            /* measured on the ten: a question the books answer scores 0.74 and up, a topic they
               do not cover scores 0.67, so below 0.70 the honest answer is that it is not there.
               This is a floor on absence, not a proof of the right page: a wrong page can still
               score high, so term evidence stays in the keyword path for that. */
            const cut = 0.7;
            const judge = (list: { k: string; s: number }[]) => {
              const t24 = top24Of(list);
              const ranked = t24.slice().sort((a, b) => b.score - a.score).slice(0, MAXC);
              /* the floor judges meaning alone, so it reads the best raw cosine, not the best
                 boosted score: a term match must never push a covered topic under the floor */
              const rawTop = list.length ? list[0].s : 0;
              /* two of the student's own terms in one chunk is coverage, whatever the cosine
                 says: "intrinsic factor" is covered at 0.66, while "insulin" is only mentioned.
                 This is the line the cosine alone cannot draw, because both sit near 0.67. */
              let bestHit = 0;
              for (const r3 of t24) {
                const low = String(r3.c.t || "").toLowerCase();
                let h = 0;
                for (const w of terms) if (low.indexOf(w) >= 0) h++;
                if (h > bestHit) bestHit = h;
              }
              return { ranked, rawTop, bestHit, missing: !ranked.length || (rawTop < cut && bestHit < 2) };
            };
            /* an explicit subject is the student's instruction, so that book gets a real lift,
               not a hint. It is a lift and not a filter on purpose: pinning the wrong book used
               to force a weakly related page out of it (microbiology answered a liver question
               at 1.0 lift), and a plausible page from the wrong book is the worst answer there
               is. At 1.15 the pinned book wins whenever it is anywhere near the question, and
               the other book still wins when the pinned one is far off. */
            const pick = judge(scored);
            if (pick.missing) {
              vres = { hits: [], total: scored.length, top: pick.ranked.length ? pick.ranked[0].score : 0, weak: true, bad: 0, missing: true, mention: findMention(q) };
            } else {
              vres = { hits: pick.ranked, total: scored.length, top: pick.ranked[0].score, weak: false, bad: 0 };
            }
          }
        }
      } catch { /* vectors are an improvement, never a requirement */ }
    }
    let r: any = vres || await retrieve(q);
    /* a routed book that holds nothing is worse than no route at all: search everywhere */
    let routedBack: string | null = null;
    if (!vres && ROUTED && !(r.hits || []).length) {
      routedBack = ROUTED;
      ROUTED = "";
      current = "all";
      r = await retrieve(q);
    }
    const hits = (r.hits || []).map((d: any) => ({ id: d.c.id, p: d.c.p, t: d.c.t, score: d.score }));
    console.log(`jack retrieve admin=true hits=${hits.length} top=${Math.round(r.top || 0)} ms=${Date.now() - t0}`);
    return json(200, {
      hits,
      total: r.total || 0,
      top: r.top || 0,
      weak: !!r.weak,
      bad: r.bad || 0,
      mode: vres ? "vec" : "kw",
      /* silent degradation is how a working build looks broken: the reason travels back */
      vecWhy: vres ? "" : (VEC_ERR || (VEC ? "no query vector" : "no index")),
      vecN: VEC ? VEC.keys.length : 0,
      dmgN: allChunks().filter((c: any) => c.dmg).length,
      mention: (vres && vres.mention) || null,
      routed: ROUTED || null,
      routeSaid: ROUTE_SAID || null,
      routedBack,
      books: { version: books.version, seededFrom: books.seededFrom, loadMs: books.loadMs },
      ms: Date.now() - t0,
    });
  }

  if (body.action === "warm") {
    const t0 = Date.now();
    try {
      const books = await loadBooks();
      const chunks = Object.values(books.chunks).reduce((n: number, c: any) => n + c.length, 0);
      console.log(`jack warm admin=true chunks=${chunks} ms=${Date.now() - t0}`);
      return json(200, {
        warm: true,
        version: books.version,
        seededFrom: books.seededFrom,
        loadMs: books.loadMs,
        subjects: (books.index.subjects || []).length,
        chunks,
        ms: Date.now() - t0,
      });
    } catch (e) {
      return json(200, { warm: false, error: e instanceof Error ? e.message : String(e), ms: Date.now() - t0 });
    }
  }

  if (body.action === "probe") {
    const t0 = Date.now();
    const prompt = String(body.prompt || "قل كلمة واحدة: تمام").slice(0, 200);
    const psys = String(body.sys || "").slice(0, 2000);
    const want: string[] = (Array.isArray(body.models) ? body.models : [])
      .filter((m: any) => typeof m === "string" && /^[a-z0-9.\-]{3,40}$/.test(m))
      .slice(0, 8);
    const keys = [Deno.env.get("GEMINI_KEY_1"), Deno.env.get("GEMINI_KEY_2")].filter(Boolean) as string[];
    const out: any[] = [];
    for (const m of want) {
      if (!keys.length) { out.push({ model: m, error: "no gemini key" }); continue; }
      const a = Date.now();
      let ttft = -1, chars = 0, text = "", err = "";
      try {
        const r = await gemini(keys[0], m, psys, prompt, {});
        const reader = r.body!.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const line of lines) {
            const t = line.trim();
            if (!t.startsWith("data:")) continue;
            const data = t.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const j = JSON.parse(data);
              for (const part of (j?.candidates?.[0]?.content?.parts ?? [])) {
                if (!part.text) continue;
                if (ttft < 0) ttft = Date.now() - a;
                chars += part.text.length;
                if (text.length < 400) text += part.text;
              }
            } catch { /* partial */ }
          }
        }
      } catch (e) {
        err = e instanceof Error ? e.message : String(e);
      }
      out.push({ model: m, ttft, total: Date.now() - a, chars, text: text.slice(0, 400), error: err || undefined });
    }
    /* can this key embed at all? one call per candidate model, status reported as is */
    if (body.embed) {
      const want2: string[] = (Array.isArray(body.embed) ? body.embed : [body.embed === true ? "text-embedding-004" : String(body.embed)])
        .filter((m: any) => typeof m === "string" && /^[a-z0-9.\-]{3,60}$/.test(m)).slice(0, 4);
      for (const m of want2) {
        if (!keys.length) { out.push({ embed: m, error: "no gemini key" }); continue; }
        const a = Date.now();
        try {
          const r = await fetch(`${GEMINI_BASE}/models/${m}:embedContent?key=${encodeURIComponent(keys[0])}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: `models/${m}`, content: { parts: [{ text: "insulin lowers blood glucose" }] } }),
          });
          const jj: any = await r.json().catch(() => ({}));
          const v = jj?.embedding?.values;
          out.push({ embed: m, status: r.status, dim: Array.isArray(v) ? v.length : 0, err: r.ok ? undefined : JSON.stringify(jj).slice(0, 200), ms: Date.now() - a });
        } catch (e) {
          out.push({ embed: m, error: e instanceof Error ? e.message : String(e), ms: Date.now() - a });
        }
      }
    }
    const gk = Deno.env.get("GROQ_KEY");
    if (gk && body.groq !== false) {
      const a = Date.now();
      let ttft = -1, chars = 0, text = "", err = "";
      try {
        const r = await groq(gk, psys, prompt, {});
        const reader = r.body!.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const line of lines) {
            const t = line.trim();
            if (!t.startsWith("data:")) continue;
            const data = t.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const j = JSON.parse(data);
              const piece = j?.choices?.[0]?.delta?.content ?? "";
              if (!piece) continue;
              if (ttft < 0) ttft = Date.now() - a;
              chars += piece.length;
              if (text.length < 400) text += piece;
            } catch { /* partial */ }
          }
        }
      } catch (e) {
        err = e instanceof Error ? e.message : String(e);
      }
      out.push({ model: GROQ_MODEL, provider: "groq", ttft, total: Date.now() - a, chars, text: text.slice(0, 400), error: err || undefined });
    }
    return json(200, { ms: Date.now() - t0, current: GEMINI_MODEL, keys: { gemini: keys.length, groq: !!gk }, results: out });
  }

  if (body.action === "embedSlice") {
    const t0 = Date.now();
    const books = await loadBooks();
    INDEX = books.index;
    LOADED = books.chunks;
    const all = allChunks();
    const from = Math.max(0, Number(body.from || 0));
    const size = Math.min(120, Math.max(1, Number(body.size || 100)));
    const slice = all.slice(from, from + size);
    if (!slice.length) return json(400, { error: "past the end", total: all.length });
    /* the build is what eats a quota, so it runs on key 2 and leaves key 1 for questions */
    const key = body.key1 ? (Deno.env.get("GEMINI_KEY_1") || Deno.env.get("GEMINI_KEY_2")) : (Deno.env.get("GEMINI_KEY_2") || Deno.env.get("GEMINI_KEY_1"));
    if (!key) return json(503, { error: "no gemini key" });
    let j: any = null;
    try {
      j = await embCall(key, "batchEmbedContents", {
      requests: slice.map((c: any) => ({
        model: `models/${EMB_MODEL}`,
        content: { parts: [{ text: c.t.slice(0, 2000) }] },
        taskType: "RETRIEVAL_DOCUMENT",
      })),
    });
    } catch (e) {
      return json(200, { from, error: e instanceof Error ? e.message : String(e), ms: Date.now() - t0 });
    }
    const embs = j.embeddings || [];
    const items: any[] = [];
    let dim = 0;
    embs.forEach((e: any, i: number) => {
      const v = e?.values;
      if (!Array.isArray(v) || !slice[i]) return;
      dim = v.length;
      const { s, q } = quant(v);
      items.push({ k: slice[i].k, s, v: b64enc(new Uint8Array(q.buffer)) });
    });
    const path = `v2/emb/s${from}_${size}.json`;
    const ok = await bucketPut(path, JSON.stringify({ from, dim, items }));
    try {
      let list: string[] = [];
      const man = await bucketGet("v2/emb/manifest.json");
      if (man) list = JSON.parse(man).parts || [];
      if (list.indexOf(path) < 0) list.push(path);
      await bucketPut("v2/emb/manifest.json", JSON.stringify({ parts: list, dim }));
    } catch { /* the manifest is rebuilt on the next write */ }
    return json(200, { from, size, got: items.length, dim, path, ok, total: all.length, ms: Date.now() - t0 });
  }

  if (body.action === "books") {
    const books = await loadBooks();
    return json(200, {
      version: books.version,
      seededFrom: books.seededFrom,
      loadMs: books.loadMs,
      subjects: (books.index.subjects || []).length,
      chunks: Object.values(books.chunks).reduce((n: number, c: any) => n + c.length, 0),
    });
  }

  console.log("jack caller admin=true");
  const { sys, user } = parts(body);
  if (!user.trim()) return json(400, { error: "empty question" });

  const g1 = Deno.env.get("GEMINI_KEY_1");
  const g2 = Deno.env.get("GEMINI_KEY_2");
  const gk = Deno.env.get("GROQ_KEY");

  const routes: { name: string; run: () => Promise<ReadableStream<Uint8Array>> }[] = [];
  /* one model by name, for measuring: admin only, and only a model name travels - never a key.
     The site never sends this; it exists so the same question can be replayed on each model
     against the identical prompt and passages before one is chosen for everyone. */
  const pick = typeof body.model === "string" && /^[a-z0-9.\-]{3,48}$/.test(body.model) ? body.model : "";
  if (pick) {
    if (/^llama|^mixtral|^qwen|^deepseek|^groq:/i.test(pick)) {
      const gm = pick.replace(/^groq:/, "");
      if (gk) routes.push({ name: "groq:" + gm, run: async () => textStream((await groq(gk, sys, user, body, gm)).body!, "groq") });
    } else {
      const k = g1 || g2;
      if (k) routes.push({ name: pick, run: async () => textStream((await gemini(k, pick, sys, user, body)).body!, "gemini") });
    }
  }
  /* a picked model that fails (a 503 from Google is common) must not take the answer with it:
     the default routes follow it, so the answer still lands */
  if (!routes.length || pick) {
    if (g1) routes.push({ name: "gemini-1", run: async () => textStream((await gemini(g1, GEMINI_MODEL, sys, user, body)).body!, "gemini") });
    if (g2) routes.push({ name: "gemini-2", run: async () => textStream((await gemini(g2, GEMINI_MODEL_2, sys, user, body)).body!, "gemini") });
    if (gk) routes.push({ name: "groq", run: async () => textStream((await groq(gk, sys, user, body)).body!, "groq") });
  }

  if (!routes.length) return json(503, { error: "no keys configured" });

    const tried: string[] = [];
  /* the browser must not stare at a dead line while the model is starting: the response goes
     back at once and a newline heartbeat keeps the line visibly alive until the first real
     token arrives. A route that fails still falls through to the next one, and a run where
     every route fails ends as an empty answer rather than a 502 the page cannot retry. */
  const enc = new TextEncoder();
  const pump = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const beat = setInterval(() => {
        if (closed) return;
        try { controller.enqueue(enc.encode("\n")); } catch (_) {}
      }, 4000);
      try { controller.enqueue(enc.encode("\n")); } catch (_) {}
      for (const route of routes) {
        try {
          const up = await route.run();
          const reader = up.getReader();
          /* a model that has not produced a first token in 12 s will not be the fast answer:
             give up on it and let the next route try, so one stalled model costs 12 s and not
             the 90 s it used to cost before the page gave up */
          let first = true;
          let got = 0;
          for (;;) {
            let r: ReadableStreamReadResult<Uint8Array>;
            if (first) {
              r = await Promise.race([
                reader.read(),
                new Promise<never>((_, rej) => setTimeout(() => rej(new Error("no first token in 12s")), 20000)),
              ]);
              first = false;
            } else {
              r = await reader.read();
            }
            if (r.done) break;
            got += r.value.byteLength;
            controller.enqueue(r.value);
          }
          if (got === 0) { tried.push(route.name + ': empty stream'); continue; }
          closed = true;
          clearInterval(beat);
          controller.close();
          return;
        } catch (e) {
          tried.push(`${route.name}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      /* every route timed out before its first token: go back to the first one and wait as
         long as it takes, so a slow model still answers instead of ending with nothing */
      try {
        const up = await routes[0].run();
        const reader = up.getReader();
        for (;;) {
          const r = await reader.read();
          if (r.done) break;
          controller.enqueue(r.value);
        }
      } catch (_) {}
      closed = true;
      clearInterval(beat);
      try { controller.close(); } catch (_) {}
    },
  });
  return new Response(pump, {
    headers: {
      ...CORS,
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Jack-Model": routes[0] ? routes[0].name : "none",
    },
  });

});
