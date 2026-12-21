import { useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Coins from 'lucide-react/dist/esm/icons/coins.mjs'
import Wallet from 'lucide-react/dist/esm/icons/wallet.mjs'
import { isPortalFeatureEnabled, portalProfilePath } from '../../config/portalFeatures'
import { paymentCurrency } from '../views/paymentCurrency'
import { workspaceSections } from './workspaceSections'
import './workspace-navigation.css'

type Access = { signedIn: boolean; isAdmin: boolean; local?: boolean }

const publicPages = new Set(['/', '/orgs', '/people', '/communities', '/search', '/events', '/calendar', '/finance', '/qcash', '/about', '/terms', '/android/install', '/branding'])
const localPages = new Set(['/services/', '/local/newsletters'])
const fullPageLinks = new Set(['/pidp/', '/services/'])
const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/'
const currencyIcons = new Map([['/finance', Wallet], ['/qcash', Coins]])

export function WorkspaceNavigation({ signedIn, isAdmin, local = false, onNavigate }: Access & { onNavigate?: () => void }) {
  const location = useLocation()
  const [query, setQuery] = useState('')
  const search = query.trim().toLocaleLowerCase()
  const available = workspaceSections.map(section => ({
    title: section.title,
    links: section.links.filter(([, path]) =>
      (signedIn || publicPages.has(path)) &&
      (local || !localPages.has(path)) &&
      (!path.startsWith('/admin') && path !== '/dev-tools' || isAdmin) &&
      (path !== '/admin/ubi-settings' || isPortalFeatureEnabled('ubi'))
    ),
  }))
  const currentQuery = new URLSearchParams(location.search)
  const route = normalizePath(location.pathname)
  const currency = route === '/send' || route === '/receive' ? paymentCurrency(currentQuery) : null
  const pathname = route === '/finance/qcash/mining' || currency === 'QCash' ? '/qcash'
    : currency === 'DEM' ? '/finance' : route
  let activePath = ''
  let activeScore = -1
  for (const { links } of available) {
    for (const [, path] of links) {
      const [target, query] = path.split('?')
      const targetPath = normalizePath(target)
      const exact = pathname === targetPath
      if (!exact && (targetPath === '/' || !pathname.startsWith(targetPath + '/'))) continue
      const params = [...new URLSearchParams(query)]
      if (params.some(([name, value]) => currentQuery.get(name) !== value)) continue
      const score = targetPath.length * 2 + Number(params.length > 0)
      if (score <= activeScore) continue
      activeScore = score
      activePath = path
    }
  }
  const groups = available.map(({ title, links }) => ({
    title,
    links: links.filter(([label, path]) => `${title || ''} ${label} ${path}`.toLocaleLowerCase().includes(search)),
  })).filter(({ links }) => links.length)
  return <nav className="workspace-navigation" aria-label="Workspace navigation">
    <label><span className="sr-only">Find a page</span><input type="search" autoFocus={Boolean(onNavigate)} placeholder="Find a page…" value={query} onChange={event => setQuery(event.target.value)} /></label>
    {groups.map(({ title, links }) => {
      const active = links.some(([, path]) => path === activePath)
      const list = <ul key={title || 'primary'}>{links.map(([label, path]) => {
        const Icon = currencyIcons.get(path)
        return <li key={path}>
          {fullPageLinks.has(path) ? <a href={path}>{label}</a> :
            <Link to={portalProfilePath(path)} aria-current={path === activePath ? 'page' : undefined} onClick={onNavigate}>
              {Icon && <Icon size={16} aria-hidden="true" />}{label}
            </Link>}
        </li>
      })}</ul>
      return title ? <details key={`${title}-${active}-${Boolean(search)}`} open={Boolean(search) || active}>
        <summary>{title}</summary>
        {list}
      </details> : list
    })}
    {!groups.length && <p role="status">No pages match “{query}”.</p>}
  </nav>
}

export function WorkspaceSidebar({ signedIn, isAdmin }: Access) {
  return <aside className="workspace-sidebar" aria-label="OrgPortal workspace">
    <p className="workspace-sidebar-title">Workspace</p>
    <WorkspaceNavigation signedIn={signedIn} isAdmin={isAdmin} local={isLocalWorkspace()} />
  </aside>
}

function isLocalWorkspace() {
  return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
}

export function WorkspaceDrawer({ signedIn, isAdmin }: Access) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [open, setOpen] = useState(false)
  const close = () => dialog.current?.close()
  return <>
    <button type="button" className="portal-nav-toggle workspace-nav-toggle" aria-label="Open navigation" aria-controls={id} aria-expanded={open} onClick={() => {
      dialog.current?.showModal()
      setOpen(true)
    }}>
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="2.5" y="3.5" width="15" height="13" rx="2" /><path d="M12 4v12" />
      </svg>
    </button>
    <dialog className="workspace-drawer" ref={dialog} id={id} aria-labelledby={`${id}-title`} onClose={() => setOpen(false)} onClick={event => {
      if (event.target !== event.currentTarget) return
      const bounds = event.currentTarget.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right) close()
    }}>
      <header><h2 id={`${id}-title`}>Workspace</h2><button type="button" aria-label="Close navigation" onClick={close}>×</button></header>
      {open && <WorkspaceNavigation signedIn={signedIn} isAdmin={isAdmin} local={isLocalWorkspace()} onNavigate={close} />}
    </dialog>
  </>
}
