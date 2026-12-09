// Gets an access token for the Concrete CMS API.
//
// The CMS login is read from server environment variables (see .env.example)
// and never stored in the code:
//   NUXT_CMS_CLIENT_ID, NUXT_CMS_CLIENT_SECRET  - the CMS API integration
//   NUXT_CMS_USERNAME, NUXT_CMS_PASSWORD        - a read-only CMS user
//
// Use a CMS user that can only view public pages, never an administrator:
// whatever that user can see, the PWA can read.

const tokenUrl = 'https://www.ruralcrimewatch.ab.ca/oauth/2.0/token'
const scope = 'account:read blocks:read calendar_events:read calendars:read files:read groups:read pages:read pages:versions:read sites:read system:info:read users:read'

interface TokenResponse {
  access_token: string
  expires_in?: number
}

let cached: { token: string, expiresAt: number } | undefined

export async function getToken() {
  // Reuse the token until a minute before it expires, instead of logging in
  // to the CMS on every request.
  if (cached && Date.now() < cached.expiresAt)
    return cached.token

  const { cmsClientId, cmsClientSecret, cmsUsername, cmsPassword } = useRuntimeConfig()
  if (!cmsClientId || !cmsClientSecret || !cmsUsername || !cmsPassword) {
    throw createError({
      statusCode: 500,
      statusMessage: 'CMS login is not configured. Set NUXT_CMS_CLIENT_ID, NUXT_CMS_CLIENT_SECRET, NUXT_CMS_USERNAME and NUXT_CMS_PASSWORD.',
    })
  }

  const data = await $fetch<TokenResponse>(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${btoa(`${cmsClientId}:${cmsClientSecret}`)}`,
    },
    body: new URLSearchParams({
      grant_type: 'password',
      client_id: cmsClientId,
      client_secret: cmsClientSecret,
      username: cmsUsername,
      password: cmsPassword,
      scope,
    }),
  })

  const lifetimeSeconds = data.expires_in ?? 300
  cached = {
    token: data.access_token,
    expiresAt: Date.now() + Math.max(lifetimeSeconds - 60, 30) * 1000,
  }

  return cached.token
}
