import { Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button, Select, ThemeToggle, ToastViewport, cn } from '@mungini/ui-web';
import { SidebarNav } from './SidebarNav';
import NotificationBellMenu from '@/components/notifications/NotificationBellMenu';
import ShellRateInput from './ShellRateInput';
import { AccountMenu } from './AccountMenu';
import { useAppShell } from '@/hooks/layout/useAppShell';

export default function AppShell() {
  const shell = useAppShell();

  return (
    <div className="h-dvh overflow-hidden bg-muted">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 w-[240px] bg-muted transition-transform duration-200 ease-in-out lg:translate-x-0',
          shell.menuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-[52px] items-center justify-between px-4">
          <img src="/brand/mungini-logo.svg" alt={shell.common('appName')} className="h-7 w-auto" />
          <Button variant="ghost" size="icon" onClick={shell.closeMenu} aria-label={shell.common('closeMenu')} title={shell.common('closeMenu')} className="lg:hidden">
            <X aria-hidden="true" />
          </Button>
        </div>
        <div className="max-h-[calc(100dvh-52px)] overflow-y-auto">
          <SidebarNav modules={shell.modules} activePath={shell.activePath} label={shell.admin} counts={shell.counts} onNavigate={shell.closeMenu} />
        </div>
      </aside>

      {shell.menuOpen ? <button type="button" className="fixed inset-0 z-20 bg-scrim/40 transition-opacity duration-200 ease-in-out lg:hidden" aria-label={shell.common('closeMenu')} onClick={shell.closeMenu} /> : null}

      <div className="flex h-full min-h-0 flex-col lg:pl-[240px]">
        <header className="relative z-10 flex h-[52px] shrink-0 items-center gap-2 bg-muted px-3 md:px-5">
          <Button variant="ghost" size="icon" onClick={shell.toggleMenu} aria-label={shell.common('openMenu')} title={shell.common('openMenu')} className="lg:hidden">
            <Menu aria-hidden="true" />
          </Button>
          <div className="min-w-0 flex-1" />
          <ShellRateInput />
          <div className="w-[130px] md:w-[160px]">
            <Select options={shell.cities} value={shell.city} onValueChange={shell.setCity} ariaLabel={shell.common('city')} placeholder={shell.common('city')} />
          </div>
          <div className="hidden w-[120px] sm:block">
            <Select
              options={[
                { value: 'en', label: shell.common('english') },
                { value: 'fr', label: shell.common('french') },
              ]}
              value={shell.language}
              onValueChange={shell.changeLanguage}
              ariaLabel={shell.common('language')}
            />
          </div>
          <NotificationBellMenu />
          <ThemeToggle lightLabel={shell.common('switchToLight')} darkLabel={shell.common('switchToDark')} />
          <AccountMenu name={shell.name} email={shell.email} common={shell.common} logout={shell.logout} language={shell.language} changeLanguage={shell.changeLanguage} />
        </header>
        <main key={shell.activePath} className="mx-2 mb-2 min-h-0 flex-1 overflow-hidden rounded-2xl bg-background md:mx-3 md:mb-3">
          <div className="h-full overflow-y-auto overscroll-contain px-3 py-4 md:px-8 md:py-6">
            <Outlet />
          </div>
        </main>
      </div>
      <ToastViewport />
    </div>
  );
}
