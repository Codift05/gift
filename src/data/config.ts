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
      { speaker: BOY, text: 'Semoga semua harapan yang barusan kamu ucapkan dikabulkan, satu per satu.' },
      { speaker: BOY, text: 'Masih ada satu kotak kenangan lagi buat kamu. Buka ya.' },
    ] as Line[],
    openBox: 'Buka Keepsake Box',
  },

  keepsake: {
    title: 'Keepsake Box',
    tabs: { letter: 'Surat', album: 'Album', music: 'Musik', wishes: 'Doa & Harapan' },
    letter: {
      greeting: 'Untuk Si Panda kesayanganku,',
      paragraphs: [
        'Selamat ulang tahun! Hari ini aku mau bilang sesuatu yang mungkin jarang aku ucapkan langsung: aku bersyukur banget punya kamu.',
        'Aku suka setiap sore kita di Malalayang. Suka waktu kamu meluk dari belakang di motor, suka waktu kamu nyanyi pelan-pelan pas lampu jalan mulai nyala, dan suka banget waktu kamu ketawa karena hal-hal kecil.',
        'Terima kasih udah sabar, udah jadi rumah, dan udah bikin hari-hari biasa terasa istimewa. Susu kotak, roti keju, boneka pinguin, panda di mana-mana — semua jadi berarti karena kamu.',
        'Semoga tahun ini kamu makin bahagia, makin sehat, dan makin berani mengejar semua mimpimu. Aku akan selalu ada di belakangmu — atau di depan, nyetirin motor, sambil kamu peluk erat.',
      ],
      closing: 'Sayang kamu selalu,',
      signature: BOY,
    },
    // Taruh foto di public/photos/ lalu tulis nama filenya di sini.
    photos: [
      { src: 'photos/1.jpg', caption: 'Sunset pertama kita di Malalayang', date: '12 Feb 2025' },
      { src: 'photos/2.jpg', caption: 'Roti keju yang kita rebutin', date: '3 Apr 2025' },
      { src: 'photos/3.jpg', caption: 'Kamu & pinguin biru', date: '21 Jun 2025' },
      { src: 'photos/4.jpg', caption: 'Night ride sepanjang Boulevard', date: '17 Agu 2025' },
    ],
    // Taruh lagu (.mp3) di public/music/. Jika file belum ada, diputar lagu lo-fi bawaan.
    // Untuk lirik tersinkronisasi: isi `t` = detik mulai baris tersebut.
    // Untuk motion graphic: taruh foto di public/photos/ (motion-1.jpg, dst)
    // atau export video .mp4 pendek lalu isi `motionVideo: 'photos/motion.mp4'`.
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
          { t: 0, text: '♪  LANY — Stuck  ♪' },
          { t: 8, text: 'Isi baris lirik 1 di src/data/config.ts' },
          { t: 16, text: 'Isi baris lirik 2 di src/data/config.ts' },
          { t: 24, text: 'Isi baris lirik 3 di src/data/config.ts' },
          { t: 32, text: 'Isi baris lirik 4 di src/data/config.ts' },
          { t: 40, text: '♥  Untuk Si Panda  ♥' },
        ],
      },
      { title: 'Sore di Malalayang', artist: 'Lagu Kita', src: 'music/lagu-2.mp3' },
      { title: 'Peluk Erat', artist: 'Lagu Kita', src: 'music/lagu-3.mp3' },
    ] as {
      title: string
      artist: string
      src: string
      motionVideo?: string
      motionPhotos?: string[]
      lyrics?: { t: number; text: string }[]
    }[],
    wishes: [
      'Semoga kamu selalu sehat, kuat, dan dikelilingi orang-orang yang sayang sama kamu.',
      'Semoga setiap langkahmu tahun ini dimudahkan, dan setiap lelahmu terbayar.',
      'Semoga senyummu tetap secerah sunset di Malalayang.',
      'Semoga kita makin sabar, makin saling mengerti, dan makin sering night ride.',
      'Semoga semua doa yang kamu simpan diam-diam dikabulkan pada waktu terbaik.',
    ],
    wishHint: 'Ketuk kartu untuk harapan berikutnya',
  },
}
