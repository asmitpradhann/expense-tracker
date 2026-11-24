import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'

// placeholder for pages that are not built yet
export default function ComingSoon({ title, description, phase }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState title="Coming soon" message={`This page will be added in Phase ${phase}.`} />
      </Card>
    </>
  )
}
