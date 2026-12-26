/**
 * Semua teks & konten personal ada di sini.
 * Ganti isinya sesukamu — logika game tidak perlu disentuh.
 */

export type Line = { speaker: string; text: string }

const BOY = 'Aku'
const GIRL = 'Si Panda'

export const config = {
  names: { boy: BOY, girl: GIRL },

  landing: {
    title: 'Manado Night Ride',
    subtitle: 'Mencari Jejak Si Panda',
    start: 'Mulai Perjalanan',
    hint: 'Nyalakan suara biar makin syahdu ♪',
  },

  // ---------------- Chapter 1 ----------------
  chapter1: {
    title: 'Chapter 1 · Titik Kumpul',
    intro: [
      { speaker: BOY, text: 'Sore-sore di Malalayang... pas banget buat jalan berdua.' },
      { speaker: BOY, text: 'Eh, sebelum jemput dia, aku harus siapin bekal dulu. Tiga barang favoritnya!' },
    ] as Line[],
    quest: 'Kumpulkan bekal: {n}/3',
    items: {
      keychain: {
        name: 'Gantungan Kunci Panda',
        pickup: [{ speaker: BOY, text: 'Gantungan kunci panda! Kunci motor tanpa ini rasanya kurang lengkap.' }],
      },
      milk: {
        name: 'Susu Kotak',
        pickup: [{ speaker: BOY, text: 'Susu kotak dingin. Dia pasti senyum lebar dapet ini.' }],
      },
      cheese: {
        name: 'Camilan Keju',
        pickup: [{ speaker: BOY, text: 'Roti keju + keju. Camilan wajib kalau lagi jalan sama dia.' }],
      },
    },
    girlArrives: [
      { speaker: GIRL, text: 'Haiii! Kamu bawa apa ituuu?' },
      { speaker: BOY, text: 'Gantungan panda, susu kotak, sama camilan keju. Semua kesukaan kamu.' },
      { speaker: GIRL, text: 'Makasih yaaa! Yukk jalan, peluk yang erat ya!' },
    ] as Line[],
    allCollected: 'Semua bekal siap! Temui dia di dekat motor.',
    scooterEarly: [{ speaker: BOY, text: 'Motornya udah siap. Tinggal bekalnya nih.' }] as Line[],
  },

  // ---------------- Chapter 2 ----------------
  ride: {
    title: 'Chapter 2 · Coastal Night Ride',
    tutorial: 'Geser ke atas/bawah untuk pindah jalur. Ambil ♥ & susu kotak, hindari lubang!',
    quest: 'Menuju Malalayang Beach Walk',
    chatter: [
      { speaker: GIRL, text: 'Anginnya enak banget...' },
      { speaker: GIRL, text: 'Jangan ngebut-ngebut ya, mau lama-lama peluknya~' },
      { speaker: BOY, text: 'Lihat, mataharinya udah mau tenggelam di belakang Manado Tua.' },
      { speaker: GIRL, text: 'Lampu-lampunya mulai nyala, cantik yaa.' },
      { speaker: GIRL, text: 'Kalau kayak gini terus, aku nggak mau sampai-sampai.' },
    ] as Line[],
    bump: [
      { speaker: GIRL, text: 'Aduh! Lubangnyaaa! Pelan-pelan sayang 😤' },
      { speaker: GIRL, text: 'Hampir aja pinguinnya jatuh!' },
      { speaker: GIRL, text: 'Itu lubang apa kolam ikan sih...' },
    ] as Line[],
    pickupHeart: '+♥',
    pickupMilk: '+susu',
    arrive: [
      { speaker: BOY, text: 'Sampai! Malalayang Beach Walk.' },
      { speaker: GIRL, text: 'Udah malem... lampu-lampunya hangat banget.' },
      { speaker: BOY, text: 'Kamu tunggu di sini sebentar ya. Aku ada urusan kecil.' },
    ] as Line[],
  },

  // ---------------- Chapter 3 ----------------
  chapter3: {
    title: 'Chapter 3 · Kado Tersembunyi',
    intro: [
      { speaker: BOY, text: 'Oke. Misi rahasia dimulai.' },
      { speaker: BOY, text: 'Pinguin biru-nya kelupaan entah di mana... kayaknya di bangku plaza dekat tugu globe.' },
    ] as Line[],
    steps: [
      'Temukan boneka pinguin di bangku plaza',
      'Cari kunci emas di dekat motor',
      'Buka kotak kado di bangku tepi laut',
    ],
    penguin: [
      { speaker: BOY, text: 'Ketemu! Dia ketiduran di bangku. Zzz...' },
      { speaker: BOY, text: 'Ada catatan di sayapnya: "Kuncinya aku titip dekat motor ya."' },
    ] as Line[],
    key: [{ speaker: BOY, text: 'Kunci emas kecil! Pasti buat kotak kado itu.' }] as Line[],
    giftLocked: [{ speaker: BOY, text: 'Kotaknya terkunci. Kuncinya di mana ya...' }] as Line[],
    giftNotYet: [{ speaker: BOY, text: 'Kotak kado bermotif panda... tapi pinguinnya belum ketemu.' }] as Line[],
    girlWaiting: [{ speaker: GIRL, text: 'Kamu ngapain sih mondar-mandir? Hehe, aku tunggu di sini yaa~' }] as Line[],
    scooter: [{ speaker: BOY, text: 'Motor matic kesayangan. Helm panda pink-nya masih tergantung.' }] as Line[],
    giftOpen: [
      { speaker: BOY, text: '*klik*' },
      { speaker: BOY, text: 'Terbuka... ada sesuatu yang bersinar di dalamnya.' },
    ] as Line[],
  },

  // ---------------- Chapter 4 ----------------
  cake: {
    quest: 'Tiup lilinnya 🎂',
    instruction: 'Pejamkan mata... buat harapan terbaikmu... lalu ketuk untuk tiup lilinnya!',
    blown: [
      { speaker: BOY, text: 'Selamat ulang tahun, sayang! 🎉' },
      { speaker: BOY, text: 'Aku selalu mendoakan yang terbaik untukmu — semoga hatimu selalu tenang dan bahagia.' },
      { speaker: BOY, text: 'Ada satu kotak pesan dan kenangan buat kamu. Baca pelan-pelan ya.' },
    ] as Line[],
    openBox: 'Buka Keepsake Box',
  },

  keepsake: {
    title: 'Keepsake Box',
    tabs: { letter: 'Letter', motion: 'Motion', music: 'Music', wishes: 'Wishes' },
    letter: {
      greeting: 'To my dearest Panda,',
      paragraphs: [
        "I just want to say one thing honestly: I love you so, so much. More than I could ever fit into this little game.",
        "I'm truly sorry for the times I loved you too intensely. I'm sorry if I ever pushed to see you when you were tired, not ready, or simply didn't want to. I should have been more patient, listened more closely, and respected how you felt.",
        "Please... don't ever feel guilty, okay? Not even a little bit. None of it was your fault. You were never wrong for needing time or space for yourself. I'm the one who still has so much to learn about loving you in a way that makes you feel safe and comfortable.",
        'Thank you for coming into my life and making ordinary days feel meaningful — your little laugh, milk boxes, cheese snacks, the blue penguin, and every small moment we shared will always have the warmest place in my heart.',
        "I will always pray for the very best for you. I hope you stay healthy, surrounded by good people and gentle things, that your heart feels at peace, and that every dream you carry comes true one by one. No matter what happens, I always hope you're happy.",
      ],
      closing: 'With all my love and prayers,',
      signature: 'Me',
    },
    // Put your motion graphic video (.mp4) at public/photos/motion.mp4.
    motion: {
      src: 'photos/motion.mp4',
      title: 'A Little Story',
      caption: 'Made just for you ♥',
    },
    // Put .mp3 files in public/music/. If missing, built-in lo-fi plays instead.
    playlist: [
      {
        title: 'Stuck',
        artist: 'LANY',
        src: 'music/lany-stuck.mp3',
        motionVideo: 'photos/motion.mp4',
        motionPhotos: [
          'photos/1.jpg',
          'photos/2.jpg',
          'photos/3.jpg',
          'photos/4.jpg',
        ],
        lyrics: [
          { t: 0, text: 'Falling asleep, still on the phone' },
          { t: 4, text: "Stay on the line the rest of my life, don't let me go" },
          { t: 8, text: "'Cause baby, that's my worst fear, hope this doesn't sound weird" },
          { t: 15, text: "I just got this feeling if you ever moved on, I'd still wanna stay here" },
          { t: 22, text: "I, I'm stuck on you, wow" },
          { t: 26, text: "I, I'm stuck on you, wow" },
          { t: 31, text: "I, I'm stuck on you" },
          { t: 35, text: 'How could I ever go on without you now?' },
          { t: 41, text: '♥  Always For You  ♥' },
        ],
      },
      { title: 'Evening Together', artist: 'Our Song', src: 'music/lagu-2.mp3' },
      { title: 'Hold You Close', artist: 'Our Song', src: 'music/lagu-3.mp3' },
    ] as {
      title: string
      artist: string
      src: string
      motionVideo?: string
      motionPhotos?: string[]
      lyrics?: { t: number; text: string }[]
    }[],
    wishes: [
      'I hope you stay healthy, calm, and always surrounded by people who genuinely care for you.',
      "Please never feel guilty about anything that happened. It was never your fault — not even a little bit.",
      "I'm sorry if the way I loved you ever felt pushy. I just cared too much, and I hope you always feel safe and respected.",
      'May every step you take be made easier, every tiredness be rewarded, and every quiet prayer in your heart be answered at the best time.',
      "No matter what lies ahead, I hope your smile stays as bright as the evening sky. I'll always wish the very best for you.",
    ],
    wishHint: 'Tap the card for the next wish',
  },
}
