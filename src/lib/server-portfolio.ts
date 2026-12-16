import pool, { initDatabase } from './db';
import {
  initialProfileData,
  initialEducation,
  initialCertificates,
  type ProfileData,
  type ProjectItem,
  type EducationItem,
  type CertificateItem,
} from './portfolio-store';
import { projects as initialProjects } from '../components/global-project';

export interface ServerPortfolioData {
  profile: ProfileData;
  projects: ProjectItem[];
  education: EducationItem[];
  certificates: CertificateItem[];
}

const CACHE_TTL_MS = 15_000;
let cachedData: ServerPortfolioData | null = null;
let cacheTimestamp = 0;

export function invalidatePortfolioCache() {
  cachedData = null;
  cacheTimestamp = 0;
}

export async function getServerProfile(): Promise<ProfileData> {
  await initDatabase();
  const [rows]: any = await pool.query('SELECT * FROM profile WHERE id = 1');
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
    profileImage: r.profile_image || '/profile.webp',
    cvUrl: r.cv_url || initialProfileData.cvUrl,
    githubUrl: r.github_url || initialProfileData.githubUrl,
    linkedinUrl: r.linkedin_url || initialProfileData.linkedinUrl,
    instagramUrl: r.instagram_url || initialProfileData.instagramUrl,
    whatsappUrl: r.whatsapp_url || initialProfileData.whatsappUrl,
    email: r.email || initialProfileData.email,
    seoTitle: r.seo_title || '',
    seoDescription: r.seo_description || '',
    seoKeywords: r.seo_keywords ?? initialProfileData.seoKeywords,
  };
}

export async function getServerProjects(): Promise<ProjectItem[]> {
  await initDatabase();
  const [rows]: any = await pool.query('SELECT * FROM projects ORDER BY display_order ASC, id DESC');

  return rows.map((r: any) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    tags: typeof r.tags === 'string' ? JSON.parse(r.tags) : (r.tags || []),
    image: r.image || '/ponpes.webp',
    link: r.link || '',
    isFeatured: Boolean(r.is_featured),
    isActive: r.is_active === undefined || r.is_active === null ? true : Boolean(r.is_active),
    displayOrder: r.display_order ?? 0,
  }));
}

export async function getServerEducation(): Promise<EducationItem[]> {
  await initDatabase();
  const [rows]: any = await pool.query('SELECT * FROM education ORDER BY id ASC');

  return rows.map((r: any) => ({
    id: r.id,
    institution: r.institution,
    degree: r.degree,
    period: r.period,
    description: r.description,
    location: r.location,
    skills: typeof r.skills === 'string' ? JSON.parse(r.skills) : (r.skills || []),
  }));
}

export async function getServerCertificates(): Promise<CertificateItem[]> {
  await initDatabase();
  const [rows]: any = await pool.query('SELECT * FROM certificates ORDER BY id ASC');

  return rows.map((r: any) => ({
    id: r.id,
    title: r.title,
    issuer: r.issuer,
    issueDate: r.issue_date,
    credentialUrl: r.credential_url,
    pdfUrl: r.pdf_url,
    image: r.image,
    skills: typeof r.skills === 'string' ? JSON.parse(r.skills) : (r.skills || []),
  }));
}

/**
 * Fetch all portfolio data once on the server in parallel with short-lived caching.
 * Falls back gracefully to static defaults if the database is unreachable.
 */
export async function getPortfolioServerData(): Promise<ServerPortfolioData> {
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
      getServerCertificates(),
    ]);

    cachedData = { profile, projects, education, certificates };
    cacheTimestamp = now;
    return cachedData;
  } catch (err) {
    console.warn('Falling back to default portfolio data on SSR:', err);
    return {
      profile: initialProfileData,
      projects: initialProjects,
      education: initialEducation,
      certificates: initialCertificates,
    };
  }
}
