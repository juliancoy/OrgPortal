export const workspaceSections = [
  { title: null, links: [
    ['Home', '/'], ['Search everything', '/search'], ['Organizations', '/orgs'], ['People', '/people'],
    ['Upcoming events', '/events'], ['Calendar', '/calendar'], ['Chat', '/chat'],
  ] },
  { title: 'Ecosystem research', links: [
    ['Network explorer · all graph types', '/ecosystem/network'],
    ['3D network', '/ecosystem/network/3d'], ['4D network', '/ecosystem/network/4d'], ['WebGPU network', '/ecosystem/network/webgpu'], ['Research overview', '/ecosystem/network/overview'], ['Relationships & evidence', '/ecosystem/network/relationships'], ['Event history', '/ecosystem/network/events'],
    ['Funding performance', '/ecosystem/network/performance'], ['Interventions', '/ecosystem/network/interventions'], ['Nonprofit research', '/ecosystem/network/nonprofits'], ['Funding gap', '/ecosystem/network/funding'], ['Sources & help', '/ecosystem/network/help'],
  ] },
  { title: 'Community', links: [
    ['Communities', '/communities'], ['Following', '/following'], ['Register an organization', '/orgs/register'], ['Organization profile', '/orgs/profile'], ['Organization account', '/orgs/account'], ['Create an organization', '/create'], ['Create a business', '/create/for-profit'], ['Create a nonprofit', '/create/non-profit'],
  ] },
  { title: 'Events & coordination', links: [
    ['Find a meeting time', '/availability'], ['Meetings', '/meetings'], ['Calendar integrations', '/calendar/integrations'], ['Event management', '/orgs/events'], ['Venues', '/orgs/events/venues'],
  ] },
  { title: 'Community tools', links: [
    ['Timebanking', '/timebanking'], ['Governance', '/governance'], ['Email campaigns', '/email'], ['Business card intake', '/tools/business-cards'], ['Local newsletters', '/local/newsletters'], ['Health insurance', '/health-insurance'], ['Life insurance', '/life-insurance'], ['Property & casualty insurance', '/property-casualty-insurance'], ['Provider scheduling', '/provider-scheduling'], ['Departments', '/departments'], ['Organization initiatives', '/orgs/initiatives'], ['Editable initiatives', '/orgs/initiatives/editable'], ['Create an initiative', '/orgs/initiatives/new'], ['Propose a motion', '/governance/propose'], ['Parliamentary motions', '/governance/roberts'], ['LifeTech constitution', '/governance/documents/lifetech-constitution'],
  ] },
  { title: 'Finance', links: [
    ['Dena balances and activity', '/finance'], ['Send Dena', '/send'], ['Receive Dena', '/receive'],
    ['Send QCash', '/send?currency=QCash'], ['Receive QCash', '/receive?currency=QCash'], ['QCash network and mining', '/finance/qcash/mining'],
  ] },
  { title: 'Help', links: [['Service desk', '/support'], ['About OrgPortal', '/about'], ['Portal branding', '/branding'], ['Terms & privacy', '/terms']] },
  { title: 'Your account', links: [
    ['Dashboard', '/users/dashboard'], ['Profile', '/profile'], ['Settings', '/settings'], ['Notifications', '/settings/notifications'], ['ID card', '/id'], ['Get started', '/onboarding'], ['Email preferences', '/email/preferences'], ['Connect an AI assistant', '/users/mcp-connect'], ['Install Android app', '/android/install'],
  ] },
  { title: 'Administration', links: [
    ['System administration & abuse controls', '/admin'], ['Platform statistics', '/admin?tab=stats'], ['Accounts', '/admin?tab=users'], ['Operations', '/admin?tab=ops'], ['Print nametags', '/admin/nametags'], ['UBI settings', '/admin/ubi-settings'], ['Developer tools', '/dev-tools'], ['Test status', '/test-status'], ['Identity portal', '/pidp/'], ['Local services', '/services/'],
  ] },
] as const
