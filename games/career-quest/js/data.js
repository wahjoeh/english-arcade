'use strict';
/* ============================================================
   DATA: glossary, the player's CV facts, generic letter /
         phone / interview content, ranks, badges, handbook
   Job-specific content lives in js/jobs/*.js
   ============================================================ */

/* ---------- vocabulary (tap a highlighted word) ---------- */
const GLOSSARY = {
  'vacancy': { d: 'a job that is available for someone to do', id: 'lowongan', ex: 'There is a vacancy for a receptionist.' },
  'applicant': { d: 'a person who applies for a job', id: 'pelamar', ex: 'Over fifty applicants sent their CVs.' },
  'candidate': { d: 'a person who is being considered for a job', id: 'kandidat, calon', ex: 'She is the strongest candidate.' },
  'apply': { d: 'to ask formally for a job, usually in writing', id: 'melamar', ex: 'I would like to apply for the position.' },
  'application letter': { d: 'a formal letter you send to ask for a job', id: 'surat lamaran kerja', ex: 'Attach your CV to your application letter.' },
  'position': { d: 'a job in a company', id: 'posisi, jabatan', ex: 'the position of Library Assistant' },
  'requirement': { d: 'something that you must have or do', id: 'persyaratan', ex: 'Good English is a requirement for this job.' },
  'requirements': { d: 'things that you must have or do to get the job', id: 'persyaratan', ex: 'Please read the requirements carefully.' },
  'qualification': { d: 'a skill, exam or experience that makes you suitable for a job', id: 'kualifikasi', ex: 'What qualifications do you have?' },
  'responsibilities': { d: 'the duties you must do in a job', id: 'tanggung jawab, tugas', ex: 'Your responsibilities include answering the phone.' },
  'cv': { d: 'curriculum vitae: a short document about your education, experience and skills', id: 'daftar riwayat hidup', ex: 'Please send your CV by email.' },
  'curriculum vitae': { d: 'a short written record of your education, experience and skills (CV)', id: 'daftar riwayat hidup', ex: 'My curriculum vitae is enclosed.' },
  'résumé': { d: 'American English word for a short CV', id: 'resume (CV singkat)', ex: 'Keep your résumé to one page.' },
  'enclose': { d: 'to put something in the same envelope or email as a letter', id: 'melampirkan', ex: 'I have enclosed my CV.' },
  'enclosed': { d: 'sent together with a letter', id: 'terlampir', ex: 'Please find enclosed my CV.' },
  'attach': { d: 'to add a file to an email', id: 'melampirkan (file)', ex: 'I have attached my certificates.' },
  'deadline': { d: 'the last day or time to do something', id: 'batas waktu', ex: 'The deadline for applications is 20 December.' },
  'salary': { d: 'money you receive for work, usually every month', id: 'gaji', ex: 'The salary is paid monthly.' },
  'benefits': { d: 'extra good things you get from a job, besides money', id: 'tunjangan, fasilitas', ex: 'Benefits include free lunch and health insurance.' },
  'full-time': { d: 'working all the normal hours of a week', id: 'penuh waktu', ex: 'a full-time job' },
  'part-time': { d: 'working only some hours or days of the week', id: 'paruh waktu', ex: 'a part-time job at weekends' },
  'shift': { d: 'a period of work time, e.g. morning or night', id: 'sif, giliran kerja', ex: 'I work the morning shift.' },
  'experience': { d: 'knowledge or skill you get from doing a job or activity', id: 'pengalaman', ex: 'Do you have any experience with customers?' },
  'fluent': { d: 'able to speak a language easily and well', id: 'fasih, lancar', ex: 'She is fluent in English.' },
  'proficient': { d: 'skilled at doing something', id: 'mahir, cakap', ex: 'proficient in Microsoft Excel' },
  'punctual': { d: 'arriving or doing something at the right time', id: 'tepat waktu', ex: 'Staff must be punctual.' },
  'reliable': { d: 'can be trusted to do what is expected', id: 'dapat diandalkan', ex: 'We need a reliable team member.' },
  'motivated': { d: 'keen and willing to work hard', id: 'bersemangat, termotivasi', ex: 'a highly motivated student' },
  'eager': { d: 'wanting very much to do something', id: 'bersemangat, ingin sekali', ex: 'I am eager to learn.' },
  'suitable': { d: 'right for a particular job or purpose', id: 'cocok, sesuai', ex: 'I believe I am suitable for this position.' },
  'opportunity': { d: 'a chance to do something', id: 'kesempatan', ex: 'Thank you for the opportunity.' },
  'interview': { d: 'a formal meeting where an employer asks a candidate questions', id: 'wawancara', ex: 'The interview is on Thursday.' },
  'interviewer': { d: 'the person who asks the questions in an interview', id: 'pewawancara', ex: 'The interviewer smiled at me.' },
  'employer': { d: 'a person or company that pays people to work', id: 'pemberi kerja', ex: 'My employer gave me a bonus.' },
  'employee': { d: 'a person who is paid to work for a company', id: 'karyawan', ex: 'The hotel has 80 employees.' },
  'recruitment': { d: 'the process of finding new people to work for a company', id: 'rekrutmen, penerimaan pegawai', ex: 'The recruitment process takes two weeks.' },
  'shortlist': { d: 'a short list of the best candidates chosen from all applicants', id: 'daftar calon terpilih', ex: 'You have been shortlisted for an interview.' },
  'shortlisted': { d: 'chosen as one of the best candidates', id: 'masuk daftar pendek', ex: 'Only shortlisted candidates will be contacted.' },
  'internship': { d: 'a short period of work to get experience, often for students', id: 'magang', ex: 'a three-month internship' },
  'trainee': { d: 'a person who is learning a job', id: 'peserta pelatihan, karyawan magang', ex: 'a hotel trainee' },
  'probation': { d: 'a first period in a new job when the employer checks your work', id: 'masa percobaan', ex: 'There is a three-month probation period.' },
  'convenient': { d: 'suitable for your plans; not causing problems', id: 'sesuai, nyaman (waktunya)', ex: 'Is Monday convenient for you?' },
  'available': { d: 'free to do something', id: 'tersedia, bisa (hadir)', ex: 'I am available on weekends.' },
  'strength': { d: 'a good quality or ability', id: 'kelebihan, kekuatan', ex: 'My greatest strength is teamwork.' },
  'weakness': { d: 'a quality or ability that is not good enough yet', id: 'kelemahan', ex: 'My weakness is public speaking, but I am improving.' },
  'team player': { d: 'a person who works well with other people', id: 'orang yang bisa bekerja sama dalam tim', ex: 'We are looking for a team player.' },
  'hard-working': { d: 'putting a lot of effort into work', id: 'pekerja keras', ex: 'She is hard-working and honest.' },
  'consideration': { d: 'careful thought before deciding', id: 'pertimbangan', ex: 'Thank you for your consideration.' },
  'reference': { d: 'a person who can describe your character and work to an employer', id: 'referensi, pemberi rekomendasi', ex: 'My teacher agreed to be my reference.' },
  'achievement': { d: 'something good that you succeeded in doing', id: 'prestasi', ex: 'Winning the debate was my biggest achievement.' },
  'achievements': { d: 'things you succeeded in doing, e.g. prizes', id: 'prestasi', ex: 'List your achievements on your CV.' },
  'hire': { d: 'to give someone a job', id: 'mempekerjakan, merekrut', ex: 'They hired three new staff.' },
  'offer': { d: 'a formal statement that a company wants to give you a job', id: 'tawaran (kerja)', ex: 'I accepted the job offer.' },
  'accept': { d: 'to say yes to something', id: 'menerima', ex: 'I am delighted to accept your offer.' },
  'regret': { d: 'to be sorry about something (formal)', id: 'menyesal (formal: dengan berat hati)', ex: 'We regret to inform you that…' },
  'delighted': { d: 'very pleased', id: 'sangat senang', ex: 'I would be delighted to attend.' },
  'look forward to': { d: 'to wait for something with pleasure (+ -ing / noun)', id: 'menantikan', ex: 'I look forward to hearing from you.' },
  'customer service': { d: 'helping customers before, during and after they buy something', id: 'layanan pelanggan', ex: 'good customer service skills' },
  'deadline for applications': { d: 'the last day to send your application', id: 'batas akhir lamaran', ex: 'The deadline for applications is Friday.' },
  'portfolio': { d: 'a collection of examples of your work', id: 'portofolio (kumpulan karya)', ex: 'Please send your design portfolio.' },
  'certificate': { d: 'an official paper that proves you finished a course or exam', id: 'sertifikat', ex: 'a copy of your TOEFL certificate' },
  'starting date': { d: 'the first day you begin work', id: 'tanggal mulai kerja', ex: 'Your starting date is 4 January.' },
};

/* ---------- the player's life: facts that can go on a CV ---------- */
const CV_SECTIONS = [
  { id: 'personal', label: 'Personal Details', icon: '👤' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'experience', label: 'Experience', icon: '💼' },
  { id: 'skills', label: 'Skills', icon: '🛠️' },
  { id: 'achievements', label: 'Achievements', icon: '🏅' },
  { id: 'interests', label: 'Interests', icon: '🎯' },
];
const FACTS = {
  p_phone: { sec: 'personal', t: 'Phone: 0812 3456 7890', why: 'Nomor telepon = data pribadi (Personal Details), agar perusahaan bisa menghubungi kamu.' },
  p_email: { sec: 'personal', t: 'Email: {email}', why: 'Alamat email = data pribadi (Personal Details). Pakai email yang terdengar profesional.' },
  p_address: { sec: 'personal', t: 'Address: Jl. Kenanga No. 8, Kota Cendana 40121', why: 'Alamat rumah = data pribadi (Personal Details).' },
  p_dob: { sec: 'personal', t: 'Date of birth: 14 May 2008', why: 'Tanggal lahir = data pribadi (Personal Details).' },
  ed_sma: { sec: 'education', t: 'SMA Negeri 2 Kota Cendana, Science stream (2023–2026)', why: 'Sekolah = riwayat pendidikan (Education).' },
  ed_smp: { sec: 'education', t: 'SMP Negeri 5 Kota Cendana (2020–2023)', why: 'Sekolah = riwayat pendidikan (Education).' },
  e_cafe: { sec: 'experience', t: 'Weekend Crew, Warung Kopi Pak Darto (2025–2026)', d: 'Made coffee and tea, served customers and handled cash payments.', why: 'Pekerjaan paruh waktu = pengalaman (Experience).' },
  e_osis: { sec: 'experience', t: 'Head of Publication, OSIS – student council (2024–2025)', d: 'Designed event posters and managed the school Instagram account.', why: 'Jabatan organisasi = pengalaman (Experience).' },
  e_library: { sec: 'experience', t: 'Volunteer, Reading Corner – Cendana City Library (2024)', d: 'Arranged books on the shelves and read stories to children every Saturday.', why: 'Kerja sukarela (volunteer) = pengalaman (Experience).' },
  e_guide: { sec: 'experience', t: 'Student Guide, Japanese exchange visit (2025)', d: 'Guided 15 visiting students around the school and the old town in English.', why: 'Menjadi pemandu = pengalaman (Experience).' },
  e_lab: { sec: 'experience', t: 'Computer Lab Assistant, SMA Negeri 2 Kota Cendana (2025–2026)', d: 'Installed software, fixed printer problems and helped teachers with projectors.', why: 'Asisten lab = pengalaman (Experience).' },
  e_shop: { sec: 'experience', t: 'Owner, "Gelang Kita" online bracelet shop (2024–2026)', d: 'Took product photos, answered customer messages and sold over 400 bracelets on Instagram.', why: 'Usaha online sendiri = pengalaman (Experience).' },
  e_event: { sec: 'experience', t: 'Committee Member, School Charity Bazaar (2025)', d: 'Ran the registration desk and welcomed more than 300 visitors.', why: 'Kepanitiaan = pengalaman (Experience).' },
  s_english: { sec: 'skills', t: 'English: fluent (TOEFL ITP 520)', why: 'Kemampuan bahasa = keterampilan (Skills).' },
  s_office: { sec: 'skills', t: 'Microsoft Word, Excel & PowerPoint', why: 'Kemampuan komputer = keterampilan (Skills).' },
  s_canva: { sec: 'skills', t: 'Canva & basic Adobe Photoshop', why: 'Kemampuan desain = keterampilan (Skills).' },
  s_code: { sec: 'skills', t: 'Basic HTML, CSS & Python', why: 'Kemampuan pemrograman = keterampilan (Skills).' },
  s_cash: { sec: 'skills', t: 'Cash handling & basic bookkeeping', why: 'Mengelola uang tunai = keterampilan (Skills).' },
  s_japanese: { sec: 'skills', t: 'Japanese: basic (JLPT N5)', why: 'Kemampuan bahasa = keterampilan (Skills).' },
  s_photo: { sec: 'skills', t: 'Photography & photo editing', why: 'Fotografi = keterampilan (Skills).' },
  s_service: { sec: 'skills', t: 'Customer service & communication', why: 'Melayani pelanggan = keterampilan (Skills).' },
  s_typing: { sec: 'skills', t: 'Fast & accurate typing (60 words per minute)', why: 'Mengetik cepat = keterampilan (Skills).' },
  a_debate: { sec: 'achievements', t: '2nd place, Regional English Debate Competition (2025)', why: 'Juara lomba = prestasi (Achievements).' },
  a_poster: { sec: 'achievements', t: 'Best Poster, Cendana Youth Art Festival (2024)', why: 'Penghargaan = prestasi (Achievements).' },
  a_olymp: { sec: 'achievements', t: 'Finalist, City Computer Olympiad (2025)', why: 'Finalis olimpiade = prestasi (Achievements).' },
  i_photo: { sec: 'interests', t: 'Hobbies: hiking and camping', why: 'Hobi yang positif boleh masuk Interests.' },
  i_read: { sec: 'interests', t: 'Hobbies: reading novels and cooking', why: 'Hobi yang positif boleh masuk Interests.' },
  b_weight: { sec: 'bin', t: 'Weight: 52 kg', why: 'Berat badan tidak perlu dicantumkan di CV (tidak ada hubungannya dengan pekerjaan).' },
  b_pass: { sec: 'bin', t: 'Instagram password: kenanga123', why: 'JANGAN pernah menulis password di CV!' },
  b_shoe: { sec: 'bin', t: 'Shoe size: 41', why: 'Ukuran sepatu tidak relevan untuk melamar kerja.' },
  b_lazy: { sec: 'bin', t: 'I am lazy on Monday mornings 😴', why: 'CV hanya berisi hal positif dan profesional, bukan kebiasaan buruk.' },
  b_snack: { sec: 'bin', t: 'Favourite snack: cilok', why: 'Makanan favorit tidak relevan untuk CV.' },
  b_pay: { sec: 'bin', t: 'My old boss paid me too little', why: 'Jangan mengeluh tentang atasan lama di CV — terkesan tidak profesional.' },
};
const SEC_HINT = {
  personal: 'Personal Details: nama, alamat, telepon, email, tanggal lahir.',
  education: 'Education: sekolah/kampus dan tahunnya.',
  experience: 'Experience: pekerjaan, magang, organisasi, kepanitiaan, kerja sukarela.',
  skills: 'Skills: bahasa, komputer, dan keterampilan lain.',
  achievements: 'Achievements: juara, penghargaan, sertifikat prestasi.',
  interests: 'Interests: hobi yang positif.',
  bin: 'Tidak semua informasi pantas masuk CV — buang yang tidak relevan atau tidak profesional.',
};
/* action-verb items (pick 2 per run) */
const VERB_ITEMS = [
  { stem: '___ a team of five volunteers at the school charity bazaar.', options: ['Led', 'Leaded', 'Leading'], why: 'CV memakai kata kerja aksi bentuk lampau di awal baris. lead → led → led (irregular).' },
  { stem: '___ more than 40 posters for school events.', options: ['Designed', 'Was design', 'Designing'], why: 'Mulai dengan action verb bentuk lampau: Designed.' },
  { stem: '___ the school Instagram account and grew it to 3,000 followers.', options: ['Managed', 'Manage', 'Was managing of'], why: 'Managed = action verb lampau yang kuat. "Was managing of" salah tata bahasa.' },
  { stem: '___ printer and projector problems for teachers.', options: ['Solved', 'Solution', 'Solve'], why: 'Butuh kata kerja (verb) bentuk lampau: Solved. "Solution" adalah kata benda.' },
  { stem: '___ 15 exchange students around the old town in English.', options: ['Guided', 'Guide', 'Guidance'], why: 'Guided = verb lampau. "Guidance" adalah kata benda.' },
  { stem: '___ cash payments accurately every weekend.', options: ['Handled', 'Handy', 'Handle'], why: 'Handled (menangani). "Handy" adalah kata sifat (berguna).' },
  { stem: '___ a new filing system that saved 30 minutes a day.', options: ['Created', 'Creative', 'Creation'], why: 'Created = verb lampau. "Creative" kata sifat, "creation" kata benda.' },
];

/* ---------- letter: generic phrase choices ---------- */
/* s: 2 = best, 1 = acceptable, 0 = wrong */
const LETTER = {
  salutation: {
    named: [
      { t: 'Dear {contact},', s: 2, why: 'Nama penerima diketahui → "Dear + Mr./Ms. + nama belakang".' },
      { t: 'Dear Sir or Madam,', s: 1, why: 'Benar secara formal, tetapi kamu tahu nama penerimanya — lebih baik pakai namanya.' },
      { t: 'Hi {firstContact}!', s: 0, why: '"Hi" dan nama depan terlalu akrab untuk surat lamaran.' },
      { t: 'Dear my beloved boss,', s: 0, why: 'Tidak formal dan aneh. Pakai "Dear Mr./Ms. + nama belakang".' },
    ],
    unnamed: [
      { t: 'Dear Sir or Madam,', s: 2, why: 'Nama penerima tidak diketahui → "Dear Sir or Madam,".' },
      { t: 'To whom it may concern,', s: 1, why: 'Masih formal, tetapi untuk surat lamaran "Dear Sir or Madam" lebih umum.' },
      { t: 'Hello HR team!', s: 0, why: '"Hello … !" terlalu santai untuk surat resmi.' },
      { t: 'Dear Friend,', s: 0, why: 'Penerima bukan teman. Pakai "Dear Sir or Madam,".' },
    ],
  },
  opening: [
    { t: 'I am writing to apply for the position of {job}, which was advertised in {source}.', s: 2, why: 'Pembuka ideal: tujuan surat + posisi + sumber info lowongan.' },
    { t: 'I would like to apply for the job of {job} at your company.', s: 1, why: 'Sopan, tetapi lebih baik sebutkan di mana kamu melihat iklannya.' },
    { t: 'Hey, I saw your ad and I really want this job!', s: 0, why: '"Hey" dan tanda seru = informal.' },
    { t: 'My name is {name} and I need money for my holiday.', s: 0, why: 'Tidak profesional. Fokus pada posisi yang dilamar.' },
  ],
  closing: [
    { t: 'Please find enclosed my CV for your consideration. I would welcome the opportunity to discuss my application at an interview, and I look forward to hearing from you.', s: 2, why: 'Penutup lengkap: lampiran + harapan wawancara + "I look forward to hearing from you".' },
    { t: 'My CV is attached. I hope to hear from you soon.', s: 1, why: 'Cukup sopan, tetapi kurang formal dan kurang lengkap.' },
    { t: 'Please reply ASAP because I am waiting.', s: 0, why: '"ASAP" dan nada menuntut tidak sopan dalam surat lamaran.' },
    { t: 'Hope you pick me, thanks a lot!!!', s: 0, why: 'Informal dan terlalu banyak tanda seru.' },
  ],
  close: {
    named: [
      { t: 'Yours sincerely,', s: 2, why: 'Dibuka dengan "Dear Mr./Ms. + nama" → ditutup "Yours sincerely,".' },
      { t: 'Yours faithfully,', s: 0, why: '"Yours faithfully" hanya untuk "Dear Sir or Madam". Kamu menyebut nama → "Yours sincerely".' },
      { t: 'Love,', s: 0, why: '"Love" hanya untuk keluarga/teman.' },
      { t: 'See you soon,', s: 0, why: 'Terlalu santai.' },
    ],
    unnamed: [
      { t: 'Yours faithfully,', s: 2, why: 'Dibuka dengan "Dear Sir or Madam" → ditutup "Yours faithfully," (British English).' },
      { t: 'Yours sincerely,', s: 1, why: 'Dalam British English, "Yours sincerely" dipakai bila kamu menyebut nama penerima. Di sini lebih tepat "Yours faithfully".' },
      { t: 'Cheers,', s: 0, why: '"Cheers" terlalu santai.' },
      { t: 'Best wishes, xoxo', s: 0, why: '"xoxo" sama sekali tidak pantas untuk surat resmi.' },
    ],
  },
  parts: [
    { id: 'sender', name: "Sender's address", tr: 'alamat pengirim' },
    { id: 'date', name: 'Date', tr: 'tanggal' },
    { id: 'inside', name: 'Inside address', tr: 'alamat penerima' },
    { id: 'salutation', name: 'Salutation', tr: 'salam pembuka' },
    { id: 'opening', name: 'Opening paragraph', tr: 'paragraf pembuka' },
    { id: 'body', name: 'Body paragraph', tr: 'isi surat' },
    { id: 'closing', name: 'Closing paragraph', tr: 'paragraf penutup' },
    { id: 'close', name: 'Complimentary close', tr: 'salam penutup' },
    { id: 'signature', name: 'Signature', tr: 'tanda tangan & nama' },
  ],
};
/* words that are too informal for a letter (free-writing checker) */
const INFORMAL_WORDS = ['gonna', 'wanna', 'gotta', 'kinda', 'yeah', 'yep', 'nope', 'ok', 'okay', 'guys', 'hey', 'hi', 'asap', 'lol', 'btw', 'pls', 'plz', 'thx', 'u', 'ur', 'cool', 'awesome', 'stuff', 'super', 'bro', 'sis', 'dude', 'omg'];
const FORMAL_LINKERS = ['because', 'as', 'since', 'therefore', 'in addition', 'moreover', 'furthermore', 'during', 'i believe', 'i am confident', 'which', 'so that', 'as a result', 'for example', 'through', 'while', 'when', 'and'];

/* ---------- phone call: generic script ---------- */
/* text may contain {date} {time} {day} {place} {bring}: these are hidden in the transcript (listen!) */
const CALL = [
  {
    hr: 'Good morning. This is {hr} from {company}. May I speak to {name}, please?',
    tr: 'Selamat pagi. Saya {hr} dari {company}. Boleh saya bicara dengan {name}?',
    options: [
      { t: 'Speaking. Good morning, {hrFormal}.', s: 2, why: '"Speaking" = "Saya sendiri." Jawaban telepon yang formal dan singkat.' },
      { t: 'Yes, this is {first}. Good morning.', s: 2, why: 'Sopan dan jelas.' },
      { t: 'Yeah, it\'s me. Who\'s this?', s: 0, why: '"Yeah" dan "Who\'s this?" terlalu santai untuk telepon dari perusahaan.' },
    ],
  },
  {
    hr: 'We have received your application for the position of {job}. We were impressed by your CV, and we would like to invite you to an interview.',
    tr: 'Kami telah menerima lamaran Anda untuk posisi {job}. Kami terkesan dengan CV Anda dan ingin mengundang Anda wawancara.',
    options: [
      { t: 'Thank you very much. I would be delighted to attend.', s: 2, why: '"I would be delighted to…" = ungkapan formal yang menunjukkan antusiasme.' },
      { t: 'Oh. OK.', s: 1, why: 'Tidak salah, tetapi kurang antusias. Ucapkan terima kasih.' },
      { t: 'Really?! Cool, finally!', s: 0, why: 'Terlalu emosional dan informal.' },
    ],
  },
  {
    hr: 'Would {day}, {date} at {time} be convenient for you?',
    tr: 'Apakah hari {day}, {date} pukul {time} sesuai untuk Anda?',
    options: [
      { t: 'Yes, that would be convenient for me. Thank you.', s: 2, why: 'Menjawab dengan ungkapan yang sama ("convenient") + terima kasih: sangat sopan.' },
      { t: 'Yes, that\'s fine.', s: 1, why: 'Cukup, tetapi "That would be convenient for me" lebih formal.' },
      { t: 'Whatever. I\'m free all the time.', s: 0, why: '"Whatever" terdengar tidak peduli dan tidak sopan.' },
    ],
  },
  {
    hr: 'Great. The interview will be held at {place}. Please bring {bring}.',
    tr: 'Baik. Wawancara akan diadakan di {place}. Mohon bawa {bring}.',
    fast: true,
    options: [
      { t: 'I\'m sorry, could you repeat that more slowly, please?', s: 2, repeat: true, why: 'Kalau kurang jelas, minta diulang dengan sopan: "Could you repeat that, please?"' },
      { t: 'OK.', s: 1, why: 'Kalau kamu belum menangkap informasinya, lebih baik minta diulang dengan sopan.' },
      { t: 'What? Say it again.', s: 0, repeat: true, why: '"What? Say it again." terdengar kasar. Pakai "Could you repeat that, please?"' },
    ],
    repeat: 'Of course. The interview will be at {place}. Please bring {bring}.',
  },
  {
    hr: 'Do you have any questions?',
    tr: 'Apakah ada pertanyaan?',
    options: [
      { t: 'Yes. Could you tell me who will interview me, please?', s: 2, reply: 'Certainly. You will meet {contactFull}, our {contactTitle}.', why: 'Pertanyaan yang relevan dan sopan ("Could you tell me…, please?").' },
      { t: 'How much will you pay me?', s: 0, reply: 'We will discuss that after the interview. You will meet {contactFull}, our {contactTitle}.', why: 'Gaji dibahas nanti, setelah wawancara/tawaran. Jangan langsung menanyakannya di telepon undangan.' },
      { t: 'No, thank you. Everything is clear.', s: 1, reply: 'Good. By the way, you will meet {contactFull}, our {contactTitle}.', why: 'Sopan, tetapi menanyakan siapa pewawancaranya menunjukkan persiapan.' },
    ],
  },
  {
    hr: 'Very well. We look forward to meeting you, {name}.',
    tr: 'Baik. Kami menantikan pertemuan dengan Anda, {name}.',
    options: [
      { t: 'Thank you for calling, {hrFormal}. Goodbye.', s: 2, why: 'Menutup telepon dengan terima kasih + nama formal.' },
      { t: 'See you, {hrFirst}!', s: 1, why: 'Ramah, tetapi memanggil nama depan terlalu akrab.' },
      { t: 'OK bye bye!', s: 0, why: 'Terlalu santai.' },
    ],
  },
];

/* ---------- interview: generic questions ---------- */
/* {exp} = job.interview.exp ; {field} = job.field */
const IQ = {
  greet: {
    q: 'Good morning, {first}. Please have a seat. Did you find our office easily?',
    tr: 'Selamat pagi, {first}. Silakan duduk. Apakah Anda mudah menemukan kantor kami?',
    options: [
      { t: 'Good morning. Yes, thank you. The directions were very clear.', s: 2, why: 'Membalas salam + menjawab + terima kasih. Kesan pertama yang baik.' },
      { t: 'Yes.', s: 1, why: 'Terlalu singkat. Balas salamnya dan tambahkan sedikit kalimat.' },
      { t: 'No! The traffic was terrible and your building is hard to find.', s: 0, why: 'Jangan mengeluh di awal wawancara.' },
    ],
  },
  about: {
    q: 'So, tell me a little about yourself.',
    tr: 'Jadi, ceritakan sedikit tentang diri Anda.',
    speak: true,
    options: [
      { t: 'I have just graduated from SMA Negeri 2 Kota Cendana. I am hard-working and friendly, and I have experience in {exp}.', s: 2, why: 'Jawaban singkat: pendidikan + sifat positif + pengalaman yang sesuai pekerjaan.' },
      { t: 'I was born in 2008. I like eating, sleeping and watching dramas. My favourite colour is blue.', s: 0, why: 'Hal pribadi yang tidak relevan. Ceritakan pendidikan, keterampilan, dan pengalaman.' },
      { t: 'Everything is in my CV. You can read it.', s: 0, why: 'Tidak sopan. Pewawancara ingin mendengar kamu berbicara.' },
    ],
  },
  strength: {
    q: 'What would you say is your greatest strength?',
    tr: 'Menurut Anda, apa kelebihan terbesar Anda?',
    options: [
      { t: 'I am a quick learner and a good team player. For example, I learned to run our school\'s Instagram account in just two weeks.', s: 2, why: 'Sebutkan kelebihan + beri contoh nyata.' },
      { t: 'I am perfect at everything.', s: 0, why: 'Terdengar sombong dan tidak bisa dibuktikan.' },
      { t: 'I am friendly.', s: 1, why: 'Bagus, tetapi tambahkan contoh nyata.' },
    ],
  },
  weakness: {
    q: 'And what is your greatest weakness?',
    tr: 'Dan apa kelemahan terbesar Anda?',
    options: [
      { t: 'Sometimes I spend too long checking small details, so now I use a checklist and set a time limit for each task.', s: 2, why: 'Kelemahan yang jujur + cara kamu memperbaikinya.' },
      { t: 'I don\'t have any weaknesses.', s: 0, why: 'Semua orang punya kelemahan; jawaban ini terdengar tidak jujur.' },
      { t: 'I am always late. I hate mornings.', s: 0, why: 'Kelemahan yang fatal untuk pekerjaan — dan tidak ada usaha memperbaikinya.' },
    ],
  },
  future: {
    q: 'Where do you see yourself in five years?',
    tr: 'Di mana Anda melihat diri Anda lima tahun lagi?',
    options: [
      { t: 'I hope to have improved my skills in {field} and to have more responsibility, perhaps as a team leader.', s: 2, why: 'Menunjukkan ambisi yang realistis dan berhubungan dengan pekerjaan.' },
      { t: 'Sitting in your chair as the boss!', s: 0, why: 'Bercanda seperti ini bisa terdengar sombong.' },
      { t: 'I don\'t know. I never think about the future.', s: 0, why: 'Menunjukkan kamu tidak punya tujuan.' },
    ],
  },
  hire: {
    q: 'Why should we hire you?',
    tr: 'Mengapa kami harus menerima Anda?',
    options: [
      { t: 'I have the right experience in {exp}, I am reliable, and I am eager to learn and grow with your team.', s: 2, why: 'Hubungkan pengalaman + sifat + motivasi dengan pekerjaan.' },
      { t: 'Because I really need the money.', s: 0, why: 'Jujur, tetapi bukan alasan yang menguntungkan perusahaan.' },
      { t: 'Because I am better than the other candidates.', s: 1, why: 'Percaya diri, tetapi jangan membandingkan; tunjukkan kelebihanmu sendiri.' },
    ],
  },
  ask: {
    q: 'We are almost finished. Do you have any questions for us?',
    tr: 'Kita hampir selesai. Apakah Anda punya pertanyaan untuk kami?',
    options: [
      { t: 'Yes, thank you. What would a typical day look like in this role?', s: 2, why: 'Pertanyaan tentang pekerjaan menunjukkan minat yang serius.' },
      { t: 'How many holidays do I get? And can I come late sometimes?', s: 0, why: 'Menanyakan libur dan izin terlambat memberi kesan malas.' },
      { t: 'No, I don\'t.', s: 1, why: 'Sopan, tetapi lebih baik siapkan satu pertanyaan tentang pekerjaan.' },
    ],
  },
  close: {
    q: 'Thank you for coming in today, {first}. We will contact you within a week.',
    tr: 'Terima kasih sudah datang hari ini, {first}. Kami akan menghubungi Anda dalam seminggu.',
    speak: true,
    options: [
      { t: 'Thank you for your time, {contact}. I look forward to hearing from you.', s: 2, why: 'Penutup wawancara yang ideal: terima kasih + "I look forward to hearing from you".' },
      { t: 'OK, see you!', s: 0, why: 'Terlalu santai untuk menutup wawancara.' },
      { t: 'Please call me today. I really need this job!', s: 0, why: 'Terdengar memaksa dan putus asa.' },
    ],
  },
};
/* STAR answer builder */
const STAR = {
  q: 'Can you tell me about a time when you worked in a team?',
  tr: 'Bisakah Anda menceritakan saat Anda bekerja dalam tim?',
  chunks: [
    { k: 'S', label: 'Situation', t: 'Last year, our school held a charity bazaar for flood victims.' },
    { k: 'T', label: 'Task', t: 'I was responsible for the registration desk with four other students.' },
    { k: 'A', label: 'Action', t: 'I made a simple shift schedule so that everyone knew when to work.' },
    { k: 'R', label: 'Result', t: 'As a result, we welcomed more than 300 visitors and raised twelve million rupiah.' },
  ],
  distractor: { t: 'To be honest, I prefer to work alone because other people are slow.', why: 'Kalimat ini menunjukkan kamu tidak suka kerja tim — jangan dipakai!' },
};

/* ---------- offer / rejection / acceptance ---------- */
const OFFER_TEXT = 'Following your interview on {date}, we are pleased to offer you the position of {job} at {company}.\n\nYour starting date will be {start}. {pay} {perks}\n\nPlease confirm in writing whether you accept this offer by {replyBy}.\n\nWe look forward to welcoming you to the team.';
const REJECT_TEXT = 'Thank you for your interest in the position of {job} and for attending the interview on {date}.\n\nAfter careful consideration, we regret to inform you that we have decided not to offer you the position at this time. We encourage you to apply again in the future.\n\nWe wish you every success in your job search.';
const ACCEPT = [
  { t: 'Thank you for your letter. I am delighted to accept your offer of the position of {job}, and I confirm that I will start on {start}.', s: 2, why: 'Formal: terima kasih + "I am delighted to accept…" + konfirmasi tanggal mulai.' },
  { t: 'YES!!! OMG thank you so much, see you on Monday!!!', s: 0, why: 'Terlalu emosional dan informal untuk surat balasan resmi.' },
  { t: 'OK, I accept. When do I get my first salary?', s: 0, why: 'Kurang sopan; langsung menanyakan gaji.' },
];

/* ---------- formal or informal? (bonus rush) ---------- */
const RUSH = [
  ['I am writing to apply for the position of cashier.', 1], ['Hey, I want that job!', 0],
  ['I look forward to hearing from you.', 1], ['Hope to hear from u soon!', 0],
  ['Please find enclosed my CV.', 1], ['My CV is here, check it out.', 0],
  ['Could you repeat that, please?', 1], ['What? Say it again.', 0],
  ['I would be delighted to attend the interview.', 1], ['Cool, I\'ll come.', 0],
  ['Dear Sir or Madam,', 1], ['Hi guys,', 0],
  ['Yours faithfully,', 1], ['See ya,', 0],
  ['Would Monday be convenient for you?', 1], ['Is Monday OK or what?', 0],
  ['Thank you for your consideration.', 1], ['Thanks a bunch!', 0],
  ['I am available for an interview at any time.', 1], ['I\'m free whenever, just call me.', 0],
  ['I believe I am suitable for this position.', 1], ['I\'m totally perfect for this job.', 0],
  ['May I speak to Ms. Wibowo, please?', 1], ['Is Laras there?', 0],
  ['I regret to inform you that…', 1], ['Sorry, bad news…', 0],
  ['Could you tell me more about the role?', 1], ['So what do I actually do?', 0],
  ['I have three years of experience in customer service.', 1], ['I\'ve done customer stuff for ages.', 0],
  ['I am eager to learn new skills.', 1], ['I wanna learn new things.', 0],
  ['Thank you for your time.', 1], ['Thx!', 0],
  ['I would welcome the opportunity to discuss my application.', 1], ['Let\'s chat about it sometime.', 0],
  ['Yours sincerely,', 1], ['Love you, bye!', 0],
  ['I am writing to confirm my attendance.', 1], ['Yep, I\'m coming.', 0],
  ['Please do not hesitate to contact me.', 1], ['Just text me, OK?', 0],
  ['Speaking. How may I help you?', 1], ['Yeah? Who\'s this?', 0],
];

/* ---------- ranks & badges ---------- */
const RANKS = [
  [0, 'Job Seeker', '🔍'], [150, 'Intern', '🎒'], [400, 'Junior Staff', '🪪'], [800, 'Staff', '💼'], [1300, 'Senior Staff', '📈'],
  [1900, 'Supervisor', '📋'], [2600, 'Manager', '🗂️'], [3500, 'Director', '🏢'], [4800, 'CEO', '👑'],
];
const BADGES = {
  first: { icon: '🎉', name: 'First Job', d: 'Get hired for the first time.' },
  tailor: { icon: '✂️', name: 'Tailor-Made', d: 'Choose the perfect experience and skills for a CV.' },
  letter: { icon: '✉️', name: 'Perfect Letter', d: 'Choose the best phrase for every part of a letter.' },
  writer: { icon: '✍️', name: 'Wordsmith', d: 'Pass every check in your own letter sentence without help.' },
  ears: { icon: '👂', name: 'Sharp Ears', d: 'Note every interview detail correctly from the phone call.' },
  smooth: { icon: '🗣️', name: 'Smooth Talker', d: 'Give the best answer to every interview question.' },
  voice: { icon: '🎙️', name: 'Clear Voice', d: 'Score 85%+ on three spoken answers.' },
  star: { icon: '⭐', name: 'STAR Answer', d: 'Build the STAR answer perfectly.' },
  words: { icon: '📚', name: 'Word Collector', d: 'Collect 25 words in your Word Bank.' },
  rush: { icon: '⚡', name: 'Formal Pro', d: 'Score 20+ in Formal or Informal?' },
  dream: { icon: '🌟', name: 'Dream Job', d: 'Get 3 stars on any job.' },
  legend: { icon: '🏆', name: 'Career Legend', d: 'Get hired at all six companies.' },
};

/* ---------- handbook (Indonesian explanations) ---------- */
const HANDBOOK = [
  {
    id: 'ad', icon: '📄', title: 'Job Vacancy (Iklan Lowongan)',
    html: `<p>Iklan lowongan biasanya berisi: <b>nama perusahaan</b>, <b>posisi</b>, <b>responsibilities</b> (tugas), <b>requirements</b> (syarat), <b>benefits</b> (fasilitas), <b>how to apply</b> (cara melamar) dan <b>deadline</b>.</p>
    <table><tr><th>Singkatan</th><th>Arti</th></tr>
    <tr><td>p/t, f/t</td><td>part-time, full-time</td></tr><tr><td>exp.</td><td>experience</td></tr><tr><td>min.</td><td>minimum</td></tr>
    <tr><td>req.</td><td>required</td></tr><tr><td>pref.</td><td>preferred (lebih disukai)</td></tr><tr><td>yrs</td><td>years</td></tr>
    <tr><td>approx.</td><td>approximately (kira-kira)</td></tr><tr><td>incl.</td><td>including</td></tr><tr><td>w/</td><td>with</td></tr>
    <tr><td>appl.</td><td>application</td></tr><tr><td>ref.</td><td>reference</td></tr><tr><td>neg.</td><td>negotiable (bisa ditawar)</td></tr></table>`,
  },
  {
    id: 'cv', icon: '🧾', title: 'Curriculum Vitae (CV)',
    html: `<p>CV adalah ringkasan diri untuk melamar kerja. Bagian umum:</p>
    <ul><li><b>Personal Details</b> – nama, alamat, telepon, email.</li><li><b>Education</b> – sekolah & tahun.</li>
    <li><b>Experience</b> – kerja, magang, organisasi, kepanitiaan, volunteer.</li><li><b>Skills</b> – bahasa, komputer, dll.</li>
    <li><b>Achievements</b> – prestasi/penghargaan.</li><li><b>Interests</b> – hobi positif.</li><li><b>References</b> – orang yang bisa memberi rekomendasi (opsional).</li></ul>
    <p><b>Tips:</b></p><ul><li>Urutkan pendidikan & pengalaman secara <b>reverse chronological</b> (terbaru di atas).</li>
    <li>Mulai baris pengalaman dengan <b>action verb</b> bentuk lampau: <i>Led, Designed, Managed, Organised, Handled, Created, Solved</i>.</li>
    <li>Tidak perlu kalimat lengkap dengan "I".</li><li><b>Sesuaikan (tailor)</b> CV dengan pekerjaan yang dilamar.</li>
    <li>Jangan cantumkan hal yang tidak relevan: berat badan, password, keluhan, kebiasaan buruk.</li></ul>`,
  },
  {
    id: 'letter', icon: '✉️', title: 'Application Letter (Surat Lamaran)',
    html: `<p><b>Struktur:</b></p><ol><li>Sender's address (alamat pengirim)</li><li>Date</li><li>Inside address (alamat penerima)</li><li>Salutation – <i>Dear Ms. Wibowo, / Dear Sir or Madam,</i></li>
    <li>Opening paragraph – posisi yang dilamar & sumber info</li><li>Body paragraph – kualifikasi, pengalaman, alasan cocok</li><li>Closing paragraph – lampiran, harapan wawancara</li><li>Complimentary close – <i>Yours sincerely, / Yours faithfully,</i></li><li>Signature & full name</li></ol>
    <table><tr><th>Salutation</th><th>Complimentary close</th></tr><tr><td>Dear Mr./Ms. + nama belakang</td><td><b>Yours sincerely,</b></td></tr><tr><td>Dear Sir or Madam</td><td><b>Yours faithfully,</b></td></tr></table>
    <p><b>Ungkapan formal:</b></p><ul><li>I am writing to apply for the position of …, which was advertised in …</li><li>I believe I am suitable for this position because …</li>
    <li>I have experience in … / I am proficient in …</li><li>Please find enclosed my CV.</li><li>I would welcome the opportunity to discuss my application at an interview.</li><li>I look forward to hearing from you.</li></ul>
    <p><b>Ciri kebahasaan:</b> bahasa formal, <b>tanpa singkatan</b> (I am, bukan I'm), tanpa kata gaul (gonna, ASAP, guys), kalimat lengkap, <i>simple present</i> (I am, I have), <i>present perfect</i> (I have worked), <i>simple past</i> untuk pengalaman lampau.</p>`,
  },
  {
    id: 'phone', icon: '📞', title: 'Formal Expressions on the Phone',
    html: `<table><tr><th>Fungsi</th><th>Ungkapan</th></tr>
    <tr><td>Menjawab</td><td>Speaking. / This is … speaking.</td></tr>
    <tr><td>Minta diulang</td><td>I'm sorry, could you repeat that, please? / Could you speak more slowly, please?</td></tr>
    <tr><td>Menerima undangan</td><td>I would be delighted to attend. / That would be convenient for me.</td></tr>
    <tr><td>Bertanya sopan</td><td>Could you tell me …, please? / Would it be possible to …?</td></tr>
    <tr><td>Menutup</td><td>Thank you for calling. Goodbye.</td></tr></table>
    <p>Hindari: <i>Yeah, What?, Whatever, OK bye bye</i>.</p>`,
  },
  {
    id: 'interview', icon: '🤝', title: 'Interview Questions & Tips',
    html: `<table><tr><th>Pertanyaan</th><th>Tips menjawab</th></tr>
    <tr><td>Tell me about yourself.</td><td>Pendidikan + sifat positif + pengalaman yang relevan (30–60 detik).</td></tr>
    <tr><td>Why do you want to work here?</td><td>Sebutkan hal spesifik tentang perusahaan + hubungkan dengan dirimu.</td></tr>
    <tr><td>What is your greatest strength?</td><td>Kelebihan + contoh nyata.</td></tr>
    <tr><td>What is your greatest weakness?</td><td>Kelemahan jujur yang tidak fatal + cara memperbaikinya.</td></tr>
    <tr><td>Tell me about a time when…</td><td>Pakai metode <b>STAR</b>: Situation → Task → Action → Result.</td></tr>
    <tr><td>What would you do if…?</td><td>Jawab dengan langkah: <i>First, I would… Then I would…</i></td></tr>
    <tr><td>Where do you see yourself in five years?</td><td>Ambisi realistis yang berhubungan dengan pekerjaan.</td></tr>
    <tr><td>Do you have any questions for us?</td><td>Siapkan pertanyaan tentang pekerjaan, bukan libur atau gaji dulu.</td></tr></table>
    <p><b>Grammar:</b> <i>I would + verb</i> untuk situasi pengandaian; <i>I have + V3</i> untuk pengalaman; <i>I hope to…</i> untuk rencana.</p>
    <p><b>Sikap:</b> datang tepat waktu, berpakaian rapi, salam dan senyum, kontak mata, berterima kasih di akhir.</p>`,
  },
];
