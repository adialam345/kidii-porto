import type { APIRoute } from 'astro';
import pool, { initDatabase } from '@/lib/db';
import { getServerProjects, invalidatePortfolioCache } from '@/lib/server-portfolio';

export const ALL: APIRoute = async () => {
  return new Response('Method Not Allowed', { status: 405 });
};

export const GET: APIRoute = async () => {
  try {
    const projects = await getServerProjects();

    return new Response(JSON.stringify(projects), {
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

export const POST: APIRoute = async ({ request }) => {
  try {
    await initDatabase();
    const body = await request.json();
    const { title, description, tags, image, link, isFeatured, isActive, displayOrder } = body;

    const tagsJson = JSON.stringify(tags || []);
    const isFeaturedVal = isFeatured ? 1 : 0;
    const isActiveVal = isActive === false ? 0 : 1;

    if (isFeatured) {
      await pool.query('UPDATE projects SET is_featured = 0');
    }

    const [result]: any = await pool.query(
      'INSERT INTO projects (title, description, tags, image, link, is_featured, is_active, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, tagsJson, image || '/ponpes.webp', link || '', isFeaturedVal, isActiveVal, displayOrder ?? 0]
    );
    invalidatePortfolioCache();

    return new Response(JSON.stringify({ success: true, id: result.insertId }), {
      status: 201,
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

    if (body.reorder && Array.isArray(body.orders)) {
      for (const item of body.orders) {
        await pool.query('UPDATE projects SET display_order = ? WHERE id = ?', [item.displayOrder, item.id]);
      }
      invalidatePortfolioCache();
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { id, title, description, tags, image, link, isFeatured, isActive, toggleFeaturedOnly, toggleActiveOnly, displayOrder } = body;

    if (toggleFeaturedOnly) {
      await pool.query('UPDATE projects SET is_featured = 0');
      await pool.query('UPDATE projects SET is_featured = 1 WHERE id = ?', [id]);
      invalidatePortfolioCache();
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (toggleActiveOnly) {
      const isActiveVal = isActive === false ? 0 : 1;
      await pool.query('UPDATE projects SET is_active = ? WHERE id = ?', [isActiveVal, id]);
      invalidatePortfolioCache();
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (isFeatured) {
      await pool.query('UPDATE projects SET is_featured = 0');
    }

    const tagsJson = JSON.stringify(tags || []);
    const isFeaturedVal = isFeatured ? 1 : 0;
    const isActiveVal = isActive === false ? 0 : 1;

    await pool.query(
      'UPDATE projects SET title = ?, description = ?, tags = ?, image = ?, link = ?, is_featured = ?, is_active = ? WHERE id = ?',
      [title, description, tagsJson, image, link, isFeaturedVal, isActiveVal, id]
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

export const DELETE: APIRoute = async ({ request }) => {
  try {
    await initDatabase();
    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return new Response(JSON.stringify({ error: 'Missing ID' }), { status: 400 });
    }

    await pool.query('DELETE FROM projects WHERE id = ?', [id]);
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
