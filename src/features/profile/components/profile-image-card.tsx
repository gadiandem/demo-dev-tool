import * as React from 'react'
import {
  CircleAlert,
  ImagePlus,
  Link2,
  Loader2,
  Save,
  Trash2,
  Upload,
} from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/use-auth'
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
import { UserAvatar } from '@/components/user-avatar'
import { useProfileImageEditor } from '@/features/profile/hooks/use-profile-image-editor'

export function ProfileImageCard() {
  const { user } = useAuth()
  const editor = useProfileImageEditor()

  if (!user) return null

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) void editor.previewImageFile(file)
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <CardTitle className='flex items-center gap-2 text-base'>
              <ImagePlus className='size-4 text-teal-700' />
              Profile image
            </CardTitle>
            <CardDescription>
              Use a direct image URL or upload a file. After saving, the image
              appears in the header, sidebar and profile card.
            </CardDescription>
          </div>
          {editor.hasPendingChange && (
            <Badge variant='warning' className='shrink-0'>
              Preview only
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className='space-y-5'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
          <UserAvatar
            name={user.name}
            src={editor.preview}
            alt='Profile image preview'
            className='size-24 ring-4 ring-teal-50'
            fallbackClassName='bg-teal-50 text-2xl font-semibold text-teal-800'
          />
          <div className='max-w-xl space-y-1.5 text-sm text-muted-foreground'>
            <p>
              Supported files: PNG, JPG or WebP, up to 2 MB. Uploaded images are
              center-cropped to a square, resized to 512 × 512 and stored in this
              browser.
            </p>
            <p className='text-xs'>
              Links must point directly to a readable http(s) image. A broken
              image falls back to your initials.
            </p>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-2'>
          <div className='space-y-2'>
            <Label htmlFor='profile-image-url' className='flex items-center gap-1.5'>
              <Link2 className='size-3.5 text-muted-foreground' />
              Image URL
            </Label>
            <div className='flex gap-2'>
              <Input
                id='profile-image-url'
                type='url'
                inputMode='url'
                autoComplete='off'
                placeholder='https://example.com/avatar.png'
                value={editor.url}
                onChange={(event) => {
                  editor.setUrl(event.target.value)
                  editor.clearError()
                }}
                disabled={editor.isResolving}
              />
              <Button
                type='button'
                variant='outline'
                onClick={() => void editor.previewImageUrl(editor.url)}
                disabled={editor.isResolving || !editor.url.trim()}
              >
                {editor.isResolving ? (
                  <Loader2 className='animate-spin' />
                ) : (
                  <Link2 />
                )}
                Preview
              </Button>
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='profile-image-file' className='flex items-center gap-1.5'>
              <Upload className='size-3.5 text-muted-foreground' />
              Upload file
            </Label>
            <Input
              id='profile-image-file'
              type='file'
              accept='image/png,image/jpeg,image/webp'
              onChange={handleFileChange}
              disabled={editor.isResolving}
              className='cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs file:font-medium'
            />
          </div>
        </div>

        {editor.error && (
          <Alert variant='destructive'>
            <CircleAlert className='size-4' />
            <AlertTitle>Image not accepted</AlertTitle>
            <AlertDescription>{editor.error}</AlertDescription>
          </Alert>
        )}

        <div className='flex flex-wrap gap-2 border-t pt-4'>
          <Button
            type='button'
            onClick={editor.save}
            disabled={!editor.hasPendingChange || editor.isResolving}
          >
            <Save />
            Save image
          </Button>
          {editor.hasPendingChange && (
            <Button
              type='button'
              variant='outline'
              onClick={editor.cancel}
              disabled={editor.isResolving}
            >
              Cancel
            </Button>
          )}
          {editor.currentImage && (
            <Button
              type='button'
              variant='ghost'
              className='text-destructive hover:text-destructive'
              onClick={editor.remove}
              disabled={editor.isResolving}
            >
              <Trash2 />
              Remove custom image
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
