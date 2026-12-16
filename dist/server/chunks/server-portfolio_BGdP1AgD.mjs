import mysql from 'mysql2/promise';
import { useState, useEffect } from 'react';

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "portofolio",
  password: process.env.DB_PASSWORD || "abcd5678",
  database: process.env.DB_NAME || "portofolio",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
let initialized = false;
async function initDatabase() {
  if (initialized) return;
  try {
    const connection = await pool.getConnection();
    await connection.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        tags JSON,
        image VARCHAR(512) NOT NULL,
        link VARCHAR(512),
        is_featured TINYINT(1) DEFAULT 0,
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    try {
      await connection.query(`ALTER TABLE projects ADD COLUMN display_order INT DEFAULT 0`);
    } catch (e) {
    }
    await connection.query(`
      CREATE TABLE IF NOT EXISTS profile (
        id INT PRIMARY KEY DEFAULT 1,
        name VARCHAR(255),
        role1 VARCHAR(255),
        role2 VARCHAR(255),
        role3 VARCHAR(255),
        hero_bio TEXT,
        about_headline1 VARCHAR(255),
        about_headline2 VARCHAR(255),
        about_bio TEXT,
        profile_image VARCHAR(512),
        cv_url VARCHAR(512),
        github_url VARCHAR(512),
        linkedin_url VARCHAR(512),
        instagram_url VARCHAR(512),
        whatsapp_url VARCHAR(512),
        email VARCHAR(255)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    try {
      await connection.query(`ALTER TABLE profile ADD COLUMN whatsapp_url VARCHAR(512) DEFAULT 'https://wa.me/6287823872633';`);
    } catch (e) {
    }
    const [profileRows] = await connection.query("SELECT COUNT(*) as count FROM profile");
    if (profileRows[0]?.count === 0) {
      await connection.query(`
        INSERT INTO profile (
          id, name, role1, role2, role3, hero_bio, 
          about_headline1, about_headline2, about_bio, 
          profile_image, cv_url, github_url, linkedin_url, instagram_url, whatsapp_url, email
        ) VALUES (
          1,
          'Adi Alam Sami Aji',
          'Teknik Informatika Graduate',
          'FULL-STACK DEVELOPER',
          '& SOFTWARE ENGINEER',
          'Saya adalah lulusan Teknik Informatika Politeknik Negeri Madiun yang berfokus menjadi Full-Stack Developer dan Software Engineer, dengan keahlian dalam pengembangan web/mobile, jaringan MikroTik, serta cybersecurity.',
          'where',
          'EXPERIENCE BUILDS CHARACTER',
          'Saya adalah lulusan D3 Teknik Informatika Politeknik Negeri Madiun (2023–2026) dengan fondasi yang kuat dalam pengembangan aplikasi web & mobile (frontend dan backend), jaringan komputer, serta keamanan siber. Berpengalaman kerja sebagai IT & Network Engineer Intern di Amins Project Teknologi Indonesia dan Technical Support Intern di Notepro Teknikatama, mencakup konfigurasi router MikroTik, penataan infrastruktur jaringan, pengawasan sistem CCTV, serta pengembangan aplikasi web modern menggunakan Laravel, Node.js, Next.js, Python, Tailwind CSS, Firebase, dan Kotlin. Didukung oleh sertifikasi BNSP sebagai Junior Web Developer dan Junior Cyber Security, saya berkomitmen untuk menciptakan solusi perangkat lunak yang aman, responsif, dan inovatif.',
          '/profile.webp',
          '/CV_Adi_Alam_Sami_Aji_1.pdf',
          'https://github.com/adialam345',
          'https://www.linkedin.com/in/adi-alam-sami-aji-a62234334/',
          'https://www.instagram.com/kidiepie_/',
          'https://wa.me/6287823872633',
          'adialam347@gmail.com'
        );
      `);
    }
    const [projectRows] = await connection.query("SELECT COUNT(*) as count FROM projects");
    if (projectRows[0]?.count === 0) {
      const initialProjects = [
        {
          title: "PONPES MIFTAHUL HUDA | WEBSITE",
          description: "Sebuah sistem informasi berbasis web menggunakan Laravel untuk manajemen lembaga pendidikan. Fitur utama meliputi autentikasi berbasis peran, manajemen konten dinamis, pendaftaran siswa online, antarmuka responsif, dan arsitektur database yang efisien.",
          tags: JSON.stringify(["Laravel", "PHP", "MySQL", "Tailwind CSS", "JavaScript"]),
          image: "/ponpes.png",
          link: "https://miftahulhudadoho.or.id/",
          is_featured: 1
        },
        {
          title: "Absensi NotePro App",
          description: "Aplikasi manajemen absensi dan catatan kehadiran berbasis mobile/web yang memfasilitasi pencatatan kehadiran karyawan dan pembuatan laporan absensi secara real-time.",
          tags: JSON.stringify(["React", "TypeScript", "Tailwind CSS", "Node.js"]),
          image: "/ponpes.png",
          link: "https://github.com/adialam345",
          is_featured: 0
        },
        {
          title: "Manajemen Laundry System",
          description: "Sistem informasi pengelolaan bisnis laundry dengan fitur pelacakan pesanan, cetak struk/invoice otomatis, manajemen pelanggan, dan laporan keuangan harian.",
          tags: JSON.stringify(["Laravel", "Bootstrap", "MySQL", "PHP"]),
          image: "/ponpes.png",
          link: "https://github.com/adialam345",
          is_featured: 0
        }
      ];
      for (const p of initialProjects) {
        await connection.query(
          `INSERT INTO projects (title, description, tags, image, link, is_featured) VALUES (?, ?, ?, ?, ?, ?)`,
          [p.title, p.description, p.tags, p.image, p.link, p.is_featured]
        );
      }
    }
    await connection.query(`
      CREATE TABLE IF NOT EXISTS education (
        id INT AUTO_INCREMENT PRIMARY KEY,
        institution VARCHAR(255) NOT NULL,
        degree VARCHAR(255) NOT NULL,
        period VARCHAR(100) NOT NULL,
        description TEXT,
        location VARCHAR(255),
        skills JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    const [eduRows] = await connection.query("SELECT COUNT(*) as count FROM education");
    if (eduRows[0]?.count === 0) {
      await connection.query(
        `INSERT INTO education (institution, degree, period, description, location, skills) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          "Politeknik Negeri Madiun",
          "D3 Teknik Informatika (Information Technology)",
          "2023 - 2026",
          "Fokus pada Software Engineering, Full-Stack Web Development (Laravel & React), Mobile App Development (Kotlin), Internet of Things (IoT), serta Computer Networking & Cybersecurity.",
          "Madiun, Jawa Timur",
          JSON.stringify(["Laravel", "React", "Kotlin", "Python", "IoT", "Cybersecurity", "MySQL", "Node.js"])
        ]
      );
    }
    await connection.query(`
      CREATE TABLE IF NOT EXISTS certificates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        issuer VARCHAR(255) NOT NULL,
        issue_date VARCHAR(100) NOT NULL,
        credential_url VARCHAR(512),
        pdf_url VARCHAR(512),
        image VARCHAR(512),
        skills JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    const [certRows] = await connection.query("SELECT COUNT(*) as count FROM certificates");
    if (certRows[0]?.count === 0) {
      const initialCerts = [
        {
          title: "Junior Web Developer",
          issuer: "Sertifikasi Kompetensi / BNSP",
          issueDate: "2024",
          skills: JSON.stringify(["Laravel", "React", "Node.js", "MySQL", "PHP", "Software Engineering"]),
          credentialUrl: "/junior-web-developer.pdf",
          pdfUrl: "/junior-web-developer.pdf",
          image: "/junior-web-developer.png"
        },
        {
          title: "Junior Cyber Security",
          issuer: "Sertifikasi Kompetensi / BNSP",
          issueDate: "2024",
          skills: JSON.stringify(["Networking", "Cyber Security", "Penetration Testing", "Security Audit"]),
          credentialUrl: "/junior-cyber-security.pdf",
          pdfUrl: "/junior-cyber-security.pdf",
          image: "/junior-cyber-security.png"
        },
        {
          title: "IoT & Mobile Application Development with Kotlin",
          issuer: "Politeknik Negeri Madiun",
          issueDate: "2023",
          skills: JSON.stringify(["Kotlin", "Firebase", "IoT Sensors", "Material Design"]),
          credentialUrl: "https://github.com/adialam345",
          pdfUrl: "",
          image: ""
        },
        {
          title: "MikroTik Certified Network Associate (MTCNA)",
          issuer: "MikroTik Academy / PNM",
          issueDate: "2023",
          skills: JSON.stringify(["MikroTik RouterOS", "Routing", "Subnetting", "Bandwidth Management", "Firewall"]),
          credentialUrl: "https://github.com/adialam345",
          pdfUrl: "",
          image: ""
        },
        {
          title: "IT & Network Technical Support Specialist",
          issuer: "Notepro Teknikatama",
          issueDate: "2023",
          skills: JSON.stringify(["Network Infrastructure", "CCTV Surveillance", "Troubleshooting", "Hardware Maintenance"]),
          credentialUrl: "https://github.com/adialam345",
          pdfUrl: "",
          image: ""
        }
      ];
      for (const c of initialCerts) {
        await connection.query(
          `INSERT INTO certificates (title, issuer, issue_date, credential_url, pdf_url, image, skills) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [c.title, c.issuer, c.issueDate, c.credentialUrl, c.pdfUrl, c.image, c.skills]
        );
      }
    }
    try {
      await connection.query(`UPDATE certificates SET image = REPLACE(image, '.png', '.webp') WHERE image LIKE '%.png'`);
      await connection.query(`UPDATE certificates SET image = REPLACE(image, '.jpg', '.webp') WHERE image LIKE '%.jpg'`);
      await connection.query(`UPDATE projects SET image = REPLACE(image, '.png', '.webp') WHERE image LIKE '%.png'`);
      await connection.query(`UPDATE projects SET image = REPLACE(image, '.jpg', '.webp') WHERE image LIKE '%.jpg'`);
      await connection.query(`UPDATE profile SET profile_image = REPLACE(profile_image, '.jpg', '.webp') WHERE profile_image LIKE '%.jpg'`);
      await connection.query(`UPDATE profile SET hero_bio = REPLACE(hero_bio, 'Saya adalah mahasiswa', 'Saya adalah lulusan') WHERE hero_bio LIKE '%Saya adalah mahasiswa%'`);
      await connection.query(`UPDATE profile SET about_bio = REPLACE(about_bio, 'Saya adalah mahasiswa D3 Teknik Informatika di Politeknik Negeri Madiun', 'Saya adalah lulusan D3 Teknik Informatika Politeknik Negeri Madiun') WHERE about_bio LIKE '%Saya adalah mahasiswa D3 Teknik Informatika di Politeknik Negeri Madiun%'`);
      await connection.query(`UPDATE profile SET about_bio = REPLACE(about_bio, 'Saya adalah mahasiswa', 'Saya adalah lulusan') WHERE about_bio LIKE '%Saya adalah mahasiswa%'`);
      await connection.query(`UPDATE profile SET role1 = 'Teknik Informatika Graduate' WHERE role1 = 'Teknik Informatika Student'`);
      await connection.query(`UPDATE education SET period = '2023 - 2026' WHERE institution = 'Politeknik Negeri Madiun' AND period = '2022 - Sekarang'`);
    } catch (e) {
      console.log("WebP auto-migration query executed");
    }
    connection.release();
    initialized = true;
  } catch (err) {
    console.error("❌ Failed to initialize MySQL Database:", err);
  }
}

const projects = [
  {
    id: 1,
    title: "PONPES MIFTAHUL HUDA | WEBSITE",
    description: "Pondok Pesantren Miftahul Huda: Sebuah sistem informasi berbasis web menggunakan Laravel untuk manajemen lembaga pendidikan. Fitur utama meliputi autentikasi berbasis peran, manajemen konten dinamis, pendaftaran siswa online, antarmuka responsif, dan arsitektur database yang efisien.",
    tags: ["Laravel", "Tailwind CSS"],
    image: "/ponpes.webp",
    link: "https://github.com/adialam345/ponpes_miftahulhuda"
  },
  {
    id: 2,
    title: "SISTOK GUDANG | MOBILE",
    description: "Sisitok Gudang: Adalah aplikasi Android untuk memantau dan mengelola inventaris gudang secara real-time. Fitur utama mencakup pencatatan barang masuk/keluar, manajemen pemasok, autentikasi pengguna, dan sinkronisasi data melalui API dengan arsitektur MVVM dan basis data lokal.",
    tags: ["Kotlin"],
    image: "/apkgudang.webp",
    link: "https://github.com/adialam345/sistok_gudang"
  },
  {
    id: 3,
    title: "MONITORING SENSOR | MOBILE",
    description: "Monitoring Sensor: Sebuah aplikasi Android untuk memantau data sensor secara real-time menggunakan teknologi Internet of Things (IoT) dan Firebase Realtime Database. Fitur utama meliputi integrasi layanan Google dan antarmuka modern berbasis Material Design untuk tampilan yang intuitif dan responsif.",
    tags: ["Kotlin", "Firebase", "IOT"],
    image: "/sensoriot.webp",
    link: "https://github.com/adialam345/aplikasi-monitoring-sensor-IOT"
  },
  {
    id: 4,
    title: "IOT SMART LAMP | WEBSITE",
    description: "IoT Smart Lamp Monitoring & Control: Sebuah sistem IoT berbasis web untuk memantau dan mengontrol lampu secara real-time menggunakan Firebase Realtime Database. Fitur utama meliputi pemantauan status perangkat, mode otomatis dan manual, deteksi gerakan dengan sensor PIR, serta antarmuka web responsif untuk kendali lampu.",
    tags: ["IOT", "Firebase"],
    image: "/iotlampu.webp",
    link: "https://github.com/adialam345/iot-lampu"
  },
  {
    id: 5,
    title: "ABSENSI PROJECT | WEBSITE",
    description: "Sistem Absensi Digital: Sebuah aplikasi web untuk manajemen absensi karyawan dengan fitur canggih seperti deteksi lokasi dengan radius, foto selfie untuk verifikasi kehadiran, dan dashboard real-time. Dibangun menggunakan Laravel dan Tailwind CSS dengan fitur keamanan tinggi dan antarmuka yang user-friendly.",
    tags: ["Laravel", "Tailwind CSS", "GPS", "Camera API"],
    image: "/absensi.webp",
    link: "https://github.com/adialam345/absensi-notepro"
  },
  {
    id: 6,
    title: "LAUNDRY SYSTEM | WEBSITE",
    description: "Sistem Manajemen Laundry: Sebuah aplikasi web untuk pengelolaan transaksi laundry, manajemen pelanggan, pelacakan status cucian (proses, cuci, setrika, selesai), cetak nota/struk, dan laporan keuangan. Dibangun menggunakan Laravel dan Tailwind CSS dengan antarmuka yang responsif dan efisien.",
    tags: ["Laravel", "Tailwind CSS"],
    image: "/laundry.webp",
    link: "https://github.com/adialam345/laundry"
  }
];

const initialProfileData = {
  name: "Adi Alam Sami Aji",
  role1: "I'm a",
  role2: "FULL-STACK",
  role3: "DEVELOPER & SOFTWARE ENGINEER",
  heroBio: "Saya adalah lulusan Teknik Informatika Politeknik Negeri Madiun yang berfokus menjadi Full-Stack Developer dan Software Engineer, dengan keahlian dalam pengembangan web/mobile, jaringan MikroTik, serta cybersecurity.",
  aboutHeadline1: "where",
  aboutHeadline2: "EXPERIENCE BUILDS CHARACTER",
  aboutBio: "Saya adalah lulusan D3 Teknik Informatika Politeknik Negeri Madiun (2023–2026) dengan fondasi yang kuat dalam pengembangan aplikasi web & mobile (frontend dan backend), jaringan komputer, serta keamanan siber. Berpengalaman kerja sebagai IT & Network Engineer Intern di Amins Project Teknologi Indonesia dan Technical Support Intern di Notepro Teknikatama, mencakup konfigurasi router MikroTik, penataan infrastruktur jaringan, pengawasan sistem CCTV, serta pengembangan aplikasi web modern menggunakan Laravel, Node.js, Next.js, Python, Tailwind CSS, Firebase, dan Kotlin. Didukung oleh sertifikasi BNSP sebagai Junior Web Developer dan Junior Cyber Security, saya berkomitmen untuk menciptakan solusi perangkat lunak yang aman, responsif, dan inovatif.",
  profileImage: "/profile.webp",
  cvUrl: "/CV_Adi_Alam_Sami_Aji_1.pdf",
  githubUrl: "https://github.com/adialam345",
  linkedinUrl: "https://www.linkedin.com/in/adi-alam-sami-aji-a62234334/",
  instagramUrl: "https://www.instagram.com/kidiepie_/",
  whatsappUrl: "https://wa.me/6287823872633",
  email: "adialam347@gmail.com"
};
const initialEducation = [
  {
    id: 1,
    institution: "Politeknik Negeri Madiun",
    degree: "D3 Teknik Informatika (Information Technology)",
    period: "2023 - 2026",
    description: "Fokus pada Software Engineering, Full-Stack Web Development (Laravel & React), Mobile App Development (Kotlin), Internet of Things (IoT), serta Computer Networking & Cybersecurity.",
    location: "Madiun, Jawa Timur",
    skills: ["Laravel", "React", "Kotlin", "Python", "IoT", "Cybersecurity", "MySQL", "Node.js"]
  }
];
const initialCertificates = [
  {
    id: 1,
    title: "Junior Web Developer",
    issuer: "Sertifikasi Kompetensi / BNSP",
    issueDate: "2024",
    skills: ["Laravel", "React", "Node.js", "MySQL", "PHP", "Software Engineering"],
    credentialUrl: "/junior-web-developer.pdf",
    pdfUrl: "/junior-web-developer.pdf",
    image: "/junior-web-developer.webp"
  },
  {
    id: 2,
    title: "Junior Cyber Security",
    issuer: "Sertifikasi Kompetensi / BNSP",
    issueDate: "2024",
    skills: ["Networking", "Cyber Security", "Penetration Testing", "Security Audit"],
    credentialUrl: "/junior-cyber-security.pdf",
    pdfUrl: "/junior-cyber-security.pdf",
    image: "/junior-cyber-security.webp"
  },
  {
    id: 3,
    title: "IoT & Mobile Application Development with Kotlin",
    issuer: "Politeknik Negeri Madiun",
    issueDate: "2023",
    skills: ["Kotlin", "Firebase", "IoT Sensors", "Material Design"],
    credentialUrl: "https://github.com/adialam345"
  },
  {
    id: 4,
    title: "MikroTik Certified Network Associate (MTCNA)",
    issuer: "MikroTik Academy / PNM",
    issueDate: "2023",
    skills: ["MikroTik RouterOS", "Routing", "Subnetting", "Bandwidth Management", "Firewall"],
    credentialUrl: "https://github.com/adialam345"
  },
  {
    id: 5,
    title: "IT & Network Technical Support Specialist",
    issuer: "Notepro Teknikatama",
    issueDate: "2023",
    skills: ["Network Infrastructure", "CCTV Surveillance", "Troubleshooting", "Hardware Maintenance"],
    credentialUrl: "https://github.com/adialam345"
  }
];
const PROJECTS_KEY = "portfolio_projects_data_v1";
const PROFILE_KEY = "portfolio_profile_data_v1";
const EDUCATION_KEY = "portfolio_education_data_v1";
const CERTIFICATES_KEY = "portfolio_certificates_data_v1";
function getStoredProjects() {
  if (typeof window === "undefined") return projects;
  try {
    const data = localStorage.getItem(PROJECTS_KEY);
    return data ? JSON.parse(data) : projects;
  } catch (e) {
    return projects;
  }
}
async function fetchProjectsFromApi() {
  try {
    const res = await fetch("/api/projects");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (err) {
    console.warn("Using local cache/defaults for projects:", err);
  }
  return getStoredProjects();
}
function getStoredProfile() {
  if (typeof window === "undefined") return initialProfileData;
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : initialProfileData;
  } catch (e) {
    return initialProfileData;
  }
}
async function fetchProfileFromApi() {
  try {
    const res = await fetch("/api/profile");
    if (res.ok) {
      const data = await res.json();
      if (data && data.role2) {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (err) {
    console.warn("Using local cache/defaults for profile:", err);
  }
  return getStoredProfile();
}
function getStoredEducation() {
  if (typeof window === "undefined") return initialEducation;
  try {
    const data = localStorage.getItem(EDUCATION_KEY);
    return data ? JSON.parse(data) : initialEducation;
  } catch (e) {
    return initialEducation;
  }
}
async function fetchEducationFromApi() {
  try {
    const res = await fetch("/api/education");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem(EDUCATION_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (err) {
    console.warn("Using local cache/defaults for education:", err);
  }
  return getStoredEducation();
}
function getStoredCertificates() {
  if (typeof window === "undefined") return initialCertificates;
  try {
    const data = localStorage.getItem(CERTIFICATES_KEY);
    if (!data) return initialCertificates;
    const parsed = JSON.parse(data);
    const merged = [...parsed];
    for (const init of initialCertificates) {
      if (!merged.some((m) => m.id === init.id || m.title.toLowerCase() === init.title.toLowerCase())) {
        merged.push(init);
      }
    }
    return merged.map((item) => {
      const match = initialCertificates.find((init) => init.id === item.id || init.title.toLowerCase() === item.title.toLowerCase());
      return {
        ...item,
        pdfUrl: item.pdfUrl || match?.pdfUrl,
        image: item.image || match?.image,
        credentialUrl: item.credentialUrl || match?.credentialUrl
      };
    });
  } catch (e) {
    return initialCertificates;
  }
}
async function fetchCertificatesFromApi() {
  try {
    const res = await fetch("/api/certificates");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem(CERTIFICATES_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (err) {
    console.warn("Using local cache/defaults for certificates:", err);
  }
  return getStoredCertificates();
}
function usePortfolioData(initialData) {
  const hasInitialData = Boolean(initialData);
  const [projectsList, setProjectsList] = useState(initialData?.projectsList ?? projects);
  const [profile, setProfile] = useState(initialData?.profile ?? initialProfileData);
  const [educationList, setEducationList] = useState(initialData?.educationList ?? initialEducation);
  const [certificatesList, setCertificatesList] = useState(initialData?.certificatesList ?? initialCertificates);
  const refreshData = async () => {
    if (!hasInitialData) {
      setProjectsList(getStoredProjects());
      setProfile(getStoredProfile());
      setEducationList(getStoredEducation());
      setCertificatesList(getStoredCertificates());
    }
    const [freshProjects, freshProfile, freshEdu, freshCert] = await Promise.all([
      fetchProjectsFromApi(),
      fetchProfileFromApi(),
      fetchEducationFromApi(),
      fetchCertificatesFromApi()
    ]);
    setProjectsList(freshProjects);
    setProfile(freshProfile);
    setEducationList(freshEdu);
    setCertificatesList(freshCert);
  };
  useEffect(() => {
    if (!hasInitialData) {
      refreshData();
    }
    const handleUpdate = () => refreshData();
    window.addEventListener("portfolio-data-updated", handleUpdate);
    return () => window.removeEventListener("portfolio-data-updated", handleUpdate);
  }, [hasInitialData]);
  return { projectsList, profile, educationList, certificatesList, refreshData };
}

const CACHE_TTL_MS = 15e3;
let cachedData = null;
let cacheTimestamp = 0;
function invalidatePortfolioCache() {
  cachedData = null;
  cacheTimestamp = 0;
}
async function getServerProfile() {
  await initDatabase();
  const [rows] = await pool.query("SELECT * FROM profile WHERE id = 1");
  const r = rows[0];
  if (!r) return initialProfileData;
  return {
    name: r.name || initialProfileData.name,
    role1: r.role1 || initialProfileData.role1,
    role2: r.role2 || initialProfileData.role2,
    role3: r.role3 || initialProfileData.role3,
    heroBio: r.hero_bio || initialProfileData.heroBio,
    aboutHeadline1: r.about_headline1 || initialProfileData.aboutHeadline1,
    aboutHeadline2: r.about_headline2 || initialProfileData.aboutHeadline2,
    aboutBio: r.about_bio || initialProfileData.aboutBio,
    profileImage: r.profile_image || "/profile.webp",
    cvUrl: r.cv_url || initialProfileData.cvUrl,
    githubUrl: r.github_url || initialProfileData.githubUrl,
    linkedinUrl: r.linkedin_url || initialProfileData.linkedinUrl,
    instagramUrl: r.instagram_url || initialProfileData.instagramUrl,
    whatsappUrl: r.whatsapp_url || initialProfileData.whatsappUrl,
    email: r.email || initialProfileData.email
  };
}
async function getServerProjects() {
  await initDatabase();
  const [rows] = await pool.query("SELECT * FROM projects ORDER BY display_order ASC, id DESC");
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    tags: typeof r.tags === "string" ? JSON.parse(r.tags) : r.tags || [],
    image: r.image || "/ponpes.webp",
    link: r.link || "",
    isFeatured: Boolean(r.is_featured),
    displayOrder: r.display_order ?? 0
  }));
}
async function getServerEducation() {
  await initDatabase();
  const [rows] = await pool.query("SELECT * FROM education ORDER BY id ASC");
  return rows.map((r) => ({
    id: r.id,
    institution: r.institution,
    degree: r.degree,
    period: r.period,
    description: r.description,
    location: r.location,
    skills: typeof r.skills === "string" ? JSON.parse(r.skills) : r.skills || []
  }));
}
async function getServerCertificates() {
  await initDatabase();
  const [rows] = await pool.query("SELECT * FROM certificates ORDER BY id ASC");
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    issuer: r.issuer,
    issueDate: r.issue_date,
    credentialUrl: r.credential_url,
    pdfUrl: r.pdf_url,
    image: r.image,
    skills: typeof r.skills === "string" ? JSON.parse(r.skills) : r.skills || []
  }));
}
async function getPortfolioServerData() {
  const now = Date.now();
  if (cachedData && now - cacheTimestamp < CACHE_TTL_MS) {
    return cachedData;
  }
  try {
    await initDatabase();
    const [profile, projects, education, certificates] = await Promise.all([
      getServerProfile(),
      getServerProjects(),
      getServerEducation(),
      getServerCertificates()
    ]);
    cachedData = { profile, projects, education, certificates };
    cacheTimestamp = now;
    return cachedData;
  } catch (err) {
    console.warn("Falling back to default portfolio data on SSR:", err);
    return {
      profile: initialProfileData,
      projects: projects,
      education: initialEducation,
      certificates: initialCertificates
    };
  }
}

export { invalidatePortfolioCache as a, getServerEducation as b, getServerProfile as c, getServerProjects as d, getPortfolioServerData as e, getServerCertificates as g, initDatabase as i, pool as p, usePortfolioData as u };
