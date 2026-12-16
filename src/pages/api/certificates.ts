import type { APIRoute } from 'astro';
import pool, { initDatabase } from '@/lib/db';
import { getServerCertificates, invalidatePortfolioCache } from '@/lib/server-portfolio';

export const GET: APIRoute = async () => {
  try {
    const certificates = await getServerCertificates();

    return new Response(JSON.stringify(certificates), {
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
    const { title, issuer, issueDate, credentialUrl, pdfUrl, image, skills } = body;

    const skillsJson = JSON.stringify(skills || []);

    const [result]: any = await pool.query(
      'INSERT INTO certificates (title, issuer, issue_date, credential_url, pdf_url, image, skills) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, issuer, issueDate, credentialUrl || '', pdfUrl || '', image || '', skillsJson]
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
    const { id, title, issuer, issueDate, credentialUrl, pdfUrl, image, skills } = body;

    const skillsJson = JSON.stringify(skills || []);

    await pool.query(
      'UPDATE certificates SET title = ?, issuer = ?, issue_date = ?, credential_url = ?, pdf_url = ?, image = ?, skills = ? WHERE id = ?',
      [title, issuer, issueDate, credentialUrl || '', pdfUrl || '', image || '', skillsJson, id]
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

    await pool.query('DELETE FROM certificates WHERE id = ?', [id]);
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
