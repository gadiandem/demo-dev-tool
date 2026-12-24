import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  CircleAlert,
  CircleCheck,
  KeyRound,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { useAccountScope } from '@/features/auth/hooks/use-account-scope'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { PasswordInput } from '@/components/password-input'
import { UserAvatar } from '@/components/user-avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProfileImageCard } from './components/profile-image-card'

const displayNameSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters.')
    .max(60, 'Display name must be 60 characters or fewer.'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    message: 'New password must be different from the current password.',
    path: ['newPassword'],
  })

type DisplayNameValues = z.infer<typeof displayNameSchema>
type PasswordValues = z.infer<typeof passwordSchema>

export function ProfilePage() {
  const { user, updateDisplayName, changePassword } = useAuth()
  const scope = useAccountScope()
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = React.useState<string | null>(
    null
  )

  const displayNameForm = useForm<DisplayNameValues>({
    resolver: zodResolver(displayNameSchema),
    defaultValues: { displayName: user?.name ?? '' },
  })

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  if (!user) return null

  const onDisplayNameSubmit = (values: DisplayNameValues) => {
    try {
      updateDisplayName(values.displayName)
      displayNameForm.reset({ displayName: values.displayName.trim() })
      toast.success('Display name updated.')
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update display name.'
      )
    }
  }

  const onPasswordSubmit = async (values: PasswordValues) => {
    setPasswordError(null)
    setPasswordSuccess(null)
    try {
      await changePassword(values.currentPassword, values.newPassword)
      passwordForm.reset()
      setPasswordSuccess(
        'Password updated for this browser tab. Use it the next time you sign in.'
      )
      toast.success('Password updated.')
    } catch (error) {
      setPasswordError(
        error instanceof Error ? error.message : 'Unable to update password.'
      )
    }
  }

  return (
    <div className='space-y-7'>
      <div>
        <div className='mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700'>
          Account
        </div>
        <h1 className='text-3xl font-bold tracking-tight text-slate-950'>
          Profile settings
        </h1>
        <p className='mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground'>
          Update how your name appears across the demo and change the mock
          password used to sign in.
        </p>
      </div>

      <Alert variant='info'>
        <ShieldCheck className='size-4' />
        <AlertTitle>Demo profile data</AlertTitle>
        <AlertDescription>
          Display name and password stay in this browser tab with
          sessionStorage; the profile image is stored in this browser's
          localStorage so it survives reloads. Nothing is sent to a backend,
          and closing the tab resets the demo password to{' '}
          <code className='rounded bg-background px-1 py-0.5 text-xs'>demo</code>
          . Your email and role are read-only in this demo.
        </AlertDescription>
      </Alert>

      <div className='grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]'>
        <Card className='h-fit gap-0 py-0'>
          <CardContent className='p-6'>
            <div className='flex items-center gap-4'>
              <UserAvatar
                name={user.name}
                src={user.avatarUrl}
                className='size-16'
                fallbackClassName='text-xl font-semibold'
              />
              <div className='min-w-0'>
                <div className='truncate text-lg font-semibold'>
                  {user.name}
                </div>
                <div className='truncate text-sm text-muted-foreground'>
                  {user.email}
                </div>
              </div>
            </div>

            <div className='mt-6 space-y-4 border-t pt-5'>
              <div className='flex items-center gap-3 text-sm'>
                <Mail className='size-4 text-muted-foreground' />
                <span className='min-w-0 flex-1'>
                  <span className='block text-xs text-muted-foreground'>
                    Email
                  </span>
                  <span className='block truncate font-medium'>
                    {user.email}
                  </span>
                </span>
              </div>
              <div className='flex items-center gap-3 text-sm'>
                <UserRound className='size-4 text-muted-foreground' />
                <span className='min-w-0 flex-1'>
                  <span className='block text-xs text-muted-foreground'>
                    Role
                  </span>
                  <span className='mt-1 flex flex-wrap gap-1.5'>
                    <Badge variant='secondary'>{scope.role}</Badge>
                  </span>
                </span>
              </div>
              <div className='flex items-start gap-3 text-sm'>
                <ShieldCheck className='mt-0.5 size-4 text-muted-foreground' />
                <span className='min-w-0 flex-1'>
                  <span className='block text-xs text-muted-foreground'>
                    Allowed environments
                  </span>
                  <span className='mt-1 flex flex-wrap gap-1.5'>
                    {scope.environments.map((environment) => (
                      <Badge key={environment} variant='outline'>
                        {environment}
                      </Badge>
                    ))}
                  </span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className='min-w-0 space-y-6'>
          <ProfileImageCard />

          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-base'>
                <UserRound className='size-4 text-teal-700' />
                Display name
              </CardTitle>
              <CardDescription>
                This name appears in the sidebar, header profile menu and
                profile card.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                className='space-y-4'
                onSubmit={displayNameForm.handleSubmit(onDisplayNameSubmit)}
              >
                <div className='space-y-1.5'>
                  <Label htmlFor='display-name'>Display name</Label>
                  <Input
                    id='display-name'
                    autoComplete='name'
                    placeholder='Your display name'
                    aria-invalid={
                      displayNameForm.formState.errors.displayName
                        ? 'true'
                        : 'false'
                    }
                    {...displayNameForm.register('displayName')}
                  />
                  {displayNameForm.formState.errors.displayName && (
                    <p className='text-xs text-destructive'>
                      {displayNameForm.formState.errors.displayName.message}
                    </p>
                  )}
                  <p className='text-xs text-muted-foreground'>
                    2–60 characters. Spaces at the start and end are trimmed.
                  </p>
                </div>
                <Button
                  type='submit'
                  disabled={
                    !displayNameForm.formState.isDirty ||
                    displayNameForm.formState.isSubmitting
                  }
                >
                  <Save />
                  Save display name
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-base'>
                <KeyRound className='size-4 text-teal-700' />
                Change password
              </CardTitle>
              <CardDescription>
                The default demo password is{' '}
                <code className='rounded bg-muted px-1 py-0.5 text-xs'>
                  demo
                </code>
                . Choose a new password of at least 8 characters.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                className='space-y-4'
                onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
              >
                <div className='space-y-1.5'>
                  <Label htmlFor='current-password'>Current password</Label>
                  <PasswordInput
                    id='current-password'
                    autoComplete='current-password'
                    placeholder='Current password'
                    aria-invalid={
                      passwordForm.formState.errors.currentPassword
                        ? 'true'
                        : 'false'
                    }
                    {...passwordForm.register('currentPassword')}
                  />
                  {passwordForm.formState.errors.currentPassword && (
                    <p className='text-xs text-destructive'>
                      {
                        passwordForm.formState.errors.currentPassword.message
                      }
                    </p>
                  )}
                </div>

                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='new-password'>New password</Label>
                    <PasswordInput
                      id='new-password'
                      autoComplete='new-password'
                      placeholder='At least 8 characters'
                      aria-invalid={
                        passwordForm.formState.errors.newPassword
                          ? 'true'
                          : 'false'
                      }
                      {...passwordForm.register('newPassword')}
                    />
                    {passwordForm.formState.errors.newPassword && (
                      <p className='text-xs text-destructive'>
                        {passwordForm.formState.errors.newPassword.message}
                      </p>
                    )}
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='confirm-password'>Confirm new password</Label>
                    <PasswordInput
                      id='confirm-password'
                      autoComplete='new-password'
                      placeholder='Repeat the new password'
                      aria-invalid={
                        passwordForm.formState.errors.confirmPassword
                          ? 'true'
                          : 'false'
                      }
                      {...passwordForm.register('confirmPassword')}
                    />
                    {passwordForm.formState.errors.confirmPassword && (
                      <p className='text-xs text-destructive'>
                        {
                          passwordForm.formState.errors.confirmPassword
                            .message
                        }
                      </p>
                    )}
                  </div>
                </div>

                {passwordError && (
                  <Alert variant='destructive'>
                    <CircleAlert className='size-4' />
                    <AlertTitle>Could not update password</AlertTitle>
                    <AlertDescription>{passwordError}</AlertDescription>
                  </Alert>
                )}

                {passwordSuccess && (
                  <Alert variant='success'>
                    <CircleCheck className='size-4' />
                    <AlertTitle>Password updated</AlertTitle>
                    <AlertDescription>{passwordSuccess}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type='submit'
                  disabled={passwordForm.formState.isSubmitting}
                >
                  {passwordForm.formState.isSubmitting ? (
                    <Loader2 className='animate-spin' />
                  ) : (
                    <KeyRound />
                  )}
                  Update password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
