export const SITE = {
  name: "Team BCT",
  full: "Bangladesh Cyber Tribe",
  tagline: "সাইবার জগতে সুরক্ষা, সচেতনতা ও দক্ষতা",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.teambct.top",
  contact:
    process.env.NEXT_PUBLIC_CONTACT_URL ||
    "https://www.facebook.com/profile.php?id=61593045623494",
  joinForm: "http://bct-joining-form.vercel.app",
  maker: "NexFly IT"
};

export const services = [
  { icon: "🛟", title: "Account Recovery", text: "হ্যাক হওয়া বা ডিজেবল হওয়া সোশ্যাল অ্যাকাউন্ট, পেজ ও চ্যানেল ফিরিয়ে আনার সহায়তা।" },
  { icon: "🧯", title: "Content Removal", text: "ক্ষতিকর, ভুয়া বা নীতিবিরোধী কনটেন্ট রিপোর্ট ও রিমুভ করার প্রক্রিয়া।" },
  { icon: "✔️", title: "Verification Support", text: "পেজ, প্রোফাইল ও ব্যবসার ভেরিফিকেশন প্রস্তুতিতে গাইডলাইন।" },
  { icon: "📈", title: "Growth Support", text: "নিরাপদ ও নীতিসম্মত উপায়ে অডিয়েন্স বাড়ানোর পরামর্শ।" },
  { icon: "📱", title: "Premium Apps", text: "প্রয়োজনীয় প্রিমিয়াম অ্যাপ ও সাবস্ক্রিপশন সংক্রান্ত সহায়তা।" },
  { icon: "🌐", title: "Website & Web App", text: "NexFly IT এর মাধ্যমে ওয়েবসাইট ও ওয়েব অ্যাপ ডেভেলপমেন্ট।" }
];

export const courseModules = [
  ["Social Platforms Normal Report", "ক্ষতিকর ও নীতিবিরোধী কনটেন্টের জন্য স্ট্যান্ডার্ড রিপোর্টিং কৌশল।"],
  ["Social Platforms Special Form Report", "প্ল্যাটফর্মের বিশেষ আপিল ও লিগ্যাল ফর্মের মাধ্যমে এসকেলেশন।"],
  ["Copyright / Trademark Report", "DMCA টেকডাউন এবং ব্র্যান্ড/ট্রেডমার্ক লঙ্ঘন রিমুভ।"],
  ["Social Media Security", "ফিশিং, সেশন হাইজ্যাক ও অননুমোদিত অ্যাক্সেস থেকে অ্যাকাউন্ট সুরক্ষা।"],
  ["Account / Page / Channel Recovery", "হ্যাক বা ডিজেবল প্রোফাইল, পেজ ও চ্যানেল পুনরুদ্ধারের ধাপ।"],
  ["Fraudulent Website Removal", "স্ক্যাম, জুয়া ও ফিশিং ডোমেইন শনাক্ত করে রেজিস্ট্রার/হোস্টে অভিযোগ।"]
];

export const mentors = [
  { name: "Himel Ashraf", role: "Social Media Expert", exp: "৪ বছর" },
  { name: "Sabbir Shihab", role: "Content Removal Specialist", exp: "১.৫ বছর" },
  { name: "Dean Arther", role: "Ethical Hacker", exp: "১ বছর" }
];

export const faqs = [
  ["Team BCT এর টুলগুলো কি সম্পূর্ণ ফ্রি?", "হ্যাঁ, সব টুল ১০০% ফ্রি। বিজ্ঞাপনের সহায়তায় আমরা সার্ভিসটি ফ্রি রাখি।"],
  ["আমি যা লিখি বা আপলোড করি তা কি সেভ হয়?", "বেশিরভাগ টুল সরাসরি আপনার ব্রাউজারেই কাজ করে, ডেটা আমাদের সার্ভারে যায় না। যে কয়েকটি টুলে সার্ভার লাগে সেখানেও আমরা ডেটা স্থায়ীভাবে রাখি না।"],
  ["এই টুলগুলো কি বৈধভাবে ব্যবহার করা যায়?", "হ্যাঁ, শিক্ষা ও ডেভেলপমেন্টের উদ্দেশ্যে। অননুমোদিত অ্যাক্সেস, প্রতারণা বা কার্ডিং সম্পূর্ণ নিষিদ্ধ।"],
  ["নতুন টুল রিকোয়েস্ট করা যাবে?", "অবশ্যই। আমাদের সাথে যোগাযোগ করে আপনার পরামর্শ জানান।"],
  ["কোনো টুল কাজ না করলে কী করব?", "ব্রাউজারে JavaScript চালু আছে কিনা দেখুন এবং কড়া অ্যাড-ব্লকার সাময়িক বন্ধ করে চেষ্টা করুন।"]
];
