import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar'
import { cn, getDisplayNameInitials } from '@/lib/utils'

type UserAvatarProps = {
  name: string
  src?: string | null
  alt?: string
  className?: string
  fallbackClassName?: string
}

export function UserAvatar({
  name,
  src,
  alt,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  return (
    <Avatar className={cn('shrink-0', className)}>
      {src ? (
        <AvatarImage
          src={src}
          alt={alt ?? `${name || 'User'} profile image`}
          className='object-cover'
          referrerPolicy='no-referrer'
        />
      ) : null}
      <AvatarFallback className={fallbackClassName}>
        {getDisplayNameInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
