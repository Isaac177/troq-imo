import { LogOut, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, Button, Popover, Select } from '@mungini/ui-web';

type AccountMenuProps = {
  name: string;
  email: string;
  common: (key: string) => string;
  logout: () => void;
  language: string;
  changeLanguage: (language: string) => void;
};

export const AccountMenu = ({ name, email, common, logout, language, changeLanguage }: AccountMenuProps) => (
  <Popover
    align="end"
    className="w-60 p-2"
    trigger={
      <Button variant="ghost" size="icon" aria-label={common('accountMenu')} title={common('accountMenu')}>
        {name ? <Avatar name={name} /> : <UserRound aria-hidden="true" />}
      </Button>
    }
  >
    <div className="min-w-0 px-2 py-2">
      {name ? <p className="truncate text-body font-semibold">{name}</p> : null}
      <p className="truncate text-label text-muted-foreground">{email}</p>
    </div>
    <div className="px-2 pb-2 sm:hidden">
      <Select options={[{ value: 'en', label: common('english') }, { value: 'fr', label: common('french') }]} value={language} onValueChange={changeLanguage} ariaLabel={common('language')} />
    </div>
    <Link to="/settings" className="flex h-9 items-center gap-2 rounded-lg px-2 text-body transition-colors duration-200 ease-in-out hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
      <UserRound className="size-4" aria-hidden="true" />
      {common('profile')}
    </Link>
    <button type="button" onClick={logout} className="flex h-9 w-full items-center gap-2 rounded-lg px-2 text-left text-body transition-colors duration-200 ease-in-out hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
      <LogOut className="size-4" aria-hidden="true" />
      {common('signOut')}
    </button>
  </Popover>
);
