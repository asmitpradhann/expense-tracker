import DeleteAccount from '../components/settings/DeleteAccount'
import PasswordForm from '../components/settings/PasswordForm'
import ProfileForm from '../components/settings/ProfileForm'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { useTheme } from '../context/ThemeContext'

export default function Settings() {
  const { theme, toggleTheme } = useTheme()

  return (
    <>
      <PageHeader title="Settings" description="Manage your profile, password and preferences." />
      <div className="space-y-4">
        <ProfileForm />
        <PasswordForm />

        <Card title="Appearance">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={theme === 'dark'} onChange={toggleTheme} className="size-4" />
            Dark mode
          </label>
          <p className="mt-1 text-xs text-gray-500">Saved on this device.</p>
        </Card>

        <DeleteAccount />
      </div>
    </>
  )
}
