import crypto from 'node:crypto';
import {
  createAdminBearerToken,
  getClaimedAdminHash,
  hashPasswordScrypt,
  isDatabaseConfigured,
  saveClaimedAdminHash,
  verifyPasswordScrypt,
} from './_db';

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function timingSafePasswordMatch(input: string, configured: string): boolean {
  const inputHash = crypto.createHash('sha256').update(input).digest();
  const configuredHash = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(inputHash, configuredHash);
}

export default async function handler(req: Request): Promise<Response> {
  try {
    const dbReady = isDatabaseConfigured();
    const envPassword = process.env.ADMIN_PASSWORD?.trim().replace(/^['"]|['"]$/g, '');

    if (req.method === 'GET') {
      if (envPassword) {
        return jsonResponse({ ok: true, mode: 'env', dbConfigured: dbReady });
      }
      if (!dbReady) {
        return jsonResponse({ ok: true, mode: 'db_missing', dbConfigured: false });
      }
      const claimedHash = await getClaimedAdminHash();
      return jsonResponse({
        ok: true,
        mode: claimedHash ? 'claimed' : 'setup_required',
        dbConfigured: true,
      });
    }

    if (req.method !== 'POST') {
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (!dbReady) {
      return jsonResponse(
        {
          ok: false,
          error:
            'Database credentials (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are not configured yet.',
        },
        503
      );
    }

  let body: { action?: string; password?: string };
  try {
    body = (await req.json()) as { action?: string; password?: string };
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    return jsonResponse({ ok: false, error: 'Password is required.' }, 400);
  }

  // One-time first-run admin claim when ADMIN_PASSWORD env var is unset
  if (body.action === 'setup') {
    if (envPassword) {
      return jsonResponse(
        { ok: false, error: 'Admin password is already configured via environment variables.' },
        403
      );
    }
    const existingHash = await getClaimedAdminHash();
    if (existingHash) {
      return jsonResponse(
        { ok: false, error: 'Admin password has already been claimed.' },
        403
      );
    }
    if (password.length < 8) {
      return jsonResponse(
        { ok: false, error: 'Choose an admin password of at least 8 characters.' },
        400
      );
    }
    const saved = await saveClaimedAdminHash(hashPasswordScrypt(password));
    if (!saved) {
      return jsonResponse(
        { ok: false, error: 'Failed to store admin password in database.' },
        502
      );
    }
    return jsonResponse({ ok: true, token: createAdminBearerToken() });
  }

  // Standard login
  if (envPassword) {
    if (!timingSafePasswordMatch(password, envPassword)) {
      return jsonResponse({ ok: false, error: 'Incorrect admin password.' }, 401);
    }
    return jsonResponse({ ok: true, token: createAdminBearerToken() });
  }

  const claimedHash = await getClaimedAdminHash();
  if (!claimedHash) {
    return jsonResponse(
      { ok: false, error: 'Admin password not set yet. Complete first-run setup first.' },
      400
    );
  }

  if (!verifyPasswordScrypt(password, claimedHash)) {
    return jsonResponse({ ok: false, error: 'Incorrect admin password.' }, 401);
  }

  return jsonResponse({ ok: true, token: createAdminBearerToken() });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected server error in admin-auth.',
      },
      500
    );
  }
}
