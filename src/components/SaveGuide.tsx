import React from 'react';
import { AlertTriangle, CheckCircle2, HardDrive } from 'lucide-react';

interface SaveGuideProps {
  compact?: boolean;
}

export const SaveGuide: React.FC<SaveGuideProps> = ({ compact = false }) => {
  return (
    <div
      className={compact ? 'rounded-xl border p-3.5 space-y-3 text-xs' : 'space-y-4 text-sm'}
      style={
        compact
          ? {
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-secondary)',
            }
          : { color: 'var(--text-secondary)' }
      }
    >
      {/* How it works */}
      <div className="space-y-1.5">
        <p
          className="flex items-center gap-2 font-bold"
          style={{ color: 'var(--op-gold-bright)' }}
        >
          <HardDrive className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} />
          How your account &amp; progress are saved
        </p>
        <ul className="space-y-1 pl-5 list-disc leading-relaxed">
          <li>
            Everything saves <strong style={{ color: 'var(--text-primary)' }}>only on this device &amp; browser</strong> — nothing is sent to a server, so there are no email limits and it works offline.
          </li>
          <li>
            Each email gets its <strong style={{ color: 'var(--text-primary)' }}>own separate encrypted save box</strong> (AES-256-GCM), locked with a key derived from your password. Two people sharing this browser never mix progress.
          </li>
          <li>
            Refreshing the page clears the in-memory key, so just sign back in with the same email &amp; password to unlock your save.
          </li>
        </ul>
      </div>

      {/* What NOT to do */}
      <div
        className="rounded-lg border p-3 space-y-1.5"
        style={{
          borderColor: 'rgba(242, 56, 69, 0.45)',
          backgroundColor: 'rgba(242, 56, 69, 0.08)',
        }}
      >
        <p
          className="flex items-center gap-2 font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--amp-red)' }} />
          What NOT to do (so you don&apos;t lose data)
        </p>
        <ul className="space-y-1 pl-5 list-disc leading-relaxed">
          <li>
            <strong style={{ color: 'var(--text-primary)' }}>Don&apos;t clear browser site data / cookies</strong> for this site — it permanently deletes your local account and save.
          </li>
          <li>
            <strong style={{ color: 'var(--text-primary)' }}>Don&apos;t use Incognito / Private mode</strong> for your main tracker — closing the window wipes all progress.
          </li>
          <li>
            <strong style={{ color: 'var(--text-primary)' }}>Don&apos;t forget your password</strong> — there is no cloud server and no password reset. Without it, your encrypted save cannot be opened.
          </li>
          <li>
            <strong style={{ color: 'var(--text-primary)' }}>Don&apos;t expect auto-sync across devices</strong> — a new phone, PC, or browser starts empty until you import a backup.
          </li>
          <li>
            <strong style={{ color: 'var(--text-primary)' }}>Don&apos;t use CCleaner or storage-wiping extensions</strong> on this domain without backing up first.
          </li>
        </ul>
      </div>

      {/* What TO do */}
      <div className="space-y-1.5">
        <p
          className="flex items-center gap-2 font-bold"
          style={{ color: 'var(--op-gold-bright)' }}
        >
          <CheckCircle2 className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} />
          How to keep your save safe forever
        </p>
        <ul className="space-y-1 pl-5 list-disc leading-relaxed">
          <li>
            Click <strong style={{ color: 'var(--text-primary)' }}>Jump &amp; Backup → Export JSON Backup</strong> regularly and keep the file in Google Drive or your files.
          </li>
          <li>
            To move to a phone or new PC, open Log Pose there, create an account, and click <strong style={{ color: 'var(--text-primary)' }}>Jump &amp; Backup → Import JSON</strong>.
          </li>
          <li>
            Note: exported <code className="px-1 rounded" style={{ backgroundColor: 'var(--bg-elevated)' }}>.json</code> backups are readable files (not password-locked), so store them safely and you can restore even if you forget your password.
          </li>
        </ul>
      </div>
    </div>
  );
};
