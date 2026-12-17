import { searchPersonKey, searchPersonProfilePath } from '../../utils/searchPerson'
import { GlobalSearchForm } from '../../components/GlobalSearchForm'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { setSeoMeta } from '../../utils/seo'
import { useAuth } from '../../../app/AppProviders'
import { pidpAppLoginUrl } from '../../../config/pidp'
import { OrgImage } from '../../components/media/OrgImage'
import { getActivePortalProfileConfig } from '../../../config/portalFeatures'
import { loadOrganizationFunds, type FundOrganization } from '../../components/organizationFunds'

const ORG_API_BASE = '/api/org'
const MIN_QUERY_LEN = 2
const CACHE_MAX = 20

function orgUrl(path: string) {
  if (!path.startsWith('/')) return `${ORG_API_BASE}/${path}`
  return `${ORG_API_BASE}${path}`
}

type SearchOrganization = {
  id: string
  name: string
  slug: string
  description?: string | null
  image_url?: string | null
  membership_count?: number
  upcoming_events_count?: number
}

type SearchEvent = {
  id: string
  title: string
  slug: string
  description?: string | null
  starts_at?: string | null
  location?: string | null
  image_url?: string | null
}

type SearchUser = {
  user_id: string
  user_name: string
  slug?: string | null
  contact_slug?: string | null
  headline?: string | null
  bio?: string | null
  photo_url?: string | null
  upcoming_events_count?: number
}

type SearchCacheEntry = {
  personalized?: boolean
  orgs: SearchOrganization[]
  events: SearchEvent[]
  users: SearchUser[]
}

function formatEventDate(value?: string | null): string {
  if (!value) return 'Date TBD'
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return 'Date TBD'
  return dt.toLocaleString()
}

export function GlobalSearchPage() {
  const portalProfile = getActivePortalProfileConfig()
  const { token, user } = useAuth()
  const [searchParams] = useSearchParams()
  const q = (searchParams.get('q') || '').trim()
  const requestedScope = (searchParams.get('scope') || 'all').trim().toLowerCase()
  const scope = requestedScope === 'orgs' || requestedScope === 'events' || requestedScope === 'people' ? requestedScope : 'all'

  const [status, setStatus] = useState('')
  const [orgs, setOrgs] = useState<SearchOrganization[]>([])
  const [events, setEvents] = useState<SearchEvent[]>([])
  const [users, setUsers] = useState<SearchUser[]>([])
  const [personalized, setPersonalized] = useState(false)
  const [groupLinks, setGroupLinks] = useState<Record<string, string>>({})
  const [groupSource, setGroupSource] = useState<SearchOrganization | null>(null)
  const [funds, setFunds] = useState<FundOrganization[]>([])
  const [fundStatus, setFundStatus] = useState('')
  const [fundAssignments, setFundAssignments] = useState<Record<string, string>>({})
  const cacheRef = useRef<Map<string, SearchCacheEntry>>(new Map())
  const draggedOrgId = useRef('')

  useEffect(() => {
    setSeoMeta({
      title: `${q ? `Search: ${q}` : 'Search'} • ${portalProfile.portalTitle}`,
      description: q
        ? `Search organizations, events, and people for "${q}".`
        : 'Search organizations, events, and people in Org Portal.',
      canonicalUrl: `${window.location.origin}/search${
        q ? `?q=${encodeURIComponent(q)}${scope !== 'all' ? `&scope=${encodeURIComponent(scope)}` : ''}` : ''
      }`,
      type: 'website',
    })
  }, [q, scope, portalProfile.portalTitle])

  useEffect(() => { cacheRef.current.clear() }, [token, user?.id])

  useEffect(() => {
    if (q.length < MIN_QUERY_LEN) {
      setStatus('Enter at least 2 characters to search.')
      setOrgs([])
      setEvents([])
      setUsers([])
      return
    }

    setPersonalized(false)
    const cacheKey = `${user?.id || "guest"}:${q}`
    const cached = token ? undefined : cacheRef.current.get(cacheKey)
    if (cached) {
      cacheRef.current.delete(cacheKey)
      cacheRef.current.set(cacheKey, cached)
      setStatus('')
      setOrgs(cached.orgs)
      setEvents(cached.events)
      setUsers(cached.users)
      return
    }

    const controller = new AbortController()
    setStatus('Searching...')

    fetch(orgUrl(`/api/network/search?q=${encodeURIComponent(q)}&limit=40`), {
      signal: controller.signal, cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then(async response => {
        if (!response.ok) throw new Error('Search is unavailable right now')
        const data = await response.json() as SearchCacheEntry
        if (controller.signal.aborted) return
        const orgRows = data.orgs
        const eventRows = data.events
        const userRows = data.users
        const next: SearchCacheEntry = {
          orgs: Array.isArray(orgRows) ? orgRows : [],
          events: Array.isArray(eventRows) ? eventRows : [],
          users: Array.isArray(userRows) ? userRows : [],
        }
        if (!token) cacheRef.current.set(cacheKey, next)
        if (cacheRef.current.size > CACHE_MAX) {
          const oldestKey = cacheRef.current.keys().next().value
          if (oldestKey) cacheRef.current.delete(oldestKey)
        }
        setPersonalized(data.personalized === true)
        setOrgs(next.orgs)
        setEvents(next.events)
        setUsers(next.users)
        setStatus('')
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) return
        setOrgs([])
        setEvents([])
        setUsers([])
        setStatus(err instanceof Error ? err.message : 'Search failed')
      })

    return () => controller.abort()
  }, [q, token, user?.id])

  useEffect(() => { setGroupLinks({}); setGroupSource(null) }, [q])

  const orgGroups = useMemo(() => {
    const parent = new Map(orgs.map(org => [org.id, org.id]))
    const find = (id: string): string => {
      const next = parent.get(id) || id
      if (next === id) return id
      const root = find(next)
      parent.set(id, root)
      return root
    }
    const unite = (left: string, right: string) => {
      const leftRoot = find(left); const rightRoot = find(right)
      if (leftRoot !== rightRoot) parent.set(leftRoot, rightRoot)
    }
    const firstByName = new Map<string, string>()
    orgs.forEach(org => {
      const normalizedName = org.name.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
      const first = firstByName.get(normalizedName)
      if (first) unite(org.id, first); else firstByName.set(normalizedName, org.id)
    })
    Object.entries(groupLinks).forEach(([source, target]) => {
      if (parent.has(source) && parent.has(target)) unite(source, target)
    })
    const groups = new Map<string, SearchOrganization[]>()
    orgs.forEach(org => {
      const root = find(org.id)
      groups.set(root, [...(groups.get(root) || []), org])
    })
    return [...groups.entries()].map(([id, members]) => ({ id, members }))
  }, [groupLinks, orgs])

  const fundParent = useMemo(() => {
    const normalizedQuery = q.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    return orgs.find(org => org.name.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() === normalizedQuery)
  }, [orgs, q])

  useEffect(() => {
    setFunds([]); setFundAssignments({})
    if (!fundParent) { setFundStatus(''); return }
    const controller = new AbortController()
    setFundStatus('Loading registered funds…')
    void loadOrganizationFunds(fundParent, fetch, controller.signal)
      .then(result => { if (!controller.signal.aborted) { setFunds(result); setFundStatus('') } })
      .catch(error => { if (!controller.signal.aborted) setFundStatus(error instanceof Error ? error.message : 'Unable to load registered funds') })
    return () => controller.abort()
  }, [fundParent?.id, fundParent?.name])

  const addToGroup = (source: SearchOrganization, target: SearchOrganization) => {
    if (source.id === target.id) return
    setGroupLinks(current => ({ ...current, [source.id]: target.id }))
    setGroupSource(null)
  }

  const fundCandidateGroups = useMemo(() => funds.length ? orgGroups.filter(({ members }) => members.some(org =>
    funds.some(fund => fund.id === org.id) || /\b(fund|funds|investment|venture capital)\b/i.test(org.name)
  )) : orgGroups, [funds, orgGroups])
  const fundCandidateIds = useMemo(() => new Set(fundCandidateGroups.flatMap(({ members }) => members.map(org => org.id))), [fundCandidateGroups])
  const otherOrganizations = useMemo(() => funds.length ? orgs.filter(org => !fundCandidateIds.has(org.id)) : [], [fundCandidateIds, funds.length, orgs])

  const total = useMemo(() => orgs.length + events.length + users.length, [events.length, orgs.length, users.length])

  return (
    <section className="panel search-page">
      <h1 style={{ marginTop: 0 }}>Search</h1>
      <GlobalSearchForm key={q} initialQuery={q} />
      {token && personalized && !status && <p className="muted">Ranked for you using your memberships, connections, registrations, and favorites.</p>}
      {status ? <p className="muted">{status}</p> : <p className="muted">{total} results</p>}
      {orgs.length>1&&!funds.length?<p className="muted search-group-help">Organizations with the same name are grouped automatically. Drag any organization card onto another group, or use the group buttons. Grouping changes only this view.</p>:null}

      {!status ? (
        <div className={`search-page-grid${fundParent && (fundStatus || funds.length > 0) ? ' has-fund-workspace' : ''}`}>
          {scope !== 'events' && scope !== 'people' && fundParent && (fundStatus || funds.length > 0) ? (
            <section className="portal-card search-page-section search-fund-section" aria-label={`${fundParent.name} fund consolidation`}>
              <header className="search-fund-section-heading"><h2>Sort records into {fundParent.name} funds</h2><div><strong>{Object.keys(fundAssignments).length} staged</strong>{Object.keys(fundAssignments).length ? <button type="button" onClick={()=>setFundAssignments({})}>Reset</button> : null}</div></header>
              <p className="muted">Each box is an existing fund record. Drag a possible duplicate here, or choose its fund from the organization card. Nothing is merged or saved yet.</p>
              {fundStatus ? <p role="status" className="muted">{fundStatus}</p> : null}
              <div className="search-fund-tray">
                {funds.map(fund => {
                  const assigned = orgs.filter(org => fundAssignments[org.id] === fund.id)
                  return <article key={fund.id} className={`search-fund-target${assigned.length ? ' has-assigned-records' : ''}`}
                    onDragOver={event=>{if(draggedOrgId.current){event.preventDefault();event.dataTransfer.dropEffect='move'}}}
                    onDrop={event=>{event.preventDefault();const sourceId=event.dataTransfer.getData('application/x-orgportal-organization')||draggedOrgId.current;if(sourceId&&sourceId!==fund.id)setFundAssignments(current=>({...current,[sourceId]:fund.id}));draggedOrgId.current=''}}>
                    <header><Link to={`/orgs/${encodeURIComponent(fund.slug)}`}>{fund.name}</Link><span className="muted">{assigned.length} record{assigned.length===1?'':'s'} placed here</span></header>
                    <div className="search-fund-candidates">
                      {assigned.length ? assigned.map(org=><span key={org.id} className="search-fund-candidate">{org.name}<button type="button" aria-label={`Remove ${org.name} from ${fund.name}`} onClick={()=>setFundAssignments(current=>{const next={...current};delete next[org.id];return next})}>×</button></span>) : <span className="muted">Drop a matching organization here</span>}
                    </div>
                  </article>
                })}
              </div>
            </section>
          ) : null}
          {scope !== 'events' && scope !== 'people' ? (
            <section id="search-orgs" className="portal-card search-page-section">
            <h2>{funds.length ? `Possible fund records (${fundCandidateGroups.reduce((count, group) => count + group.members.length, 0)})` : 'Organizations'}</h2>
            {funds.length ? <p className="muted search-section-intro">Assign a record to the fund it duplicates. Leave distinct programs unassigned.</p> : null}
            {orgs.length === 0 ? <p className="muted">No matching organizations.</p> : null}
            <div className="search-page-list">
              {fundCandidateGroups.map(({ id, members: group }) => (
                <article key={id} className="search-result-group"
                  onDragOver={event=>{if(draggedOrgId.current&&!group.some(org=>org.id===draggedOrgId.current)){event.preventDefault();event.dataTransfer.dropEffect='move'}}}
                  onDrop={event=>{event.preventDefault();const source=orgs.find(item=>item.id===(event.dataTransfer.getData('application/x-orgportal-organization')||draggedOrgId.current));if(source&&!group.some(org=>org.id===source.id))addToGroup(source,group[0]);draggedOrgId.current=''}}>
                  <header className="search-group-heading"><strong>{group[0].name}</strong><span className="muted">{group.length} match{group.length===1?'':'es'}</span>
                    {groupSource&&!group.some(org=>org.id===groupSource.id)?<button type="button" onClick={()=>addToGroup(groupSource,group[0])}>Add to this group</button>:null}
                  </header>
                  <div className="search-group-members">
                  {group.map(org=><div key={org.id} className={`search-page-item search-page-org search-group-member${groupSource?.id===org.id?' is-group-source':''}`} draggable
                    onDragStart={event=>{draggedOrgId.current=org.id;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('application/x-orgportal-organization',org.id)}}
                    onDragEnd={()=>{draggedOrgId.current=''}}>
                    <OrgImage src={org.image_url} alt="" className="search-result-icon" />
                    <div className="search-result-main"><Link to={`/orgs/${encodeURIComponent(org.slug)}`} className="search-result-title">{org.name}</Link>
                    <span className="muted search-result-meta">{org.membership_count ?? 0} members • {org.upcoming_events_count ?? 0} upcoming events</span>
                    {org.description ? <span className="search-result-description">{org.description}</span> : null}</div>
                    <div className="search-result-actions">
                    {funds.length?<label className="search-fund-picker"><span className="sr-only">Place {org.name} into a fund</span><select value={fundAssignments[org.id]||''} onChange={event=>setFundAssignments(current=>{const next={...current};if(event.target.value)next[org.id]=event.target.value;else delete next[org.id];return next})}><option value="">Keep separate</option>{funds.filter(fund=>fund.id!==org.id).map(fund=><option key={fund.id} value={fund.id}>{fund.name}</option>)}</select></label>:<button type="button" onClick={()=>setGroupSource(current=>current?.id===org.id?null:org)}>{groupSource?.id===org.id?'Cancel':'Combine duplicate…'}</button>}
                    {token?<Link to={`/chat?start=group&org=${encodeURIComponent(org.slug)}`}>Message</Link>:<a href={pidpAppLoginUrl(`/chat?start=group&org=${encodeURIComponent(org.slug)}`)}>Message</a>}</div>
                  </div>)}
                  </div>
                </article>
              ))}
            </div>
            {otherOrganizations.length ? <details className="search-other-organizations"><summary>Other organization matches ({otherOrganizations.length})</summary><div>{otherOrganizations.map(org=><Link key={org.id} to={`/orgs/${encodeURIComponent(org.slug)}`}>{org.name}</Link>)}</div></details> : null}
            </section>
          ) : null}

          {scope !== 'orgs' && scope !== 'people' ? (
            <section id="search-events" className="portal-card search-page-section">
            <h2>Events</h2>
            {events.length === 0 ? <p className="muted">No matching events.</p> : null}
            <div className="search-page-list">
              {events.map((eventItem) => (
                <Link key={eventItem.id} to={`/events/${encodeURIComponent(eventItem.slug)}`} className="search-page-item">
                  {eventItem.image_url ? (
                    <img
                      src={eventItem.image_url}
                      alt={eventItem.title}
                      className="search-result-icon"
                    />
                  ) : null}
                  <div className="search-result-main"><strong>{eventItem.title}</strong>
                  <span className="muted">
                    {formatEventDate(eventItem.starts_at)}
                    {eventItem.location ? ` • ${eventItem.location}` : ''}
                  </span>
                  {eventItem.description ? <span className="search-result-description">{eventItem.description}</span> : null}</div>
                </Link>
              ))}
            </div>
            </section>
          ) : null}

          {scope !== 'orgs' && scope !== 'events' ? (
            <section id="search-people" className="portal-card search-page-section">
            <h2>People</h2>
            {users.length === 0 ? <p className="muted">No matching people.</p> : null}
            <div className="search-page-list">
              {users.map((person) => (
                <article key={person.user_id} className="search-page-item">
                  {person.photo_url ? (
                    <img
                      src={person.photo_url}
                      alt={person.user_name}
                      className="search-result-icon is-person"
                    />
                  ) : null}
                  <div className="search-result-main"><Link to={searchPersonProfilePath(person)} className="search-result-title">
                    {person.user_name}
                  </Link>
                  <span className="muted">
                    {person.headline || `${person.upcoming_events_count ?? 0} upcoming hosted events`}
                  </span>
                  {person.bio ? <span className="search-result-description">{person.bio}</span> : null}</div>
                  {token ? (
                    <Link
                      to={`/chat?start=dm&user=${encodeURIComponent(searchPersonKey(person))}`}
                      className="btn-primary"
                      style={{ textDecoration: 'none', width: 'fit-content', marginTop: 4 }}
                    >
                      Message
                    </Link>
                  ) : (
                    <a
                      href={pidpAppLoginUrl(`/chat?start=dm&user=${encodeURIComponent(searchPersonKey(person))}`)}
                      className="btn-primary"
                      style={{ textDecoration: 'none', width: 'fit-content', marginTop: 4 }}
                    >
                      Message
                    </a>
                  )}
                </article>
              ))}
            </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
