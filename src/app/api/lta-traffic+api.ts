const FETCH_TIMEOUT_MS = 7000;

interface RawLtaIncident {
  Type?: string;
  Latitude?: number;
  Longitude?: number;
  Message?: string;
}

async function handleTrafficProxy(accountKey: string) {
  const trimmed = accountKey.trim();
  if (!trimmed) {
    return Response.json(
      { status: 'unconfigured', incidents: [] },
      { status: 200 }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(
      'https://datamall2.mytransport.sg/ltaodataservice/TrafficIncidents',
      {
        headers: {
          AccountKey: trimmed,
          accept: 'application/json',
        },
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      return Response.json(
        { status: 'fallback', incidents: [] },
        { status: 200 }
      );
    }

    const json = (await res.json()) as { value?: RawLtaIncident[] };
    const incidents = (json?.value ?? [])
      .filter(
        (item) =>
          typeof item.Latitude === 'number' &&
          typeof item.Longitude === 'number' &&
          typeof item.Message === 'string'
      )
      .map((item, idx) => ({
        id: `inc-${idx}-${item.Latitude}-${item.Longitude}`,
        type: item.Type ?? 'Misc.',
        message: item.Message ?? '',
        latitude: item.Latitude as number,
        longitude: item.Longitude as number,
      }));

    return Response.json(
      { status: 'live', incidents },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=60',
        },
      }
    );
  } catch {
    return Response.json(
      { status: 'fallback', incidents: [] },
      { status: 200 }
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: Request) {
  const accountKey =
    request.headers.get('x-lta-key') ||
    process.env.LTA_API_KEY ||
    process.env.EXPO_PUBLIC_LTA_API_KEY ||
    '';

  return handleTrafficProxy(accountKey);
}
