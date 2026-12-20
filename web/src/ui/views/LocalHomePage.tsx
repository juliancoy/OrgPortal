import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { OrgImage } from '../components/media/OrgImage'
import { refreshRuntimeTokenFromSession } from '../../infrastructure/auth/sessionToken'
import ArrowUpRight from 'lucide-react/dist/esm/icons/arrow-up-right.mjs'
import { useAuth } from '../../app/AppProviders'
import { WorkspaceDrawer, WorkspaceSidebar } from '../shell/WorkspaceNavigation'
import { useSystemAdmin } from '../hooks/useSystemAdmin'
import './local-home.css'

export function LocalHomePage() {
  const { role, user, token, isLoading, logout } = useAuth()
  const navigate = useNavigate()
  const [organizations, setOrganizations] = useState<Array<{ id: string; name: string; slug: string; image_url?: string | null }>>([])
  const [selectedSlug, setSelectedSlug] = useState('')
  const selectionKey = user?.id ? `orgportal.workspace.organization.${user.id}` : null
  const [organizationStatus, setOrganizationStatus] = useState('')
  const [organizationsLoading, setOrganizationsLoading] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    setOrganizations([])
    setSelectedSlug('')
    setOrganizationStatus('')
    setOrganizationsLoading(Boolean(token))
    if (!token) return () => controller.abort()
    async function loadOrganizations() {
      try {
        const request = (accessToken: string) => fetch('/api/org/api/network/orgs?mine=true&limit=300', {
          headers: { Authorization: `Bearer ${accessToken}` }, signal: controller.signal,
        })
        let response = await request(token!)
        if (response.status === 401) {
          const refreshed = await refreshRuntimeTokenFromSession()
          if (refreshed && !controller.signal.aborted) response = await request(refreshed)
        }
        if (!response.ok) throw new Error('Unable to load your organizations.')
        const rows = await response.json()
        if (!Array.isArray(rows) || rows.some(row => !row ||
          typeof row.id !== 'string' || typeof row.name !== 'string' || typeof row.slug !== 'string')) {
          throw new Error('Invalid organization response.')
        }
        if (!controller.signal.aborted) {
          setOrganizations(rows)
          let saved: string | null = null
          try { saved = selectionKey ? localStorage.getItem(selectionKey) : null } catch { /* Storage may be unavailable. */ }
          setSelectedSlug(rows.find(row => row.slug === saved)?.slug || rows[0]?.slug || '')
          if (!rows.length) setOrganizationStatus('You have not joined any organizations yet.')
        }
      } catch {
        if (!controller.signal.aborted) setOrganizationStatus('Unable to load your organizations. Please reload to try again.')
      } finally {
        if (!controller.signal.aborted) setOrganizationsLoading(false)
      }
    }
    void loadOrganizations()
    return () => controller.abort()
  }, [token, selectionKey])
  const selectedOrganization = organizations.find(organization => organization.slug === selectedSlug)
  const isAdmin = useSystemAdmin(token)
  useEffect(() => { document.title = 'OrgPortal • Workspace' }, [])
  return <div className="portal-shell workspace-home">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <WorkspaceSidebar signedIn={Boolean(token)} isAdmin={isAdmin} />
    <header className="workspace-header"><div className="portal-container workspace-header-inner">
      <Link to="/" className="workspace-brand"><span aria-hidden="true">O</span>OrgPortal <small>Local workspace</small></Link>
      <div className="workspace-account"><WorkspaceDrawer signedIn={Boolean(token)} isAdmin={isAdmin} />{isLoading ? <span role="status">Checking sign-in…</span> : role === 'guest' ? <Link to="/users/login?next=%2F" className="btn-secondary">Sign in</Link> : <><Link to="/profile">{user?.displayName || 'Your account'}</Link><button onClick={logout}>Sign out</button></>}</div>
    </div></header>
    <main id="main-content" className="portal-main" tabIndex={-1}><div className="portal-container">
      {token && <div className="workspace-organization-switcher">
        {selectedOrganization && <Link to={`/orgs/${encodeURIComponent(selectedOrganization.slug)}`} aria-label={`Open ${selectedOrganization.name}`}>
          <OrgImage key={selectedOrganization.id} src={selectedOrganization.image_url} alt={`${selectedOrganization.name} logo`} className="workspace-organization-logo" />
        </Link>}
        <label htmlFor="workspace-organization">Your organizations</label>
        <select id="workspace-organization" value={selectedSlug} disabled={!token || organizationsLoading || !organizations.length} onChange={event => {
          const slug = event.target.value
          setSelectedSlug(slug)
          try { if (selectionKey) localStorage.setItem(selectionKey, slug) } catch { /* Storage may be unavailable. */ }
          if (slug) navigate(`/orgs/${encodeURIComponent(slug)}`)
        }}>
          {!selectedOrganization && <option value="">{isLoading || organizationsLoading ? 'Loading organizations…' : !token ? 'Sign in to choose an organization' : 'No organizations available'}</option>}
          {organizations.map(organization => <option key={organization.id} value={organization.slug}>{organization.name}</option>)}
        </select>
        {organizationStatus && <span role="status">{organizationStatus}</span>}
      </div>}
      <section className="workspace-hero" aria-labelledby="workspace-title">
        <p className="workspace-eyebrow">Your starting point</p>
        <h1 id="workspace-title">A place to explore.<br /><span>A place to get things done.</span></h1>
        <p>Research the ecosystem, connect with your community, and find workspace tools.</p>
        <div className="workspace-quick-links"><Link to="/ecosystem/network">Explore the ecosystem <ArrowUpRight size={18} aria-hidden="true" /></Link><Link to="/orgs">Browse organizations</Link>{isAdmin && <Link to="/admin">Open administration</Link>}</div>
      </section>
    </div></main><footer className="workspace-footer"><div className="portal-container"><span>OrgPortal · Local workspace</span><nav aria-label="About this workspace"><Link to="/about">About</Link><Link to="/terms">Terms &amp; privacy</Link></nav></div></footer>
  </div>
}
