import React, { useRef, useState } from 'react';
import { Download, FastForward, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react';
import { TOTAL_EPISODES } from '../data/sagas';
import { Button, Card, Dialog, Input, Separator, Switch } from './core-ui';
import { SaveGuide } from './SaveGuide';

interface JumpSettingsDialogProps {
  open: boolean;
  onClose: () => void;
  defaultSkipFiller: boolean;
  currentHighestEp: number;
  onMarkUpTo: (ep: number, skipFiller: boolean) => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onImportJSON: (text: string) => boolean;
  onResetAll: () => void;
}

export const JumpSettingsDialog: React.FC<JumpSettingsDialogProps> = ({
  open,
  onClose,
  defaultSkipFiller,
  currentHighestEp,
  onMarkUpTo,
  onExportJSON,
  onExportCSV,
  onImportJSON,
  onResetAll,
}) => {
  const [epInput, setEpInput] = useState(String(currentHighestEp || 100));
  const [skipFiller, setSkipFiller] = useState(defaultSkipFiller);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setEpInput(String(currentHighestEp || 100));
      setSkipFiller(defaultSkipFiller);
      setConfirmReset(false);
    }
  }, [open, currentHighestEp, defaultSkipFiller]);

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(epInput, 10);
    if (Number.isNaN(num) || num < 1) return;
    onMarkUpTo(Math.min(TOTAL_EPISODES, num), skipFiller);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Guard BEFORE reading into memory to prevent accidental tab freeze/DoS
    if (file.size > 2_000_000) {
      onImportJSON('INVALID_OVERSIZED_FILE');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = onImportJSON(reader.result);
        if (ok) onClose();
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        setConfirmReset(false);
        onClose();
      }}
      title="Quick Jump & Data Backup"
      description="Catch up in seconds, back up your log, or export your full watchlist."
    >
      <div className="space-y-6">
        {/* Quick Jump */}
        <form onSubmit={handleJump} className="space-y-3">
          <div>
            <h3 className="type-eyebrow-s" style={{ color: 'var(--text-link)' }}>
              Quick Jump
            </h3>
            <p className="mt-1 type-text-s" style={{ color: 'var(--text-secondary)' }}>
              Already mid-series? Enter your latest episode to mark 1 through that number watched.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={TOTAL_EPISODES}
              value={epInput}
              onChange={(e) => setEpInput(e.target.value)}
              placeholder="e.g. 516"
              aria-label="Episode number"
              className="w-36"
            />
            <Button type="submit" variant="primary">
              <FastForward className="h-4 w-4" />
              Mark 1–{epInput || '?'}
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: 'Post-East Blue (61)', ep: 61 },
              { label: 'Post-Enies Lobby (325)', ep: 325 },
              { label: 'Timeskip (516)', ep: 516 },
              { label: 'Start Wano (890)', ep: 890 },
              { label: 'Egghead (1086)', ep: 1086 },
            ].map((preset) => (
              <Button
                key={preset.ep}
                variant="secondary"
                size="small"
                onClick={() => setEpInput(String(preset.ep))}
              >
                {preset.label}
              </Button>
            ))}
          </div>
          <Switch
            checked={skipFiller}
            onChange={setSkipFiller}
            label="Skip pure filler episodes when jumping"
          />
        </form>

        <Separator />

        {/* Backup & Export */}
        <div className="space-y-3">
          <div>
            <h3 className="type-eyebrow-s" style={{ color: 'var(--text-primary)' }}>
              Backup & Export
            </h3>
            <p className="mt-1 type-text-s" style={{ color: 'var(--text-muted)' }}>
              All progress saves automatically in your browser. Download a file to move devices.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onExportJSON}>
              <Download className="h-4 w-4" />
              Export JSON Backup
            </Button>
            <Button variant="secondary" onClick={onExportCSV}>
              <FileSpreadsheet className="h-4 w-4" />
              Export CSV List
            </Button>
            <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Import JSON
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        <SaveGuide compact />

        <Separator />

        {/* Danger Zone */}
        <Card subtle className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="type-text-s" style={{ color: 'var(--text-primary)' }}>
              Clear all watch progress
            </p>
            <p className="type-text-xs" style={{ color: 'var(--text-muted)' }}>
              Resets watched episodes, movies, ratings, and notes.
            </p>
          </div>
          {!confirmReset ? (
            <Button variant="secondary" isDanger onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="tertiary-alt" size="small" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                isDanger
                size="small"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                Confirm Reset
              </Button>
            </div>
          )}
        </Card>
      </div>
    </Dialog>
  );
};
