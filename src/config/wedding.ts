export interface TimelineEvent {
  time: string;
  title: string;
}

export interface WeddingConfig {
  couple: {
    partnerOne: string;
    partnerTwo: string;
    initialOne: string;
    initialTwo: string;
    monogram: string;
    mottoArabic: string;
    arabicNames: string;
    /** Two short lines of Arabic stamped into the wax seal. */
    sealLines: [string, string];
    heroDateLine: string;
    closingSignature: string;
  };
  invitation: {
    arabicBasmala: string;
    arabicPoeticLines: [string, string];
    familyOneTitle: string;
    familyOneName: string;
    familyTwoTitle: string;
    familyTwoName: string;
    arabicInviteLine: string;
    arabicDateLine: string;
    englishIntro: string;
    englishInvite: string;
    arabicDua: string;
  };
  event: {
    title: string;
    startIso: string;
    endIso: string;
  };
  countdown: {
    heading: string;
  };
  venue: {
    sectionLabel: string;
    name: string;
    city: string;
    fullAddress: string;
    googleMapsUrl: string;
    googleMapsEmbedUrl: string;
    bingMapsUrl: string;
    heroImage: string;
  };
  schedule: {
    heading: string;
    items: TimelineEvent[];
  };
  rsvp: {
    heading: string;
    nameLabel: string;
    guestsLabel: string;
    attendanceLabel: string;
    yesLabel: string;
    noLabel: string;
    submitLabel: string;
  };
  music: {
    audioSrc: string;
    trackTitle: string;
  };
}

export const WEDDING_CONFIG: WeddingConfig = {
  couple: {
    partnerOne: "Karim",
    partnerTwo: "Hala",
    initialOne: "K",
    initialTwo: "H",
    monogram: "K & H",
    mottoArabic: "في حلا الايام… كان لكريم نصيب",
    arabicNames: "كريم و حلا",
    sealLines: ["كريم", "حلا"],
    heroDateLine: "Friday, March 19, 2027 · From 6:00 PM",
    closingSignature: "Karim & Hala",
  },
  invitation: {
    arabicBasmala: "بسم الله الرحمن الرحيم",
    arabicPoeticLines: [
      "إن السرور إذا تشارك ضوعفت بسماته",
      "بكل حب وود تتشرف",
    ],
    familyOneTitle: "عائلة الدكتور",
    familyOneName: "عبدالرؤوف علام",
    familyTwoTitle: "عائلة المهندس",
    familyTwoName: "محمد حسن علي",
    arabicInviteLine: "بدعوتكم لحضور حفل زفاف نجليهما",
    arabicDateLine: "الجمعة ١٩ مارس ٢٠٢٧ · فندق توليب جاردنز",
    englishIntro: "Together with their families",
    englishInvite:
      "Karim and Hala joyfully request the honor of your presence at their royal celebration as they unite in marriage and begin their forever.",
    arabicDua: "اللهم اجعله عقداً متيناً لا يخيب و ارزقهم التمام الجميل",
  },
  event: {
    title: "Karim & Hala — Wedding Celebration",
    startIso: "2027-03-19T18:00:00+02:00",
    endIso: "2027-03-20T00:30:00+02:00",
  },
  countdown: {
    heading: "The Royal Celebration Begins",
  },
  venue: {
    sectionLabel: "The Royal Venue",
    name: "Tolip Gardens Hotel",
    city: "Gardenia Compound · Cairo–Suez Road, Cairo",
    fullAddress: "Tolip Gardens Hotel, Gardenia Compound, Cairo-Suez Road, Cairo, Egypt",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Tolip+Gardens+Hotel+Cairo",
    googleMapsEmbedUrl:
      "https://maps.google.com/maps?q=Tolip%20Gardens%20Hotel%20Cairo&t=&z=15&ie=UTF8&iwloc=&output=embed",
    bingMapsUrl: "https://www.bing.com/maps?q=Tolip+Gardens+Hotel+Cairo",
    heroImage: "/images/hero-royal.jpg",
  },
  schedule: {
    heading: "Order of the Royal Evening",
    items: [
      { time: "6:00 PM", title: "Royal Welcome & Reception" },
      { time: "6:45 PM", title: "Katb El-Ketab & Zaffa" },
      { time: "8:00 PM", title: "Grand Ballroom Dinner" },
      { time: "9:30 PM", title: "First Waltz & Celebration" },
    ],
  },
  rsvp: {
    heading: "Confirm Your Attendance",
    nameLabel: "Full Name",
    guestsLabel: "Number of Guests",
    attendanceLabel: "Will you be attending?",
    yesLabel: "Yes, I will be there",
    noLabel: "Regretfully, I will not be able to attend",
    submitLabel: "Submit",
  },
  music: {
    audioSrc: "/music/wedding.mp3",
    trackTitle: "Royal Waltz Prelude",
  },
};
