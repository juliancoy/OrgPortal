import { Navigate } from 'react-router-dom'
import { getActivePortalProfileConfig } from '../../config/portalFeatures'
import { getGroupSite } from '../../config/timebankCommunity'
import { specialtyResourcesForTenant } from '../../config/specialtyResources'
import { SpecialtyResourcesPanel } from '../components/SpecialtyResourcesPanel'

export function TenantResourcesPage() {
  const tenant = getGroupSite()
  const profile = getActivePortalProfileConfig()
  const resources = specialtyResourcesForTenant(tenant)
  if (!tenant) return <Navigate to="/" replace />

  return <>
    <section className="tenant-calendar-intro panel">
      <div>
        <p className="tenant-home-eyebrow">Resources</p>
        <h1>{profile.brandName} Resources</h1>
        <p className="portal-muted">Specialized maps, data workbooks, and research tools connected to this portal.</p>
      </div>
    </section>
    <SpecialtyResourcesPanel resources={resources} />
  </>
}
