import * as React from 'react'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  resolveProfileImageFile,
  resolveProfileImageUrl,
} from '../utils/profile-image'

export function useProfileImageEditor() {
  const { user, updateAvatar } = useAuth()
  const currentImage = user?.avatarUrl ?? null
  const [draft, setDraft] = React.useState<string | null | undefined>(undefined)
  const [url, setUrl] = React.useState('')
  const [isResolving, setIsResolving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const preview = draft === undefined ? currentImage : draft
  const hasPendingChange = draft !== undefined && draft !== currentImage

  const previewImageUrl = async (value: string) => {
    setError(null)
    setDraft(undefined)
    setIsResolving(true)
    try {
      const resolved = await resolveProfileImageUrl(value)
      setDraft(resolved)
      toast.success('Image resolved. Save it to apply to your profile.')
      return true
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to load that image.'
      )
      return false
    } finally {
      setIsResolving(false)
    }
  }

  const previewImageFile = async (file: File) => {
    setError(null)
    setDraft(undefined)
    setIsResolving(true)
    try {
      const resolved = await resolveProfileImageFile(file)
      setDraft(resolved)
      toast.success('Image is ready. Save it to apply to your profile.')
      return true
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to process that file.'
      )
      return false
    } finally {
      setIsResolving(false)
    }
  }

  const save = () => {
    if (draft === undefined) {
      setError('Choose an image URL or upload a file first.')
      return false
    }
    setError(null)
    try {
      updateAvatar(draft)
      setDraft(undefined)
      setUrl('')
      toast.success('Profile image updated across the workspace.')
      return true
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to save the image.'
      )
      return false
    }
  }

  const remove = () => {
    if (!currentImage) return false
    setError(null)
    try {
      updateAvatar(null)
      setDraft(undefined)
      setUrl('')
      toast.success('Custom profile image removed.')
      return true
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to remove the image.'
      )
      return false
    }
  }

  const cancel = () => {
    setDraft(undefined)
    setUrl('')
    setError(null)
  }

  return {
    preview,
    currentImage,
    hasPendingChange,
    isResolving,
    error,
    url,
    setUrl,
    clearError: () => setError(null),
    previewImageUrl,
    previewImageFile,
    save,
    remove,
    cancel,
  }
}
