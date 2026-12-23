import { useEffect, useState } from 'react'
import { pidpUrl } from '../../config/pidp'

export function DenaVerification({ token, onChange }: { token: string; onChange: () => void }) {
  const [review, setReview] = useState<{ code: string; expiresAt: number } | null>(null)
  const [status, setStatus] = useState<{ verified: boolean; canReview: boolean }>()
  const [reviewCode, setReviewCode] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    void fetch(pidpUrl('/auth/dena-verification/me'), {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error('PIdP verification is unavailable.')
      const result = await response.json()
      if (!controller.signal.aborted) setStatus(result)
    }).catch(() => {
      if (!controller.signal.aborted) setMessage('PIdP verification is unavailable.')
    })
    return () => controller.abort()
  }, [token])

  async function submit(action: 'request' | 'withdraw' | 'approve') {
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch(pidpUrl(`/auth/dena-verification/${action}`), {
        method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: action === 'approve' ? JSON.stringify({ code: reviewCode.trim(), confirmedLivePhotoId: confirmed }) : undefined,
        cache: 'no-store',
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.detail || 'PIdP verification is unavailable.')
      if (action === 'request') setReview(body)
      if (action === 'approve') {
        setReviewCode('')
        setConfirmed(false)
        setMessage('Verification approved.')
      }
      if (action === 'withdraw') {
        setReview(null)
        setStatus(previous => previous && { ...previous, verified: false })
        setMessage('Verification withdrawn.')
        onChange()
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'PIdP verification is unavailable.')
    } finally { setBusy(false) }
  }

  return <section className="portal-card portal-form" aria-labelledby="dena-verification-heading">
    <h3 id="dena-verification-heading">Dena identity verification</h3>
    {status?.verified ? <p>Verified by PIdP.</p> : <>
      <p>Show this code to a PIdP reviewer in person with a photo ID. OrgPortal stores no photo or biometric record.</p>
      <button type="button" disabled={busy || !status} onClick={() => { void submit('request') }}>Get review code</button>
      {review && <p><code>{review.code}</code> · Expires at {new Date(review.expiresAt).toLocaleTimeString()}</p>}
    </>}
    {(status?.verified || review) && <button type="button" className="secondary" disabled={busy}
      onClick={() => { void submit('withdraw') }}>Withdraw verification</button>}
    {status?.canReview && <>
      <h4>Review an account</h4>
      <label>Applicant review code<input value={reviewCode} onChange={event => setReviewCode(event.target.value)} /></label>
      <label><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
        I met the applicant in person and matched their live face to the photo on their identity document.
      </label>
      <button type="button" disabled={busy || !confirmed || !reviewCode.trim()}
        onClick={() => { void submit('approve') }}>Approve verification</button>
    </>}
    {message && <p role="status">{message}</p>}
  </section>
}
