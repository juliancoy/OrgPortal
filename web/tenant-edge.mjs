import { withEventSourcePreview } from './eventSourcePreview.mjs'
import { pitchPosterBase64 } from './pitch-original-preview.mjs'

const ALLOWED_CORS_ORIGINS = new Set([
  'https://baltimore-medtech.jcloiacon.workers.dev',
  'https://lifetech.fyi',
  'https://medtech.social',
  'https://baltimoremedtech.org',
  'https://www.baltimoremedtech.org',
  'https://bmoremedtech.org',
  'https://www.bmoremedtech.org',
  'https://codecollective.us',
])

const DEFAULT_ORG_API_ORIGIN = 'https://org-codecollective.jcloiacon.workers.dev'
const DEFAULT_CHAT_API_ORIGIN = 'https://chat-codecollective.jcloiacon.workers.dev'
const DEFAULT_PIDP_API_ORIGIN = 'https://pidp-codecollective.jcloiacon.workers.dev'


function allowedCorsOrigin(request) {
  const origin = request.headers.get('origin')
  if (!origin) return null
  if (ALLOWED_CORS_ORIGINS.has(origin)) return origin
  try {
    const url = new URL(origin)
    if (['localhost', '127.0.0.1', 'host.docker.internal'].includes(url.hostname)) return origin
  } catch {
    return null
  }
  return null
}

function applyCorsHeaders(request, headers) {
  const origin = allowedCorsOrigin(request)
  if (!origin) return headers
  headers.set('access-control-allow-origin', origin)
  headers.set('access-control-allow-methods', 'GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS')
  headers.set('access-control-allow-headers', request.headers.get('access-control-request-headers') || 'authorization,content-type,x-requested-with')
  headers.set('access-control-max-age', '86400')
  headers.append('vary', 'Origin')
  return headers
}

function preflightResponse(request) {
  if (request.headers.has('origin') && !allowedCorsOrigin(request)) {
    return new Response(null, { status: 403 })
  }
  const headers = applyCorsHeaders(request, new Headers({ allow: 'GET, HEAD, OPTIONS' }))
  return new Response(null, { status: 204, headers })
}

function trimTrailingSlash(value) {
  return String(value || '').replace(/\/+$/, '')
}

function splitSetCookieHeader(value) {
  if (!value) return []
  return value
    .split(/,(?=\s*[^;,\s]+=)/g)
    .map((cookie) => cookie.trim())
    .filter(Boolean)
}

function responseSetCookies(headers) {
  if (typeof headers.getSetCookie === 'function') {
    const cookies = headers.getSetCookie()
    if (cookies.length) return cookies
  }
  return splitSetCookieHeader(headers.get('set-cookie'))
}

function stripCookieDomains(responseHeaders, cookies) {
  responseHeaders.delete('set-cookie')
  for (const cookie of cookies) {
    responseHeaders.append('set-cookie', cookie.replace(/;\s*Domain=[^;]+/gi, ''))
  }
}

function prefixProxyLocation(location, prefix) {
  if (!prefix || !location || !location.startsWith('/')) return location
  if (location === prefix || location.startsWith(`${prefix}/`)) return location
  return `${prefix}${location}`
}

// Eventbrite page image optimizers are not stable crawler image endpoints.
// Unwrap only the known provider URL; keep SVG flyers out of raster social cards.
function rasterSocialImage(value, origin) {
  if (!value) return null
  try {
    let image = new URL(value, origin)
    if (['eventbrite.com', 'www.eventbrite.com'].includes(image.hostname) && image.pathname.endsWith('/_next/image')) {
      const original = new URL(image.searchParams.get('url'))
      if (original.protocol === 'https:' && ['img.evbuc.com', 'cdn.evbuc.com'].includes(original.hostname)) image = original
      else return null
    }
    if (!['https:', 'http:'].includes(image.protocol) || /\.svg$/i.test(image.pathname)) return null
    return image.href
  } catch { return null }
}

function proxyResponse(request, targetOriginValue, url, { stripPrefix = '', rewriteCookieDomain = false, forwardedPrefix = '' } = {}) {
  const targetUrl = new URL(url)
  const targetOrigin = new URL(trimTrailingSlash(targetOriginValue))
  targetUrl.protocol = targetOrigin.protocol
  targetUrl.hostname = targetOrigin.hostname
  targetUrl.port = targetOrigin.port
  if (stripPrefix && (url.pathname === stripPrefix || url.pathname.startsWith(`${stripPrefix}/`))) {
    targetUrl.pathname = url.pathname.slice(stripPrefix.length) || '/'
  }

  const headers = new Headers(request.headers)
  headers.set('x-forwarded-host', url.host)
  headers.set('x-forwarded-proto', url.protocol.replace(':', ''))
  if (forwardedPrefix) headers.set('x-forwarded-prefix', forwardedPrefix)
  headers.delete('host')

  const proxiedInit = {
    method: request.method,
    headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
    redirect: 'manual',
  }
  if (proxiedInit.body) proxiedInit.duplex = 'half'

  return fetch(new Request(targetUrl.toString(), proxiedInit)).then((response) => {
    if (response.status === 101) return response
    const responseHeaders = new Headers(response.headers)
    if (forwardedPrefix && responseHeaders.has('location')) {
      responseHeaders.set('location', prefixProxyLocation(responseHeaders.get('location') || '', forwardedPrefix))
    }
    if (rewriteCookieDomain) {
      const cookies = responseSetCookies(response.headers)
      if (cookies.length) {
        stripCookieDomains(responseHeaders, cookies)
      }
      const publicAvatar = /^\/avatars\//.test(targetUrl.pathname)
        && ['GET', 'HEAD'].includes(request.method)
        && [200, 304].includes(response.status)
        && !cookies.length
      if (!publicAvatar) responseHeaders.set('cache-control', 'no-store')
      responseHeaders.set('referrer-policy', 'no-referrer')
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    })
  })
}

function applyApiHeaders(request, response) {
  if (response.status === 101) return response
  const headers = applyCorsHeaders(request, new Headers(response.headers))
  headers.set('x-content-type-options', 'nosniff')
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function applyStaticHeaders(request, path, response) {
  const headers = new Headers(response.headers)

  if (/\b(?:no-store|private)\b/i.test(headers.get('cache-control') || '')) {
    // Dynamic homepage HTML must retain its stricter freshness policy.
  } else if (path.startsWith('/assets/')) {
    headers.set('cache-control', 'public, max-age=31536000, immutable')
  } else if (path === '/' || path.endsWith('.html')) {
    headers.set('cache-control', 'public, max-age=0, must-revalidate')
  } else {
    headers.set('cache-control', 'public, max-age=300, must-revalidate')
  }
  applyCorsHeaders(request, headers)

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function isHtmlNavigation(request) {
  if (request.method !== 'GET') return false
  const accept = request.headers.get('accept') || ''
  return accept.includes('text/html')
}

async function portalServiceResponse(request, env, url) {
  if (request.method === 'OPTIONS') return preflightResponse(request)
    if (url.pathname === '/event-preview/medtech-pitch-competition-20261008.jpg') {
      if (!['GET','HEAD'].includes(request.method)) return new Response(null, {status:405})
      const bytes = request.method === 'HEAD' ? null : Uint8Array.from(atob(pitchPosterBase64), c => c.charCodeAt(0))
      return new Response(bytes, {headers:{'content-type':'image/jpeg','cache-control':'public, max-age=31536000, immutable'}})
    }

    if (url.pathname === '/.well-known/oauth-protected-resource/api/org/mcp' || url.pathname.startsWith('/.well-known/oauth-protected-resource/api/org/mcp/')) {
      const response = await proxyResponse(request, env.ORG_API_ORIGIN || DEFAULT_ORG_API_ORIGIN, url)
      return applyApiHeaders(request, response)
    }

    if (url.pathname === '/api/governance' || url.pathname.startsWith('/api/governance/')) {
      const response = await proxyResponse(request, env.ORG_API_ORIGIN || DEFAULT_ORG_API_ORIGIN, url)
      return applyApiHeaders(request, response)
    }

    if (url.pathname === '/api/org' || url.pathname.startsWith('/api/org/')) {
      const response = await proxyResponse(request, env.ORG_API_ORIGIN || DEFAULT_ORG_API_ORIGIN, url, { stripPrefix: '/api/org' })
      if (request.method === 'GET' && /^\/api\/org\/api\/network\/events\/public\/[^/]+$/.test(url.pathname) && response.ok) {
        try {
          const event = await response.clone().json()
          let enriched = await withEventSourcePreview(event)
          if (url.pathname.endsWith('/medtech-startup-pitch-competition-eventbri')) {
            const poster = new URL('/event-preview/medtech-pitch-competition-20261008.jpg', url.origin).href
            enriched = { ...enriched, social_image_url: poster, image_url: event.image_url || poster }
          } else if (enriched !== event) {
            const image = rasterSocialImage(enriched.social_image_url, url.origin)
            enriched = image ? { ...enriched, social_image_url: image, image_url: enriched.image_url || image } : event
          }
          if (enriched !== event) {
            const headers = new Headers(response.headers)
            for (const name of ['content-length', 'content-encoding', 'etag']) headers.delete(name)
            headers.set('cache-control', 'no-store')
            return applyApiHeaders(request, Response.json(enriched, { status: response.status, headers }))
          }
        } catch { /* Preserve the API response when preview lookup fails. */ }
      }
      return applyApiHeaders(request, response)
    }

    if (url.pathname === '/api/network' || url.pathname.startsWith('/api/network/')) {
      const response = await proxyResponse(request, env.ORG_API_ORIGIN || DEFAULT_ORG_API_ORIGIN, url)
      return applyApiHeaders(request, response)
    }

    if (url.pathname === '/api/chat' || url.pathname.startsWith('/api/chat/')) {
      const response = await proxyResponse(request, env.CHAT_API_ORIGIN || DEFAULT_CHAT_API_ORIGIN, url, { stripPrefix: '/api/chat' })
      return applyApiHeaders(request, response)
    }

    if (url.pathname === '/pidp' || url.pathname.startsWith('/pidp/')) {
      const response = await proxyResponse(request, env.PIDP_PROXY_ORIGIN || env.PIDP_API_ORIGIN || DEFAULT_PIDP_API_ORIGIN, url, {
        stripPrefix: '/pidp',
        forwardedPrefix: '/pidp',
        rewriteCookieDomain: true,
      })
      return applyApiHeaders(request, response)
    }

  return null
}

export async function brandAssetResponse(request, env, brand) {
  const url = new URL(request.url)
  // Older favicon responses permanently redirected here; keep cached redirects
  // on this tenant's branding too.
  const iconPaths = ['/favicon.ico', '/favicon.png', '/apple-touch-icon.png', '/codecollective_logo.png']
  const manifestPaths = ['/manifest.webmanifest', '/orgportal.webmanifest', '/site.webmanifest']
  if (!iconPaths.includes(url.pathname) && !manifestPaths.includes(url.pathname)) return null
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } })
  if (manifestPaths.includes(url.pathname)) {
    return new Response(request.method === 'HEAD' ? null : JSON.stringify({ name: brand.name, short_name: brand.name, description: brand.home.description, id: '/', start_url: '/', scope: '/', display: 'standalone', background_color: '#061a26', theme_color: '#061a26', icons: [{ src: brand.logo, sizes: '1254x1254', type: 'image/png', purpose: 'any' }] }), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } })
  }
  const assetUrl = new URL(brand.logo, url)
  const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: request.method }))
  // Do not fall through to another tenant's icon when a local build is incomplete.
  if (!asset.ok) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } })
  const headers = new Headers(asset.headers)
  headers.set('content-type', 'image/png')
  headers.set('cache-control', 'public, max-age=3600')
  return new Response(request.method === 'HEAD' ? null : asset.body, { headers })
}

export {
  DEFAULT_ORG_API_ORIGIN,
  applyApiHeaders,
  applyStaticHeaders,
  isHtmlNavigation,
  portalServiceResponse,
  preflightResponse,
  proxyResponse,
  rasterSocialImage,
}
