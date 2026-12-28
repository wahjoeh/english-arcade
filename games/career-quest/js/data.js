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
  { id: 'personal', label: 'Personal Details', icon: 'user' },
  { id: 'education', label: 'Education', icon: 'cap' },
  { id: 'experience', label: 'Experience', icon: 'briefcase' },
  { id: 'skills', label: 'Skills', icon: 'tools' },
  { id: 'achievements', label: 'Achievements', icon: 'medal' },
  { id: 'interests', label: 'Interests', icon: 'target' },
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
/* action-verb items (3 per run). The first option is the correct one (shuffled in the game). */
const VERB_ITEMS = [
  { stem: '___ a team of five volunteers at the school charity bazaar in 2025.', options: ['Led', 'Leaded', 'Leading'], why: 'CV memakai kata kerja aksi bentuk lampau di awal baris. lead → led → led (irregular).' },
  { stem: '___ more than 40 posters for school events last year.', options: ['Designed', 'Was design', 'Designing'], why: 'Mulai dengan action verb bentuk lampau: Designed.' },
  { stem: '___ the school Instagram account and grew it to 3,000 followers.', options: ['Managed', 'Manage', 'Was managing of'], why: '“grew” berbentuk lampau, jadi pasangannya Managed. “Was managing of” salah tata bahasa.' },
  { stem: '___ printer and projector problems for teachers last year.', options: ['Solved', 'Solution', 'Solve'], why: '“last year” → kata kerja bentuk lampau: Solved. “Solution” adalah kata benda.' },
  { stem: '___ 15 exchange students around the old town in 2025.', options: ['Guided', 'Guide', 'Guidance'], why: '“in 2025” → Guided (verb lampau). “Guidance” adalah kata benda.' },
  { stem: '___ cash payments accurately every weekend in 2025.', options: ['Handled', 'Handy', 'Handle'], why: 'Handled (menangani), bentuk lampau. “Handy” adalah kata sifat (berguna).' },
  { stem: '___ a new filing system that saved 30 minutes a day.', options: ['Created', 'Creative', 'Creation'], why: 'Created = verb lampau. “Creative” kata sifat, “creation” kata benda.' },
  { stem: '___ 20 new members to use the library catalogue last year.', options: ['Trained', 'Train', 'Training'], why: '“last year” → Trained (melatih), bentuk lampau.' },
  { stem: '___ more than 100 customer messages a week for an online shop in 2025.', options: ['Answered', 'Answer', 'Answering'], why: 'Baris pengalaman yang sudah lewat memakai past tense: Answered.' },
  { stem: '___ the school charity bazaar with a committee of ten students in 2025.', options: ['Organised', 'Organisation', 'Organising'], why: 'Organised = verb lampau. “Organisation” adalah kata benda.' },
  { stem: '___ online bracelet sales by 40% between 2024 and 2025.', options: ['Increased', 'Increase', 'Increasing'], why: 'Increased (menaikkan) + angka = baris CV yang kuat.' },
];

/* ---------- letter: generic phrase choices ---------- */
/* s: 2 = best, 1 = acceptable, 0 = wrong */
const LETTER = {
  /* {contact} = Ms. Wibowo · {contactFirstName} = Laras · {contactLast} = Wibowo */
  salutation: {
    named: [
      { t: 'Dear {contact},', s: 2, why: 'Nama penerima diketahui → “Dear + Mr./Ms./Mrs. + nama belakang”.' },
      { t: 'Dear Sir or Madam,', s: 1, why: 'Benar secara formal, tetapi kamu tahu nama penerimanya — lebih baik pakai namanya.' },
      { t: 'Dear {contactHonor} {contactFirstName},', s: 0, why: 'Setelah gelar (Mr./Ms./Mrs.) tulis NAMA BELAKANG, bukan nama depan.' },
      { t: 'Hello {contactFirstName},', s: 0, why: '“Hello” + nama depan terlalu akrab untuk surat lamaran.' },
      { t: 'Dear {contactTitle} {contactLast},', s: 0, why: 'Jabatan tidak dipakai sebagai sapaan di depan nama. Pakai Mr./Ms./Mrs.' },
      { t: 'Dear {contactLast},', s: 0, why: 'Nama belakang tanpa gelar terkesan kasar. Tambahkan Mr./Ms./Mrs.' },
    ],
    unnamed: [
      { t: 'Dear Sir or Madam,', s: 2, why: 'Nama penerima tidak diketahui → “Dear Sir or Madam,”.' },
      { t: 'To whom it may concern,', s: 1, why: 'Masih formal, tetapi untuk surat lamaran “Dear Sir or Madam” lebih umum.' },
      { t: 'Dear Sir and Madam,', s: 0, why: 'Ungkapan bakunya “Sir OR Madam”, bukan “and”.' },
      { t: 'Dear Mr. Manager,', s: 0, why: '“Mr.” dipakai dengan nama orang, bukan dengan jabatan.' },
      { t: 'Hello HR team,', s: 0, why: '“Hello” terlalu santai untuk surat resmi.' },
      { t: 'Dear Sir or Mam,', s: 0, why: 'Ejaannya “Madam” dalam surat resmi.' },
    ],
  },
  opening: [
    { t: 'I am writing to apply for the position of {job}, which was advertised in {source}.', s: 2, why: 'Pembuka ideal: tujuan surat + posisi + sumber info lowongan.' },
    { t: 'I would like to apply for the job of {job} at your company.', s: 1, why: 'Sopan, tetapi lebih baik sebutkan di mana kamu melihat iklannya.' },
    { t: 'I am writing this letter for to applying to the position of {job}, which was advertise in {source}.', s: 0, why: 'Tata bahasa: “writing to apply for” dan “was advertised”.' },
    { t: 'I saw your advertisement in {source} the other day and the {job} job looks really fun and cool, so I definitely want to try it!', s: 0, why: '“really fun and cool”, “try it” dan tanda seru terdengar santai, bukan seperti lamaran.' },
    { t: 'My name is {name} and I am looking for any job that you can give to me at the moment.', s: 0, why: 'Tidak menyebut posisi yang dilamar dan terdengar putus asa.' },
    { t: 'With this letter I want to apply job as {job} because I have read your advertisement.', s: 0, why: 'Tata bahasa: “apply FOR a job”. “With this letter I want to…” juga terjemahan harfiah.' },
  ],
  closing: [
    { t: 'Please find enclosed my CV for your consideration. I would welcome the opportunity to discuss my application at an interview, and I look forward to hearing from you.', s: 2, why: 'Penutup lengkap: lampiran + harapan wawancara + “I look forward to hearing from you”.' },
    { t: 'My CV is attached. I hope to hear from you soon.', s: 1, why: 'Cukup sopan, tetapi kurang formal dan belum menyebut wawancara.' },
    { t: 'I enclose my CV for you to read. Please call me for an interview as soon as you possibly can, because I have been waiting for this kind of job and I need your answer quickly.', s: 0, why: 'Nada menuntut tidak sopan dalam surat lamaran.' },
    { t: 'Please find enclosed my CV for your consideration. I am waiting an interview from you in the near future, and I am very much looking forward to hear your good news about it.', s: 0, why: 'Tata bahasa: “waiting FOR”, dan “look forward to HEARING” (kata kerja -ing).' },
    { t: 'Here is my CV. If you want to know more about me you can contact me anytime you like, and I really hope that you will choose me, thanks a lot!', s: 0, why: '“Here is”, “anytime you like”, “thanks a lot!” = informal.' },
  ],
  close: {
    named: [
      { t: 'Yours sincerely,', s: 2, why: 'Dibuka dengan “Dear Mr./Ms. + nama” → ditutup “Yours sincerely,”.' },
      { t: 'Yours faithfully,', s: 0, why: '“Yours faithfully” hanya untuk “Dear Sir or Madam”. Kamu menyebut nama → “Yours sincerely”.' },
      { t: 'Sincerely you,', s: 0, why: 'Susunannya “Yours sincerely”.' },
      { t: 'Your faithful friend,', s: 0, why: 'Penerima bukan teman, dan ini bukan penutup surat resmi.' },
      { t: 'See you soon,', s: 0, why: 'Terlalu santai.' },
    ],
    unnamed: [
      { t: 'Yours faithfully,', s: 2, why: 'Dibuka dengan “Dear Sir or Madam” → ditutup “Yours faithfully,” (British English).' },
      { t: 'Yours sincerely,', s: 1, why: 'Dalam British English, “Yours sincerely” dipakai bila kamu menyebut nama penerima. Di sini lebih tepat “Yours faithfully”.' },
      { t: 'Yours faithful,', s: 0, why: 'Harus “faithfully” (dengan -ly).' },
      { t: 'Faithfully me,', s: 0, why: 'Susunannya “Yours faithfully”.' },
      { t: 'Cheers,', s: 0, why: '“Cheers” terlalu santai.' },
    ],
  },
  parts: [
    { id: 'sender', name: "Sender's address", tr: 'alamat pengirim', why: 'Alamat dan kontakmu ditulis paling atas.' },
    { id: 'date', name: 'Date', tr: 'tanggal', why: 'Tanggal surat ditulis di bawah alamat pengirim.' },
    { id: 'inside', name: 'Inside address', tr: 'alamat penerima', why: 'Nama, jabatan, dan alamat orang/kantor yang dikirimi.' },
    { id: 'salutation', name: 'Salutation', tr: 'salam pembuka', why: 'Sapaan sebelum isi surat: “Dear …,”.' },
    { id: 'opening', name: 'Opening paragraph', tr: 'paragraf pembuka', why: 'Menyatakan tujuan surat dan posisi yang dilamar.' },
    { id: 'body', name: 'Body paragraph', tr: 'isi surat', why: 'Kualifikasi dan pengalaman yang membuatmu cocok.' },
    { id: 'closing', name: 'Closing paragraph', tr: 'paragraf penutup', why: 'Lampiran, harapan wawancara, dan terima kasih.' },
    { id: 'close', name: 'Complimentary close', tr: 'salam penutup', why: '“Yours sincerely,” atau “Yours faithfully,”.' },
    { id: 'signature', name: 'Signature', tr: 'tanda tangan & nama', why: 'Tanda tangan dan nama lengkap.' },
  ],
};
/* words that are too informal for a letter (free-writing checker) */
const INFORMAL_WORDS = ['gonna', 'wanna', 'gotta', 'kinda', 'yeah', 'yep', 'nope', 'ok', 'okay', 'guys', 'hey', 'hi', 'asap', 'lol', 'btw', 'pls', 'plz', 'thx', 'u', 'ur', 'cool', 'awesome', 'stuff', 'super', 'bro', 'sis', 'dude', 'omg'];
const FORMAL_LINKERS = ['because', 'as', 'since', 'therefore', 'in addition', 'moreover', 'furthermore', 'during', 'i believe', 'i am confident', 'which', 'so that', 'as a result', 'for example', 'through', 'while', 'when', 'so', 'although'];

/* ---------- phone call: generic script ---------- */
/* text may contain {date} {time} {day} {place} {bring}: these are hidden in the transcript (listen!) */
const CALL = [
  {
    hr: 'Good morning. This is {hr} from {company}. May I speak to {name}, please?',
    tr: 'Selamat pagi. Saya {hr} dari {company}. Boleh saya bicara dengan {name}?',
    options: [
      { t: 'Speaking. Good morning, {hrFormal}.', s: 2, why: '“Speaking” = “Saya sendiri.” Jawaban telepon yang formal dan singkat.' },
      { t: 'This is {first} speaking. Good morning.', s: 2, why: '“This is … speaking” adalah cara formal memperkenalkan diri di telepon.' },
      { t: 'Yes, I am {first}. What do you want?', s: 0, why: '“What do you want?” terdengar kasar. Di telepon ucapkan “This is …”, bukan “I am …”.' },
      { t: 'Yeah, it\'s me. Who is this again?', s: 0, why: '“Yeah” dan “Who is this again?” terlalu santai; penelepon sudah menyebut namanya.' },
      { t: 'Yes, I am {first}. Good morning.', s: 1, why: 'Sopan, tetapi di telepon pakai “Speaking” atau “This is …”, bukan “I am …”.' },
    ],
  },
  {
    hr: 'We have received your application for the position of {job}. We were impressed by your CV, and we would like to invite you to an interview.',
    tr: 'Kami telah menerima lamaran Anda untuk posisi {job}. Kami terkesan dengan CV Anda dan ingin mengundang Anda wawancara.',
    options: [
      { t: 'Thank you very much. I would be delighted to attend.', s: 2, why: '“I would be delighted to…” = ungkapan formal yang menunjukkan antusiasme.' },
      { t: 'Oh, OK. Thank you for telling me.', s: 1, why: 'Sopan, tetapi kurang antusias dan belum menyatakan kamu akan datang.' },
      { t: 'Really?! That is so cool, finally I got one!', s: 0, why: 'Terlalu emosional dan informal.' },
      { t: 'Thank you. I am very exciting to come there.', s: 1, why: 'Tata bahasa: “I am excited”, bukan “exciting”.' },
      { t: 'Thanks, but next time you can just text me.', s: 0, why: 'Tidak sopan menyuruh perusahaan mengubah cara menghubungimu.' },
    ],
  },
  {
    hr: 'Would {day}, {date} at {time} be convenient for you?',
    tr: 'Apakah hari {day}, {date} pukul {time} sesuai untuk Anda?',
    options: [
      { t: 'Yes, that would be convenient for me. Thank you.', s: 2, why: 'Menjawab dengan ungkapan yang sama (“convenient”) + terima kasih: sangat sopan.' },
      { t: 'Yes, that is fine with me.', s: 1, why: 'Cukup, tetapi “That would be convenient for me” lebih formal.' },
      { t: 'Yes, I am convenient on that day. Thank you.', s: 0, why: '“convenient” menerangkan waktunya, bukan orangnya: “That day is convenient for me.”' },
      { t: 'Whatever you like. I am free all the time.', s: 0, why: '“Whatever” terdengar tidak peduli dan tidak sopan.' },
      { t: 'No problem, bro. Any time is OK for me.', s: 0, why: '“bro” dan “OK” terlalu santai untuk telepon resmi.' },
    ],
  },
  {
    hr: 'Great. The interview will be held at {place}. Please bring {bring}.',
    tr: 'Baik. Wawancara akan diadakan di {place}. Mohon bawa {bring}.',
    fast: true,
    options: [
      { t: 'I\'m sorry, could you repeat that more slowly, please?', s: 2, repeat: true, why: 'Kalau kurang jelas, minta diulang dengan sopan: “Could you repeat that, please?”' },
      { t: 'OK, fine. I understand everything.', s: 1, why: 'Informasinya disampaikan cepat. Lebih aman minta diulang atau konfirmasi.' },
      { t: 'What? Say it again, I did not hear.', s: 0, repeat: true, why: '“What? Say it again.” terdengar kasar. Pakai “Could you repeat that, please?”' },
      { t: 'Sorry, can you say again? Your voice is bad.', s: 0, repeat: true, why: 'Mengkritik suara penelepon tidak sopan, dan “say again” kurang formal.' },
      { t: 'Pardon?', s: 1, repeat: true, why: 'Sopan tetapi terlalu singkat. Gunakan kalimat lengkap di telepon resmi.' },
    ],
    repeat: 'Of course. The interview will be at {place}. Please bring {bring}.',
  },
  {
    hr: 'Do you have any questions?',
    tr: 'Apakah ada pertanyaan?',
    options: [
      { t: 'Yes. Could you tell me who will interview me, please?', s: 2, reply: 'Certainly. You will meet {contactFull}, our {contactTitle}.', why: 'Pertanyaan yang relevan dan sopan (“Could you tell me…, please?”).' },
      { t: 'Yes. How much money will you pay me every month?', s: 0, reply: 'We will discuss that after the interview. You will meet {contactFull}, our {contactTitle}.', why: 'Gaji dibahas nanti, setelah wawancara/tawaran. Jangan menanyakannya di telepon undangan.' },
      { t: 'No, thank you. Everything is very clear to me.', s: 1, reply: 'Good. By the way, you will meet {contactFull}, our {contactTitle}.', why: 'Sopan, tetapi menanyakan siapa pewawancaranya menunjukkan persiapan.' },
      { t: 'Yes. Can I know who is interview me, please?', s: 1, reply: 'Certainly. You will meet {contactFull}, our {contactTitle}.', why: 'Tata bahasa: “Could you tell me who will interview me?”' },
      { t: 'Yes. Is the job difficult? I prefer easy work.', s: 0, reply: 'We will discuss that after the interview. You will meet {contactFull}, our {contactTitle}.', why: 'Memberi kesan tidak mau berusaha.' },
    ],
  },
  {
    hr: 'Very well. We look forward to meeting you, {name}.',
    tr: 'Baik. Kami menantikan pertemuan dengan Anda, {name}.',
    options: [
      { t: 'Thank you for calling, {hrFormal}. Goodbye.', s: 2, why: 'Menutup telepon dengan terima kasih + nama formal.' },
      { t: 'See you there, {hrFirst}! Bye!', s: 1, why: 'Ramah, tetapi memanggil nama depan terlalu akrab.' },
      { t: 'Thank you for call me, {hrFormal}. Goodbye.', s: 1, why: 'Tata bahasa: “Thank you for calling (me)”.' },
      { t: 'OK then, bye bye! Do not be late.', s: 0, why: 'Terlalu santai, dan tidak pantas mengingatkan perusahaan.' },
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
      { t: 'Yes, it was easy. I took an angkot and then walked for a few minutes.', s: 1, why: 'Jelas, tetapi lupa membalas salam “Good morning”.' },
      { t: 'Yes, I did.', s: 1, why: 'Terlalu singkat. Balas salamnya dan tambahkan sedikit kalimat.' },
      { t: 'Not really. Your building is hard to find and the traffic was terrible.', s: 0, why: 'Jangan mengeluh di awal wawancara.' },
      { t: 'Morning! Yeah, it was super easy, I just followed the map on my phone.', s: 0, why: '“Yeah” dan “super” terlalu santai untuk wawancara.' },
      { t: 'Good night. Yes, thank you for asking me to come to your office today.', s: 0, why: '“Good night” dipakai saat berpisah di malam hari. Pagi hari: “Good morning”.' },
    ],
  },
  about: {
    q: 'So, tell me a little about yourself.',
    tr: 'Jadi, ceritakan sedikit tentang diri Anda.',
    speak: true,
    options: [
      { t: 'I have just graduated from SMA Negeri 2 Kota Cendana. I am hard-working and friendly, and I have experience in {exp}.', s: 2, why: 'Jawaban ringkas: pendidikan + sifat positif + pengalaman yang sesuai pekerjaan.' },
      { t: 'I am a graduate of SMA Negeri 2 Kota Cendana. I studied science there, I got good marks in many of my subjects, and my teachers usually said that I was a quiet and polite student.', s: 1, why: 'Baik, tetapi belum menyebut sifat dan pengalaman yang sesuai pekerjaan.' },
      { t: 'I finished school this year. I am a nice person and I think I can do any job if somebody teaches me how to do it.', s: 1, why: 'Terlalu umum. Sebutkan sifat dan pengalaman yang cocok dengan pekerjaan ini.' },
      { t: 'I was born in Kota Cendana in 2008. I have two younger brothers and a very fat orange cat, and in my free time I love watching dramas, sleeping late and eating fried noodles.', s: 0, why: 'Hal pribadi yang tidak relevan. Ceritakan pendidikan, keterampilan, dan pengalaman.' },
      { t: 'I am graduate from SMA Negeri 2 Kota Cendana since last year. I am very diligence and friendly person, and I have many experience in everything, so you will not regret to choose me.', s: 0, why: 'Tata bahasa: “I graduated from…”, “diligent”, “a lot of experience”.' },
      { t: 'Well, all the information about me is already written in my CV, so I think it is better if you just read it there.', s: 0, why: 'Tidak sopan. Pewawancara ingin mendengar kamu menjelaskan.' },
    ],
  },
  strength: {
    q: 'What would you say is your greatest strength?',
    tr: 'Menurut Anda, apa kelebihan terbesar Anda?',
    options: [
      { t: 'I am a quick learner and a good team player. For example, I learned to run our school\'s Instagram account in just two weeks.', s: 2, why: 'Sebutkan kelebihan + beri contoh nyata.' },
      { t: 'I think I am a friendly, honest and hard-working person. My friends, my teachers and also my neighbours often say these nice things about me.', s: 1, why: 'Bagus, tetapi tambahkan contoh nyata dari pengalamanmu.' },
      { t: 'I am good at working with other people.', s: 1, why: 'Terlalu singkat. Beri satu contoh nyata.' },
      { t: 'Honestly, I am very good at everything that I do. I never make any mistakes, so you will not need to train me or to check any of my work here.', s: 0, why: 'Terdengar sombong dan tidak bisa dibuktikan.' },
      { t: 'My strength is teamwork. For example, I always let my friends do the difficult parts, because they are better than me.', s: 0, why: 'Contoh ini justru menunjukkan kamu tidak berkontribusi.' },
      { t: 'My greatest strength is that I can fall asleep anywhere, so I will never feel tired when I am working here with your team.', s: 0, why: 'Tidak ada hubungannya dengan pekerjaan.' },
    ],
  },
  weakness: {
    q: 'And what is your greatest weakness?',
    tr: 'Dan apa kelemahan terbesar Anda?',
    options: [
      { t: 'Sometimes I spend too long checking small details, so now I use a checklist and set a time limit for each task.', s: 2, why: 'Kelemahan yang jujur + cara kamu memperbaikinya.' },
      { t: 'I get nervous when I speak in front of many people. It is just the way I am, and I do not think I can change it.', s: 1, why: 'Jujur, tetapi tunjukkan usahamu untuk memperbaikinya.' },
      { t: 'Speaking in public.', s: 1, why: 'Terlalu singkat. Jelaskan juga cara kamu memperbaikinya.' },
      { t: 'I do not really have any weaknesses. Everybody says that I am a perfect student, so it is hard for me to think of one.', s: 0, why: 'Semua orang punya kelemahan; jawaban ini terdengar tidak jujur.' },
      { t: 'I am often late because it is very difficult for me to wake up in the morning, especially on Mondays and after holidays.', s: 0, why: 'Kelemahan yang fatal untuk pekerjaan, tanpa usaha memperbaikinya.' },
      { t: 'I get angry when people disagree with me, so I prefer it when the rest of my team follows my ideas from the beginning.', s: 0, why: 'Menunjukkan sikap yang sulit diajak bekerja sama.' },
    ],
  },
  future: {
    q: 'Where do you see yourself in five years?',
    tr: 'Di mana Anda melihat diri Anda lima tahun lagi?',
    options: [
      { t: 'I hope to have improved my skills in {field} and to have more responsibility, perhaps as a team leader.', s: 2, why: 'Ambisi realistis yang berhubungan dengan pekerjaan.' },
      { t: 'I would like to be very successful and to have a good job with a high salary, so that I can help my parents, buy a house for them and travel to many countries with my friends.', s: 1, why: 'Wajar, tetapi hubungkan dengan bidang pekerjaan dan perusahaan ini.' },
      { t: 'I want to continue my studies.', s: 1, why: 'Baik, tetapi jelaskan hubungannya dengan pekerjaan ini.' },
      { t: 'In five years I will probably be sitting in your chair as the boss, so you should be very careful with me!', s: 0, why: 'Bercanda seperti ini terdengar sombong.' },
      { t: 'I really have no idea. Life is full of surprises, so I never make any plans for next week, and certainly not for five years. I just prefer to wait and see what happens to me.', s: 0, why: 'Menunjukkan kamu tidak punya tujuan.' },
      { t: 'I hope that I will already work at a bigger company, because this job is only for getting some money at first.', s: 0, why: 'Terdengar tidak berkomitmen pada pekerjaan ini.' },
    ],
  },
  hire: {
    q: 'Why should we hire you?',
    tr: 'Mengapa kami harus menerima Anda?',
    options: [
      { t: 'I have the right experience in {exp}, I am reliable, and I am eager to learn and grow with your team.', s: 2, why: 'Hubungkan pengalaman + sifat + motivasi dengan pekerjaan.' },
      { t: 'Because I am a good and polite person, I will always try to do my best in everything, and I promise that I will never make any kind of trouble for you or for your company.', s: 1, why: 'Terlalu umum. Sebutkan pengalaman dan sifat yang relevan.' },
      { t: 'Because I am very interested in this job.', s: 1, why: 'Terlalu singkat: minat saja belum cukup.' },
      { t: 'You should hire me because I am much better than all the other candidates who are waiting outside for this job.', s: 0, why: 'Membandingkan diri dan meremehkan kandidat lain terdengar sombong.' },
      { t: 'Because I really need the money this year. I want to buy a new phone, pay for a long holiday with my friends, and also buy some new clothes before the end of the year comes.', s: 0, why: 'Alasan pribadi; bukan manfaat bagi perusahaan.' },
    ],
  },
  ask: {
    q: 'We are almost finished. Do you have any questions for us?',
    tr: 'Kita hampir selesai. Apakah Anda punya pertanyaan untuk kami?',
    options: [
      { t: 'Yes, thank you. What would a typical day look like in this role?', s: 2, why: 'Pertanyaan tentang pekerjaan menunjukkan minat yang serius.' },
      { t: 'No, thank you. I think you have already explained everything very clearly to me.', s: 1, why: 'Sopan, tetapi lebih baik siapkan satu pertanyaan tentang pekerjaan.' },
      { t: 'Yes. When will I get my first salary?', s: 1, why: 'Soal gaji dibahas saat ada tawaran, bukan sekarang.' },
      { t: 'Yes. How many days of holiday do I get, and is it all right if I sometimes come a little late?', s: 0, why: 'Menanyakan libur dan izin terlambat memberi kesan malas.' },
      { t: 'Yes. Could you tell me how much your own salary is, and whether you are married?', s: 0, why: 'Terlalu pribadi dan tidak pantas.' },
    ],
  },
  close: {
    q: 'Thank you for coming in today, {first}. We will contact you within a week.',
    tr: 'Terima kasih sudah datang hari ini, {first}. Kami akan menghubungi Anda dalam seminggu.',
    speak: true,
    options: [
      { t: 'Thank you for your time, {contact}. I look forward to hearing from you.', s: 2, why: 'Penutup wawancara yang ideal: terima kasih + “I look forward to hearing from you”.' },
      { t: 'Thank you for seeing me today. I am looking forward to hear from you.', s: 1, why: 'Tata bahasa: “looking forward to HEARING from you”.' },
      { t: 'Thank you very much. Goodbye.', s: 1, why: 'Sopan; lebih baik tambahkan “I look forward to hearing from you”.' },
      { t: 'OK, see you! Please do not forget to contact me, because I have other offers too.', s: 0, why: 'Terlalu santai dan terdengar mengancam.' },
      { t: 'Please call me today. I am waiting you, because I really need this job.', s: 0, why: 'Terdengar memaksa. Juga: “waiting FOR you”.' },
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
  { t: 'Thank you for your letter. I am delighted to accept your offer of the position of {job}, and I confirm that I will start on {start}.', s: 2, why: 'Formal: terima kasih + “I am delighted to accept…” + konfirmasi tanggal mulai.' },
  { t: 'Thank you for your letter. I want to tell you that I will take the job, and I will come to your office to start working there on {start}, so please wait for me.', s: 1, why: 'Maksudnya jelas, tetapi “I am delighted to accept your offer of the position of…” jauh lebih formal.' },
  { t: 'Thank you for your letter. I am delight to accept your offer of the position of {job}, and I will starting work on {start}.', s: 0, why: 'Tata bahasa: “I am delighted” dan “I will start”.' },
  { t: 'Thank you for your letter. I will think about your offer for a while, and if I do not find a better one somewhere else, I will probably start working on {start}.', s: 0, why: 'Terdengar ragu dan merendahkan tawaran.' },
  { t: 'YES!!! OMG thank you so much for giving me the job, I am so happy, see you on Monday everyone!!!', s: 0, why: 'Terlalu emosional dan informal untuk surat balasan resmi.' },
  { t: 'OK, I accept. Before I start, please tell me exactly when I will receive my first salary and my first holiday.', s: 0, why: 'Kurang sopan: tidak berterima kasih dan langsung menuntut.' },
];

/* ---------- formal or informal? (bonus rush) ---------- */
const RUSH = [
  ['I am writing to apply for the position of cashier.', 1, 'Kalimat lengkap, tujuan jelas, tanpa singkatan.'], ['Hey, I want that job!', 0, '“Hey” dan tanda seru terlalu santai.'],
  ['I look forward to hearing from you.', 1, 'Penutup resmi yang baku.'], ['Hope to hear from u soon!', 0, '“u” = singkatan SMS, dan subjek “I” hilang.'],
  ['Please find enclosed my CV.', 1, 'Ungkapan baku untuk lampiran surat.'], ['My CV is in there, go and check it out.', 0, '“check it out” adalah bahasa gaul.'],
  ['Could you repeat that, please?', 1, '“Could you …, please?” = permintaan sopan.'], ['What? Say it again.', 0, 'Kalimat perintah tanpa “please” terdengar kasar.'],
  ['I would be delighted to attend the interview.', 1, '“I would be delighted to…” sangat formal.'], ['Cool, I\'ll be there for sure.', 0, '“Cool” dan “I\'ll … for sure” santai.'],
  ['Dear Sir or Madam,', 1, 'Sapaan resmi bila nama tidak diketahui.'], ['Hi guys,', 0, '“Hi guys” untuk teman.'],
  ['Yours faithfully,', 1, 'Penutup untuk “Dear Sir or Madam”.'], ['Catch you later, take care!', 0, '“Catch you later” = sampai nanti (gaul).'],
  ['Would Monday be convenient for you?', 1, '“Would … be convenient?” sangat sopan.'], ['So, is Monday OK for you or what?', 0, '“or what?” terdengar tidak sabar.'],
  ['Thank you for your consideration.', 1, 'Ucapan terima kasih resmi.'], ['Thanks a bunch for reading all this stuff!', 0, '“a bunch” dan “stuff” informal.'],
  ['I am available at any time.', 1, 'Lengkap dan tanpa singkatan.'], ['I\'m free whenever, so just give me a call.', 0, 'Singkatan dan “whenever, just…” santai.'],
  ['I believe I am suitable for this position.', 1, '“I believe” + “suitable” = percaya diri tetapi sopan.'], ['I\'m totally perfect for this job, trust me.', 0, '“totally”, “trust me” berlebihan dan informal.'],
  ['May I speak to Ms. Wibowo, please?', 1, '“May I speak to…?” = baku di telepon.'], ['Is Laras around? Put her on.', 0, 'Nama depan + perintah “Put her on” tidak sopan.'],
  ['I regret to inform you that…', 1, 'Cara resmi menyampaikan kabar buruk.'], ['Sorry, I\'ve got some really bad news for you…', 0, '“I\'ve got” dan “really bad” santai.'],
  ['Could you tell me more about the role?', 1, 'Pertanyaan tidak langsung yang sopan.'], ['So what do I actually have to do there?', 0, '“So what … actually” terdengar seperti mengeluh.'],
  ['I have three years of experience.', 1, 'Fakta yang jelas dan baku.'], ['I\'ve been doing that customer stuff for ages.', 0, '“stuff” dan “for ages” informal.'],
  ['I am eager to learn new skills.', 1, '“eager to” = sangat ingin (formal).'], ['I wanna learn loads of new things.', 0, '“wanna” dan “loads of” gaul.'],
  ['Thank you for your time.', 1, 'Penutup sopan.'], ['Thx, you rock!', 0, '“Thx” dan “you rock” gaul.'],
  ['Certainly.', 1, '“Certainly” = tentu (formal).'], ['Yeah, sure thing, no worries at all.', 0, '“Yeah, sure thing, no worries” santai.'],
  ['Yours sincerely,', 1, 'Penutup bila nama penerima disebut.'], ['Love you, bye!', 0, 'Hanya untuk keluarga.'],
  ['I am writing to confirm my attendance.', 1, '“confirm my attendance” = konfirmasi kehadiran.'], ['Yep, I\'m coming, don\'t worry about it.', 0, '“Yep” dan singkatan informal.'],
  ['Please do not hesitate to contact me.', 1, 'Ungkapan baku di akhir surat.'], ['Just drop me a text whenever you like, OK?', 0, '“drop me a text” gaul.'],
  ['Speaking. How may I help you?', 1, '“How may I help you?” sopan.'], ['Yeah? Who\'s this and what\'s up?', 0, '“what\'s up” sangat santai.'],
  ['Noted, with thanks.', 1, 'Singkat tetapi tetap resmi.'], ['I was kind of wondering if you guys could maybe tell me about the pay and stuff.', 0, '“kind of”, “you guys”, “stuff” informal — panjang bukan berarti formal.'],
];

/* ---------- ranks & badges ---------- */
const RANKS = [
  [0, 'Job Seeker', 'search'], [150, 'Intern', 'bag'], [400, 'Junior Staff', 'idcard'], [800, 'Staff', 'briefcase'], [1300, 'Senior Staff', 'chart'],
  [1900, 'Supervisor', 'clipboard'], [2600, 'Manager', 'folder'], [3500, 'Director', 'building'], [4800, 'CEO', 'crown'],
];
const BADGES = {
  first: { icon: 'trophy', name: 'First Job', d: 'Get hired for the first time.' },
  tailor: { icon: 'scissors', name: 'Tailor-Made', d: 'Choose the perfect experience and skills for a CV.' },
  letter: { icon: 'letter', name: 'Perfect Letter', d: 'Choose the best phrase for every part of a letter.' },
  writer: { icon: 'pencil', name: 'Wordsmith', d: 'Pass every check in your own letter sentence without help.' },
  ears: { icon: 'ear', name: 'Sharp Ears', d: 'Note every interview detail correctly from the phone call.' },
  smooth: { icon: 'chat', name: 'Smooth Talker', d: 'Give the best answer to every interview question.' },
  voice: { icon: 'mic', name: 'Clear Voice', d: 'Score 85%+ on three spoken answers.' },
  star: { icon: 'star', name: 'STAR Answer', d: 'Build the STAR answer perfectly.' },
  words: { icon: 'book', name: 'Word Collector', d: 'Collect 25 words in your Word Bank.' },
  rush: { icon: 'bolt', name: 'Formal Pro', d: 'Score 20+ in Formal or Informal?' },
  clinic: { icon: 'clinic', name: 'Comeback', d: 'Master 10 old mistakes in the Mistake Clinic.' },
  dream: { icon: 'sparkle', name: 'Dream Job', d: 'Get 3 stars on any job.' },
  legend: { icon: 'crown', name: 'Career Legend', d: 'Get hired at all six companies.' },
};

/* short Indonesian glosses for the abbreviations in the ads */
const ABBR_ID = {
  'P/t': 'paruh waktu', 'F/t': 'penuh waktu', 'Min.': 'minimal', 'min.': 'minimal', 'max.': 'maksimal', yrs: 'tahun', yr: 'tahun', mth: 'bulan', wk: 'minggu',
  'Exp.': 'pengalaman', 'pref.': 'lebih disukai', 'req.': 'diwajibkan', 'approx.': 'kira-kira', 'appl.': 'lamaran', 'incl.': 'termasuk', 'neg.': 'bisa dinegosiasikan',
  'intl.': 'internasional', 'equiv.': 'setara', 'ref.': 'nomor referensi', 'poss.': 'mungkin',
};
/* what each section of a job ad is about */
const AD_SEC_ID = { Position: 'posisi yang ditawarkan', Responsibilities: 'tugas-tugas', Requirements: 'syarat pelamar', Benefits: 'gaji dan fasilitas', 'How to apply': 'cara melamar', Deadline: 'batas waktu' };

/* ---------- handbook (Indonesian explanations) ---------- */
const HANDBOOK = [
  {
    id: 'ad', icon: 'ad', title: 'Job Vacancy (Iklan Lowongan)',
    html: `<p>Iklan lowongan biasanya berisi: <b>nama perusahaan</b>, <b>posisi</b>, <b>responsibilities</b> (tugas), <b>requirements</b> (syarat), <b>benefits</b> (fasilitas), <b>how to apply</b> (cara melamar) dan <b>deadline</b>.</p>
    <table><tr><th>Singkatan</th><th>Arti</th></tr>
    <tr><td>p/t, f/t</td><td>part-time, full-time</td></tr><tr><td>exp.</td><td>experience</td></tr><tr><td>min.</td><td>minimum</td></tr>
    <tr><td>req.</td><td>required</td></tr><tr><td>pref.</td><td>preferred (lebih disukai)</td></tr><tr><td>yrs</td><td>years</td></tr>
    <tr><td>approx.</td><td>approximately (kira-kira)</td></tr><tr><td>incl.</td><td>including</td></tr><tr><td>w/</td><td>with</td></tr>
    <tr><td>appl.</td><td>application</td></tr><tr><td>ref.</td><td>reference</td></tr><tr><td>neg.</td><td>negotiable (bisa ditawar)</td></tr></table>`,
  },
  {
    id: 'cv', icon: 'cv', title: 'Curriculum Vitae (CV)',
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
    id: 'letter', icon: 'letter', title: 'Application Letter (Surat Lamaran)',
    html: `<p><b>Struktur:</b></p><ol><li>Sender's address (alamat pengirim)</li><li>Date</li><li>Inside address (alamat penerima)</li><li>Salutation – <i>Dear Ms. Wibowo, / Dear Sir or Madam,</i></li>
    <li>Opening paragraph – posisi yang dilamar & sumber info</li><li>Body paragraph – kualifikasi, pengalaman, alasan cocok</li><li>Closing paragraph – lampiran, harapan wawancara</li><li>Complimentary close – <i>Yours sincerely, / Yours faithfully,</i></li><li>Signature & full name</li></ol>
    <table><tr><th>Salutation</th><th>Complimentary close</th></tr><tr><td>Dear Mr./Ms. + nama belakang</td><td><b>Yours sincerely,</b></td></tr><tr><td>Dear Sir or Madam</td><td><b>Yours faithfully,</b></td></tr></table>
    <p><b>Ungkapan formal:</b></p><ul><li>I am writing to apply for the position of …, which was advertised in …</li><li>I believe I am suitable for this position because …</li>
    <li>I have experience in … / I am proficient in …</li><li>Please find enclosed my CV.</li><li>I would welcome the opportunity to discuss my application at an interview.</li><li>I look forward to hearing from you.</li></ul>
    <p><b>Ciri kebahasaan:</b> bahasa formal, <b>tanpa singkatan</b> (I am, bukan I'm), tanpa kata gaul (gonna, ASAP, guys), kalimat lengkap, <i>simple present</i> (I am, I have), <i>present perfect</i> (I have worked), <i>simple past</i> untuk pengalaman lampau.</p>`,
  },
  {
    id: 'phone', icon: 'phone', title: 'Formal Expressions on the Phone',
    html: `<table><tr><th>Fungsi</th><th>Ungkapan</th></tr>
    <tr><td>Menjawab</td><td>Speaking. / This is … speaking.</td></tr>
    <tr><td>Minta diulang</td><td>I'm sorry, could you repeat that, please? / Could you speak more slowly, please?</td></tr>
    <tr><td>Menerima undangan</td><td>I would be delighted to attend. / That would be convenient for me.</td></tr>
    <tr><td>Bertanya sopan</td><td>Could you tell me …, please? / Would it be possible to …?</td></tr>
    <tr><td>Menutup</td><td>Thank you for calling. Goodbye.</td></tr></table>
    <p>Hindari: <i>Yeah, What?, Whatever, OK bye bye</i>.</p>`,
  },
  {
    id: 'interview', icon: 'chat', title: 'Interview Questions & Tips',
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
  {
    id: 'mistakes', icon: 'alert', title: 'Common Mistakes (Kesalahan Umum)',
    html: `<table><tr><th>Salah</th><th>Benar</th></tr>
    <tr><td>I am graduate from SMA.</td><td>I <b>graduated</b> from SMA.</td></tr>
    <tr><td>I am interest to work here.</td><td>I am <b>interested in working</b> here.</td></tr>
    <tr><td>I have many experience.</td><td>I have <b>a lot of</b> experience.</td></tr>
    <tr><td>I look forward to hear from you.</td><td>I look forward to <b>hearing</b> from you.</td></tr>
    <tr><td>I am waiting your answer.</td><td>I am waiting <b>for</b> your answer.</td></tr>
    <tr><td>I want to apply this job.</td><td>I want to apply <b>for</b> this job.</td></tr>
    <tr><td>I am very exciting.</td><td>I am very <b>excited</b>.</td></tr>
    <tr><td>I am convenient on Monday.</td><td><b>Monday is</b> convenient for me.</td></tr>
    <tr><td>Thank you for call me.</td><td>Thank you for <b>calling</b> me.</td></tr></table>`,
  },
];
