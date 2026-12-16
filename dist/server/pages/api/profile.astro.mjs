import { c as getServerProfile, i as initDatabase, p as pool, a as invalidatePortfolioCache } from '../../chunks/server-portfolio_BGdP1AgD.mjs';
export { renderers } from '../../renderers.mjs';

const GET = async () => {
  try {
    const profile = await getServerProfile();
    return new Response(JSON.stringify(profile), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
const PUT = async ({ request }) => {
  try {
    await initDatabase();
    const body = await request.json();
    const {
      name,
      role1,
      role2,
      role3,
      heroBio,
      aboutHeadline1,
      aboutHeadline2,
      aboutBio,
      profileImage,
      cvUrl,
      githubUrl,
      linkedinUrl,
      instagramUrl,
      whatsappUrl,
      email
    } = body;
    await pool.query(
      `UPDATE profile SET 
        name = ?, role1 = ?, role2 = ?, role3 = ?, hero_bio = ?,
        about_headline1 = ?, about_headline2 = ?, about_bio = ?,
        profile_image = ?, cv_url = ?, github_url = ?, linkedin_url = ?,
        instagram_url = ?, whatsapp_url = ?, email = ?
       WHERE id = 1`,
      [
        name || "Adi Alam Sami Aji",
        role1,
        role2,
        role3,
        heroBio,
        aboutHeadline1,
        aboutHeadline2,
        aboutBio,
        profileImage,
        cvUrl,
        githubUrl,
        linkedinUrl,
        instagramUrl,
        whatsappUrl || "https://wa.me/6287823872633",
        email
      ]
    );
    invalidatePortfolioCache();
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET,
  PUT
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
