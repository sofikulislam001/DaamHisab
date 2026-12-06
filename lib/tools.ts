export type Category =
  | "Converters"
  | "Text"
  | "Encode & Decode"
  | "JSON & Data"
  | "Developer"
  | "Calculators"
  | "Security & Web"
  | "Image & Color";

export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: Category;
  icon: string; // emoji, কোনো আইকন লাইব্রেরি লাগে না
  popular?: boolean;
};

const unit = (slug: string, name: string, icon: string): Tool => ({
  slug, name: `${name} Converter`, icon, category: "Converters",
  description: `${name} এক ইউনিট থেকে আরেক ইউনিটে সঙ্গে সঙ্গে কনভার্ট করুন।`
});

export const tools: Tool[] = [
  // ---------- Converters ----------
  unit("length-converter", "Length", "📏"),
  unit("weight-converter", "Weight", "⚖️"),
  unit("temperature-converter", "Temperature", "🌡️"),
  unit("area-converter", "Area", "⬛"),
  unit("volume-converter", "Volume", "🧪"),
  unit("speed-converter", "Speed", "🚀"),
  unit("time-converter", "Time", "⏱️"),
  unit("energy-converter", "Energy", "⚡"),
  unit("power-converter", "Power", "🔌"),
  unit("frequency-converter", "Frequency", "〰️"),
  unit("angle-converter", "Angle", "📐"),
  unit("data-storage-converter", "Data Storage", "💾"),
  unit("charge-converter", "Charge", "🔋"),
  unit("current-converter", "Current", "🔁"),
  unit("voltage-converter", "Voltage", "🔶"),
  unit("pace-converter", "Pace", "🏃"),
  { slug: "currency-converter", name: "Currency Converter", icon: "💱", category: "Converters", popular: true,
    description: "লাইভ রেটে দুনিয়ার যেকোনো মুদ্রা কনভার্ট করুন।" },
  { slug: "number-system-converter", name: "Number System Converter", icon: "🔢", category: "Converters",
    description: "Binary, Octal, Decimal ও Hex এর মধ্যে কনভার্ট।" },
  { slug: "roman-numeral-converter", name: "Roman Numeral Converter", icon: "🏛️", category: "Converters",
    description: "সংখ্যা থেকে রোমান এবং রোমান থেকে সংখ্যা।" },

  // ---------- Text ----------
  { slug: "word-counter", name: "Word Counter", icon: "🔤", category: "Text", popular: true,
    description: "শব্দ, অক্ষর, বাক্য ও পড়ার সময় গুনুন।" },
  { slug: "case-converter", name: "Case Converter", icon: "Aa", category: "Text",
    description: "UPPER, lower, Title, camelCase, snake_case ইত্যাদি।" },
  { slug: "text-to-slug", name: "Text to Slug", icon: "🔗", category: "Text",
    description: "যেকোনো লেখা থেকে URL-ফ্রেন্ডলি slug বানান।" },
  { slug: "text-repeater", name: "Text Repeater", icon: "🔁", category: "Text",
    description: "একটি লেখা যতবার ইচ্ছা রিপিট করুন।" },
  { slug: "line-remover", name: "Text Line Remover", icon: "✂️", category: "Text",
    description: "ফাঁকা লাইন, ডুপ্লিকেট লাইন মুছুন বা লাইন সর্ট করুন।" },
  { slug: "text-modifier", name: "Text Modifier", icon: "🛠️", category: "Text",
    description: "লেখা উল্টানো, ট্রিম, স্পেস ক্লিন ও আরও অনেক কিছু।" },
  { slug: "font-generator", name: "Fancy Font Generator", icon: "🅰️", category: "Text",
    description: "সোশ্যাল মিডিয়ার জন্য স্টাইলিশ ইউনিকোড ফন্ট।" },

  // ---------- Encode & Decode ----------
  { slug: "base64-encode", name: "Base64 Encoder", icon: "🔐", category: "Encode & Decode",
    description: "লেখাকে Base64 এ এনকোড করুন (UTF-8 সাপোর্ট)।" },
  { slug: "base64-decode", name: "Base64 Decoder", icon: "🔓", category: "Encode & Decode",
    description: "Base64 স্ট্রিং ডিকোড করে আসল লেখা দেখুন।" },
  { slug: "url-encode", name: "URL Encoder", icon: "🌐", category: "Encode & Decode",
    description: "URL এর জন্য লেখা নিরাপদভাবে এনকোড করুন।" },
  { slug: "url-decode", name: "URL Decoder", icon: "🌍", category: "Encode & Decode",
    description: "%20 সহ এনকোড করা URL পড়ার উপযোগী করুন।" },
  { slug: "html-encode", name: "HTML Encoder", icon: "🏷️", category: "Encode & Decode",
    description: "< > & ইত্যাদি HTML entity তে রূপান্তর।" },
  { slug: "html-decode", name: "HTML Decoder", icon: "📄", category: "Encode & Decode",
    description: "HTML entity থেকে সাধারণ লেখা।" },

  // ---------- JSON & Data ----------
  { slug: "json-formatter", name: "JSON Formatter", icon: "🧾", category: "JSON & Data", popular: true,
    description: "JSON সুন্দর করে সাজান ও ইন্ডেন্ট করুন।" },
  { slug: "json-validator", name: "JSON Validator", icon: "✅", category: "JSON & Data",
    description: "JSON ঠিক আছে কিনা এবং ভুল কোথায়, দেখুন।" },
  { slug: "json-minifier", name: "JSON Minifier", icon: "🗜️", category: "JSON & Data",
    description: "JSON ছোট করুন, স্পেস ও লাইন ব্রেক ছাড়া।" },
  { slug: "json-viewer", name: "JSON Tree Viewer", icon: "🌳", category: "JSON & Data",
    description: "JSON কে ট্রি আকারে খুলে দেখুন।" },
  { slug: "json-to-csv", name: "JSON to CSV", icon: "📊", category: "JSON & Data",
    description: "JSON অ্যারে থেকে CSV ফাইল।" },
  { slug: "csv-to-json", name: "CSV to JSON", icon: "📥", category: "JSON & Data",
    description: "CSV ডেটা থেকে JSON।" },
  { slug: "json-to-tsv", name: "JSON to TSV", icon: "📋", category: "JSON & Data",
    description: "JSON অ্যারে থেকে ট্যাব-সেপারেটেড ডেটা।" },
  { slug: "tsv-to-json", name: "TSV to JSON", icon: "📤", category: "JSON & Data",
    description: "TSV ডেটা থেকে JSON।" },
  { slug: "json-to-xml", name: "JSON to XML", icon: "🧬", category: "JSON & Data",
    description: "JSON থেকে XML তে রূপান্তর।" },
  { slug: "xml-to-json", name: "XML to JSON", icon: "🧩", category: "JSON & Data",
    description: "XML থেকে JSON (ব্রাউজারেই প্রসেস হয়)।" },

  // ---------- Developer ----------
  { slug: "js-minifier", name: "JavaScript Minifier", icon: "📦", category: "Developer",
    description: "কমেন্ট ও বাড়তি স্পেস মুছে JS ছোট করুন।" },
  { slug: "css-minifier", name: "CSS Minifier", icon: "🎨", category: "Developer",
    description: "CSS ছোট করে লোডিং দ্রুত করুন।" },
  { slug: "html-minifier", name: "HTML Minifier", icon: "🗂️", category: "Developer",
    description: "HTML থেকে কমেন্ট ও বাড়তি স্পেস সরান।" },
  { slug: "js-beautifier", name: "JavaScript Beautifier", icon: "✨", category: "Developer",
    description: "মিনিফাই করা JS পড়ার মতো সাজান।" },
  { slug: "css-beautifier", name: "CSS Beautifier", icon: "💅", category: "Developer",
    description: "CSS সুন্দর করে ফরম্যাট করুন।" },
  { slug: "html-beautifier", name: "HTML Beautifier", icon: "🧹", category: "Developer",
    description: "HTML ইন্ডেন্ট করে পড়ার উপযোগী করুন।" },
  { slug: "user-agent", name: "What Is My User Agent", icon: "🕵️", category: "Developer",
    description: "আপনার ব্রাউজার ও ডিভাইসের তথ্য দেখুন।" },

  // ---------- Calculators ----------
  { slug: "age-calculator", name: "Age Calculator", icon: "🎂", category: "Calculators", popular: true,
    description: "জন্মতারিখ থেকে সঠিক বয়স (বছর, মাস, দিন)।" },
  { slug: "loan-calculator", name: "Loan Calculator", icon: "🏦", category: "Calculators",
    description: "মাসিক কিস্তি ও মোট সুদ হিসাব করুন।" },
  { slug: "discount-calculator", name: "Discount Calculator", icon: "🏷️", category: "Calculators",
    description: "ডিসকাউন্টের পর দাম ও সাশ্রয় বের করুন।" },
  { slug: "average-calculator", name: "Average Calculator", icon: "➗", category: "Calculators",
    description: "গড়, মিডিয়ান, মোড ও যোগফল।" },

  // ---------- Security & Web ----------
  { slug: "password-generator", name: "Password Generator", icon: "🔑", category: "Security & Web", popular: true,
    description: "শক্তিশালী ও র‍্যান্ডম পাসওয়ার্ড বানান (ব্রাউজারেই)।" },
  { slug: "ip-locator", name: "IP Locator", icon: "📍", category: "Security & Web",
    description: "আপনার বা যেকোনো IP র আনুমানিক অবস্থান ও ISP।" },
  { slug: "bin-checker", name: "BIN Checker", icon: "💳", category: "Security & Web",
    description: "কার্ডের প্রথম ৬-৮ ডিজিট থেকে ব্যাংক ও দেশ জানুন।" },
  { slug: "website-status", name: "Website Status Checker", icon: "🟢", category: "Security & Web",
    description: "সাইট চালু আছে কিনা এবং HTTP স্ট্যাটাস দেখুন।" },
  { slug: "dns-lookup", name: "DNS Lookup", icon: "🧭", category: "Security & Web",
    description: "A, MX, NS, TXT রেকর্ড দেখুন (Google DNS)।" },

  // ---------- Image & Color ----------
  { slug: "temp-mail", name: "Temp Mail", icon: "📧", category: "Security & Web", popular: true,
    description: "অস্থায়ী ইমেইল ঠিকানা নিন, ইনবক্স সঙ্গে সঙ্গে দেখুন।" },
  { slug: "random-address", name: "Random Address Generator", icon: "🏠", category: "Developer",
    description: "টেস্টিংয়ের জন্য নকল নাম, ঠিকানা ও ফোন নম্বর।" },
  { slug: "threat-report", name: "Domain Threat Report", icon: "🛡️", category: "Security & Web",
    description: "ডোমেইনের DNS, বয়স, আইপি ও ঝুঁকির সংকেত নিয়ে রিপোর্ট।" },
  { slug: "website-speed", name: "Website Speed Checker", icon: "⚡", category: "Security & Web",
    description: "Google PageSpeed দিয়ে সাইটের গতি ও Core Web Vitals।" },
  { slug: "js-obfuscator", name: "JavaScript Obfuscator", icon: "🕶️", category: "Developer",
    description: "নিজের JS কোড পড়া কঠিন করে সুরক্ষিত করুন।" },
  { slug: "js-deobfuscator", name: "JavaScript Deobfuscator", icon: "🔦", category: "Developer",
    description: "সন্দেহজনক JS এর escape খুলে ও সাজিয়ে পড়ার উপযোগী করুন।" },
  { slug: "profile-maker", name: "BCT Profile Card Maker", icon: "🪪", category: "Image & Color", popular: true,
    description: "ছবি দিয়ে BCT বর্ডারসহ ১০৮০×১০৮০ প্রোফাইল কার্ড।" },
  { slug: "qr-code-generator", name: "QR Code Generator", icon: "▦", category: "Image & Color", popular: true,
    description: "লেখা বা লিংক থেকে QR কোড বানিয়ে PNG ডাউনলোড।" },
  { slug: "color-converter", name: "Color Converter", icon: "🌈", category: "Image & Color",
    description: "HEX, RGB, HSL এর মধ্যে কনভার্ট ও কালার পিকার।" },
  { slug: "image-to-base64", name: "Image to Base64", icon: "🖼️", category: "Image & Color",
    description: "ছবিকে Base64 ডেটা URI তে রূপান্তর।" },
  { slug: "image-converter", name: "Image Converter", icon: "🔄", category: "Image & Color", popular: true,
    description: "PNG, JPG, WebP এর মধ্যে ছবি কনভার্ট (ব্রাউজারেই)।" }
];

export const categories: Category[] = [
  "Converters", "Text", "Encode & Decode", "JSON & Data",
  "Developer", "Calculators", "Security & Web", "Image & Color"
];

export const bySlug = (slug: string) => tools.find((t) => t.slug === slug);
