import type { APIRoute } from 'astro';
import pool, { initDatabase } from '@/lib/db';
import { getServerProfile, invalidatePortfolioCache } from '@/lib/server-portfolio';

export const GET: APIRoute = async () => {
  try {
    const profile = await getServerProfile();

    return new Response(JSON.stringify(profile), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    await initDatabase();
    const body = await request.json();
    const {
      name, role1, role2, role3, heroBio,
      aboutHeadline1, aboutHeadline2, aboutBio,
      profileImage, cvUrl, githubUrl, linkedinUrl, instagramUrl, whatsappUrl, email,
      seoTitle, seoDescription, seoKeywords
    } = body;

    await pool.query(
      `UPDATE profile SET 
        name = ?, role1 = ?, role2 = ?, role3 = ?, hero_bio = ?,
        about_headline1 = ?, about_headline2 = ?, about_bio = ?,
        profile_image = ?, cv_url = ?, github_url = ?, linkedin_url = ?,
        instagram_url = ?, whatsapp_url = ?, email = ?,
        seo_title = ?, seo_description = ?, seo_keywords = ?
       WHERE id = 1`,
      [
        name || 'Adi Alam Sami Aji',
        role1, role2, role3, heroBio,
        aboutHeadline1, aboutHeadline2, aboutBio,
        profileImage, cvUrl, githubUrl, linkedinUrl, instagramUrl, whatsappUrl || 'https://wa.me/6287823872633', email,
        seoTitle || '', seoDescription || '', seoKeywords || ''
      ]
    );

    invalidatePortfolioCache();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
