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
    tabs: { letter: 'Surat', album: 'Album', music: 'Musik', wishes: 'Doa & Harapan' },
    letter: {
      greeting: 'Untuk Si Panda kesayanganku,',
      paragraphs: [
        'Aku cuma mau bilang satu hal dengan jujur: aku sangat, sangat mencintaimu. Lebih dari yang bisa aku tulis di game kecil ini.',
        'Aku minta maaf ya, atas sikapku yang kadang terlalu berlebihan dalam mencintaimu. Maaf kalau aku pernah memaksa untuk bertemu saat kamu lagi capek, belum siap, atau memang sedang tidak mau. Harusnya aku lebih sabar, lebih mendengarkan, dan lebih mengerti perasaanmu.',
        'Tolong banget... jangan pernah merasa bersalah, ya. Sedikit pun jangan. Itu semua bukan salahmu. Kamu tidak pernah salah karena butuh waktu atau ruang untuk dirimu sendiri. Aku yang masih harus banyak belajar mencintaimu dengan cara yang paling membuatmu nyaman.',
        'Terima kasih sudah pernah hadir dan bikin hari-hariku berarti — setiap tawa kecilmu, susu kotak, roti keju, pinguin biru, dan sore-sore di Malalayang selalu punya tempat paling hangat di hatiku.',
        'Aku akan selalu mendoakan yang terbaik buat kamu. Semoga kamu selalu sehat, selalu dikelilingi hal-hal baik, hatimu selalu damai, dan semua impianmu tercapai satu per satu. Apa pun yang terjadi, aku selalu berharap kamu bahagia.',
      ],
      closing: 'Dengan seluruh cinta dan doaku,',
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
          { t: 0, text: 'Falling asleep, still on the phone' },
          { t: 4, text: "Stay on the line the rest of my life, don't let me go" },
          { t: 8, text: "'Cause baby, that's my worst fear, hope this doesn't sound weird" },
          { t: 15, text: "I just got this feeling if you ever moved on, I'd still wanna stay here" },
          { t: 22, text: "I, I'm stuck on you, wow" },
          { t: 26, text: "I, I'm stuck on you, wow" },
          { t: 31, text: "I, I'm stuck on you" },
          { t: 35, text: 'How could I ever go on without you now?' },
          { t: 41, text: '♥  Untuk Si Panda  ♥' },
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
      'Semoga kamu selalu sehat, tenang, dan dikelilingi orang-orang yang benar-benar tulus menyayangimu.',
      'Jangan pernah merasa bersalah atas apa pun yang sudah terjadi. Itu semua bukan salahmu, sedikit pun bukan.',
      'Maaf kalau caraku mencintaimu pernah terasa memaksa. Aku cuma terlalu sayang, dan aku berdoa agar kamu selalu merasa aman dan dihargai.',
      'Semoga setiap langkahmu dimudahkan, setiap lelahmu terbayar, dan setiap doa yang kamu simpan diam-diam dikabulkan pada waktu terbaik.',
      'Apa pun yang terjadi di depan nanti, semoga senyummu selalu secerah sunset di Malalayang. Aku selalu mendoakan yang terbaik untukmu.',
    ],
    wishHint: 'Ketuk kartu untuk harapan berikutnya',
  },
}
