import React, { useState } from 'react';
import type { KeyId } from '../../types/keyIds';
import { useTrainerStore } from '../../store/trainerStore';
import { KEY_LABELS } from '../walkthrough/keyLabels';
import {
  buildRecipeShareUrl,
  recipeToMathProblemJson,
  type RecordedRecipe,
} from '../../utils/recipeCodec';
import {
  Check,
  Circle,
  Copy,
  Download,
  Play,
  Square,
  Trash2,
  Undo2,
  Share2,
} from 'lucide-react';

interface KeystrokeRecorderBarProps {
  isRecording: boolean;
  recordedKeys: KeyId[];
  recipeTitle: string;
  recipeNote: string;
  isReplaying: boolean;
  onToggleRecord: () => void;
  onTitleChange: (title: string) => void;
  onNoteChange: (note: string) => void;
  onUndoKey: () => void;
  onClearKeys: () => void;
  onReplay: () => void;
  onStopReplay: () => void;
}

export const KeystrokeRecorderBar: React.FC<KeystrokeRecorderBarProps> = ({
  isRecording,
  recordedKeys,
  recipeTitle,
  recipeNote,
  isReplaying,
  onToggleRecord,
  onTitleChange,
  onNoteChange,
  onUndoKey,
  onClearKeys,
  onReplay,
  onStopReplay,
}) => {
  const locale = useTrainerStore((s) => s.locale);
  const isVi = locale === 'vi';
  const [copied, setCopied] = useState(false);

  const buildCurrentRecipe = (): RecordedRecipe => ({
    v: 1,
    title: recipeTitle.trim() || (isVi ? 'Chuỗi phím SC-X1' : 'SC-X1 Keystroke Recipe'),
    note: recipeNote.trim() || undefined,
    keys: recordedKeys,
  });

  const handleCopyShareLink = async () => {
    if (recordedKeys.length === 0) return;
    const url = buildRecipeShareUrl(buildCurrentRecipe());
    try {
      await navigator.clipboard.writeText(url);
      window.history.replaceState(null, '', `#${url.split('#')[1]}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(isVi ? 'Sao chép liên kết chia sẻ:' : 'Copy share link:', url);
    }
  };

  const handleExportJson = () => {
    if (recordedKeys.length === 0) return;
    const problemJson = recipeToMathProblemJson(buildCurrentRecipe());
    const blob = new Blob([JSON.stringify(problemJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${problemJson.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      className="rounded-lg border p-3 space-y-2.5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: isRecording ? 'var(--accent)' : 'var(--border-hairline)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Share2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.1em]">
            {isVi ? 'Ghi & Chia Sẻ Chuỗi Phím' : 'Keystroke Recorder & Share'}
          </span>
          {recordedKeys.length > 0 && (
            <span
              className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded border"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
            >
              {recordedKeys.length} {isVi ? 'phím' : 'keys'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRecord}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition border"
            style={
              isRecording
                ? { backgroundColor: '#dc2626', borderColor: '#dc2626', color: '#ffffff' }
                : { backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }
            }
          >
            {isRecording ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                {isVi ? 'Dừng ghi' : 'Stop'}
              </>
            ) : (
              <>
                <Circle className="w-3 h-3 fill-[#e85d2a] text-[#e85d2a]" />
                {isVi ? 'Ghi phím' : 'Record'}
              </>
            )}
          </button>

          {recordedKeys.length > 0 && (
            <>
              <button
                type="button"
                onClick={isReplaying ? onStopReplay : onReplay}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer border"
                style={{
                  backgroundColor: isReplaying ? 'var(--accent)' : 'var(--bg-app)',
                  borderColor: isReplaying ? 'var(--accent)' : 'var(--border-hairline)',
                  color: isReplaying ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                {isReplaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {isReplaying ? (isVi ? 'Dừng' : 'Stop') : (isVi ? 'Phát lại' : 'Replay')}
              </button>

              <button
                type="button"
                onClick={onUndoKey}
                title={isVi ? 'Xóa phím cuối' : 'Undo last key'}
                className="p-1 rounded-md border cursor-pointer hover:opacity-80"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClearKeys}
                title={isVi ? 'Xóa toàn bộ' : 'Clear all'}
                className="p-1 rounded-md border cursor-pointer hover:opacity-80"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {(isRecording || recordedKeys.length > 0) && (
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <input
              type="text"
              value={recipeTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder={isVi ? 'Tiêu đề mẹo bấm (vd: Det ma trận 3×3)...' : 'Recipe title (e.g. 3×3 Matrix Det)...'}
              className="px-2.5 py-1 rounded-md text-xs border outline-none"
              style={{
                backgroundColor: 'var(--bg-app)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
            <input
              type="text"
              value={recipeNote}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder={isVi ? 'Ghi chú ngắn (tùy chọn)...' : 'Short note (optional)...'}
              className="px-2.5 py-1 rounded-md text-xs border outline-none"
              style={{
                backgroundColor: 'var(--bg-app)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {recordedKeys.length > 0 ? (
            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto py-0.5">
              {recordedKeys.map((kId, idx) => (
                <span
                  key={`${kId}-${idx}`}
                  className="font-mono-tech text-[10px] font-semibold px-1.5 py-0.5 rounded border"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {KEY_LABELS[kId]}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isVi
                ? 'Đang ghi: hãy bấm bất kỳ chuỗi phím nào trên máy SC-X1 — máy sẽ tự lưu từng phím để chia sẻ link.'
                : 'Recording: press any sequence on SC-X1 — each keystroke is captured for instant link sharing.'}
            </p>
          )}

          {recordedKeys.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white cursor-pointer transition"
                style={{ backgroundColor: copied ? '#16a34a' : 'var(--accent)' }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied
                  ? isVi
                    ? 'Đã copy link chia sẻ!'
                    : 'Share link copied!'
                  : isVi
                  ? 'Copy Link Chia Sẻ (#recipe)'
                  : 'Copy Shareable Link'}
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer hover:opacity-85"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-app)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                {isVi ? 'Xuất JSON (Đóng góp PR)' : 'Export JSON (PR)'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
