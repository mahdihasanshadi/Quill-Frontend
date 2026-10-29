'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useSession } from '@/src/features/auth/application/session-context';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/src/shared/presentation/components/ui/avatar';
import { Button } from '@/src/shared/presentation/components/ui/button';
import { Input } from '@/src/shared/presentation/components/ui/input';
import { Label } from '@/src/shared/presentation/components/ui/label';
import { Skeleton } from '@/src/shared/presentation/components/ui/skeleton';
import { Textarea } from '@/src/shared/presentation/components/ui/textarea';
import { ALLOWED_AVATAR_TYPES, MAX_AVATAR_BYTES } from '../domain/types';
import {
  ProfileRequestError,
  fetchProfile,
  presignUpload,
  updateProfile,
  uploadToBucket,
} from '../infrastructure/profile-api';
import { profileCopy } from './copy';

type Banner = { tone: 'success' | 'error'; text: string } | null;

export function ProfileScreen() {
  const { authedFetch, updateUser } = useSession();
  const hasLoaded = useRef(false);

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [banner, setBanner] = useState<Banner>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;

    fetchProfile(authedFetch)
      .then((profile) => {
        setDisplayName(profile.displayName);
        setBio(profile.bio ?? '');
        setAvatarUrl(profile.avatarUrl);
        setLoadState('ready');
      })
      .catch(() => setLoadState('failed'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBanner(null);

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setBanner({ tone: 'error', text: profileCopy.errors.avatarWrongType });
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setBanner({ tone: 'error', text: profileCopy.errors.avatarTooLarge });
      return;
    }

    setIsUploading(true);
    try {
      const presigned = await presignUpload(authedFetch, {
        kind: 'avatar',
        contentType: file.type,
        contentLength: file.size,
      });
      await uploadToBucket(presigned, file);
      // The URL only reaches the profile via the save button — the upload
      // itself must not silently mutate the account.
      setAvatarUrl(presigned.publicUrl);
    } catch (error) {
      const isUpload =
        error instanceof ProfileRequestError && error.apiError.code === 'UPLOAD_FAILED';
      setBanner({
        tone: 'error',
        text: isUpload ? profileCopy.errors.uploadFailed : profileCopy.errors.unknown,
      });
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner(null);
    setFieldError(null);

    if (!displayName.trim()) {
      setFieldError(profileCopy.errors.displayNameRequired);
      return;
    }
    if (bio.trim().length > 280) {
      setFieldError(profileCopy.errors.bioTooLong);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateProfile(authedFetch, {
        displayName: displayName.trim(),
        bio: bio.trim() === '' ? null : bio.trim(),
        avatarUrl,
      });
      updateUser(updated);
      setBanner({ tone: 'success', text: profileCopy.saved });
    } catch (error) {
      const message =
        error instanceof ProfileRequestError ? error.message : profileCopy.errors.unknown;
      setBanner({ tone: 'error', text: message });
    } finally {
      setIsSaving(false);
    }
  }

  if (loadState === 'loading') {
    return (
      <div className="flex w-full max-w-md flex-col gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (loadState === 'failed') {
    return <p className="text-sm text-destructive">{profileCopy.loadFailed}</p>;
  }

  const { fields } = profileCopy;

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-6">
      {banner && (
        <p
          role={banner.tone === 'error' ? 'alert' : 'status'}
          className={
            banner.tone === 'error'
              ? 'rounded-md bg-destructive/10 p-3 text-sm text-destructive'
              : 'rounded-md bg-secondary p-3 text-sm text-secondary-foreground'
          }
        >
          {banner.text}
        </p>
      )}

      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
          <AvatarFallback>{displayName.charAt(0).toUpperCase() || '?'}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? fields.avatar.uploading : fields.avatar.changeCta}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_AVATAR_TYPES.join(',')}
            className="hidden"
            aria-label={fields.avatar.label}
            onChange={handleAvatarChange}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="displayName">{fields.displayName.label}</Label>
        <Input
          id="displayName"
          placeholder={fields.displayName.placeholder}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          aria-invalid={!!fieldError}
        />
        {fieldError && <p className="text-sm text-destructive">{fieldError}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bio">{fields.bio.label}</Label>
        <Textarea
          id="bio"
          placeholder={fields.bio.placeholder}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
        />
        <p className="text-xs text-muted-foreground">{bio.trim().length}/280</p>
      </div>

      <Button type="submit" disabled={isSaving || isUploading}>
        {isSaving ? profileCopy.saving : profileCopy.save}
      </Button>
    </form>
  );
}
