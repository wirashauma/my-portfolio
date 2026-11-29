# Laporan Lengkap Aplikasi Web Portofolio (`my-portfolio`)

## 1. Gambaran Umum Proyek
**`my-portfolio`** adalah aplikasi web portofolio personal milik **Wira Shauma Ardhana** (Full-Stack Developer berbasis di Padang, Indonesia). Aplikasi ini dibangun untuk menampilkan profil profesional, keahlian teknis, riwayat karier dan pendidikan, koleksi proyek web & mobile beserta studi kasus mendalam, sertifikat/pencapaian, dasbor statistik aktivitas developer secara *real-time* (GitHub & WakaTime), serta formulir kontak interaktif.

### Tujuan & Keunggulan Utama
- **Personal Branding Modern**: Menampilkan identitas profesional dengan antarmuka bersih, responsif, dan cepat.
- **Bilingual (Multi-Bahasa)**: Mendukung penuh bahasa **Inggris (`EN`)** dan **Indonesia (`ID`)** secara *real-time* melalui `LanguageContext` yang tersimpan di `localStorage`.
- **Integrasi Data Real-Time**: Mengambil statistik GitHub langsung melalui Next.js API Route (GraphQL API dengan fallback public REST API) dan memvisualisasikan kalender kontribusi tahunan.
- **Performa Optimal**: Seluruh aset gambar raster dikonversi ke format **WebP**, animasi berbasis GPU (`transform` & `opacity`), *zero layout shift* pada animasi judul ketik, serta *ISR caching* pada API GitHub.
- **Adaptif Desktop & Mobile**: Sidebar kiri *collapsible* pada desktop (`lg+`) dan *bottom navigation bar* khas aplikasi mobile pada layar HP (`< lg`).

---

## 2. Tech Stack & Dependensi
Berdasarkan `package.json`, `next.config.ts`, dan konfigurasi proyek:

| Kategori | Teknologi | Versi / Detail | Kegunaan |
|---|---|---|---|
| **Framework Utama** | **Next.js** (App Router + Turbopack) | `16.1.1` | Routing berbasis file, SSR/SSG, API Routes, Image Optimization |
| **Library UI** | **React** & **React DOM** | `19.2.3` | Pembangunan komponen antarmuka interaktif |
| **Bahasa** | **TypeScript** | `^5` | *Static typing* di seluruh komponen, context, dan API |
| **Styling** | **Tailwind CSS** + `@tailwindcss/postcss` | `^4` | Utility-first CSS, variabel tema CSS, layout responsif |
| **Animasi** | **Framer Motion** | `^12.23.26` | Transisi scroll (`ScrollReveal`), stagger, accordion, `MotionConfig` |
| **Ikon** | **Lucide React** | `^0.562.0` | Ikon UI vektor ringan di navigasi, kartu, dan section |
| **Visualisasi GitHub** | `react-github-calendar` | `^5.0.4` | Render kalender heatmap kontribusi GitHub |
| **Data Fetching** | `@tanstack/react-query` + Fetch API | `^5.90.16` | Hook query (`useGitHubContributions`) & fetch dengan AbortController |
| **Email Service** | **Nodemailer** | `^6.10.1` | Pengiriman pesan dari halaman Contact melalui SMTP |
| **Tipografi** | `next/font/google` (`Geist`, `Geist_Mono`) | Built-in | Optimasi font sans-serif & monospace |
| **Linter** | **ESLint** + `eslint-config-next` | `^9` / `16.1.1` | Validasi kualitas kode React 19 & Next.js |
| **Optimasi Gambar** | `sharp` + Next Image (`avif`, `webp`) | - | Konversi seluruh aset foto & logo skill ke `.webp` |

---

## 3. Arsitektur Layout, Gaya Visual & Sistem Desain

### A. Palet Warna & Tema
Didefinisikan dalam `app/globals.css` dan `app/contexts/ThemeContext.tsx`:
- **Tema Aktif**: *Light Mode* bersih dan terang (`--background: #ffffff`, `--card-bg: #ffffff`, `--sidebar-bg: #ffffff`), dengan variabel `.dark` yang tetap tersedia di CSS untuk kompatibilitas kelas.
- **Warna Aksen Utama**: Hijau Emerald (`--primary-green: #10b981`, `--dark-green: #059669`, `--light-green: #d1fae5`) untuk tombol CTA, indikator menu aktif, bingkai foto profil, ikon kategori, dan highlight teks.
- **Warna Netral Teks & Border**:
  - Teks utama: `#111827` (`gray-900`)
  - Teks sekunder: `#6b7280` (`gray-500` / `gray-600`)
  - Teks redup: `#9ca3af` (`gray-400`)
  - Border kartu & garis pemisah dashed: `#e5e7eb` (`gray-200`)

### B. Tipografi
- **Font Utama**: `Geist` (`--font-geist-sans`) & `Geist_Mono` (`--font-geist-mono`) via `next/font/google`, dengan fallback `Arial, Helvetica, sans-serif`.
- **Hierarki Ukuran**:
  - Judul halaman (`h1`): `text-3xl sm:text-4xl lg:text-5xl font-bold` (dan `text-3xl sm:text-5xl md:text-6xl` di halaman studi kasus proyek).
  - Judul section (`h2`): `text-xl` hingga `text-2xl` / `text-4xl font-bold`.
  - Teks isi: `text-sm` – `text-lg leading-relaxed`.
  - Tanda tangan di bagian About: gaya kursif tebal (`font-signature italic font-bold text-emerald-600`).

### C. Navigasi Responsif (`MainLayout.tsx` & `Sidebar.tsx`)
1. **Tampilan Desktop (`lg+`, ≥ 1024px)**:
   - **Fixed Left Sidebar** (`w-64` terbuka / `w-20` terlipat) dengan tombol collapse/expand di sisi kanan atas sidebar.
   - Berisi foto profil bulat (`/profile.webp`) berbingkai gradien emerald, nama **Wira Shauma Ardhana**, username `@wirashauma`, pengalih bahasa **EN | ID**, 5 item navigasi (`Home`, `Achievements`, `Projects`, `Dashboard`, `Contact`), tooltip saat sidebar terlipat, dan footer hak cipta dinamis.
2. **Tampilan Mobile / HP (`< lg`, < 1024px)**:
   - **Compact Top Bar** (`h-14`, `fixed top-0`): Menampilkan avatar bulat mini + nama `Wira Shauma` di kiri dan tombol ganti bahasa **EN | ID** di kanan.
   - **Mobile Bottom Navbar** (`fixed bottom-0`, `grid-cols-5`, `h-16` + `safe-area-inset-bottom`): Menggantikan sidebar sepenuhnya di HP dengan 5 tab navigasi utama lengkap dengan indikator garis emerald di atas ikon, kapsul highlight aktif, serta label singkat di bawah ikon.
   - **Padding Konten Aman**: `<main>` otomatis memberi ruang `pt-14 pb-[calc(4.25rem+env(safe-area-inset-bottom))]` di HP agar konten terbawah tidak pernah tertutup bottom navbar.

### D. Gaya Animasi & Optimasi Performa
- **`TypewriterHeading`** (`app/components/ui/TypewriterHeading.tsx`):
  - Seluruh judul `h1` dan `h2` di seluruh halaman diketik karakter demi karakter saat masuk ke viewport (`IntersectionObserver`, *once*).
  - Menggunakan teknik overlay `invisible` placeholder sehingga ukuran kotak teks sudah dipesan sebelum animasi berjalan (**0 Cumulative Layout Shift**).
  - Otomatis mengetik ulang saat bahasa (`EN`/`ID`) diganti dan menghormati pengaturan `prefers-reduced-motion`.
- **`ScrollReveal` & `StaggerContainer`** (`app/components/ScrollReveal.tsx`):
  - Menggunakan durasi cepat (`0.35s`), jarak geser ringan (`16px`), kurva `easeOutExpo`, serta `viewport={{ once: true, amount: 'some' }}` agar section tinggi tidak macet di `opacity: 0`.
- **`MotionConfig reducedMotion="user"`** di `MainLayout.tsx`.
- **Penghindaran Lag CSS/JS**: Memisahkan transisi properti GPU (`transition-[transform,box-shadow]`, `transition-[margin-left]`, `transition-[width]`) agar tidak bentrok dengan `whileHover` Framer Motion, serta menghapus `backdrop-blur-md` berat pada header fixed.

---

## 4. Rincian Seluruh Halaman & Fitur

### A. Halaman Utama / Beranda + Tentang (`/` — `app/page.tsx`)
Menggabungkan halaman **Home** dan **About** menjadi satu halaman terpadu dengan 4 bagian utama:
1. **Hero Section**:
   - Foto profil bulat besar (`w-44` hingga `w-64`, `/profile.webp`) di sebelah kiri teks dengan bingkai gradien emerald.
   - Judul `Hi, I'm Wira Shauma Ardhana` / `Halo, Saya Wira Shauma Ardhana` (efek ketik).
   - Lokasi (`Based in Padang, Indonesia 🇮🇩`) & status (`Onsite`).
   - Dua paragraf bio profesional mengenai pengalaman sebagai Full Stack Developer di Howarts Studio.
   - Dua tombol CTA: **View My Work** (`/projects`) dan **Get In Touch** (`/contact`).
2. **About & Career Section (`#about`)**:
   - **What I Bring to the Table**: Kartu putih modern yang menjelaskan fokus keahlian di **Mobile Development**, **Web Development**, dan **Backend & Architecture**, ditutup dengan tanda tangan personal.
   - **Career Timeline**: Lini masa vertikal interaktif riwayat pekerjaan (mis. *AI Backend Engineer* di Flyrank AI, *Full Stack Developer* di Howarts Studio, *Mobile Engineer* di Barasiah App, *Frontend Developer* di Dinas Pendidikan Bukittinggi) dengan tombol **Show Details / Hide Details** untuk membuka deskripsi, pencapaian utama, dan badge teknologi.
3. **Skills Section**:
   - Pengelompokan keahlian ke dalam 4 kategori dengan ikon kategori masing-masing, menggunakan **kartu putih modern** (`bg-white border border-gray-200 rounded-xl`) dan ikon logo berformat `.webp`:
     - **Frontend**: `React.js`, `Next.js`, `TypeScript`, `Tailwind CSS`, `Flutter`, `Dart`, `React Native`
     - **Backend**: `Node.js`, `FastAPI`, `Supabase`, `Firebase`
     - **Database**: `PostgreSQL`, `NoSQL`, `ORM`
     - **Tools**: `GitHub`, `GitLab`
4. **Quick Stats Section**:
   - 4 kartu ringkasan angka pencapaian: **3+ Years Experience**, **20+ Projects Completed**, **56+ Achievements**, **599+ Contributions**.

### B. Redirect Halaman About (`/about` — `app/about/page.tsx`)
- Karena halaman About telah digabung ke halaman Home, route `/about` melakukan *server-side redirect* permanen/otomatis ke `/#about` agar link lama tetap valid.

### C. Halaman Pencapaian (`/achievements` — `app/achievements/page.tsx`)
- Menampilkan koleksi sertifikat dan lencana profesional/akademik.
- **Fitur**:
  - Kolom pencarian *real-time* berdasarkan judul atau penerbit.
  - Filter dropdown berdasarkan **Tipe** (`Course`, `Professional`, `Internship`, `Competition`, `Workshop`) dan **Kategori** (`Mobile`, `Web`, `Backend`, `Cloud`, `AI/ML`, `General`, `Freelance`), plus tombol *Clear All*.
  - Penghitung total hasil yang sesuai dan empty-state saat hasil nihil.
  - Grid responsif 1–3 kolom kartu sertifikat.

### D. Halaman Daftar Proyek (`/projects` — `app/projects/page.tsx`)
- Katalog seluruh proyek yang diurutkan otomatis dari tanggal selesai terbaru.
- **Proyek yang Ditampilkan (8 Proyek)**:
  1. **Barasiah** (Mobile · Client · Full Stack) — `/projects/barasiah` (gambar `/projects/barasiah-screenshot.webp`)
  2. **IceBot Platform** (Web · Client · Backend) — `/projects/icebot` (gambar `/projects/icebot/cover.webp`)
  3. **BukuInduk** (Web · Client · Frontend)
  4. **PetaWaktu** (Mobile · Personal · Full Stack) — `/projects/petawaktu`
  5. **Sumatrans** (Mobile · Client · Mobile)
  6. **ChatApp** (Mobile · Personal · Full Stack) — `/projects/chatapp`
  7. **Titipin** (Mobile · Personal · Full Stack) — `/projects/titipin`
  8. **Personal Portfolio** (Web · Personal · Full Stack) — tautan ke `wirashauma.dev` & GitHub
- **Fitur**: Pencarian teks (nama, deskripsi, teknologi), filter kombinasi **Platform** (`Mobile`/`Web`), **Origin** (`Client`/`Personal`), **Role** (`Frontend`/`Backend`/`Full Stack`), badge teknologi, overlay hover, serta tombol tautan detail & GitHub.

### E. Halaman Studi Kasus Proyek (`/projects/[slug]`)
Terdapat 5 halaman studi kasus mendalam dengan struktur dokumentasi teknis lengkap dan tombol kembali ke daftar proyek:
1. **`/projects/barasiah`** (`app/projects/barasiah/page.tsx`):
   - Studi kasus aplikasi marketplace layanan kebersihan (Flutter, Dart, Node.js, Supabase, PostgreSQL, Midtrans/Stripe).
   - Berisi mockup ponsel interaktif, statistik proyek, Tech Stack, Features by Role (Customer, Cleaning Service, Admin), Key Features Detailed, arsitektur proyek, dan Challenges & Solutions.
2. **`/projects/icebot`** (`app/projects/icebot/page.tsx`):
   - Studi kasus platform *Project-Based Learning* kampus (Next.js, Node.js, Express, Prisma, PostgreSQL, Socket.IO, Monaco Editor, SQL.js, OpenAI/Groq).
   - Berisi struktur halaman & routing, penjelasan modul Develop & Database Lab (ERD Canvas, SQL Lab, CRUD App Builder), 4 tangkapan layar utama berformat `.webp` menggunakan `next/image` (`canvas_erd.webp`, `canvas_sql.webp`, `lecturer_analytics.webp`, `lecturer_review.webp`), serta Permasalahan & Solusi backend.
3. **`/projects/petawaktu`** (`app/projects/petawaktu/page.tsx`):
   - Studi kasus aplikasi kuis sejarah berbasis timeline (Flutter, Firebase Auth, Cloud Firestore, Groq API, Cloudinary).
   - Berisi mockup UI, Screens & Navigasi Utama, Alur Kuis & Pengalaman Belajar, Tech Stack, Arsitektur folder, dan Tantangan Teknis & Solusi.
4. **`/projects/chatapp`** (`app/projects/chatapp/page.tsx`):
   - Studi kasus aplikasi chat *real-time* 1-on-1 (Flutter, Firebase Auth OTP, Cloud Firestore, Cloudinary).
   - Berisi Screens & Navigasi, Alur Chat & Fitur Utama, Tech Stack, Arsitektur folder, dan Tantangan Teknis & Solusi.
5. **`/projects/titipin`** (`app/projects/titipin/page.tsx`):
   - Studi kasus aplikasi jasa titip (jastip) multi-role Customer & Deliverer (Flutter, Firebase Auth, Cloud Firestore, Firebase Storage).
   - Berisi Screens & Navigasi, Alur Pesanan & Chat, Tech Stack, Arsitektur folder, dan Tantangan Teknis & Solusi.

### F. Halaman Dasbor (`/dashboard` — `app/dashboard/page.tsx`)
Menvisualisasikan statistik aktivitas developer dalam 2 bagian utama:
1. **GitHub Contributions (Real-Time via `/api/github`)**:
   - **GitHub Profile Summary Card**: Avatar `/profile.webp`, nama, `@wirashauma`, bio, lokasi, perusahaan, serta 4 metrik ringkas (**Public Repos**, **Total Stars**, **Followers**, **Longest Streak**).
   - **4 Kartu Statistik Utama**: **Total Contributions** (plus **Current Streak**), **This Week**, **Best Day** (beserta tanggalnya), dan **Average / day**.
   - **Activity Breakdown & Top GitHub Languages**: Rincian jumlah **Commits**, **Pull Requests**, **Issues**, **Repos Contributed**, serta grafik persentase bahasa pemrograman teratas dari repositori publik.
   - **Popular & Recent Repositories**: Grid hingga 4 repositori publik teratas lengkap dengan deskripsi, indikator warna bahasa, jumlah star, fork, dan link ke GitHub.
   - **GitHub Contribution Calendar**: Heatmap aktivitas 1 tahun terakhir menggunakan `react-github-calendar`.
2. **WakaTime Stats**:
   - Kartu rentang tanggal, rata-rata waktu coding harian, total coding minggu ini, diagram batang aktivitas harian (`Mon`–`Sun`), dan persentase bahasa yang digunakan.

### G. Halaman Pengalaman Kerja (`/experience` — `app/experience/page.tsx`)
- Menampilkan ringkasan **Work Experience** (Flyrank AI, Dinas Pendidikan Bukittinggi, Barasiah App) dengan key achievements dan badge teknologi.
- Bagian **Education** (Sarjana Rekayasa Perangkat Lunak, Universitas Negeri Padang).
- Bagian **Technical Skills** dalam 4 kartu putih modern (`Frontend`, `Backend`, `Database`, `Tools`) lengkap dengan ikon `.webp`.
- Bagian **CTA** di bawah untuk mengajak kolaborasi menuju `/contact`.

### H. Halaman Kontak (`/contact` — `app/contact/page.tsx`)
- **Social Media Cards**: 5 kartu gradien interaktif menuju **Gmail**, **Instagram**, **LinkedIn**, **TikTok** (custom SVG icon), dan **GitHub**.
- **Contact Form**: Formulir input Nama, Email, dan Pesan dengan state loading, pesan error, dan notifikasi sukses yang terhubung ke endpoint `POST /api/contact`.

### I. Halaman Loading Global (`app/loading.tsx`)
- Render skeleton layout otomatis dari Next.js App Router selama transisi perpindahan route.

---

## 5. Backend API Routes & Keamanan Lingkungan

### 1. `GET /api/github` (`app/api/github/route.ts`)
- Mengambil data user, repositori publik (hingga 100 repo non-fork), statistik kontribusi (commit, PR, issue, repo berkontribusi), dan kalender kontribusi tahunan melalui **GitHub GraphQL API** (`https://api.github.com/graphql`) dengan `GITHUB_TOKEN`.
- Menghitung metrik turunan di server (`computeCalendarStats` & `summarizeRepos`): kontribusi minggu ini, hari terbaik beserta tanggal, rata-rata harian, *current streak*, *longest streak*, total star/fork, dan top 5 bahasa pemrograman.
- **Resilience / Fallback**: Jika `GITHUB_TOKEN` tidak tersedia atau gagal, route otomatis mengambil data dari **GitHub Public REST API** dan `github-contributions-api.jogruber.de`.
- **Caching**: Menggunakan ISR `revalidate = 3600` (1 jam) dan header `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.

### 2. `POST /api/contact` (`app/api/contact/route.ts`)
- Memvalidasi field wajib (`name`, `email`, `message`) dan mengirim email via **Nodemailer** menggunakan konfigurasi SMTP dari environment variables.

### Variabel Environment (`.env.local`)
Aplikasi membutuhkan variabel berikut (nilai rahasia tidak dicantumkan):
- `GITHUB_TOKEN` — Token akses GitHub untuk query GraphQL API.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Kredensial server SMTP untuk Nodemailer.
- `CONTACT_TARGET_EMAIL` — Alamat email tujuan pesan formulir kontak.

---

## 6. Aset Media & Struktur Direktori

### Aset Gambar (`public/`)
Seluruh gambar foto dan ikon skill sudah berformat **WebP** untuk efisiensi ukuran file dan kecepatan muat:
- **Foto Profil**: `public/profile.webp` (`75,5 KB`)
- **Screenshot Proyek**:
  - `public/projects/barasiah-screenshot.webp` (`112,6 KB`)
  - `public/projects/icebot/cover.webp` (`11,5 KB`)
  - `public/projects/icebot/canvas_erd.webp`, `canvas_sql.webp`, `lecturer_analytics.webp`, `lecturer_review.webp` (`48–55 KB` per gambar)
- **Ikon Logo Skill (`public/skills/*.webp`, 20 aset `64×64` transparan)**:
  `android.webp`, `api.webp`, `dart.webp`, `database.webp`, `fastapi.webp`, `firebase.webp`, `flutter.webp`, `git.webp`, `github.webp`, `gitlab.webp`, `nextjs.webp`, `nodejs.webp`, `nosql.webp`, `orm.webp`, `postgresql.webp`, `react.webp`, `stripe.webp`, `supabase.webp`, `tailwindcss.webp`, `typescript.webp`.

### Struktur Direktori Utama
```text
my-portfolio/
├── app/
│   ├── api/
│   │   ├── contact/route.ts        # Endpoint kirim email (Nodemailer)
│   │   └── github/route.ts         # Endpoint GitHub GraphQL + public fallback
│   ├── components/
│   │   ├── layout/
│   │   │   ├── MainLayout.tsx      # Wrapper layout + MotionConfig
│   │   │   ├── Sidebar.tsx         # Desktop sidebar + mobile top bar & bottom navbar
│   │   │   └── index.ts
│   │   ├── sections/
│   │   │   ├── ContributionCalendar.tsx
│   │   │   └── GitHubCard.tsx
│   │   ├── ui/
│   │   │   ├── Skeleton.tsx
│   │   │   └── TypewriterHeading.tsx
│   │   └── ScrollReveal.tsx
│   ├── contexts/                   # LanguageContext, SidebarContext, ThemeContext
│   ├── hooks/
│   │   └── useGitHubContributions.ts
│   ├── lib/
│   │   ├── skillIcons.ts           # Pemetaan nama skill ke aset .webp
│   │   ├── translations.ts         # Kamus terjemahan lengkap EN & ID
│   │   └── types.ts                # Definisi tipe TypeScript
│   ├── about/page.tsx              # Redirect ke /#about
│   ├── achievements/page.tsx       # Halaman sertifikat & pencapaian
│   ├── contact/page.tsx            # Halaman sosial media & formulir kontak
│   ├── dashboard/page.tsx          # Halaman dasbor GitHub & WakaTime
│   ├── experience/page.tsx         # Halaman pengalaman kerja, pendidikan & skill
│   ├── projects/
│   │   ├── page.tsx                # Katalog proyek + pencarian & filter
│   │   ├── barasiah/page.tsx       # Studi kasus Barasiah
│   │   ├── chatapp/page.tsx        # Studi kasus ChatApp
│   │   ├── icebot/page.tsx         # Studi kasus IceBot
│   │   ├── petawaktu/page.tsx      # Studi kasus PetaWaktu
│   │   └── titipin/page.tsx        # Studi kasus Titipin
│   ├── globals.css                 # Konfigurasi Tailwind v4 & CSS variables
│   ├── layout.tsx                  # RootLayout, Metadata SEO & Font Geist
│   ├── loading.tsx                 # Skeleton loading global
│   └── page.tsx                    # Halaman utama terpadu (Hero, About & Career, Skills, Quick Stats)
├── public/
│   ├── profile.webp
│   ├── projects/                   # Screenshot proyek (.webp)
│   └── skills/                     # Ikon teknologi (.webp)
├── next.config.ts
├── package.json
└── laporan.md
```
