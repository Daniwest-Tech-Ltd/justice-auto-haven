import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.80.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SOURCES = [
  'motifiti.co.ke',
  'jiji.co.ke',
  'cheki.co.ke',
  'autochek.africa',
  'dealsonwheels.co.ke',
];

const MAKES = ['Toyota', 'Mazda', 'Honda', 'Nissan', 'Suzuki', 'Subaru', 'Volkswagen', 'Peugeot', 'Mitsubishi', 'Mercedes-Benz'];

type SearchResult = { name?: string; url?: string; snippet?: string; displayUrl?: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  const { data: recentSync } = await supabase.from('market_sync_runs').select('id, result_count, completed_at').eq('status', 'completed').gte('completed_at', new Date(Date.now() - 30 * 60 * 1000).toISOString()).order('completed_at', { ascending: false }).limit(1).maybeSingle();
  if (recentSync) return json({ success: true, syncRunId: recentSync.id, resultCount: recentSync.result_count, reused: true, message: 'A fresh public market sync is already available.' });

  const run = await supabase.from('market_sync_runs').insert({ status: 'running' }).select('id').single();
  if (run.error || !run.data) return json({ error: 'Could not start market sync.' }, 500);

  try {
    const key = Deno.env.get('BING_SEARCH_API_KEY');
    const endpoint = Deno.env.get('BING_SEARCH_ENDPOINT') || 'https://api.bing.microsoft.com/v7.0/search';
    if (!key) throw new Error('BING_SEARCH_API_KEY is not configured. Add it to Supabase Edge Function secrets before enabling external search.');

    const results: Array<SearchResult & { source: string }> = [];
    for (const make of MAKES) {
      for (const source of SOURCES) {
        const query = `site:${source} ${make} car Kenya price`;
        const response = await fetch(`${endpoint}?q=${encodeURIComponent(query)}&count=5&textDecorations=false&textFormat=Raw`, {
          headers: { 'Ocp-Apim-Subscription-Key': key },
        });
        if (!response.ok) continue;
        const payload = await response.json();
        for (const item of (payload.webPages?.value || []) as SearchResult[]) {
          if (item.url) results.push({ ...item, source });
        }
      }
    }

    const rows = results.map((item) => {
      const text = `${item.name || ''} ${item.snippet || ''}`;
      const make = MAKES.find((candidate) => text.toLowerCase().includes(candidate.toLowerCase())) || null;
      const yearMatch = text.match(/\b(19|20)\d{2}\b/);
      const priceMatch = text.match(/(?:KES|Ksh|KSh)\s?([0-9][0-9,]*(?:\.\d+)?\s?(?:m|million|k)?)/i);
      const location = ['Nairobi', 'Mombasa', 'Nakuru', 'Eldoret', 'Kisumu', 'Thika', 'Nyeri', 'Machakos'].find((town) => text.toLowerCase().includes(town.toLowerCase())) || null;
      return {
        sync_run_id: run.data.id,
        source: item.source,
        source_url: item.url,
        title: item.name || 'Kenya vehicle listing',
        snippet: item.snippet || null,
        make,
        model: make ? (item.name || '').replace(new RegExp(make, 'i'), '').trim().slice(0, 120) : null,
        model_year: yearMatch ? Number(yearMatch[0]) : null,
        price: priceMatch ? parsePrice(priceMatch[1]) : null,
        location,
        raw_result: item,
      };
    });

    if (rows.length) {
      const { error } = await supabase.from('market_external_listings').upsert(rows, { onConflict: 'source,source_url', ignoreDuplicates: false });
      if (error) throw error;
    }
    await supabase.from('market_sync_runs').update({ status: 'completed', result_count: rows.length, completed_at: new Date().toISOString() }).eq('id', run.data.id);
    return json({ success: true, syncRunId: run.data.id, resultCount: rows.length, sources: SOURCES });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Market search failed.';
    await supabase.from('market_sync_runs').update({ status: 'failed', error_message: message, completed_at: new Date().toISOString() }).eq('id', run.data.id);
    return json({ error: message, syncRunId: run.data.id }, 500);
  }
});

function parsePrice(raw: string): number | null {
  const normalized = raw.toLowerCase().replace(/,/g, '').trim();
  const number = Number.parseFloat(normalized);
  if (!Number.isFinite(number)) return null;
  if (normalized.includes('million') || normalized.endsWith('m')) return number * 1_000_000;
  if (normalized.endsWith('k')) return number * 1_000;
  return number;
}

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
