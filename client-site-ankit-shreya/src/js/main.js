(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = RM ? 0.6 : 1;
  const bn = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const fmtNum = (v, lang) => lang === 'bn' ? bn(v) : String(v);
  document.documentElement.classList.add('js');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------- determine invite mode: wedding (default) | wedding-only | reception | both ---------- */
  const qMode = new URLSearchParams(location.search).get('e')?.toLowerCase();
  const pathMode = /only-wedding/i.test(location.pathname) ? 'wedding-only' : /reception/i.test(location.pathname) ? 'reception' : /both/i.test(location.pathname) ? 'both' : '';
  const rawMode = qMode || pathMode || 'wedding';
  const MODE = ['wedding-only', 'reception', 'both'].includes(rawMode) ? rawMode : 'wedding';

  /* ---------- verify signed guest token (?guest=Name-code) ---------- */
  const SECRET = 'ankit-shreya-2027-kantha-v1';
  function signGuest(mode, name) {
    const s = `${SECRET}|${mode}|${name.toLowerCase()}`;
    let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193);
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
    }
    return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).slice(0, 7);
  }

  let GUEST = '';
  const rawGuest = new URLSearchParams(location.search).get('guest');
  if (rawGuest !== null) {
    const trimmed = rawGuest.trim();
    const dash = trimmed.lastIndexOf('-');
    const namePart = dash > 0 ? trimmed.slice(0, dash).replace(/_/g, ' ').trim() : '';
    const codePart = dash > 0 ? trimmed.slice(dash + 1).trim() : '';
    if (!namePart || !codePart || signGuest(MODE, namePart) !== codePart) {
      document.title = '404 — Invitation Not Found';
      document.body.className = '';
      document.body.innerHTML = `<div class="not-found"><div class="not-found-box"><h1>404</h1><p>এই নিমন্ত্রণ লিংকটি সঠিক নয় অথবা পরিবর্তিত হয়েছে।<br><small>Invalid or tampered invitation link.</small></p></div></div>`;
      return;
    }
    GUEST = namePart;
  }

  /* ---------- calligraphy image per mode & language ---------- */
  const CALLIG = {
    wedding: { bn: 'assets/title-shubho-bibaho.webp', en: 'assets/eng-wedding.webp' },
    'wedding-only': { bn: 'assets/title-shubho-bibaho.webp', en: 'assets/eng-wedding.webp' },
    reception: { bn: 'assets/ben-reception.webp', en: 'assets/eng-reception.webp' },
    both: { bn: 'assets/ben-both.webp', en: 'assets/eng-wedding.webp' }
  };

  /* ---------- bilingual dictionary (BN default / EN) ---------- */
  const BASE = {
    bn: {
      bsTitle: 'নিমন্ত্রণ পত্র',
      bundleInner: 'শ্রেয়া<small>ও</small>অঙ্কিত',
      bsNames: 'শ্রেয়া <i>ও</i> অঙ্কিত',
      bsHint: 'গিঁট খুলতে পুঁটলিতে ছুঁয়ে দিন',
      mantra: '॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥',
      heroNames: '<span>শ্রেয়া</span><i>ও</i><span>অঙ্কিত</span>',
      scrollCue: 'সুতো ধরে নিচে নামুন',
      famEyebrow: 'দুই পরিবারের মিলন',
      famTitle: 'পাত্রী ও পাত্র',
      brideRole: 'পাত্রী',
      brideName: 'শ্রেয়া চ্যাটার্জী',
      brideFather: 'শ্রী সুপ্রিয় চট্টোপাধ্যায়',
      brideMother: 'শ্রীমতী রিঙ্কু চট্টোপাধ্যায়',
      groomRole: 'পাত্র',
      groomName: 'অঙ্কিত দাস',
      groomFather: 'শ্রী আনন্দ দাস',
      groomMother: 'শ্রীমতী সুপর্ণা দাস',
      fatherLbl: 'পিতা',
      motherLbl: 'মাতা',
      letterEyebrow: 'সবিনয় নিবেদন',
      letterTitle: 'আন্তরিক আমন্ত্রণ',
      letterGreeting: 'মহাশয় / মহাশয়া,',
      letterApology: 'পত্রের দ্বারা নিমন্ত্রণে ত্রুটি মার্জনীয়।',
      photoCap: 'শুভদৃষ্টির অপেক্ষায়',
      calJanMonth: 'জানুয়ারি <span>২০২৭</span>',
      calJanLagna: 'শুভ বিবাহ · সন্ধ্যা ৭:০০ থেকে',
      calFebMonth: 'ফেব্রুয়ারি <span>২০২৭</span>',
      calFebLagna: 'শুভ বৌভাত ও প্রীতিভোজ · সন্ধ্যা ৭:০০ থেকে',
      countdownCap: 'আর মাত্র',
      unitDays: 'দিন',
      unitHours: 'ঘণ্টা',
      unitMins: 'মিনিট',
      unitSecs: 'সেকেন্ড',
      num1: '১', num2: '২', num3: '৩', num4: '৪', numRec: '৫',
      mainBadge: 'মূল অনুষ্ঠান',
      recBadge: 'পাত্র পক্ষ',
      ev1Title: 'আইবুড়োভাত',
      ev1Date: '২৮ জানুয়ারি',
      ev1Time: 'দুপুর ১২:৩০ থেকে',
      ev1Venue: 'রয়্যালিয়া ব্যাঙ্কুয়েট, নিউটাউন',
      ev2Title: 'সঙ্গীত',
      ev2Date: '২৮ জানুয়ারি',
      ev2Time: 'সন্ধ্যা ৭:০০ থেকে',
      ev2Venue: 'রয়্যালিয়া ব্যাঙ্কুয়েট, নিউটাউন',
      ev3Title: 'গায়ে হলুদ',
      ev3Date: '২৯ জানুয়ারি',
      ev3Time: 'সকাল ১০:০০ থেকে',
      ev3Venue: 'ইকো পার্ক ব্যাঙ্কুয়েটস, গেট ৬, নিউটাউন',
      ev4Title: 'শুভ বিবাহ',
      ev4Date: '২৯ জানুয়ারি',
      ev4Time: 'সন্ধ্যা ৭:০০ থেকে',
      ev4Venue: 'ইকো পার্ক ব্যাঙ্কুয়েটস, গেট ৬, নিউটাউন',
      ev5Title: 'শুভ বৌভাত ও প্রীতিভোজ',
      ev5Date: '১ ফেব্রুয়ারি',
      ev5Time: 'সন্ধ্যা ৭:০০ থেকে',
      ev5Venue: 'হোটেল ভিভান্তা, জামশেদপুর',
      contactLbl: 'যোগাযোগ:',
      mapBtn: 'ম্যাপে পথ দেখুন',
      callBtn: 'ফোন করুন',
      callBtn1: 'ফোন (১)',
      callBtn2: 'ফোন (২)',
      mapTag: 'পথ দেখতে ছুঁয়ে দিন ↗',
      venueEyebrowBoth: 'অনুষ্ঠানের স্থান',
      venueTitleBoth: 'কোথায় হচ্ছে অনুষ্ঠান',
      wedVenueLbl: 'শুভ বিবাহ · ২৯ জানুয়ারি',
      wedVenueName: 'ইকো পার্ক ব্যাঙ্কুয়েটস, গেট ৬, নিউটাউন, কলকাতা',
      wedVenueAddr: '',
      wedPhone: '৯৪৩৪৭৪২০০৮',
      recVenueLbl: 'প্রীতিভোজ · ১ ফেব্রুয়ারি',
      recVenueName: 'হোটেল ভিভান্তা',
      recVenueAddr: 'গোলমুড়ি, জামশেদপুর',
      recPhones: '৯৭৮৯০৬৭৮৪৪ / ৯০৮৭০৬৭৫০৭',
      closeEyebrow: 'শেষের মিষ্টি কথাটি',
      closeQuote: '“দুটি মনের এক বন্ধনে, দুটি পরিবারের এক মিলনে, শুরু হোক ভালোবাসার এক নতুন গল্প।”',
      musicOn: 'গান বন্ধ করুন',
      musicOff: 'গান চালু করুন',
      weekdays: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি']
    },
    en: {
      bsTitle: 'Invitation Card',
      bundleInner: 'Shreya<small>&amp;</small>Ankit',
      bsNames: 'Shreya <i>&amp;</i> Ankit',
      bsHint: 'Tap the bundle to untie',
      mantra: '॥ Shree Shree Prajapataye Namah ॥',
      heroNames: '<span>Shreya</span><i>&amp;</i><span>Ankit</span>',
      scrollCue: 'Follow the thread',
      famEyebrow: 'Union of Two Families',
      famTitle: 'Bride & Groom',
      brideRole: 'The Bride',
      brideName: 'Shreya Chatterjee',
      brideFather: 'Mr. Supriya Chattopadhyay',
      brideMother: 'Mrs. Rinku Chattopadhyay',
      groomRole: 'The Groom',
      groomName: 'Ankit Das',
      groomFather: 'Mr. Ananda Das',
      groomMother: 'Mrs. Suparna Das',
      fatherLbl: 'Father',
      motherLbl: 'Mother',
      letterEyebrow: 'Cordial Invitation',
      letterTitle: 'Heartfelt Invite',
      letterGreeting: 'Dear Sir / Madam,',
      letterApology: 'Please excuse any unintended omission in this invitation.',
      photoCap: 'Awaiting Shubhodrishti',
      calJanMonth: 'January <span>2027</span>',
      calJanLagna: 'Shubho Bibaho · 7:00 PM onwards',
      calFebMonth: 'February <span>2027</span>',
      calFebLagna: 'Reception (Boubhat) · 7:00 PM onwards',
      countdownCap: 'Counting down',
      unitDays: 'Days',
      unitHours: 'Hours',
      unitMins: 'Minutes',
      unitSecs: 'Seconds',
      num1: '1', num2: '2', num3: '3', num4: '4', numRec: '5',
      mainBadge: 'Main Event',
      recBadge: 'Groom Side',
      ev1Title: 'Aiburobhaat',
      ev1Date: '28 January',
      ev1Time: '12:30 PM onwards',
      ev1Venue: 'Royallia Banquet, Newtown',
      ev2Title: 'Sangeet',
      ev2Date: '28 January',
      ev2Time: '7:00 PM onwards',
      ev2Venue: 'Royallia Banquet, Newtown',
      ev3Title: 'Gaye Holud',
      ev3Date: '29 January',
      ev3Time: '10:00 AM onwards',
      ev3Venue: 'Eco Park Banquets, Gate 6, Newtown',
      ev4Title: 'Shubho Bibaho',
      ev4Date: '29 January',
      ev4Time: '7:00 PM onwards',
      ev4Venue: 'Eco Park Banquets, Gate 6, Newtown',
      ev5Title: 'Reception (Boubhat)',
      ev5Date: '1 February',
      ev5Time: '7:00 PM onwards',
      ev5Venue: 'Hotel Vivanta, Jamshedpur',
      contactLbl: 'Contact:',
      mapBtn: 'View on Google Maps',
      callBtn: 'Call Now',
      callBtn1: 'Call (1)',
      callBtn2: 'Call (2)',
      mapTag: 'Tap for directions ↗',
      venueEyebrowBoth: 'Venues & Directions',
      venueTitleBoth: 'Where Are We Celebrating',
      wedVenueLbl: 'Wedding · 29 January',
      wedVenueName: 'Eco Park Banquets, Gate 6, Newtown, Kolkata',
      wedVenueAddr: '',
      wedPhone: '9434742008',
      recVenueLbl: 'Reception · 1 February',
      recVenueName: 'Hotel Vivanta',
      recVenueAddr: 'Golmuri, Jamshedpur',
      recPhones: '9789067844 / 9087067507',
      closeEyebrow: 'A Final Note',
      closeQuote: '“Two hearts united in one sacred bond, two families woven into one story of love.”',
      musicOn: 'Mute music',
      musicOff: 'Play music',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }
  };

  const MODE_I18N = {
    wedding: {
      bn: {
        pageTitle: 'শ্রেয়া ও অঙ্কিত — শুভ বিবাহের নিমন্ত্রণ পত্র',
        heroDate: '২৯ জানুয়ারি ২০২৭',
        heroTime: 'শুক্রবার · সন্ধ্যা ৭:০০ থেকে',
        letterP1: 'পরম করুণাময়ের আশীর্বাদে ও গুরুজনদের শুভ ইচ্ছায় এক পবিত্র বন্ধনে আবদ্ধ হতে চলেছে দুটি হৃদয়। আগামী <span class="hl">শুক্রবার, ২৯শে জানুয়ারি ২০২৭</span> আমাদের স্নেহের কন্যা <span class="hl">শ্রেয়া</span>-র সাথে <span class="hl">শ্রী আনন্দ দাস ও শ্রীমতী সুপর্ণা দাসের</span> স্নেহভাজন পুত্র <span class="hl">অঙ্কিত</span>-এর শুভ বিবাহ অনুষ্ঠিত হতে চলেছে।',
        letterP2: 'এই মঙ্গলময় সন্ধ্যায় <span class="hl">ইকো পার্ক ব্যাঙ্কুয়েটস, গেট ৬, নিউটাউন, কলকাতা</span>-য় আপনাদের সস্নেহ উপস্থিতি আমাদের আনন্দোৎসবকে আরও উজ্জ্বল ও স্মরণীয় করে তুলবে।',
        letterP3: 'নবদম্পতির আগামী দিনের শুভ কামনায় আপনাদের আন্তরিক আশীর্বাদ ও ভালোবাসা আমাদের একান্ত কাম্য।',
        letterSign: 'নিবেদক / নিবেদিকা,<br><span class="hl">শ্রী সুপ্রিয় চট্টোপাধ্যায়</span><br><small>ও</small><br><span class="hl">শ্রীমতী রিঙ্কু চট্টোপাধ্যায়</span>',
        dateEyebrow: 'বিবাহের তারিখ',
        dateTitle: 'শুভ দিনটি',
        evEyebrow: 'কনে পক্ষের অনুষ্ঠানসূচি',
        evTitle: 'চারটি শুভ মুহূর্ত',
        venueEyebrow: 'ঠিকানা',
        venueTitle: 'কোথায় হচ্ছে অনুষ্ঠান',
        sVenueName: 'ইকো পার্ক ব্যাঙ্কুয়েটস, গেট ৬, নিউটাউন, কলকাতা',
        sVenueAddr: '',
        sVenuePhones: '৯৪৩৪৭৪২০০৮',
        closeSign: 'আপনাদের অপেক্ষায়,<span>চট্টোপাধ্যায় পরিবার</span>',
        footerDate: '॥ শুভ বিবাহ ॥ &nbsp;২৯ · ০১ · ২০২৭'
      },
      en: {
        pageTitle: 'Shreya & Ankit — Shubho Bibaho Invitation',
        heroDate: '29 January 2027',
        heroTime: 'Friday · 7:00 PM onwards',
        letterP1: 'With hearts full of gratitude and joy, we celebrate the beginning of a beautiful lifelong journey. We cordially invite you to grace the auspicious wedding of our beloved daughter <span class="hl">Shreya</span> with <span class="hl">Mr. Ananda Das &amp; Mrs. Suparna Das’s</span> beloved son <span class="hl">Ankit</span> on <span class="hl">Friday, 29th January 2027</span>.',
        letterP2: 'Your warm presence at <span class="hl">Eco Park Banquets, Gate 6, Newtown, Kolkata</span> will fill our celebration with warmth, laughter, and cherished memories.',
        letterP3: 'We humbly seek your heartfelt blessings and good wishes as the couple steps into their new life together.',
        letterSign: 'Yours sincerely,<br><span class="hl">Mr. Supriya Chattopadhyay</span><br><small>&amp;</small><br><span class="hl">Mrs. Rinku Chattopadhyay</span>',
        dateEyebrow: 'Wedding Date',
        dateTitle: 'The Auspicious Day',
        evEyebrow: 'Bride Side Ceremonies',
        evTitle: 'Four Auspicious Moments',
        venueEyebrow: 'Wedding Venue',
        venueTitle: 'Where Are We Celebrating',
        sVenueName: 'Eco Park Banquets, Gate 6, Newtown, Kolkata',
        sVenueAddr: '',
        sVenuePhones: '9434742008',
        closeSign: 'Awaiting your presence,<span>Chattopadhyay Family</span>',
        footerDate: '॥ Shubho Bibaho ॥ &nbsp;29 · 01 · 2027'
      }
    },
    reception: {
      bn: {
        pageTitle: 'অঙ্কিত ও শ্রেয়া — শুভ বৌভাত ও প্রীতিভোজের নিমন্ত্রণ পত্র',
        bundleInner: 'অঙ্কিত<small>ও</small>শ্রেয়া',
        bsNames: 'অঙ্কিত <i>ও</i> শ্রেয়া',
        heroNames: '<span>অঙ্কিত</span><i>ও</i><span>শ্রেয়া</span>',
        famTitle: 'পাত্র ও পাত্রী',
        heroDate: '১ ফেব্রুয়ারি ২০২৭',
        heroTime: 'সোমবার · সন্ধ্যা ৭:০০ থেকে',
        letterP1: 'পরম করুণাময়ের অসীম কৃপায় ভালোবাসা ও বিশ্বাসের এক নতুন অধ্যায় শুরু হতে চলেছে। অত্যন্ত আনন্দের সাথে জানাচ্ছি, আগামী <span class="hl">শুক্রবার, ২৯শে জানুয়ারি ২০২৭</span> আমাদের স্নেহের পুত্র <span class="hl">অঙ্কিত</span>-এর সাথে <span class="hl">শ্রী সুপ্রিয় চট্টোপাধ্যায় ও শ্রীমতী রিঙ্কু চট্টোপাধ্যায়ের</span> কন্যা <span class="hl">শ্রেয়া</span>-র শুভ বিবাহ সম্পন্ন হতে চলেছে।',
        letterP2: 'নবদম্পতিকে সাদরে বরণ করে নিতে আগামী <span class="hl">সোমবার, ১লা ফেব্রুয়ারি ২০২৭</span> <span class="hl">হোটেল ভিভান্তা</span>-য় আয়োজিত শুভ বৌভাত ও প্রীতিভোজ অনুষ্ঠানে আপনাদের সপরিবার উপস্থিতি একান্তভাবে কামনা করি।',
        letterP3: 'এই আনন্দঘন সন্ধ্যায় আপনাদের স্নেহ, শুভেচ্ছা ও আশীর্বাদ আমাদের পরিবারের জন্য অমূল্য পাথেয় হয়ে থাকবে।',
        letterSign: 'নিবেদক / নিবেদিকা,<br><span class="hl">শ্রী আনন্দ দাস</span><br><small>ও</small><br><span class="hl">শ্রীমতী সুপর্ণা দাস</span>',
        dateEyebrow: 'প্রীতিভোজের তারিখ',
        dateTitle: 'শুভ সন্ধ্যাটি',
        evEyebrow: 'পাত্র পক্ষের অনুষ্ঠান',
        evTitle: 'শুভ বৌভাত ও প্রীতিভোজ',
        numRec: '১',
        recBadge: 'প্রীতিভোজ',
        venueEyebrow: 'ঠিকানা',
        venueTitle: 'প্রীতিভোজের স্থান',
        sVenueName: 'হোটেল ভিভান্তা',
        sVenueAddr: 'গোলমুড়ি, জামশেদপুর',
        sVenuePhones: '৯৭৮৯০৬৭৮৪৪ / ৯০৮৭০৬৭৫০৭',
        closeSign: 'আপনাদের অপেক্ষায়,<span>দাস পরিবার</span>',
        footerDate: '॥ শুভ বৌভাত ॥ &nbsp;০১ · ০২ · ২০২৭'
      },
      en: {
        pageTitle: 'Ankit & Shreya — Wedding Reception Invitation',
        bundleInner: 'Ankit<small>&amp;</small>Shreya',
        bsNames: 'Ankit <i>&amp;</i> Shreya',
        heroNames: '<span>Ankit</span><i>&amp;</i><span>Shreya</span>',
        famTitle: 'Groom & Bride',
        heroDate: '1 February 2027',
        heroTime: 'Monday · 7:00 PM onwards',
        letterP1: 'With immense joy and gratitude, we share the happy news of a new chapter of love and lifelong companionship. Our beloved son <span class="hl">Ankit</span> will unite in sacred matrimony with <span class="hl">Mr. Supriya Chattopadhyay &amp; Mrs. Rinku Chattopadhyay’s</span> beloved daughter <span class="hl">Shreya</span> on <span class="hl">Friday, 29th January 2027</span>.',
        letterP2: 'We warmly invite you to join us for the Wedding Reception (Boubhat) on <span class="hl">Monday, 1st February 2027</span> at <span class="hl">Hotel Vivanta</span> to welcome and bless the newlyweds.',
        letterP3: 'Your gracious presence, warm wishes, and blessings will make this evening truly special for our family.',
        letterSign: 'Yours sincerely,<br><span class="hl">Mr. Ananda Das</span><br><small>&amp;</small><br><span class="hl">Mrs. Suparna Das</span>',
        dateEyebrow: 'Reception Date',
        dateTitle: 'The Evening of Celebration',
        evEyebrow: 'Groom Side Function',
        evTitle: 'Wedding Reception',
        numRec: '1',
        recBadge: 'Reception',
        venueEyebrow: 'Reception Venue',
        venueTitle: 'Where Are We Celebrating',
        sVenueName: 'Hotel Vivanta',
        sVenueAddr: 'Golmuri, Jamshedpur',
        sVenuePhones: '9789067844 / 9087067507',
        closeSign: 'Awaiting your presence,<span>Das Family</span>',
        footerDate: '॥ Shubho Boubhat ॥ &nbsp;01 · 02 · 2027'
      }
    },
    both: {
      bn: {
        pageTitle: 'অঙ্কিত ও শ্রেয়া — শুভ বিবাহ ও বৌভাতের নিমন্ত্রণ পত্র',
        bundleInner: 'অঙ্কিত<small>ও</small>শ্রেয়া',
        bsNames: 'অঙ্কিত <i>ও</i> শ্রেয়া',
        heroNames: '<span>অঙ্কিত</span><i>ও</i><span>শ্রেয়া</span>',
        famTitle: 'পাত্র ও পাত্রী',
        heroDate: 'শুভ বিবাহ · ২৯ জানুয়ারি ২০২৭',
        heroTime: 'শুভ বৌভাত · ১ ফেব্রুয়ারি ২০২৭',
        letterP1: 'দুটি হৃদয় ও দুটি পরিবারের মেলবন্ধনে শুরু হতে চলেছে এক সুন্দর ও পবিত্র পথচলা। <span class="hl">দাস ও চট্টোপাধ্যায় পরিবারের</span> স্নেহভাজন <span class="hl">অঙ্কিত</span> ও <span class="hl">শ্রেয়া</span>-র শুভ পরিণয় ও প্রীতিভোজ অনুষ্ঠানে আপনাদের সাদর ও আন্তরিক আমন্ত্রণ জানাই।',
        letterP2: 'আগামী <span class="hl">শুক্রবার, ২৯শে জানুয়ারি ২০২৭</span> <span class="hl">ইকো পার্ক ব্যাঙ্কুয়েটস, গেট ৬, নিউটাউন, কলকাতা</span>-য় শুভ বিবাহ এবং <span class="hl">সোমবার, ১লা ফেব্রুয়ারি ২০২৭</span> <span class="hl">হোটেল ভিভান্তা</span>-য় শুভ বৌভাত ও প্রীতিভোজ অনুষ্ঠিত হবে।',
        letterP3: 'উভয় মাঙ্গলিক অনুষ্ঠানে আপনাদের সপরিবার উপস্থিতি, ভালোবাসা ও আশীর্বাদ আমাদের আনন্দকে পরিপূর্ণ করে তুলবে।',
        letterSign: 'নিবেদক / নিবেদিকা,<br><span class="hl">দাস পরিবার</span><br><small>ও</small><br><span class="hl">চট্টোপাধ্যায় পরিবার</span>',
        dateEyebrow: 'শুভ তারিখসমূহ',
        dateTitle: 'বিবাহ ও বৌভাত',
        evEyebrow: 'অনুষ্ঠানের সময়সূচি',
        evTitle: 'পাঁচটি শুভ মুহূর্ত',
        closeSign: 'আপনাদের অপেক্ষায়,<span>অঙ্কিত ও শ্রেয়ার পরিবার</span>',
        footerDate: '॥ শুভ বিবাহ ও বৌভাত ॥ &nbsp;২৯.০১ ও ০১.০২ · ২০২৭'
      },
      en: {
        pageTitle: 'Ankit & Shreya — Wedding & Reception Invitation',
        bundleInner: 'Ankit<small>&amp;</small>Shreya',
        bsNames: 'Ankit <i>&amp;</i> Shreya',
        heroNames: '<span>Ankit</span><i>&amp;</i><span>Shreya</span>',
        famTitle: 'Groom & Bride',
        heroDate: 'Shubho Bibaho · 29 January 2027',
        heroTime: 'Shubho Boubhat · 1 February 2027',
        letterP1: 'With hearts brimming with joy, we invite you to share in the celebration of love, togetherness, and new beginnings. With the blessings of the <span class="hl">Das &amp; Chattopadhyay Families</span>, <span class="hl">Ankit</span> and <span class="hl">Shreya</span> are stepping into a lifetime of companionship.',
        letterP2: 'We warmly request your gracious presence for Shubho Bibaho on <span class="hl">Friday, 29th January 2027</span> at <span class="hl">Eco Park Banquets, Gate 6, Newtown, Kolkata</span>, followed by the Wedding Reception (Boubhat) on <span class="hl">Monday, 1st February 2027</span> at <span class="hl">Hotel Vivanta</span>.',
        letterP3: 'Your presence, warm wishes, and blessings at both celebrations will mean the world to both families.',
        letterSign: 'Yours sincerely,<br><span class="hl">Das Family</span><br><small>&amp;</small><br><span class="hl">Chattopadhyay Family</span>',
        dateEyebrow: 'Save the Dates',
        dateTitle: 'Wedding & Reception',
        evEyebrow: 'Wedding & Reception Schedule',
        evTitle: 'Five Auspicious Moments',
        closeSign: 'Awaiting your presence,<span>Families of Ankit &amp; Shreya</span>',
        footerDate: '॥ Shubho Bibaho &amp; Boubhat ॥ &nbsp;29.01 &amp; 01.02 · 2027'
      }
    }
  };

  MODE_I18N['wedding-only'] = {
    bn: { ...MODE_I18N.wedding.bn, evEyebrow: 'বিবাহের অনুষ্ঠান', evTitle: 'শুভ বিবাহ', num4: '১' },
    en: { ...MODE_I18N.wedding.en, evEyebrow: 'Wedding Ceremony', evTitle: 'Shubho Bibaho', num4: '1' }
  };

  const getDict = lang => ({ ...BASE[lang], ...MODE_I18N[MODE][lang] });
  let curLang = localStorage.getItem('lang') === 'en' ? 'en' : 'bn';

  /* ---------- configure DOM for active MODE ---------- */
  function setupMode() {
    document.body.dataset.mode = MODE;
    const isRec = MODE === 'reception';
    const isBoth = MODE === 'both';
    const isWedOnly = MODE === 'wedding-only';

    // Put Groom first in Reception and Both modes
    if (isRec || isBoth) {
      const hoops = $('.hoops');
      const groom = $('#groomCard');
      const heart = $('.heart-thread', hoops);
      const bride = $('#brideCard');
      if (hoops && groom && heart && bride) {
        hoops.append(groom, heart, bride);
      }
    }

    // Calendars
    $('#calJanWrap').hidden = isRec;
    $('#calFebWrap').hidden = MODE === 'wedding' || isWedOnly;

    // Letter photo: hide in Reception mode and center the letter
    const letterPhoto = $('.patch-photo');
    const letterGrid = $('.letter-grid');
    if (letterPhoto && letterGrid) {
      letterPhoto.hidden = isRec;
      letterGrid.classList.toggle('no-photo', isRec);
    }

    // Events:
    // - wedding: 4 bride-side cards (3 pre + wedding-main)
    // - wedding-only: 1 card (wedding-main only)
    // - reception: 1 card (reception only)
    // - both: 5 cards (3 pre + wedding-main + reception)
    $$('[data-group="bride-pre"]').forEach(el => { el.hidden = isRec || isWedOnly; });
    const wedCard = $('#evWedCard');
    const recCard = $('#evRecCard');
    if (wedCard) wedCard.hidden = isRec;
    recCard.hidden = MODE === 'wedding' || isWedOnly;

    const pw = $('#patchwork');
    pw.classList.toggle('single', isWedOnly || isRec);
    pw.classList.toggle('five', isBoth);

    if (isRec) {
      $('#evRecBadge').hidden = false;
    }

    // Venues
    $('#venueSingle').hidden = isBoth;
    $('#venueBoth').hidden = !isBoth;
    if (isRec) {
      const recMap = 'https://maps.app.goo.gl/18PfCDErudrcRzDd6?g_st=aw';
      $('#sVenueMapBtn').href = recMap;
      $('#sVenueMapTag').href = recMap;
      $('#sVenueIframe').src = 'https://maps.google.com/maps?q=Vivanta+Golmuri+Jamshedpur&z=15&output=embed';
      $('#sVenueCall1').href = 'tel:+919789067844';
      $('#sVenueCall1').dataset.i18n = 'callBtn1';
      $('#sVenueCall2').href = 'tel:+919087067507';
      $('#sVenueCall2').hidden = false;
    }
  }
  setupMode();

  /* ---------- inline <use> motifs ---------- */
  $$('use[href^="#m-"]').forEach(u => {
    const sym = $(u.getAttribute('href'));
    if (!sym) return;
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', sym.getAttribute('viewBox'));
    ['x', 'y', 'width', 'height', 'class'].forEach(a => u.hasAttribute(a) && s.setAttribute(a, u.getAttribute(a)));
    s.setAttribute('overflow', 'visible');
    s.innerHTML = sym.innerHTML;
    u.replaceWith(s);
  });

  /* ---------- the stitch engine ---------- */
  const sizeOf = el => {
    const h = el.closest('[data-s]');
    return [+(el.dataset.s || (h && h.dataset.s) || 4), +(el.dataset.g || (h && h.dataset.g) || 3)];
  };
  const dashes = (k, s, g, L) => (k > 0 ? `${s} ${g} `.repeat(k) : '') + `0 ${L + s + g}`;

  function stitch(el, dur, onStep) {
    if (el._sewn) return Promise.resolve();
    el._sewn = true;
    el.classList.add('sewing');
    const L = el.getTotalLength();
    const [s, g] = sizeOf(el);
    const n = Math.max(1, Math.ceil(L / (s + g)));
    dur = (dur || Math.min(1900, 450 + L * 2.4)) * T;
    return new Promise(done => {
      const t0 = performance.now();
      const frame = now => {
        const p = Math.min(1, (now - t0) / dur);
        el.style.strokeDasharray = dashes(Math.round(p * n), s, g, L);
        if (onStep) onStep(el.getPointAtLength(p * L), p);
        if (p < 1) requestAnimationFrame(frame);
        else { el.style.strokeDasharray = `${s} ${g}`; done(); }
      };
      requestAnimationFrame(frame);
    });
  }
  const sewAll = (root, gap = 70) => Promise.all($$('.st', root).map((p, i) =>
    new Promise(r => setTimeout(() => stitch(p).then(r), i * gap * T))));
  const wait = ms => new Promise(r => setTimeout(r, ms * T));

  /* ---------- lotus frame around the couple ---------- */
  const lotus = $('#lotus');
  const add = (tag, attrs, cls) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    e.setAttribute('class', 'st ' + cls);
    lotus.appendChild(e);
    return e;
  };
  const ring = add('circle', { cx: 200, cy: 200, r: 196, transform: 'rotate(-90 200 200)' }, 'ring1');
  add('circle', { cx: 200, cy: 200, r: 189 }, 'ring2');
  for (let k = 0; k < 16; k++) {
    const a = `translate(200 200) rotate(${k * 22.5})`;
    add('path', { d: 'M0 -132 C30 -146 25 -170 0 -184 C-25 -170 -30 -146 0 -132 Z', transform: a }, 'petal');
    add('path', { d: 'M0 -142 C16 -151 14 -165 0 -174 C-14 -165 -16 -151 0 -142 Z', transform: a }, 'echo');
    add('path', { d: 'M0 -150 V-166', transform: `translate(200 200) rotate(${k * 22.5 + 11.25})` }, 'tip');
  }
  const seeds = add('circle', { cx: 200, cy: 200, r: 127 }, 'seeds');
  seeds.dataset.s = '1'; seeds.dataset.g = '8';

  /* ---------- hero border sizing ---------- */
  const border = $('.hero-border');
  function sizeBorder() {
    const { width: w, height: h } = border.getBoundingClientRect();
    border.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const set = (el, i) => { el.setAttribute('x', i); el.setAttribute('y', i); el.setAttribute('width', Math.max(0, w - i * 2)); el.setAttribute('height', Math.max(0, h - i * 2)); el.setAttribute('rx', 5); };
    set($('.hb1'), 2); set($('.hb2'), 10); set($('.hb3'), 16);
  }
  sizeBorder();

  /* ---------- hero sequence ---------- */
  const hero = $('.hero');
  const needle = $('.lotus-needle');
  const wrapEl = $('.lotus-wrap');
  async function playHero() {
    sewAll(border, 120);
    hero.classList.add('title-in');
    await wait(300);
    needle.style.opacity = 1;
    await stitch(ring, 1600, (pt, p) => {
      const m = lotus.getScreenCTM(), r = wrapEl.getBoundingClientRect();
      const x = m.a * pt.x + m.c * pt.y + m.e - r.left, y = m.b * pt.x + m.d * pt.y + m.f - r.top;
      needle.style.transform = `translate(${x - 2}px, ${y - 30}px) rotate(${Math.sin(p * 60) * 14}deg)`;
    });
    needle.style.opacity = 0;
    hero.classList.add('photo-in');
    sewAll(lotus, 28);
    await wait(900);
    hero.classList.add('names-in');
    $$('.corner').forEach((c, i) => setTimeout(() => sewAll(c, 120), i * 240 * T));
    await wait(1100);
    hero.classList.add('tag-in');
  }

  /* ---------- falling marigold petals ---------- */
  const COLORS = ['#f4a300', '#ffcf3f', '#ff8a1f', '#fff4dc', '#e63b2e'];
  $$('.petals').forEach(cv => {
    const ctx = cv.getContext('2d');
    const count = Math.round(+cv.dataset.count * (RM ? 0.5 : 1));
    let w = 0, h = 0, on = false, raf = 0;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const mk = (top) => ({
      x: Math.random() * w, y: top ? Math.random() * h : -20,
      r: 4 + Math.random() * 6, vy: (0.35 + Math.random() * 0.7) * (RM ? 0.5 : 1),
      sway: Math.random() * Math.PI * 2, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.04,
      c: COLORS[Math.random() * COLORS.length | 0]
    });
    size();
    const ps = Array.from({ length: count }, () => mk(true));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y += p.vy; p.sway += 0.015; p.x += Math.sin(p.sway) * 0.5; p.rot += p.vr;
        if (p.y > h + 20) Object.assign(p, mk(false));
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      raf = on ? requestAnimationFrame(draw) : 0;
    };
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(draw);
    }).observe(cv);
    addEventListener('resize', size);
  });

  /* ---------- calendars (Jan 2027 & Feb 2027) ---------- */
  function renderMonth(grid, year, monthIdx, daysCount, hitDay, lang) {
    if (!grid) return;
    grid.innerHTML = '';
    BASE[lang].weekdays.forEach(w => grid.insertAdjacentHTML('beforeend', `<span class="wd">${w}</span>`));
    const first = new Date(year, monthIdx, 1).getDay();
    for (let i = 0; i < first; i++) grid.insertAdjacentHTML('beforeend', '<span></span>');
    for (let d = 1; d <= daysCount; d++) {
      const wd = (first + d - 1) % 7;
      const hit = d === hitDay;
      grid.insertAdjacentHTML('beforeend', `<span class="d${wd === 6 ? ' sat' : ''}${hit ? ' hit' : ''}">${fmtNum(d, lang)}${hit ? '<svg viewBox="0 0 40 40" data-s="3" data-g="2" aria-hidden="true"><path class="st" d="M21 4 C34 4 38 14 37 22 C36 32 27 37 19 36 C9 35 3 27 5 17 C7 9 14 5 25 6"/><path class="st c2" d="M20 1 C35 1 41 13 40 22 C39 35 27 40 18 39 C6 38 0 28 2 16 C4 7 12 2 22 3"/></svg>' : ''}</span>`);
    }
    if (grid.closest('.cal')?.classList.contains('in')) sewAll(grid, 40);
  }

  /* ---------- countdown on thread spools ---------- */
  const wedTarget = new Date('2027-01-29T19:00:00+05:30').getTime();
  const recTarget = new Date('2027-02-01T19:00:00+05:30').getTime();
  const cells = $$('#countdown b');
  let last = [];
  function tick(force = false) {
    const now = Date.now();
    const target = MODE === 'reception' ? recTarget : (MODE === 'both' && now > wedTarget ? recTarget : wedTarget);
    const s = Math.max(0, Math.floor((target - now) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    v.forEach((n, i) => {
      if (!force && n === last[i]) return;
      cells[i].textContent = fmtNum(String(n).padStart(2, '0'), curLang);
      if (!force) {
        cells[i].classList.remove('tick'); void cells[i].offsetWidth; cells[i].classList.add('tick');
      }
    });
    last = v;
  }
  setInterval(() => tick(false), 1000);

  /* ---------- reveal + stitch on scroll ---------- */
  $$('.patch:not([hidden])').forEach((p, i) => p.style.setProperty('--i', i % 3));
  $$('.person').forEach((p, i) => p.style.setProperty('--i', i));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    setTimeout(() => sewAll(e.target, 90), 250 * T);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  $$('.reveal, .heart-thread, .final-knot').forEach(el => io.observe(el));

  /* ---------- stitched scroll rail ---------- */
  const railPaths = $$('.rail-path'), railSvg = $('.rail-svg'), railNeedle = $('.rail-needle');
  let railH = 0, railTick = false;
  function railSize() {
    railH = innerHeight;
    railSvg.setAttribute('viewBox', `0 0 16 ${railH}`);
    railPaths[0].setAttribute('d', `M6 0 V${railH}`);
    railPaths[1].setAttribute('d', `M11 6 V${railH}`);
  }
  function rail() {
    railTick = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    const s = 8, g = 6, n = Math.ceil(railH / (s + g));
    railPaths.forEach(el => { el.style.strokeDasharray = dashes(Math.round(p * n), s, g, railH); });
    railNeedle.style.transform = `translateY(${Math.max(0, p * railH - 30)}px)`;
  }
  railSize(); rail();
  addEventListener('scroll', () => { if (!railTick) { railTick = true; requestAnimationFrame(rail); } }, { passive: true });
  addEventListener('resize', () => { railSize(); rail(); sizeBorder(); });

  /* ---------- music ---------- */
  const music = $('#music'), musicBtn = $('#musicBtn');
  let autoPaused = false;
  const setMusic = on => {
    musicBtn.setAttribute('aria-pressed', on);
    const t = getDict(curLang);
    musicBtn.setAttribute('aria-label', on ? t.musicOn : t.musicOff);
  };
  const pauseForBg = () => {
    if (!music.paused) {
      autoPaused = true;
      music.pause();
      setMusic(false);
    }
  };
  const resumeFromBg = () => {
    if (autoPaused && !document.hidden) {
      autoPaused = false;
      music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    }
  };
  musicBtn.addEventListener('click', () => {
    autoPaused = false;
    if (music.paused) music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    else { music.pause(); setMusic(false); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseForBg();
    else resumeFromBg();
  });
  addEventListener('pagehide', pauseForBg);
  addEventListener('blur', () => {
    if (document.activeElement?.tagName !== 'IFRAME') pauseForBg();
  });
  addEventListener('focus', resumeFromBg);

  /* ---------- apply language ---------- */
  function setLang(lang) {
    if (!BASE[lang]) return;
    curLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    const t = getDict(lang);
    const bsGuest = $('#bsGuest');
    if (GUEST) {
      t.letterGreeting = lang === 'bn' ? `প্রিয় ${GUEST},` : `Dear ${GUEST},`;
      if (bsGuest) {
        const safe = GUEST.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
        bsGuest.innerHTML = lang === 'bn'
          ? `প্রিয় <span class="guest-hl">${safe}</span>, আপনাকে সাদর আমন্ত্রণ জানাই`
          : `Dear <span class="guest-hl">${safe}</span>, You are cordially invited`;
        bsGuest.hidden = false;
      }
    } else if (bsGuest) {
      bsGuest.hidden = true;
    }
    document.title = t.pageTitle;

    // Update calligraphy images for active mode & language (hide English Happy Wedding / Happy Reception)
    const calligSrc = CALLIG[MODE][lang];
    const bsCallig = $('#bsCallig');
    if (bsCallig) {
      bsCallig.src = calligSrc;
      bsCallig.hidden = lang === 'en';
    }
    const heroCallig = $('#heroCallig');
    if (heroCallig) {
      heroCallig.src = calligSrc;
      heroCallig.hidden = lang === 'en';
    }

    $$('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (t[k] !== undefined) el.textContent = t[k];
    });
    $$('[data-i18n-html]').forEach(el => {
      const k = el.dataset.i18nHtml;
      if (t[k] !== undefined) el.innerHTML = t[k];
    });
    $$('.lang-toggle button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
    setMusic(!music.paused);
    if (MODE !== 'reception') renderMonth($('#calGridJan'), 2027, 0, 31, 29, lang);
    if (MODE === 'reception' || MODE === 'both') renderMonth($('#calGridFeb'), 2027, 1, 28, 1, lang);
    tick(true);
    rail();
  }

  $$('.lang-toggle button').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });
  setLang(curLang);

  /* ---------- open the bundle ---------- */
  const screen = $('#bundleScreen');
  $('#openBundle').addEventListener('click', async () => {
    if (screen.classList.contains('untie')) return;
    music.volume = 0.8;
    music.play().then(() => setMusic(true)).catch(() => setMusic(false));
    musicBtn.hidden = false;
    screen.classList.add('untie');
    await wait(450);
    screen.classList.add('open');
    await wait(1450);
    screen.classList.add('gone');
    document.body.classList.remove('locked');
    sizeBorder(); rail();
    playHero();
    await wait(1000);
    screen.remove();
  });

})();
