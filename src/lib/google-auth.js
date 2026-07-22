/**
 * Autenticação de service account do Google dentro do Worker.
 *
 * O Google exige um JWT assinado em RS256 e o troca por um access_token.
 * Não há biblioteca disponível no runtime, então a assinatura é feita
 * direto na WebCrypto.
 */
import { fetchJSON } from './util.js';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';

function base64url(bytes) {
  let bin = '';
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function encodeJSON(obj) {
  return base64url(new TextEncoder().encode(JSON.stringify(obj)));
}

/**
 * Converte a chave PEM da service account em CryptoKey.
 * O JSON baixado do Google traz "\n" literais quando copiado para um secret,
 * então os dois formatos são aceitos.
 */
async function importPrivateKey(pem) {
  const clean = String(pem)
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PRIVATE KEY-----/, '')
    .replace(/-----END PRIVATE KEY-----/, '')
    .replace(/\s/g, '');

  const raw = atob(clean);
  const buf = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);

  return crypto.subtle.importKey(
    'pkcs8',
    buf.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

/**
 * Devolve um access_token válido para o escopo pedido.
 * Guarda em KV para não assinar um JWT a cada requisição.
 */
export async function getAccessToken(env, scope = 'https://www.googleapis.com/auth/analytics.readonly') {
  const cacheKey = `google_token:${scope}`;

  if (env.KPI_CACHE) {
    const cached = await env.KPI_CACHE.get(cacheKey, 'json');
    if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;
  }

  const clientEmail = env.GA4_CLIENT_EMAIL;
  const privateKey = env.GA4_PRIVATE_KEY;
  if (!clientEmail || !privateKey) {
    throw new Error('GA4_CLIENT_EMAIL ou GA4_PRIVATE_KEY não configurados');
  }

  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claim = {
    iss: clientEmail,
    scope,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };

  const unsigned = `${encodeJSON(header)}.${encodeJSON(claim)}`;
  const key = await importPrivateKey(privateKey);
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(unsigned)
  );
  const jwt = `${unsigned}.${base64url(signature)}`;

  const body = await fetchJSON(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (env.KPI_CACHE) {
    await env.KPI_CACHE.put(
      cacheKey,
      JSON.stringify({
        token: body.access_token,
        expiresAt: Date.now() + (body.expires_in || 3600) * 1000,
      }),
      { expirationTtl: body.expires_in || 3600 }
    );
  }

  return body.access_token;
}
