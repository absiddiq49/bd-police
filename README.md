# পুলিশ পদোন্নতি গাইড (BD Police Prep)

বাংলাদেশ পুলিশের বিভাগীয় পদোন্নতি পরীক্ষার (**Constable → ASI**, **ASI → SI**, **SI → Inspector**) জন্য তৈরি একটি **Standalone, Offline-Ready Progressive Web App (PWA)** — যা সরাসরি **Google Play Store**-এ TWA (**Bubblewrap**) বা **Capacitor** দিয়ে পাবলিশ করার জন্য প্রস্তুত।

## মূল ফিচারসমূহ
- **মোবাইল-ফার্স্ট নেটিভ অ্যাপ ডিজাইন** (Bottom Navigation Bar + Dark/Light Mode + Animated Shield Splash)
- **অফলাইন সমর্থিত (Service Worker + Web Manifest)** — ডিউটির ফাঁকে নেটওয়ার্ক ছাড়াই পড়া যাবে
- **২৪+ বিগত প্যাটার্নের আইন MCQ (২০১৯–২০২৫)** — সাল ও পদবি ফিল্টার, বুকমার্ক ও ব্যাখ্যাসহ
- **টাইমড MCQ পরীক্ষা ইঞ্জিন** — নেগেটিভ মার্কিং টগল, ৫০% পাস বেঞ্চমার্ক, ইতিহাস ও **৳৪৯-এ ১০টি পরীক্ষা প্যাক**
- **২৮+ গুরুত্বপূর্ণ ধারা ও প্রবিধান সার্চ** — PRB ১৯৪৩, CrPC ১৮৯৮, Penal Code ১৮৬০, Evidence Act ১৮৭২, পুলিশ আইন, অস্ত্র ও মাদক আইন
- **বিপি (BP) ফর্ম কুইক চিট শিট** ও **ট্যাপ-টু-ফ্লিপ ফ্ল্যাশকার্ড**
- **৬টি ব্যবহারিক ড্রাফটিং নমুনা** (GD, FIR, CD, সুরতহাল, জব্দ তালিকা, চার্জশিট) + **৳৯৯ সুপার কমন সাজেশন A4 PDF**
- **bKash (`01615-649989`), Nagad / Rocket / Upay (`01743-507177`)** অফিসিয়াল লোগোসহ Send Money চেকআউট

## লোকাল রান ও বিল্ড
```bash
npm install
npm run dev
npm run build
```

## Google Play Store-এ আপলোড করার সহজ উপায় (TWA / Bubblewrap)
1. অ্যাপটি একটি HTTPS URL-এ (যেমন GitHub Pages / Vercel / Cloudflare Pages) ডিপ্লয় করুন।
2. `npm i -g @bubblewrap/cli` ইনস্টল করুন।
3. রান করুন: `bubblewrap init --manifest=https://YOUR-URL/manifest.webmanifest`
4. রান করুন: `bubblewrap build` → তৈরি হওয়া `.aab` ফাইলটি **Google Play Console**-এ আপলোড করুন!
*(বিকল্প হিসেবে `@capacitor/android` দিয়েও Android Studio থেকে `.aab` বিল্ড করা যাবে।)*
