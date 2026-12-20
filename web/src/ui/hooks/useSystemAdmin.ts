import { useEffect, useState } from 'react'
import { refreshRuntimeTokenFromSession } from '../../infrastructure/auth/sessionToken'

export function useSystemAdmin(token: string | null) {
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null)
  useEffect(() => {
    setVerifiedToken(null)
    if (!token) return
    const controller = new AbortController()
    const request = (accessToken: string) => fetch('/api/org/admin/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
    })
    async function check(accessToken: string) {
      let response = await request(accessToken)
      if (response.status === 401) {
        const refreshed = await refreshRuntimeTokenFromSession()
        if (refreshed && !controller.signal.aborted) response = await request(refreshed)
      }
      if (response.ok && (await response.json()).is_sysadmin && !controller.signal.aborted) setVerifiedToken(accessToken)
    }
    void check(token).catch(() => {})
    return () => controller.abort()
  }, [token])
  return Boolean(token && token === verifiedToken)
}
