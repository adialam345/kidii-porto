import type { APIRoute } from 'astro';
import { getPortfolioServerData } from '@/lib/server-portfolio';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() || 'https://kidiepie.tech').replace(/\/$/, '');
  const { profile, projects, education, certificates } = await getPortfolioServerData();

  const lines: string[] = [
    `# ${profile.name} (kidiepie) — Portfolio`,
    '',
    `> ${profile.role2 || 'FULL-STACK'} ${profile.role3 || 'DEVELOPER & SOFTWARE ENGINEER'}`,
    '',
    profile.seoDescription?.trim() || profile.heroBio,
    '',
    '## Canonical URLs',
    `- Portfolio: ${baseUrl}/`,
    `- CV (PDF): ${profile.cvUrl?.startsWith('http') ? profile.cvUrl : `${baseUrl}${profile.cvUrl || '/CV_Adi_Alam_Sami_Aji_1.pdf'}`}`,
    `- GitHub: ${profile.githubUrl}`,
    `- Email: ${profile.email}`,
    ...(profile.whatsappUrl ? [`- WhatsApp: ${profile.whatsappUrl}`] : []),
    '',
    '## About',
    profile.aboutBio,
    '',
    '## Education',
    ...education.map(
      (edu) =>
        `- **${edu.institution}** — ${edu.degree} (${edu.period})${edu.location ? `, ${edu.location}` : ''}\n  ${edu.description}${edu.skills?.length ? `\n  Skills: ${edu.skills.join(', ')}` : ''}`
    ),
    '',
    '## Certifications & Licenses',
    ...certificates.map(
      (cert) =>
        `- **${cert.title}** — ${cert.issuer} (${cert.issueDate})${cert.skills?.length ? ` | Skills: ${cert.skills.join(', ')}` : ''}`
    ),
    '',
    '## Projects',
    ...projects
      .filter((proj) => proj.isActive !== false)
      .map(
        (proj) =>
          `- **${proj.title}**${proj.isFeatured ? ' [Featured]' : ''}\n  ${proj.description}${proj.tags?.length ? `\n  Tech Stack: ${proj.tags.join(', ')}` : ''}${proj.link ? `\n  Link: ${proj.link}` : ''}`
      ),
    '',
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

