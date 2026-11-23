import { Construction } from 'lucide-react'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'

/** Temporary page body for sections built in later phases. */
export default function ComingSoon({ title, description, phase }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState icon={Construction} title="Coming soon" message={`This section is built in Phase ${phase}.`} />
      </Card>
    </>
  )
}
