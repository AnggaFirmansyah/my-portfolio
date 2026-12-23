// Every fact here comes from the two CVs (public/cv). Edit text here only.
// The phone number is deliberately left off the page.
export const profile = {
  name: 'Angga Firmansyah',
  email: 'anggafirman2309@gmail.com',
  linkedin: 'https://linkedin.com/in/anggafirmansyah23',
  github: 'https://github.com/AnggaFirmansyah',
};

export const projectIds = ['rove', 'checker', 'banaspati', 'wazuh'];

export const content = {
  en: {
    role: 'Software & AI Engineer',
    hi: 'Leave a message', experience: 'Experience', home: 'Back to start', map: 'Projects', drive: 'to drive, Shift to boost',
    start: 'Start driving', time: 'Time of day', goal: 'Goal!', close: 'Close', live: 'Live site',
    graphics: 'Graphics', levels: { auto: 'Auto', high: 'High', medium: 'Medium', low: 'Low' }, flat: 'The 3D world is off because this browser is not using a graphics chip. Every project is still here. Pick a graphics level in Settings to try 3D anyway.',
    menu: 'Menu', tabs: { home: 'About me', projects: 'Projects', experience: 'Experience', skills: 'Skills', resume: 'Résumé', contact: 'Contact', settings: 'Settings', controls: 'Controls' },
    titles: { home: 'About me', projects: 'Projects', experience: 'Experience', skills: 'Skills & awards', resume: 'My résumé', contact: 'Say hello', settings: 'Settings', controls: 'How to drive' },
    welcome: 'Hi, glad you stopped by!', iam: ['My name is', ', and I’m a'], explore: 'The billboards around this island are projects I’ve worked on. Drive up to one, or pick it from the map.',
    viewResume: 'View résumé', openPdf: 'Open full screen', download: 'Download PDF', version: 'Version', cvs: { en: 'AI Engineer (English)', id: 'Software Engineer (Indonesian)' }, resumeNote: 'One page: education, experience, projects and skills.',
    awardsTitle: 'Awards & certificates', contactNote: 'Have a project, an internship or a question? Email is the fastest way to reach me.', times: ['Day', 'Sunset', 'Night'], language: 'Language',
    keys: [['W A S D', 'Drive (arrow keys work too)'], ['Shift', 'Boost'], ['Enter', 'Open the place you’re parked at'], ['M', 'Projects map'], ['R', 'Back to start, letters tidied up'], ['Scroll', 'Zoom'], ['Esc', 'Close'], ['Touch', 'On phones, steer with the round stick']],
    send: 'Send', placeholder: 'Leave me a message…', sent: 'Message sent.', failed: 'Could not send. Try again.',
    contact: 'About & contact',
    bio: [
      'Information Technology student at Institut Teknologi Sepuluh Nopember (ITS), Surabaya. GPA 3.68, graduating 2028.',
      'I build LLM applications with Python and RAG, web apps with React and Next.js, and Android apps with Kotlin. I work daily with AI coding agents.',
    ],
    awards: ['Top 10 Finalist, Samsung Solve for Tomorrow 2026 (Lead UI/UX, NeuroMove)', 'Intro to Machine Learning, Kaggle (2026)'],
    projects: {
      rove: {
        title: 'ROVE', kind: 'Road damage reporting app · Android', date: 'Nov 2026',
        summary: 'A mobile app for reporting damaged roads and avoiding them.',
        stats: [['0.83', 'mAP@50 on 140 Surabaya pothole photos'], ['7,127', 'training photos']],
        points: [
          'Built with Kotlin, Jetpack Compose and Firebase. A YOLO model on the phone spots potholes and cracks without internet.',
          'Trained the model on 7,127 photos.',
          'Synced reports through Firebase Authentication, Cloud Firestore and GeoFire so users see nearby damage, with Room for offline data.',
        ],
        stack: ['Kotlin', 'Jetpack Compose', 'YOLO', 'Firebase', 'GeoFire', 'Room'],
      },
      checker: {
        title: 'AI Image Checker', kind: 'Digital forensics · team of 4', date: 'Dec 2026',
        summary: 'Tells real photos from AI-generated ones and explains each decision.',
        stats: [['94.1%', 'team model accuracy on 3,000 held-out images'], ['5', 'Python modules, one command']],
        points: [
          'Built the Report and Integration module that chains 5 Python modules into one workflow.',
          'Generated an HTML report with the proof behind each finding, a UTC timeline and SHA-256 file fingerprints.',
          'The team’s EfficientNet-B0 model (ONNX Runtime) has Logistic Regression as automatic fallback.',
        ],
        stack: ['Python', 'ONNX Runtime', 'EfficientNet-B0', 'SHA-256'],
      },
      banaspati: {
        title: 'BANASPATI', kind: 'Academic Q&A chatbot · team project, DTI ITS', date: 'Jun 2026',
        summary: 'Answers student questions from department documents, such as an 897-page curriculum.',
        stats: [['10/10', 'test questions found the right source'], ['4.23/5', 'Gemini 2.5 Flash baseline score']],
        points: [
          'Evaluated the Python RAG chatbot with RAGAS and a 6-criterion LLM judge to check answers were correct and grounded in the documents.',
        ],
        stack: ['Python', 'ChromaDB', 'Ollama', 'Gemini API', 'RAGAS'],
      },
      wazuh: {
        title: 'Wazuh SIEM', kind: 'Cybersecurity group project · SIEM Engineer', date: '',
        summary: 'Security monitoring on Azure virtual machines.',
        stats: [],
        points: [
          'Deployed Wazuh on Azure VMs with Apache and File Integrity Monitoring to catch file changes.',
          'Wrote custom detection rules and tested them with simulated DDoS and malware attacks.',
        ],
        stack: ['Wazuh', 'Azure', 'Apache', 'FIM'],
      },
    },
    jobs: [
      { title: 'Fullstack Engineer & UI/UX', org: 'UKM Sepakbola ITS', date: 'Feb 2026 – Present', points: [
        'Head of IT Development, leading a team of 4.', 'Designed and built a 4-page website with TypeScript, React and Next.js.',
        'Built a Student Support page for member aspirations and public suggestions.', 'Ran Scrum sprints in GitHub Projects.'] },
      { title: 'Frontend Developer & UI/UX Staff', org: 'AMPP ITS Student Chapter', date: 'Feb 2026 – Present', points: [
        'Designed the landing page and built it with Next.js and React in 2 days using AI tools.'] },
      { title: 'Teaching Assistant, Database Systems', org: 'Department of IT, ITS', date: 'Feb – Jul 2026', points: [
        'Responsible for a group of 11 in a class of 40.', 'Taught SQL, ERD and NoSQL.',
        'Wrote the NoSQL and MongoDB module (1 of 6) and published it on GitHub.', 'Graded the written midterm and database practicals.'] },
    ],
    skills: [
      ['Languages', 'Python, TypeScript, JavaScript, Kotlin, PHP, SQL, HTML/CSS'],
      ['Frameworks', 'React, Next.js, Laravel, Node.js, FastAPI'],
      ['AI & Agents', 'LLM & RAG, LangChain, ChromaDB, Ollama, AI Agent Orchestration'],
      ['Data & Cloud', 'Firebase, MongoDB, Docker, Azure'],
    ],
  },
  id: {
    role: 'Software & AI Engineer',
    hi: 'Tinggalkan pesan', experience: 'Pengalaman', home: 'Ke titik awal', map: 'Proyek', drive: 'untuk menyetir, Shift untuk ngebut',
    start: 'Mulai menyetir', time: 'Waktu', goal: 'Gol!', close: 'Tutup', live: 'Situs langsung',
    graphics: 'Grafis', levels: { auto: 'Otomatis', high: 'Tinggi', medium: 'Sedang', low: 'Rendah' }, flat: 'Dunia 3D dimatikan karena browser ini tidak memakai chip grafis. Semua proyek tetap ada di sini. Pilih tingkat grafis di Pengaturan untuk tetap mencoba 3D.',
    menu: 'Menu', tabs: { home: 'Tentang saya', projects: 'Proyek', experience: 'Pengalaman', skills: 'Keahlian', resume: 'CV', contact: 'Kontak', settings: 'Pengaturan', controls: 'Kontrol' },
    titles: { home: 'Tentang saya', projects: 'Proyek', experience: 'Pengalaman', skills: 'Keahlian & penghargaan', resume: 'CV saya', contact: 'Sapa saya', settings: 'Pengaturan', controls: 'Cara menyetir' },
    welcome: 'Hai, terima kasih sudah mampir!', iam: ['Nama saya', ', seorang'], explore: 'Papan-papan di pulau ini adalah proyek yang pernah saya kerjakan. Datangi dengan mobil, atau pilih dari peta.',
    viewResume: 'Lihat CV', openPdf: 'Buka layar penuh', download: 'Unduh PDF', version: 'Versi', cvs: { en: 'AI Engineer (Inggris)', id: 'Software Engineer (Indonesia)' }, resumeNote: 'Satu halaman: pendidikan, pengalaman, proyek, dan keahlian.',
    awardsTitle: 'Penghargaan & sertifikat', contactNote: 'Punya proyek, tawaran magang, atau pertanyaan? Email adalah cara tercepat menghubungi saya.', times: ['Siang', 'Senja', 'Malam'], language: 'Bahasa',
    keys: [['W A S D', 'Menyetir (tombol panah juga bisa)'], ['Shift', 'Ngebut'], ['Enter', 'Buka tempat parkir saat ini'], ['M', 'Peta proyek'], ['R', 'Ke titik awal, huruf dirapikan'], ['Scroll', 'Zoom'], ['Esc', 'Tutup'], ['Sentuh', 'Di ponsel, setir dengan stik bundar']],
    send: 'Kirim', placeholder: 'Tulis pesan untuk saya…', sent: 'Pesan terkirim.', failed: 'Gagal terkirim. Coba lagi.',
    contact: 'Tentang & kontak',
    bio: [
      'Mahasiswa Teknologi Informasi Institut Teknologi Sepuluh Nopember (ITS), Surabaya. IPK 3,68, estimasi lulus 2028.',
      'Saya membangun aplikasi LLM dengan Python dan RAG, aplikasi web dengan React dan Next.js, serta aplikasi Android dengan Kotlin. Saya memakai AI coding agent setiap hari.',
    ],
    awards: ['Top 10 Finalist, Samsung Solve for Tomorrow 2026 (Lead UI/UX, NeuroMove)', 'Intro to Machine Learning, Kaggle (2026)'],
    projects: {
      rove: {
        title: 'ROVE', kind: 'Aplikasi pelaporan jalan rusak · Android', date: 'Nov 2026',
        summary: 'Aplikasi mobile untuk melaporkan jalan rusak dan menghindarinya.',
        stats: [['0,83', 'mAP@50 pada 140 foto lubang di Surabaya'], ['7.127', 'foto latih']],
        points: [
          'Dibangun dengan Kotlin, Jetpack Compose, dan Firebase. Model YOLO mendeteksi lubang dan retakan di ponsel tanpa internet.',
          'Melatih model dengan 7.127 foto.',
          'Menyinkronkan laporan dengan Firestore dan GeoFire, dan menyimpan data offline dengan Room.',
        ],
        stack: ['Kotlin', 'Jetpack Compose', 'YOLO', 'Firebase', 'GeoFire', 'Room'],
      },
      checker: {
        title: 'AI Image Checker', kind: 'Digital forensics · tim 4 orang', date: 'Des 2026',
        summary: 'Membedakan foto asli dari foto buatan AI dan menjelaskan setiap keputusannya.',
        stats: [['94,1%', 'akurasi model tim pada 3.000 gambar uji'], ['19/20', 'pada set demo']],
        points: [
          'Membangun modul Report dan Integration yang menjalankan 5 modul Python sebagai satu pipeline dengan satu perintah.',
          'Menghasilkan laporan HTML dengan bukti setiap temuan, linimasa UTC, dan sidik jari SHA-256.',
        ],
        stack: ['Python', 'ONNX Runtime', 'EfficientNet-B0', 'SHA-256'],
      },
      banaspati: {
        title: 'BANASPATI', kind: 'Chatbot tanya jawab akademik · proyek tim, DTI ITS', date: 'Jun 2026',
        summary: 'Menjawab pertanyaan mahasiswa dari dokumen departemen, seperti kurikulum 897 halaman.',
        stats: [['10/10', 'pertanyaan uji menemukan sumber yang tepat'], ['4,23/5', 'skor baseline Gemini 2.5 Flash']],
        points: ['Mengevaluasi chatbot RAG berbasis Python dengan RAGAS dan LLM judge 6 kriteria agar jawaban benar dan bersumber dari dokumen.'],
        stack: ['Python', 'ChromaDB', 'Ollama', 'Gemini', 'RAGAS'],
      },
      wazuh: {
        title: 'Wazuh SIEM', kind: 'Proyek kelompok keamanan siber · SIEM Engineer', date: '',
        summary: 'Pemantauan keamanan pada virtual machine Azure.',
        stats: [],
        points: [
          'Memasang Wazuh di VM Azure dengan Apache dan File Integrity Monitoring untuk menangkap perubahan file.',
          'Menulis aturan deteksi khusus dan mengujinya dengan simulasi serangan DDoS dan malware.',
        ],
        stack: ['Wazuh', 'Azure', 'Apache', 'FIM'],
      },
    },
    jobs: [
      { title: 'Fullstack Engineer & UI/UX', org: 'UKM Sepakbola ITS', date: 'Feb 2026 – Sekarang', points: [
        'Kepala Subdivisi IT Development, memimpin tim 4 orang.', 'Merancang dan membangun website 4 halaman dengan TypeScript, React, dan Next.js.',
        'Membuat halaman Student Support untuk aspirasi dan saran.', 'Menjalankan sprint Scrum di GitHub Projects.'] },
      { title: 'Frontend Developer & UI/UX Staff', org: 'AMPP ITS Student Chapter', date: 'Feb 2026 – Sekarang', points: [
        'Mendesain landing page dan membangunnya dengan Next.js dan React dalam 2 hari dengan bantuan AI tools.'] },
      { title: 'Asisten Mata Kuliah Sistem Basis Data', org: 'Departemen Teknologi Informasi, ITS', date: 'Feb – Jul 2026', points: [
        'Bertanggung jawab atas 11 dari 40 mahasiswa.', 'Mengajarkan SQL, ERD, dan NoSQL.',
        'Menulis modul NoSQL dan MongoDB (1 dari 6) dan mempublikasikannya di GitHub.', 'Menilai ETS tulis dan praktikum basis data.'] },
    ],
    skills: [
      ['Bahasa', 'Python, TypeScript, JavaScript, Kotlin, PHP, SQL, HTML/CSS'],
      ['Framework', 'React, Next.js, Laravel, Node.js, FastAPI'],
      ['AI & Agent', 'LLM & RAG, LangChain, ChromaDB, Ollama, AI Agent Orchestration'],
      ['Data & Cloud', 'Firebase, MongoDB, Docker, Azure'],
    ],
  },
};
