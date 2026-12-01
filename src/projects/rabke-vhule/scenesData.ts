export type AtmosphereType =
  | 'moonlight'
  | 'dusk'
  | 'tension'
  | 'rain'
  | 'predawn'
  | 'fajr'
  | 'sunrise';

export type SubtitleCue = {
  text: string;
  weight: number; // proportional duration weight based on character/clause length
};

export type FilmScene = {
  id: number;
  chapter: string;
  image: string;
  audio: string;
  durationSec: number;
  voDelaySec: number;
  voDurationSec: number;
  atmosphere: AtmosphereType;
  tint: string;
  camera: {
    startScale: number;
    endScale: number;
    startX: number;
    endX: number;
    startY: number;
    endY: number;
  };
  subtitles: SubtitleCue[];
};

export const FILM_FPS = 24;
export const ENDING_CARD_SEC = 12;

/**
 * Total Duration:
 * 35 + 36 + 42 + 42 + 47 + 43 + 43 + 12 = 300 seconds (exact 5:00 = 7200 frames @ 24fps)
 * All Bengali narration & ending texts are preserved 100% verbatim.
 */
export const FILM_SCENES: FilmScene[] = [
  {
    id: 1,
    chapter: 'দৃশ্য ১ • একটি গল্পের শুরু',
    image: 'assets/rabke-vhule/scene-1.jpg',
    audio: 'assets/rabke-vhule/vo-scene-1.mp3',
    durationSec: 35,
    voDelaySec: 5.5,
    voDurationSec: 22.7,
    atmosphere: 'moonlight',
    tint: 'rgba(15, 23, 42, 0.22)',
    camera: { startScale: 1.02, endScale: 1.11, startX: 0, endX: -18, startY: 0, endY: -8 },
    subtitles: [
      {
        text: 'প্রতিটি মানুষের জীবনেই কখনো না কখনো এমন একজন আসে, যাকে সে নিজের জীবনের সবচেয়ে গুরুত্বপূর্ণ মানুষ মনে করতে শুরু করে।',
        weight: 46,
      },
      {
        text: 'আমিও ব্যতিক্রম ছিলাম না।',
        weight: 16,
      },
      {
        text: 'ধীরে ধীরে একজন মানুষ আমার চিন্তা, সময়, আবেগ—সবকিছুর কেন্দ্রবিন্দু হয়ে উঠেছিল।',
        weight: 38,
      },
    ],
  },
  {
    id: 2,
    chapter: 'দৃশ্য ২ • অজান্তেই পরিবর্তন',
    image: 'assets/rabke-vhule/scene-2.jpg',
    audio: 'assets/rabke-vhule/vo-scene-2.mp3',
    durationSec: 36,
    voDelaySec: 3.5,
    voDurationSec: 24.98,
    atmosphere: 'dusk',
    tint: 'rgba(15, 23, 42, 0.28)',
    camera: { startScale: 1.1, endScale: 1.02, startX: 16, endX: -12, startY: -6, endY: 6 },
    subtitles: [
      {
        text: 'শুরুতে বুঝতেই পারিনি কখন আমার জীবনের অগ্রাধিকারগুলো বদলে যাচ্ছে।',
        weight: 28,
      },
      {
        text: 'যার জন্য এত অপেক্ষা, তার একটি মেসেজ আমার কাছে অনেক বেশি গুরুত্বপূর্ণ হয়ে উঠল।',
        weight: 34,
      },
      {
        text: 'অথচ যিনি আমাকে প্রতিদিন অসংখ্য নিয়ামত দিচ্ছেন, তাঁর ডাকে সাড়া দেওয়ার ক্ষেত্রেই আমি অবহেলা করতে শুরু করলাম।',
        weight: 38,
      },
    ],
  },
  {
    id: 3,
    chapter: 'দৃশ্য ৩ • সবচেয়ে বড় ভুল',
    image: 'assets/rabke-vhule/scene-3.jpg',
    audio: 'assets/rabke-vhule/vo-scene-3.mp3',
    durationSec: 42,
    voDelaySec: 3.5,
    voDurationSec: 30.41,
    atmosphere: 'tension',
    tint: 'rgba(9, 13, 28, 0.34)',
    camera: { startScale: 1.02, endScale: 1.12, startX: -14, endX: 10, startY: 4, endY: -10 },
    subtitles: [
      {
        text: 'আমি একজন মানুষকে চেয়েছিলাম। কিন্তু সেই চাওয়াকে নিয়ন্ত্রণ করতে পারিনি।',
        weight: 26,
      },
      {
        text: 'কখনো নিজের আবেগকে সঠিক-ভুলের ঊর্ধ্বে স্থান দিয়েছি।',
        weight: 20,
      },
      {
        text: 'কখনো আল্লাহর সন্তুষ্টির চেয়ে নিজের চাওয়াকে বড় করে দেখেছি।',
        weight: 22,
      },
      {
        text: 'আজ বুঝি, কাউকে ভালো লাগা অপরাধ নয়। কিন্তু কাউকে পাওয়ার জন্য আল্লাহর সীমা অতিক্রম করা কখনোই সঠিক পথ নয়।',
        weight: 32,
      },
    ],
  },
  {
    id: 4,
    chapter: 'দৃশ্য ৪ • বাস্তবতার মুখোমুখি',
    image: 'assets/rabke-vhule/scene-4.jpg',
    audio: 'assets/rabke-vhule/vo-scene-4.mp3',
    durationSec: 42,
    voDelaySec: 4.0,
    voDurationSec: 29.3,
    atmosphere: 'rain',
    tint: 'rgba(15, 23, 42, 0.30)',
    camera: { startScale: 1.09, endScale: 1.01, startX: 12, endX: -16, startY: -8, endY: 6 },
    subtitles: [
      {
        text: 'একসময় বাস্তবতা সামনে এসে দাঁড়াল। যাকে পাওয়ার জন্য এত কিছু করেছিলাম, তার কাছ থেকেই পেলাম এমন আঘাত, যা আমাকে ভেতর থেকে নাড়িয়ে দিল।',
        weight: 42,
      },
      {
        text: 'আমি ভেবেছিলাম, হয়তো সবকিছু ঠিক হয়ে যাবে। কিন্তু শেষ পর্যন্ত বুঝলাম, যাকে নিজের পৃথিবী বানিয়ে ফেলেছিলাম, সে আমার জীবনের স্থায়ী ঠিকানা ছিল না।',
        weight: 40,
      },
      {
        text: 'তখন প্রথমবার নিজের জীবনটাকে নতুন করে দেখতে শুরু করলাম।',
        weight: 18,
      },
    ],
  },
  {
    id: 5,
    chapter: 'দৃশ্য ৫ • নিজের ভুলের উপলব্ধি',
    image: 'assets/rabke-vhule/scene-5.jpg',
    audio: 'assets/rabke-vhule/vo-scene-5.mp3',
    durationSec: 47,
    voDelaySec: 4.0,
    voDurationSec: 32.06,
    atmosphere: 'predawn',
    tint: 'rgba(18, 22, 46, 0.24)',
    camera: { startScale: 1.02, endScale: 1.11, startX: -10, endX: 12, startY: 8, endY: -8 },
    subtitles: [
      {
        text: 'আমি শুধু তার করা ভুলগুলো নিয়েই ভাবছিলাম। কিন্তু একসময় নিজেকেও প্রশ্ন করলাম—',
        weight: 24,
      },
      {
        text: 'আমি কি ঠিক ছিলাম? আমি কি আমার রবের সন্তুষ্টিকে গুরুত্ব দিয়েছিলাম?',
        weight: 22,
      },
      {
        text: 'আমি কি একজন মানুষকে পাওয়ার জন্য নিজের দ্বীনের ক্ষতি করিনি?',
        weight: 20,
      },
      {
        text: 'সেদিন বুঝলাম, আমার জীবনের সবচেয়ে বড় ক্ষতি শুধু কাউকে হারানো নয়; বরং কাউকে পেতে গিয়ে নিজের রবের সঙ্গে সম্পর্ক দুর্বল করে ফেলা।',
        weight: 34,
      },
    ],
  },
  {
    id: 6,
    chapter: 'দৃশ্য ৬ • ফিরে আসার সিদ্ধান্ত',
    image: 'assets/rabke-vhule/scene-6.jpg',
    audio: 'assets/rabke-vhule/vo-scene-6.mp3',
    durationSec: 43,
    voDelaySec: 4.0,
    voDurationSec: 29.57,
    atmosphere: 'fajr',
    tint: 'rgba(245, 158, 11, 0.08)',
    camera: { startScale: 1.08, endScale: 1.01, startX: 14, endX: -8, startY: -6, endY: 4 },
    subtitles: [
      {
        text: 'আমি জানি, অতীতকে আর পরিবর্তন করা সম্ভব নয়। কিন্তু আজ থেকে নিজেকে পরিবর্তন করা সম্ভব।',
        weight: 28,
      },
      {
        text: 'আমি আমার রবের কাছে ফিরে আসতে চাই। আমার ভুলের জন্য ক্ষমা চাইতে চাই।',
        weight: 22,
      },
      {
        text: 'শুধু কষ্ট পেয়েছি বলে নয়, বরং সত্যিই বুঝতে পেরেছি—আমার জীবনের সবচেয়ে বড় প্রয়োজন আল্লাহর সন্তুষ্টি।',
        weight: 26,
      },
      {
        text: 'মানুষের ভালোবাসা অনিশ্চিত হতে পারে, কিন্তু আল্লাহর রহমত থেকে নিরাশ হওয়া যাবে না।',
        weight: 24,
      },
    ],
  },
  {
    id: 7,
    chapter: 'দৃশ্য ৭ • শেষ উপলব্ধি',
    image: 'assets/rabke-vhule/scene-7.jpg',
    audio: 'assets/rabke-vhule/vo-scene-7.mp3',
    durationSec: 43,
    voDelaySec: 2.5,
    voDurationSec: 35.66,
    atmosphere: 'sunrise',
    tint: 'rgba(251, 191, 36, 0.10)',
    camera: { startScale: 1.02, endScale: 1.12, startX: -12, endX: 16, startY: 6, endY: -10 },
    subtitles: [
      {
        text: 'আজ আর কাউকে পাওয়ার জন্য নিজের রবকে হারাতে চাই না।',
        weight: 16,
      },
      {
        text: 'আমি জানি না ভবিষ্যতে কী আছে। কিন্তু এটুকু জানি, আমার প্রত্যাবর্তনটা হতে হবে আল্লাহর দিকে।',
        weight: 24,
      },
      {
        text: 'হে আল্লাহ, আমি ভুল করেছি। আপনি আমাকে ক্ষমা করুন। আমার অন্তরকে শুদ্ধ করুন।',
        weight: 24,
      },
      {
        text: 'আমাকে এমন মানুষ বানান, যে আপনার সন্তুষ্টিকে সবার আগে রাখে।',
        weight: 18,
      },
      {
        text: 'কারণ দিনশেষে, আমার সবচেয়ে বেশি প্রয়োজন আপনার সন্তুষ্টি।',
        weight: 18,
      },
    ],
  },
];

export const TOTAL_FILM_DURATION_SEC =
  FILM_SCENES.reduce((acc, s) => acc + s.durationSec, 0) + ENDING_CARD_SEC;

export const TOTAL_FILM_FRAMES = TOTAL_FILM_DURATION_SEC * FILM_FPS; // 7200 frames = 5:00 @ 24fps
