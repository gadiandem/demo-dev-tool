import { Link } from '@tanstack/react-router'
import { LogOut, UserRound } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/use-auth'
import useDialogState from '@/hooks/use-dialog-state'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { UserAvatar } from '@/components/user-avatar'

export function ProfileDropdown() {
  const { user } = useAuth()
  const [signOutOpen, setSignOutOpen] = useDialogState()

  if (!user) return null

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='relative size-8 rounded-full'
            aria-label='Open profile menu'
            title='Open profile menu'
          >
            <UserAvatar name={user.name} src={user.avatarUrl} className='size-8' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-60' align='end'>
          <DropdownMenuLabel className='font-normal'>
            <div className='flex items-center gap-2'>
              <UserAvatar name={user.name} src={user.avatarUrl} className='size-8' />
              <div className='flex flex-col gap-1'>
                <span className='text-sm font-medium'>{user.name}</span>
                <span className='text-xs text-muted-foreground'>
                  {user.email}
                </span>
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link to='/profile'>
                <UserRound />
                Profile
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant='destructive'
            onClick={() => setSignOutOpen(true)}
          >
            <LogOut />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={!!signOutOpen} onOpenChange={setSignOutOpen} />
    </>
  )
}
