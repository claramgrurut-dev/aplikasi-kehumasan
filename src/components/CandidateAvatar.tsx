import { useState } from 'react';
import { getInitials } from '../utils/pipelineEngine';

interface CandidateAvatarProps {
  nama: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CandidateAvatar({ nama, avatarUrl, size = 'md' }: CandidateAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
        ? 'h-12 w-12 text-sm'
        : 'h-9 w-9 text-xs';

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={`Foto profil ${nama}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100`}
      />
    );
  }

  return (
    <div
      aria-label={`Inisial ${nama}`}
      className={`${sizeClass} rounded-lg border border-slate-200 bg-slate-100 text-slate-700 font-display font-semibold flex items-center justify-center shrink-0 select-none`}
    >
      {getInitials(nama)}
    </div>
  );
}
