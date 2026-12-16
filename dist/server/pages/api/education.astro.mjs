import { i as initDatabase, p as pool, a as invalidatePortfolioCache, b as getServerEducation } from '../../chunks/server-portfolio_BGdP1AgD.mjs';
export { renderers } from '../../renderers.mjs';

const GET = async () => {
  try {
    const education = await getServerEducation();
    return new Response(JSON.stringify(education), {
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
const POST = async ({ request }) => {
  try {
    await initDatabase();
    const body = await request.json();
    const { institution, degree, period, description, location, skills } = body;
    const skillsJson = JSON.stringify(skills || []);
    const [result] = await pool.query(
      "INSERT INTO education (institution, degree, period, description, location, skills) VALUES (?, ?, ?, ?, ?, ?)",
      [institution, degree, period, description || "", location || "", skillsJson]
    );
    invalidatePortfolioCache();
    return new Response(JSON.stringify({ success: true, id: result.insertId }), {
      status: 201,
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
    const { id, institution, degree, period, description, location, skills } = body;
    const skillsJson = JSON.stringify(skills || []);
    await pool.query(
      "UPDATE education SET institution = ?, degree = ?, period = ?, description = ?, location = ?, skills = ? WHERE id = ?",
      [institution, degree, period, description || "", location || "", skillsJson, id]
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
const DELETE = async ({ request }) => {
  try {
    await initDatabase();
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return new Response(JSON.stringify({ error: "Missing ID" }), { status: 400 });
    }
    await pool.query("DELETE FROM education WHERE id = ?", [id]);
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
  DELETE,
  GET,
  POST,
  PUT
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
