import ThemeToggle from '../components/layout/ThemeToggle'
import DeleteAccount from '../components/settings/DeleteAccount'
import PasswordForm from '../components/settings/PasswordForm'
import ProfileForm from '../components/settings/ProfileForm'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { useTheme } from '../context/ThemeContext'

export default function Settings() {
  const { theme } = useTheme()

  return (
    <>
      <PageHeader title="Settings" description="Manage your profile, password and preferences." />
      <div className="space-y-4">
        <ProfileForm />
        <PasswordForm />

        <Card title="Appearance">
          <div className="flex items-center gap-3 text-sm">
            <ThemeToggle className="border border-gray-300 dark:border-gray-600" />
            <span>
              {theme === 'dark' ? 'Dark' : 'Light'} mode is on. Click the icon to switch.
            </span>
          </div>
          <p className="mt-2 text-xs text-gray-500">Saved on this device.</p>
        </Card>

        <DeleteAccount />
      </div>
    </>
  )
}
