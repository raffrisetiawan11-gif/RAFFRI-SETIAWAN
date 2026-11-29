import {
  FinalQuizQuestion,
  LibraryTopic,
  StageId,
  StageMeta,
  TimePuzzleItem,
  VerbChallenge,
} from '../types/game';

export const STAGES: StageMeta[] = [
  {
    id: StageId.Stage1Hub,
    shortName: 'Time Machine',
    title: 'The Time Machine',
    subtitle: 'Start Your Journey',
    eraLabel: 'Chrono Hub · Present',
    description:
      'Kenali misi petualanganmu, pelajari tujuan pembelajaran, dan aktifkan Mesin Waktu.',
  },
  {
    id: StageId.Stage2Library,
    shortName: 'Time Library',
    title: 'The Lost Time Library',
    subtitle: 'Discover the Past',
    eraLabel: 'Archive · 8 Artefak Materi',
    description:
      'Klik artefak 3D di perpustakaan waktu untuk memahami konsep, rumus, dan contoh Simple Past Tense.',
  },
  {
    id: StageId.Stage3VerbHunter,
    shortName: 'Verb Hunter',
    title: 'The Verb Hunter',
    subtitle: 'Find the Right Verb',
    eraLabel: 'Canyon · 12 Tantangan V2',
    description:
      'Buru dan cocokkan kata kerja bentuk lampau (V2) Regular & Irregular sebelum portal menutup.',
  },
  {
    id: StageId.Stage4TimePuzzle,
    shortName: 'Time Puzzle',
    title: 'The Time Puzzle',
    subtitle: 'Build the Past',
    eraLabel: 'Observatory · 12 Teka-Teki',
    description:
      'Susun kalimat acak, lengkapi was/were/did/V2, dan perbaiki kesalahan tata bahasa masa lampau.',
  },
  {
    id: StageId.Stage5FinalMission,
    shortName: 'Final Mission',
    title: 'The Final Time Mission',
    subtitle: 'Master of the Past',
    eraLabel: 'Sanctum · 15 Soal Evaluasi',
    description:
      'Selesaikan evaluasi akhir 15 soal untuk meraih nilai dan sertifikat resmi Time Traveler.',
  },
];

export const LEARNING_OBJECTIVES: string[] = [
  'Memahami pengertian dan fungsi Simple Past Tense untuk menceritakan kejadian yang selesai di masa lampau.',
  'Mengidentifikasi pola kalimat positif, negatif, dan interogatif dalam Simple Past Tense.',
  'Membedakan Regular Verb (-ed/-d/-ied) dan Irregular Verb serta perubahan V1 menjadi V2.',
  'Menggunakan to be bentuk lampau (was dan were) secara tepat sesuai subjek kalimat.',
  'Menerapkan keterangan waktu lampau (yesterday, last night, last week, two days ago) dalam komunikasi sehari-hari.',
];

export const LIBRARY_TOPICS: LibraryTopic[] = [
  {
    id: 'definition',
    index: 1,
    artifactName: 'Hourglass of Origins',
    title: 'Definition & Function',
    subtitle: 'Pengertian dan Fungsi Simple Past Tense',
    accentColor: '#38bdf8',
    explanationId:
      'Simple Past Tense adalah bentuk kata kerja (tense) yang digunakan untuk menyatakan suatu kejadian, tindakan, atau keadaan yang terjadi dan telah selesai pada waktu tertentu di masa lampau.',
    formulas: [
      { label: 'Fungsi Utama', pattern: 'Kejadian dimulai & berakhir di masa lalu' },
      { label: 'Penanda Utama', pattern: 'Kata kerja V2 atau was/were + waktu lampau' },
    ],
    examples: [
      {
        en: 'I visited my grandmother in Bandung yesterday.',
        id: 'Saya mengunjungi nenek saya di Bandung kemarin.',
        highlight: 'visited',
      },
      {
        en: 'They played futsal after school last Friday.',
        id: 'Mereka bermain futsal sepulang sekolah Jumat lalu.',
        highlight: 'played',
      },
    ],
    realLifeTitle: 'Penggunaan dalam Kehidupan Sehari-hari',
    realLifeDesc:
      'Saat kamu menceritakan liburan akhir pekan, kegiatan di sekolah kemarin, atau pengalaman masa kecil kepada teman.',
    realLifeSentence: {
      en: 'We watched an interesting science movie in class yesterday.',
      id: 'Kami menonton film sains yang menarik di kelas kemarin.',
    },
    miniCheck: {
      question: 'Kapan kita menggunakan Simple Past Tense?',
      options: [
        'Untuk kebiasaan yang dilakukan setiap hari',
        'Untuk kejadian yang sudah terjadi dan selesai di masa lampau',
        'Untuk rencana yang baru akan dilakukan besok',
      ],
      correctIndex: 1,
      feedback:
        'Tepat! Simple Past Tense khusus menceritakan peristiwa yang sudah selesai di masa lalu.',
    },
  },
  {
    id: 'formula',
    index: 2,
    artifactName: 'Chrono Blueprint',
    title: 'Simple Past Tense Formula',
    subtitle: 'Pola Kalimat Verbal dan Nominal',
    accentColor: '#f59e0b',
    explanationId:
      'Dalam Simple Past Tense, kalimat dibagi menjadi dua jenis: Kalimat Verbal (memiliki kata kerja aksi seperti went, studied) dan Kalimat Nominal (menggunakan to be was/were untuk menjelaskan kata sifat, benda, atau lokasi).',
    formulas: [
      { label: 'Verbal (+)', pattern: 'Subject + V2 + Object/Complement' },
      { label: 'Verbal (-)', pattern: 'Subject + did not (didn’t) + V1 + Object' },
      { label: 'Verbal (?)', pattern: 'Did + Subject + V1 + Object + ?' },
      { label: 'Nominal (+)', pattern: 'Subject + was / were + Adjective/Noun/Place' },
    ],
    examples: [
      {
        en: 'Verbal: Raka studied English last night.',
        id: 'Raka belajar bahasa Inggris tadi malam.',
        highlight: 'studied',
      },
      {
        en: 'Nominal: The museum was very crowded yesterday.',
        id: 'Museum itu sangat ramai kemarin.',
        highlight: 'was',
      },
    ],
    realLifeTitle: 'Tips Mengingat Pola',
    realLifeDesc:
      'Jika ada kata kerja aksi di kalimat positif pakai V2. Namun saat muncul "did" atau "didn’t", kata kerja selalu kembali ke V1!',
    realLifeSentence: {
      en: 'Did you finish your English homework last night?',
      id: 'Apakah kamu menyelesaikan PR bahasa Inggrismu tadi malam?',
    },
    miniCheck: {
      question: 'Manakah rumus kalimat verbal negatif Simple Past Tense yang benar?',
      options: [
        'Subject + did not + V2',
        'Subject + did not + V1',
        'Subject + was not + V2',
      ],
      correctIndex: 1,
      feedback:
        'Benar! Setelah "did not" (didn’t), kata kerja kembali ke bentuk dasar (V1).',
    },
  },
  {
    id: 'positive',
    index: 3,
    artifactName: 'Sunlit Scroll',
    title: 'Positive Sentences',
    subtitle: 'Kalimat Positif (S + V2)',
    accentColor: '#10b981',
    explanationId:
      'Kalimat positif verbal menggunakan kata kerja bentuk kedua (V2) untuk SEMUA subjek (I, You, We, They, He, She, It) tanpa penambahan -s/-es.',
    formulas: [
      { label: 'Rumus Positif', pattern: 'S + V2 + Object + Time Expression' },
    ],
    examples: [
      {
        en: 'Sinta bought a new dictionary two days ago.',
        id: 'Sinta membeli kamus baru dua hari yang lalu.',
        highlight: 'bought',
      },
      {
        en: 'My classmates cleaned the school garden this morning.',
        id: 'Teman-teman kelasku membersihkan taman sekolah tadi pagi.',
        highlight: 'cleaned',
      },
    ],
    realLifeTitle: 'Cerita Pengalaman Nyata',
    realLifeDesc:
      'Gunakan kalimat positif untuk melaporkan kegiatan yang sudah kamu lakukan pada guru atau teman.',
    realLifeSentence: {
      en: 'I woke up at five and helped my mother cook breakfast.',
      id: 'Saya bangun pukul lima dan membantu ibu memasak sarapan.',
    },
    miniCheck: {
      question: 'Pilih kalimat positif Simple Past Tense yang tepat:',
      options: [
        'He go to the library yesterday.',
        'He went to the library yesterday.',
        'He going to the library yesterday.',
      ],
      correctIndex: 1,
      feedback:
        'Benar! Bentuk lampau (V2) dari "go" adalah "went".',
    },
  },
  {
    id: 'negative',
    index: 4,
    artifactName: 'Shadow Prism',
    title: 'Negative Sentences',
    subtitle: 'Kalimat Negatif (did not / didn’t + V1)',
    accentColor: '#f43f5e',
    explanationId:
      'Untuk menyatakan hal yang TIDAK terjadi di masa lampau pada kalimat verbal, gunakan "did not" (atau disingkat "didn’t") diikuti kata kerja bentuk pertama (V1). Untuk kalimat nominal, gunakan "was not (wasn’t)" atau "were not (weren’t)".',
    formulas: [
      { label: 'Verbal (-)', pattern: 'S + did not (didn’t) + V1 + O' },
      { label: 'Nominal (-)', pattern: 'S + was/were + not + Complement' },
    ],
    examples: [
      {
        en: 'Dina did not bring her umbrella yesterday.',
        id: 'Dina tidak membawa payungnya kemarin.',
        highlight: 'did not bring',
      },
      {
        en: 'They weren’t late for the ceremony last Monday.',
        id: 'Mereka tidak terlambat mengikuti upacara Senin lalu.',
        highlight: 'weren’t',
      },
    ],
    realLifeTitle: 'Klarifikasi Kejadian',
    realLifeDesc:
      'Sangat berguna saat menjelaskan sesuatu yang tidak kamu lakukan kemarin, misalnya tidak menonton TV karena belajar.',
    realLifeSentence: {
      en: 'I didn’t play games last night because I prepared for the test.',
      id: 'Saya tidak bermain gim tadi malam karena saya bersiap untuk ujian.',
    },
    miniCheck: {
      question: 'Kalimat manakah yang secara tata bahasa BENAR?',
      options: [
        'She didn’t came to the party.',
        'She didn’t come to the party.',
        'She not came to the party.',
      ],
      correctIndex: 1,
      feedback:
        'Tepat! "didn’t" harus diikuti kata kerja bentuk V1 ("come", bukan "came").',
    },
  },
  {
    id: 'interrogative',
    index: 5,
    artifactName: 'Inquiry Astrolabe',
    title: 'Interrogative Sentences',
    subtitle: 'Kalimat Tanya (Did + S + V1?)',
    accentColor: '#a855f7',
    explanationId:
      'Untuk bertanya tentang kejadian masa lampau, letakkan "Did" di awal kalimat sebelum subjek, lalu gunakan kata kerja V1. Jika menanyakan keadaan/lokasi (nominal), letakkan "Was" atau "Were" di awal kalimat.',
    formulas: [
      { label: 'Yes/No (?)', pattern: 'Did + S + V1 + O + ?' },
      { label: 'WH-Question', pattern: 'What/Where/When + did + S + V1 + ?' },
      { label: 'Nominal (?)', pattern: 'Was/Were + S + Adjective/Noun/Place + ?' },
    ],
    examples: [
      {
        en: 'Did you enjoy the school trip last week? — Yes, I did.',
        id: 'Apakah kamu menikmati karyawisata minggu lalu? — Ya.',
        highlight: 'Did you enjoy',
      },
      {
        en: 'Where did Andi buy that cool jacket?',
        id: 'Di mana Andi membeli jaket keren itu?',
        highlight: 'did Andi buy',
      },
    ],
    realLifeTitle: 'Bertanya ke Teman',
    realLifeDesc:
      'Gunakan pola ini saat menanyakan aktivitas temanmu kemarin atau saat wawancara tugas kelas.',
    realLifeSentence: {
      en: 'Were you at the basketball court yesterday afternoon?',
      id: 'Apakah kamu berada di lapangan basket kemarin sore?',
    },
    miniCheck: {
      question: 'Lengkapi kalimat tanya: "___ Bima visit the museum yesterday?"',
      options: ['Does', 'Did', 'Was'],
      correctIndex: 1,
      feedback:
        'Benar! Karena ada kata kerja aksi "visit" (V1) di masa lampau, kata bantu tanyanya adalah "Did".',
    },
  },
  {
    id: 'verbs',
    index: 6,
    artifactName: 'Twin Verb Crystals',
    title: 'Regular & Irregular Verbs',
    subtitle: 'Perubahan Kata Kerja V1 ke V2',
    accentColor: '#06b6d4',
    explanationId:
      'Kata kerja V2 terbagi menjadi dua kelompok: Regular Verb (beraturan, cukup ditambah -ed / -d / -ied) dan Irregular Verb (tidak beraturan, bentuknya berubah khusus atau tetap sama).',
    formulas: [
      { label: 'Regular (+ed)', pattern: 'walk → walked · study → studied · stop → stopped' },
      { label: 'Irregular', pattern: 'go → went · eat → ate · see → saw · write → wrote' },
      { label: 'Tetap Sama', pattern: 'cut → cut · put → put · read → read (/red/)' },
    ],
    examples: [
      {
        en: 'Regular: Nia carried the heavy box to the lab.',
        id: 'Nia membawa kotak berat itu ke laboratorium. (carry → carried)',
        highlight: 'carried',
      },
      {
        en: 'Irregular: We saw a giant fossil at the museum.',
        id: 'Kami melihat fosil raksasa di museum. (see → saw)',
        highlight: 'saw',
      },
    ],
    realLifeTitle: 'Aturan Ejaan Regular Verb',
    realLifeDesc:
      'Jika kata kerja berakhir huruf konsonan + y (seperti study, try), ubah y menjadi i lalu tambah -ed (studied, tried).',
    realLifeSentence: {
      en: 'Lina tried the new science experiment and took notes.',
      id: 'Lina mencoba eksperimen sains baru dan mencatatnya.',
    },
    miniCheck: {
      question: 'Manakah pasangan V1 → V2 Irregular Verb yang tepat?',
      options: ['write → writed', 'take → took', 'buy → buyed'],
      correctIndex: 1,
      feedback:
        'Betul! "take" berubah menjadi "took" (Irregular). Adapun "write → wrote" dan "buy → bought".',
    },
  },
  {
    id: 'was-were',
    index: 7,
    artifactName: 'Balance Scale of Being',
    title: 'Was and Were',
    subtitle: 'Penggunaan To Be Masa Lampau',
    accentColor: '#eab308',
    explanationId:
      'Was dan Were adalah bentuk lampau dari am/is/are. Digunakan ketika kalimat tidak memiliki kata kerja aksi (menjelaskan sifat, profesi, perasaan, atau tempat). Ingat pembagian subjeknya!',
    formulas: [
      { label: 'WAS', pattern: 'I, He, She, It, Nama Tunggal (Budi, the cat)' },
      { label: 'WERE', pattern: 'You, We, They, Jamak (the students, Budi and Ani)' },
    ],
    examples: [
      {
        en: 'I was very excited before the competition.',
        id: 'Saya sangat bersemangat sebelum lomba.',
        highlight: 'was',
      },
      {
        en: 'The students were in the laboratory an hour ago.',
        id: 'Para siswa berada di laboratorium satu jam yang lalu.',
        highlight: 'were',
      },
    ],
    realLifeTitle: 'Menjelaskan Kondisi & Lokasi',
    realLifeDesc:
      'Jangan mencampur was/were dengan V1 atau V2 aktif (salah: "I was went"). Gunakan was/were bersama kata sifat, benda, atau keterangan tempat.',
    realLifeSentence: {
      en: 'Yesterday was sunny, and we were ready for camping.',
      id: 'Kemarin cerah, dan kami siap untuk berkemah.',
    },
    miniCheck: {
      question: 'Pilih to be yang benar: "Rani and her friends ___ happy yesterday."',
      options: ['was', 'were', 'did'],
      correctIndex: 1,
      feedback:
        'Tepat! Subjek "Rani and her friends" adalah jamak (lebih dari satu orang), sehingga memakai "were".',
    },
  },
  {
    id: 'time-expressions',
    index: 8,
    artifactName: 'Calendar Sundial',
    title: 'Time Expressions',
    subtitle: 'Keterangan Waktu Lampau',
    accentColor: '#ec4899',
    explanationId:
      'Keterangan waktu (Time Expressions) memberi sinyal jelas bahwa peristiwa sudah berlalu. Biasanya diletakkan di akhir atau awal kalimat.',
    formulas: [
      { label: 'Yesterday', pattern: 'yesterday, yesterday morning, yesterday afternoon' },
      { label: 'Last ...', pattern: 'last night, last week, last month, last year' },
      { label: '... Ago / In', pattern: 'two days ago, an hour ago, in 2021, this morning' },
    ],
    examples: [
      {
        en: 'Our class won the storytelling contest last month.',
        id: 'Kelas kami memenangkan lomba bercerita bulan lalu.',
        highlight: 'last month',
      },
      {
        en: 'Three days ago, we planted ten trees at school.',
        id: 'Tiga hari yang lalu, kami menanam sepuluh pohon di sekolah.',
        highlight: 'Three days ago',
      },
    ],
    realLifeTitle: 'Mendeteksi Soal Simple Past',
    realLifeDesc:
      'Jika kamu melihat kata "yesterday", "last...", atau "...ago" di sebuah teks atau soal, hampir pasti kalimat itu menggunakan Simple Past Tense.',
    realLifeSentence: {
      en: 'I finished my project ten minutes ago.',
      id: 'Saya menyelesaikan proyek saya sepuluh menit yang lalu.',
    },
    miniCheck: {
      question: 'Manakah keterangan waktu yang TIDAK cocok untuk Simple Past Tense?',
      options: ['two weeks ago', 'last Sunday', 'tomorrow morning'],
      correctIndex: 2,
      feedback:
        'Benar! "tomorrow morning" merujuk masa depan (Future), bukan masa lampau.',
    },
  },
];

export const VERB_HUNTER_CHALLENGES: VerbChallenge[] = [
  {
    id: 'vh-1',
    difficulty: 'easy',
    verbType: 'regular',
    baseVerb: 'play',
    meaningId: 'bermain',
    sentenceBefore: 'Arif and his friends',
    sentenceAfter: 'badminton yesterday afternoon.',
    translationId: 'Arif dan teman-temannya bermain bulu tangkis kemarin sore.',
    correctV2: 'played',
    options: ['played', 'plaied', 'playing', 'plays'],
    explanationId:
      'Kata kerja "play" berakhir dengan huruf vokal + y, sehingga cukup ditambah -ed menjadi "played" (Regular Verb).',
  },
  {
    id: 'vh-2',
    difficulty: 'easy',
    verbType: 'irregular',
    baseVerb: 'go',
    meaningId: 'pergi',
    sentenceBefore: 'We',
    sentenceAfter: 'to the National Museum last Saturday.',
    translationId: 'Kami pergi ke Museum Nasional Sabtu lalu.',
    correctV2: 'went',
    options: ['goed', 'went', 'gone', 'going'],
    explanationId:
      '"go" adalah Irregular Verb. Bentuk V2-nya adalah "went" (bukan goed).',
  },
  {
    id: 'vh-3',
    difficulty: 'easy',
    verbType: 'regular',
    baseVerb: 'clean',
    meaningId: 'membersihkan',
    sentenceBefore: 'The students',
    sentenceAfter: 'their classroom before going home.',
    translationId: 'Para siswa membersihkan kelas mereka sebelum pulang.',
    correctV2: 'cleaned',
    options: ['cleaned', 'clean', 'cleans', 'cleaning'],
    explanationId:
      '"clean" adalah Regular Verb, bentuk V2-nya adalah "cleaned".',
  },
  {
    id: 'vh-4',
    difficulty: 'easy',
    verbType: 'irregular',
    baseVerb: 'eat',
    meaningId: 'makan',
    sentenceBefore: 'Nadia',
    sentenceAfter: 'fried rice for breakfast this morning.',
    translationId: 'Nadia makan nasi goreng untuk sarapan tadi pagi.',
    correctV2: 'ate',
    options: ['eated', 'eat', 'ate', 'eaten'],
    explanationId:
      '"eat" merupakan Irregular Verb. Bentuk V2 adalah "ate", sedangkan "eaten" adalah V3.',
  },
  {
    id: 'vh-5',
    difficulty: 'medium',
    verbType: 'regular',
    baseVerb: 'study',
    meaningId: 'belajar',
    sentenceBefore: 'Dito',
    sentenceAfter: 'hard for the English quiz last night.',
    translationId: 'Dito belajar giat untuk kuis bahasa Inggris tadi malam.',
    correctV2: 'studied',
    options: ['studyed', 'studied', 'studies', 'studying'],
    explanationId:
      'Kata kerja yang berakhir konsonan + y ("study") berubah: y → i + ed menjadi "studied".',
  },
  {
    id: 'vh-6',
    difficulty: 'medium',
    verbType: 'irregular',
    baseVerb: 'buy',
    meaningId: 'membeli',
    sentenceBefore: 'My father',
    sentenceAfter: 'a new bicycle for me last month.',
    translationId: 'Ayahku membelikan sepeda baru untukku bulan lalu.',
    correctV2: 'bought',
    options: ['buyed', 'brought', 'bought', 'buys'],
    explanationId:
      'V2 dari "buy" adalah "bought". Hati-hati tertukar dengan "brought" (V2 dari bring).',
  },
  {
    id: 'vh-7',
    difficulty: 'medium',
    verbType: 'irregular',
    baseVerb: 'write',
    meaningId: 'menulis',
    sentenceBefore: 'Lani',
    sentenceAfter: 'a short story about her holiday.',
    translationId: 'Lani menulis sebuah cerita pendek tentang liburannya.',
    correctV2: 'wrote',
    options: ['writed', 'wrote', 'written', 'writes'],
    explanationId:
      '"write" termasuk Irregular Verb: V1 write → V2 wrote → V3 written.',
  },
  {
    id: 'vh-8',
    difficulty: 'medium',
    verbType: 'regular',
    baseVerb: 'stop',
    meaningId: 'berhenti',
    sentenceBefore: 'The school bus',
    sentenceAfter: 'in front of the library gate.',
    translationId: 'Bus sekolah berhenti di depan gerbang perpustakaan.',
    correctV2: 'stopped',
    options: ['stoped', 'stopped', 'stopping', 'stops'],
    explanationId:
      'Kata kerja pendek berpola konsonan-vokal-konsonan ("stop") menggandakan huruf akhir menjadi "stopped".',
  },
  {
    id: 'vh-9',
    difficulty: 'hard',
    verbType: 'irregular',
    baseVerb: 'take',
    meaningId: 'mengambil / memotret',
    sentenceBefore: 'They',
    sentenceAfter: 'many photos during the study tour.',
    translationId: 'Mereka mengambil banyak foto selama karya wisata.',
    correctV2: 'took',
    options: ['taked', 'took', 'taken', 'taking'],
    explanationId:
      'Irregular Verb: "take" menjadi "took" pada bentuk V2.',
  },
  {
    id: 'vh-10',
    difficulty: 'hard',
    verbType: 'irregular',
    baseVerb: 'teach',
    meaningId: 'mengajar',
    sentenceBefore: 'Mrs. Ratna',
    sentenceAfter: 'us about Simple Past Tense two days ago.',
    translationId: 'Bu Ratna mengajari kami tentang Simple Past Tense dua hari yang lalu.',
    correctV2: 'taught',
    options: ['teached', 'thought', 'taught', 'teaches'],
    explanationId:
      'V2 dari "teach" adalah "taught". Jangan tertukar dengan "thought" (V2 dari think).',
  },
  {
    id: 'vh-11',
    difficulty: 'hard',
    verbType: 'irregular',
    baseVerb: 'bring',
    meaningId: 'membawa',
    sentenceBefore: 'Each student',
    sentenceAfter: 'a reusable bottle to school yesterday.',
    translationId: 'Setiap siswa membawa botol minum isi ulang ke sekolah kemarin.',
    correctV2: 'brought',
    options: ['bringed', 'bought', 'brought', 'brings'],
    explanationId:
      'V2 dari "bring" adalah "brought" (ada huruf r setelah b).',
  },
  {
    id: 'vh-12',
    difficulty: 'hard',
    verbType: 'irregular',
    baseVerb: 'read',
    meaningId: 'membaca',
    sentenceBefore: 'Fajar',
    sentenceAfter: 'two comic books last weekend.',
    translationId: 'Fajar membaca dua buku komik akhir pekan lalu.',
    correctV2: 'read',
    options: ['readed', 'read', 'red', 'reading'],
    explanationId:
      '"read" adalah Irregular Verb yang tulisannya tetap "read" pada V2, tetapi diucapkan seperti "red".',
  },
];

export const TIME_PUZZLE_ITEMS: TimePuzzleItem[] = [
  {
    id: 'tp-1',
    kind: 'word-order',
    difficulty: 'easy',
    promptId: 'Susun kata-kata berikut menjadi kalimat positif Simple Past Tense yang tepat:',
    hintId: 'Mulai dengan Subjek → V2 → Objek → Keterangan Waktu.',
    tokens: ['yesterday', 'visited', 'Maya', 'zoo', 'the'],
    correctSentence: 'Maya visited the zoo yesterday',
    translationId: 'Maya mengunjungi kebun binatang kemarin.',
    explanationId: 'Pola positif: Subjek (Maya) + V2 (visited) + Objek (the zoo) + Waktu (yesterday).',
  },
  {
    id: 'tp-2',
    kind: 'fill-blank',
    difficulty: 'easy',
    promptId: 'Lengkapi kalimat nominal berikut dengan was atau were:',
    hintId: 'Subjeknya adalah "The students" (lebih dari satu orang / jamak).',
    sentenceBefore: 'The students',
    sentenceAfter: 'in the science lab ten minutes ago.',
    options: ['was', 'were', 'did', 'are'],
    correctAnswer: 'were',
    translationId: 'Para siswa berada di laboratorium sains sepuluh menit yang lalu.',
    explanationId: 'Subjek jamak "The students" menggunakan to be lampau "were".',
  },
  {
    id: 'tp-3',
    kind: 'word-order',
    difficulty: 'easy',
    promptId: 'Susun kata berikut menjadi kalimat negatif yang benar:',
    hintId: 'Ingat: setelah didn’t selalu diikuti kata kerja V1.',
    tokens: ['last night', 'watch', 'didn’t', 'I', 'TV'],
    correctSentence: 'I didn’t watch TV last night',
    translationId: 'Saya tidak menonton TV tadi malam.',
    explanationId: 'Pola negatif: S (I) + didn’t + V1 (watch) + O (TV) + Waktu (last night).',
  },
  {
    id: 'tp-4',
    kind: 'fix-error',
    difficulty: 'easy',
    promptId: 'Klik kata yang SALAH pada kalimat ini, lalu pilih perbaikannya:',
    hintId: 'Perhatikan penggunaan kata kerja setelah "didn’t".',
    faultySentenceWords: ['Budi', 'didn’t', 'went', 'to', 'school', 'yesterday.'],
    faultyIndex: 2,
    replacementOptions: ['go', 'goes', 'going'],
    correctReplacement: 'go',
    fixedSentence: 'Budi didn’t go to school yesterday.',
    translationId: 'Budi tidak pergi ke sekolah kemarin.',
    explanationId: 'Setelah "didn’t", kata kerja harus kembali ke bentuk dasar V1 ("go"), bukan V2 ("went").',
  },
  {
    id: 'tp-5',
    kind: 'fill-blank',
    difficulty: 'medium',
    promptId: 'Pilih kata yang tepat untuk melengkapi kalimat tanya berikut:',
    hintId: 'Ada kata kerja V1 "finish" di kalimat tanya masa lampau.',
    sentenceBefore: '',
    sentenceAfter: 'you finish your English assignment last night?',
    options: ['Were', 'Was', 'Did', 'Do'],
    correctAnswer: 'Did',
    translationId: 'Apakah kamu menyelesaikan tugas bahasa Inggrismu tadi malam?',
    explanationId: 'Kalimat tanya verbal masa lampau diawali dengan "Did" + Subject + V1.',
  },
  {
    id: 'tp-6',
    kind: 'word-order',
    difficulty: 'medium',
    promptId: 'Susun kata-kata berikut menjadi kalimat tanya yang benar:',
    hintId: 'Kalimat tanya diawali dengan "Did".',
    tokens: ['cake', 'make', 'Did', 'that', 'she', '?'],
    correctSentence: 'Did she make that cake ?',
    translationId: 'Apakah dia membuat kue itu?',
    explanationId: 'Susunan kalimat tanya: Did + Subject (she) + V1 (make) + Object (that cake)?',
  },
  {
    id: 'tp-7',
    kind: 'fix-error',
    difficulty: 'medium',
    promptId: 'Temukan kata yang SALAH pada kalimat nominal berikut dan perbaiki:',
    hintId: 'Perhatikan kesesuaian subjek "She" dengan to be lampau.',
    faultySentenceWords: ['She', 'were', 'very', 'happy', 'after', 'winning.'],
    faultyIndex: 1,
    replacementOptions: ['was', 'is', 'did'],
    correctReplacement: 'was',
    fixedSentence: 'She was very happy after winning.',
    translationId: 'Dia sangat senang setelah menang.',
    explanationId: 'Subjek tunggal "She" menggunakan to be lampau "was", bukan "were".',
  },
  {
    id: 'tp-8',
    kind: 'fill-blank',
    difficulty: 'medium',
    promptId: 'Lengkapi kalimat positif berikut dengan bentuk V2 yang tepat:',
    hintId: 'Kejadian terjadi dua hari yang lalu ("two days ago").',
    sentenceBefore: 'My sister',
    sentenceAfter: 'a letter to her pen pal two days ago.',
    options: ['writes', 'wrote', 'written', 'write'],
    correctAnswer: 'wrote',
    translationId: 'Kakak perempuanku menulis surat kepada sahabat penanya dua hari yang lalu.',
    explanationId: 'Kalimat positif masa lampau membutuhkan V2. V2 dari "write" adalah "wrote".',
  },
  {
    id: 'tp-9',
    kind: 'word-order',
    difficulty: 'hard',
    promptId: 'Susun kalimat tanya dengan kata tanya "Where":',
    hintId: 'Pola WH-Question: Where + did + S + V1 + waktu?',
    tokens: ['last holiday', 'go', 'did', 'Where', 'they', '?'],
    correctSentence: 'Where did they go last holiday ?',
    translationId: 'Ke mana mereka pergi pada liburan lalu?',
    explanationId: 'Pola WH-Question: Where + did + Subjek (they) + V1 (go) + last holiday?',
  },
  {
    id: 'tp-10',
    kind: 'fix-error',
    difficulty: 'hard',
    promptId: 'Temukan kesalahan tata bahasa pada kalimat tanya berikut dan perbaiki:',
    hintId: 'Perhatikan bentuk kata kerja setelah "Did you...".',
    faultySentenceWords: ['Did', 'you', 'saw', 'the', 'rainbow', 'this', 'morning?'],
    faultyIndex: 2,
    replacementOptions: ['see', 'seen', 'sees'],
    correctReplacement: 'see',
    fixedSentence: 'Did you see the rainbow this morning?',
    translationId: 'Apakah kamu melihat pelangi tadi pagi?',
    explanationId: 'Dalam kalimat tanya dengan "Did", kata kerja kembali ke bentuk V1 ("see", bukan "saw").',
  },
  {
    id: 'tp-11',
    kind: 'fill-blank',
    difficulty: 'hard',
    promptId: 'Lengkapi kalimat negatif nominal berikut:',
    hintId: 'Subjek "The weather" (tunggal) dan menunjukkan kondisi kemarin.',
    sentenceBefore: 'The weather',
    sentenceAfter: 'cold yesterday, so we swam in the pool.',
    options: ['didn’t', 'wasn’t', 'weren’t', 'isn’t'],
    correctAnswer: 'wasn’t',
    translationId: 'Cuacanya tidak dingin kemarin, jadi kami berenang di kolam.',
    explanationId: '"Cold" adalah kata sifat (kalimat nominal) dan "The weather" tunggal, sehingga memakai "wasn’t".',
  },
  {
    id: 'tp-12',
    kind: 'fix-error',
    difficulty: 'hard',
    promptId: 'Perbaiki kesalahan bentuk kata kerja pada kalimat positif berikut:',
    hintId: 'Perhatikan kata keterangan "last week" dan kata kerja "spend".',
    faultySentenceWords: ['We', 'spended', 'our', 'weekend', 'at', 'the', 'beach.'],
    faultyIndex: 1,
    replacementOptions: ['spent', 'spend', 'spending'],
    correctReplacement: 'spent',
    fixedSentence: 'We spent our weekend at the beach.',
    translationId: 'Kami menghabiskan akhir pekan kami di pantai.',
    explanationId: '"spend" adalah Irregular Verb; bentuk V2-nya adalah "spent" (bukan spended).',
  },
];

export const FINAL_EVALUATION_QUESTIONS: FinalQuizQuestion[] = [
  {
    id: 'fq-1',
    difficulty: 'easy',
    category: 'Function',
    question: 'What is the main function of the Simple Past Tense?',
    options: [
      'To tell about daily routines and habits',
      'To describe activities happening right now',
      'To talk about completed events in the past',
      'To make plans for next year',
    ],
    correctIndex: 2,
    explanationId:
      'Simple Past Tense berfungsi menceritakan kejadian atau aktivitas yang sudah terjadi dan selesai di masa lampau.',
  },
  {
    id: 'fq-2',
    difficulty: 'easy',
    category: 'Regular Verb',
    question: 'Rina ___ her bedroom yesterday morning.',
    options: ['clean', 'cleaned', 'cleans', 'cleaning'],
    correctIndex: 1,
    explanationId:
      'Ada keterangan waktu "yesterday morning", sehingga kalimat positif memakai V2 Regular Verb "cleaned".',
  },
  {
    id: 'fq-3',
    difficulty: 'easy',
    category: 'Irregular Verb',
    question: 'My family ___ to Yogyakarta by train last holiday.',
    options: ['go', 'goed', 'went', 'gone'],
    correctIndex: 2,
    explanationId:
      'Bentuk V2 dari kata kerja tidak beraturan "go" adalah "went".',
  },
  {
    id: 'fq-4',
    difficulty: 'easy',
    category: 'Was / Were',
    question: 'I ___ very sleepy after the long journey yesterday.',
    options: ['was', 'were', 'am', 'did'],
    correctIndex: 0,
    explanationId:
      'Subjek "I" diikuti kata sifat "sleepy" pada masa lampau menggunakan to be "was".',
  },
  {
    id: 'fq-5',
    difficulty: 'easy',
    category: 'Time Expression',
    question: 'Which time expression belongs to the Simple Past Tense?',
    options: ['Right now', 'Every morning', 'Two days ago', 'Next week'],
    correctIndex: 2,
    explanationId:
      '"Two days ago" (dua hari yang lalu) menunjukkan waktu lampau yang tepat untuk Simple Past Tense.',
  },
  {
    id: 'fq-6',
    difficulty: 'medium',
    category: 'Negative Sentence',
    question: 'Deni ___ his lunchbox to school yesterday.',
    options: [
      'didn’t brought',
      'didn’t bring',
      'wasn’t bring',
      'don’t bring',
    ],
    correctIndex: 1,
    explanationId:
      'Kalimat negatif verbal menggunakan "didn’t" + V1 ("bring"), bukan V2 ("brought").',
  },
  {
    id: 'fq-7',
    difficulty: 'medium',
    category: 'Interrogative Sentence',
    question: '___ you visit your uncle in Semarang last month?',
    options: ['Do', 'Were', 'Did', 'Are'],
    correctIndex: 2,
    explanationId:
      'Karena terdapat kata kerja aksi V1 ("visit") dan waktu lampau ("last month"), kalimat tanya memakai "Did".',
  },
  {
    id: 'fq-8',
    difficulty: 'medium',
    category: 'Was / Were',
    question: 'Where ___ Arman and Tio yesterday afternoon?',
    options: ['was', 'were', 'did', 'are'],
    correctIndex: 1,
    explanationId:
      'Subjek "Arman and Tio" adalah jamak dan menanyakan lokasi (nominal), sehingga memakai "were".',
  },
  {
    id: 'fq-9',
    difficulty: 'medium',
    category: 'Irregular Verb',
    question: 'Choose the correct V2 form for the verb "see":',
    options: ['seed', 'seen', 'saw', 'sees'],
    correctIndex: 2,
    explanationId:
      '"see" adalah Irregular Verb: V1 see → V2 saw → V3 seen.',
  },
  {
    id: 'fq-10',
    difficulty: 'medium',
    category: 'Regular Verb Spelling',
    question: 'Sari ___ hard for the science competition last week.',
    options: ['studyed', 'studied', 'studying', 'studies'],
    correctIndex: 1,
    explanationId:
      'Kata "study" berakhiran konsonan + y, berubah menjadi "studied".',
  },
  {
    id: 'fq-11',
    difficulty: 'hard',
    category: 'WH-Question',
    question: 'What ___ your sister buy at the book fair yesterday?',
    options: ['did', 'was', 'does', 'were'],
    correctIndex: 0,
    explanationId:
      'Pola WH-Question verbal masa lampau: What + did + Subject (your sister) + V1 (buy)?',
  },
  {
    id: 'fq-12',
    difficulty: 'hard',
    category: 'Error Recognition',
    question: 'Which sentence is grammatically CORRECT?',
    options: [
      'Did they went to the beach last Sunday?',
      'She didn’t liked the horror movie.',
      'We wasn’t at home last night.',
      'He took many photos at the museum.',
    ],
    correctIndex: 3,
    explanationId:
      '"He took many photos at the museum" benar secara tata bahasa. Pilihan lain salah di "Did...went", "didn’t liked", dan "We wasn’t".',
  },
  {
    id: 'fq-13',
    difficulty: 'hard',
    category: 'Reading Comprehension',
    contextPassage:
      'Last Sunday, Edo and his father went to a botanical garden. They arrived at 8 a.m. Edo saw colorful orchids and took notes for his biology project. They didn’t buy souvenirs, but they enjoyed fresh coconut water.',
    question: 'Based on the text, what did Edo do at the botanical garden?',
    options: [
      'He bought many souvenirs.',
      'He saw orchids and took notes.',
      'He arrived at 8 p.m.',
      'He went there alone.',
    ],
    correctIndex: 1,
    explanationId:
      'Pada bacaan tertulis: "Edo saw colorful orchids and took notes for his biology project."',
  },
  {
    id: 'fq-14',
    difficulty: 'hard',
    category: 'Reading Comprehension',
    contextPassage:
      'Last Sunday, Edo and his father went to a botanical garden. They arrived at 8 a.m. Edo saw colorful orchids and took notes for his biology project. They didn’t buy souvenirs, but they enjoyed fresh coconut water.',
    question: 'Did Edo and his father buy souvenirs?',
    options: [
      'Yes, they did.',
      'Yes, they were.',
      'No, they didn’t.',
      'No, they weren’t.',
    ],
    correctIndex: 2,
    explanationId:
      'Pertanyaan "Did..." dijawab dengan "didn’t". Teks menyatakan "They didn’t buy souvenirs."',
  },
  {
    id: 'fq-15',
    difficulty: 'hard',
    category: 'Sentence Construction',
    question:
      'Arrange into a correct sentence: (1) last (2) wasn’t (3) The (4) test (5) difficult (6) week.',
    options: [
      '3 - 4 - 2 - 5 - 1 - 6',
      '3 - 4 - 5 - 2 - 1 - 6',
      '1 - 6 - 3 - 4 - 5 - 2',
      '3 - 2 - 4 - 5 - 1 - 6',
    ],
    correctIndex: 0,
    explanationId:
      'Urutan yang tepat: "The test wasn’t difficult last week." (3 - 4 - 2 - 5 - 1 - 6).',
  },
];
