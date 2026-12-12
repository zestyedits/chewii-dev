/**
 * Cloudflare Pages Function: POST /api/waitlist
 * Zero-maintenance global waitlist capture for chewii.dev!
 *
 * Works out of the box with:
 *   1. Optional Cloudflare KV binding named `WAITLIST_KV` (stores every signup cleanly by email)
 *   2. Optional `WAITLIST_WEBHOOK_URL` secret (Discord / Slack / Make / Zapier instant ping!)
 *   3. Returns clean JSON { ok: true, status: "joined" } even before bindings are attached.
 */
export async function onRequestPost(context) {
  const corsHeaders = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  };

  try {
    const body = await context.request.json();
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ ok: false, error: 'Please enter a valid email address.' }), {
        status: 400,
        headers: corsHeaders
      });
    }

    const record = {
      email,
      spider: String(body.spider || 'weaver').slice(0, 32),
      pkg: String(body.pkg || 'bundle').slice(0, 32),
      plan: String(body.plan || 'local').slice(0, 32),
      engine: String(body.engine || '').slice(0, 48),
      source: String(body.source || 'chewii.dev').slice(0, 64),
      joinedAt: new Date().toISOString(),
      country: context.request.cf?.country || 'unknown'
    };

    // 1. Persist to Cloudflare KV if bound (`WAITLIST_KV`)
    if (context.env && context.env.WAITLIST_KV) {
      await context.env.WAITLIST_KV.put(`signup:${email}`, JSON.stringify(record));
    }

    // 2. Fire optional Discord / Slack / webhook notification (`WAITLIST_WEBHOOK_URL`)
    if (context.env && context.env.WAITLIST_WEBHOOK_URL) {
      const msg = `New Chewii.dev waitlist signup: ${email} | plan=${record.plan} | spider=${record.spider} (${record.pkg})${record.engine ? ` | engine=${record.engine}` : ''} [${record.country}]`;
      context.waitUntil(
        fetch(context.env.WAITLIST_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: msg, text: msg, ...record })
        }).catch(() => {})
      );
    }

    return new Response(JSON.stringify({ ok: true, email, plan: record.plan }), {
      status: 200,
      headers: corsHeaders
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid request payload.' }), {
      status: 400,
      headers: corsHeaders
    });
  }
}
