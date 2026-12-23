// Project facts from the CVs and the public repos at github.com/AnggaFirmansyah.
const gh = 'https://github.com/AnggaFirmansyah';
const raw = 'https://raw.githubusercontent.com/AnggaFirmansyah';

// graph.nodes: [label, column, row]; graph.edges: [from, to]. A plain list becomes a chain.
export const meta = {
  ticketgraph: {
    color: '#a06bff', repo: `${gh}/TicketGraph`,
    graph: {
      nodes: [['intake_classify', 1, 0], ['reject_spam', 0, 1], ['retrieve_kb', 1, 1], ['escalate_human', 2, 1], ['draft_response', 1, 2], ['audit_policy', 1, 3], ['finalize', 1, 4]],
      edges: [[0, 1], [0, 2], [0, 3], [2, 4], [4, 5], [5, 6], [5, 4], [5, 3]],
    },
    bars: [['Policy compliance', 20, 100], ['Routing accuracy', 65, 100], ['Unsafe auto-send', 80, 0]],
  },
  rove: { color: '#19c37d', graph: ['Phone camera', 'YOLO on device', 'Damage report', 'Firestore + GeoFire', 'Nearby drivers'] },
  checker: { color: '#3b9dff', graph: ['Photo', 'Evidence hash', 'EfficientNet-B0', 'Report module', 'HTML report'] },
  banaspati: { color: '#ff7a2f', graph: ['Question', 'ChromaDB search', 'LLM (Ollama / Gemini)', 'Grounded answer', 'RAGAS + judge'] },
  laravel: { color: '#ff4f5e', repo: `${gh}/Laravel-X-React-Web`, graph: ['React + TypeScript', 'Inertia', 'Laravel controllers', 'Fortify auth', 'Database sessions'] },
  wazuh: { color: '#2f7cff', graph: ['Azure VM + Apache', 'Wazuh agent', 'Custom rules', 'Alerts'] },
  pelagic: { color: '#ff7b6b', repo: `${gh}/pelagic-demo`, graph: ['Logs, metrics, traces', 'Laravel 13', 'Livewire + Volt', 'Dashboard'], images: ['home-dark', 'dashboard-dark', 'login-light'].map((n) => `${raw}/pelagic-demo/HEAD/docs/${n}.png`) },
  koscuci: { color: '#22c3d6', repo: `${gh}/koscuci`, live: 'https://koscuci.vercel.app', graph: ['Choose a package', 'See the price', 'Order page', 'WhatsApp'], images: ['/shots/koscuci.jpg'] },
  hybrid: { color: '#ffb020', repo: `${gh}/hybrid-metaheuristik`, graph: ['Random swarm', 'MCT seeding', 'PSO / GOA search', 'ALO refinement', 'Best schedule'] },
  gempa: { color: '#e8553e', repo: `${gh}/big-data-ets-kafka`, graph: ['USGS + RSS', 'Kafka', 'HDFS', 'Spark analysis', 'Flask dashboard'] },
  quickbite: { color: '#8ccf2e', repo: `${gh}/insis-websocket`, graph: ['Web + CLI clients', 'Express gateway', 'gRPC server', 'Live GPS stream'] },
  diskclean: { color: '#9aa7bd', repo: `${gh}/windows-disk-cleanup`, graph: ['Baseline', 'Fast scan', 'Audit matrix', 'Safe reclaim', 'Verify'] },
};

export const extra = {
  en: {
    ticketgraph: {
      title: 'TicketGraph', kind: 'LangGraph support-ticket triage', date: '2026',
      summary: 'Classifies support tickets, drafts replies, audits them against policy, retries, and hands risky ones to a human.',
      stats: [['7', 'nodes in the StateGraph'], ['100%', 'policy compliance vs 20% linear']],
      note: 'Measured on 20 labelled tickets in the offline deterministic mode.',
      points: ['Spam stops early; security and P1 incidents go straight to a person.', 'A failed audit sends the draft back with its violations to be fixed.', 'FastAPI + React UI, plus a Streamlit ops dashboard.'],
      stack: ['LangGraph', 'FastAPI', 'React 19', 'Tailwind CSS v4', 'Streamlit', 'SQLite'],
    },
    laravel: {
      title: 'Laravel × React', kind: 'Full-stack web app', date: '2026',
      summary: 'A Laravel back end and React front end joined with Inertia.', stats: [],
      points: ['Registration, login, password reset and two-factor settings with Fortify.', 'Dashboard lists your active sessions with device and IP address.', 'Feature tests written with Pest.'],
      stack: ['Laravel 13', 'React', 'Inertia', 'TypeScript', 'Tailwind CSS', 'Pest'],
    },
    pelagic: {
      title: 'Pelagic', kind: 'Observability product demo', date: '2026',
      summary: 'Marketing site and signed-in dashboard for a product that puts logs, metrics and traces on one timeline.', stats: [],
      points: ['Home, Product, Pricing, Customers and Docs pages with dark and light themes.', 'Auth with email verification and password reset via Laravel Breeze.', 'Hand-built design system on PostgreSQL.'],
      stack: ['Laravel 13', 'Livewire 3', 'Volt', 'Tailwind CSS v4', 'PostgreSQL'],
    },
    koscuci: {
      title: 'KosCuci', kind: 'Laundry website (beta)', date: '2026',
      summary: 'A laundry service site with packages, prices, how-it-works and ordering.', stats: [['3', 'service packages']],
      points: ['Animated pages built with React and Framer Motion.'], stack: ['React 19', 'React Router', 'Framer Motion', 'Tailwind CSS v4'],
    },
    hybrid: {
      title: 'Hybrid Metaheuristics', kind: '3D interactive lesson · optimisation course', date: '2026',
      summary: 'Teaches MCT-PSO, MCT-GOA and GOA-ALO on a card-game table, with live simulators in the browser.',
      stats: [['9', '3D lesson cards'], ['16', 'glossary terms']],
      points: ['Cloud task-scheduling walkthrough and live comparison.', 'Runs fully offline, with a 2D fallback without WebGL.'], stack: ['Three.js', 'JavaScript', 'HTML/CSS'],
    },
    gempa: {
      title: 'GempaRadar', kind: 'Big-data earthquake pipeline · team of 5', date: '2026',
      summary: 'Streams earthquake data and news through Kafka into HDFS, analyses it with Spark and shows it on a dashboard.', stats: [],
      points: ['My part: the Spark analysis.', 'Magnitude distribution, most active regions and depth distribution.'], stack: ['Kafka', 'HDFS', 'Spark', 'Flask', 'Python'],
    },
    quickbite: {
      title: 'QuickBite', kind: 'Real-time food delivery tracking', date: '2026',
      summary: 'A gRPC system with live GPS tracking, ordering and notifications.', stats: [['4', 'gRPC services'], ['14', 'RPC methods']],
      points: ['Unary, server-streaming and bidirectional streaming calls.', 'Web dashboard with a live Leaflet map.'], stack: ['Node.js', 'gRPC', 'Express', 'Leaflet'],
    },
    diskclean: {
      title: 'Disk Cleanup Skill', kind: 'Agent Skill for Windows', date: '2026',
      summary: 'Lets an AI agent audit, reclaim and safely move storage on Windows 10 and 11.', stats: [],
      points: ['Dry-run mode, protected path lists and before/after results.', 'Moves folders to another drive with verification and rollback.'], stack: ['PowerShell', 'robocopy', 'Agent Skills'],
    },
  },
  id: {
    ticketgraph: { kind: 'Triage tiket dukungan dengan LangGraph', summary: 'Mengklasifikasikan tiket, membuat draf balasan, mengauditnya terhadap kebijakan, mengulang, dan meneruskan kasus berisiko ke manusia.', stats: [['7', 'node di StateGraph'], ['100%', 'kepatuhan kebijakan vs 20% linier']], note: 'Diukur pada 20 tiket berlabel dalam mode deterministik offline.', points: ['Spam langsung berhenti; insiden keamanan dan P1 langsung ke manusia.', 'Draf yang gagal audit dikembalikan beserta pelanggarannya.', 'UI FastAPI + React, plus dashboard Streamlit.'] },
    laravel: { kind: 'Aplikasi web full-stack', summary: 'Back end Laravel dan front end React yang dihubungkan dengan Inertia.', points: ['Registrasi, login, reset password, dan pengaturan 2FA dengan Fortify.', 'Dashboard menampilkan sesi aktif beserta perangkat dan alamat IP.', 'Feature test dengan Pest.'] },
    pelagic: { kind: 'Demo produk observability', summary: 'Situs pemasaran dan dashboard untuk produk yang menyatukan log, metrik, dan trace dalam satu linimasa.', points: ['Halaman Home, Product, Pricing, Customers, dan Docs dengan tema gelap dan terang.', 'Autentikasi dengan verifikasi email via Laravel Breeze.', 'Design system buatan sendiri di atas PostgreSQL.'] },
    koscuci: { kind: 'Website laundry (beta)', summary: 'Situs layanan laundry dengan paket, harga, cara kerja, dan pemesanan.', stats: [['3', 'paket layanan']], points: ['Halaman beranimasi dengan React dan Framer Motion.'] },
    hybrid: { title: 'Hybrid Metaheuristik', kind: 'Media belajar 3D · mata kuliah optimasi', summary: 'Mengajarkan MCT-PSO, MCT-GOA, dan GOA-ALO di meja kartu 3D, lengkap dengan simulator.', stats: [['9', 'kartu materi 3D'], ['16', 'istilah glosarium']], points: ['Simulasi penjadwalan tugas cloud.', 'Berjalan offline, dengan fallback 2D tanpa WebGL.'] },
    gempa: { kind: 'Pipeline big data gempa · tim 5 orang', summary: 'Mengalirkan data gempa dan berita lewat Kafka ke HDFS, dianalisis dengan Spark, lalu ditampilkan di dashboard.', points: ['Bagian saya: analisis Spark.', 'Distribusi magnitudo, wilayah paling aktif, dan kedalaman.'] },
    quickbite: { kind: 'Pelacakan pesan antar real-time', summary: 'Sistem gRPC dengan pelacakan GPS langsung, pemesanan, dan notifikasi.', stats: [['4', 'layanan gRPC'], ['14', 'metode RPC']], points: ['Panggilan unary, server-streaming, dan bidirectional.', 'Dashboard web dengan peta Leaflet.'] },
    diskclean: { kind: 'Agent Skill untuk Windows', summary: 'Membuat AI agent bisa mengaudit, membersihkan, dan memindahkan penyimpanan Windows dengan aman.', points: ['Mode dry-run, daftar path terlindungi, dan hasil sebelum/sesudah.', 'Memindahkan folder ke drive lain dengan verifikasi dan rollback.'] },
  },
};

// Where each place sits on the map.
const ring = (ids, radius, offset) => ids.map((id, i) => {
  const a = ((i + offset) / ids.length) * Math.PI * 2;
  return { id, x: Math.sin(a) * radius, z: -Math.cos(a) * radius };
});
export const places = [
  ...ring(['ticketgraph', 'rove', 'checker', 'experience', 'banaspati', 'laravel'], 32, 0),
  ...ring(['wazuh', 'pelagic', 'koscuci', 'hybrid', 'contact', 'gempa', 'quickbite', 'diskclean'], 62, 0.5),
];
