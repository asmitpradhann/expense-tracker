import ProfileForm from '../components/settings/ProfileForm'
import PageHeader from '../components/ui/PageHeader'

export default function Settings() {
  return (
    <>
      <PageHeader title="Settings" description="Manage your profile, password and preferences." />
      <div className="space-y-4">
        <ProfileForm />
      </div>
    </>
  )
}
