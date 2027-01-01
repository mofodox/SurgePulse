const TRAIN_LINES = ['NSL', 'EWL', 'CCL', 'DTL', 'NEL', 'TEL'] as const;
const FETCH_TIMEOUT_MS = 7000;

interface LineCrowdFetch {
  ok: boolean;
  crowd: Record<string, 'h' | 'm' | 'l'>;
}

async function fetchLineCrowd(
  line: string,
  accountKey: string
): Promise<LineCrowdFetch> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(
      `https://datamall2.mytransport.sg/ltaodataservice/PCDRealTime?TrainLine=${line}`,
      {
        headers: {
          AccountKey: accountKey,
          accept: 'application/json',
        },
        signal: controller.signal,
      }
    );
    if (!res.ok) return { ok: false, crowd: {} };
    const json = (await res.json()) as {
      value?: { Station?: string; CrowdLevel?: string }[];
    };
    const crowd: Record<string, 'h' | 'm' | 'l'> = {};
    for (const item of json?.value ?? []) {
      const station = item.Station;
      const level = item.CrowdLevel?.toLowerCase();
      if (station && (level === 'h' || level === 'm' || level === 'l')) {
        crowd[station] = level;
      }
    }
    return { ok: true, crowd };
  } catch {
    return { ok: false, crowd: {} };
  } finally {
    clearTimeout(timer);
  }
}

async function handleProxyRequest(accountKey: string) {
  const trimmed = accountKey.trim();
  if (!trimmed) {
    return Response.json(
      { status: 'unconfigured', stationCrowd: {} },
      { status: 200 }
    );
  }

  const perLineResults = await Promise.all(
    TRAIN_LINES.map((line) => fetchLineCrowd(line, trimmed))
  );

  const stationCrowd: Record<string, 'h' | 'm' | 'l'> = {};
  let anyHttpOk = false;
  for (const lineRes of perLineResults) {
    if (lineRes.ok) anyHttpOk = true;
    Object.assign(stationCrowd, lineRes.crowd);
  }

  const hasActiveCrowd = Object.keys(stationCrowd).length > 0;
  const status = hasActiveCrowd ? 'live' : anyHttpOk ? 'closed' : 'fallback';
  return Response.json(
    {
      status,
      stationCrowd,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=60',
      },
    }
  );
}

export async function POST(request: Request) {
  let bodyKey = '';
  try {
    const body = (await request.json()) as { apiKey?: string };
    bodyKey = typeof body?.apiKey === 'string' ? body.apiKey : '';
  } catch {
    // Ignore empty or non-JSON body
  }

  const accountKey =
    bodyKey ||
    request.headers.get('x-lta-key') ||
    process.env.LTA_API_KEY ||
    process.env.EXPO_PUBLIC_LTA_API_KEY ||
    '';

  return handleProxyRequest(accountKey);
}

export async function GET(request: Request) {
  const accountKey =
    request.headers.get('x-lta-key') ||
    process.env.LTA_API_KEY ||
    process.env.EXPO_PUBLIC_LTA_API_KEY ||
    '';

  return handleProxyRequest(accountKey);
}
