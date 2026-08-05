import { useState, useCallback, useRef } from 'react';
import { useStore } from '../store';
import type { BundlePhoto, ImageBundle } from '../core/types';
import { countGeneratedSlides, MAX_SLIDES } from '../core/geometry';
import { isValidImageFile, loadPhoto } from '../core/photo';
import { generateBundleZip, downloadBlob } from '../core/zip';
import { sanitizeBundleName } from '../core/sanitize';
import { PhotoList } from './PhotoList';

export function BundleCard({ bundle }: { bundle: ImageBundle }) {
  const { updateBundleName, removeBundle, addPhotosToBundle } = useStore();
  const [nameDraft, setNameDraft] = useState(bundle.name);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const dragCounterRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const slideCount = countGeneratedSlides(bundle.photos);
  const invalid = slideCount === 0 || slideCount > MAX_SLIDES;

  const handleNameSave = useCallback(() => {
    updateBundleName(bundle.id, nameDraft || bundle.name);
  }, [bundle.id, bundle.name, nameDraft, updateBundleName]);

  const handleFileAdd = useCallback(async (files: FileList | File[]) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    const selected = Array.from(files);
    const validFiles = selected.filter(isValidImageFile);
    const rejected = selected.filter((file) => !isValidImageFile(file));
    const loaded: BundlePhoto[] = [];
    const errors = rejected.map((file) => `${file.name}: unsupported file type`);
    try {
      for (const file of validFiles) {
        try {
          loaded.push(await loadPhoto(file));
        } catch (e) {
          errors.push(`${file.name}: ${e instanceof Error ? e.message : 'Unknown error'}`);
        }
      }
      if (loaded.length > 0) addPhotosToBundle(bundle.id, loaded);
      if (errors.length > 0) setError(errors.join('\n'));
    } finally {
      setLoading(false);
    }
  }, [bundle.id, addPhotosToBundle, loading]);

  const handleDownload = useCallback(async () => {
    setProcessing(true);
    setError(null);
    try {
      const blob = await generateBundleZip(bundle);
      const name = sanitizeBundleName(bundle.name, 0);
      downloadBlob(blob, `${name}.zip`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed');
    } finally {
      setProcessing(false);
    }
  }, [bundle]);

  return (
    <div
      className={[
        'bundle-card',
        invalid && 'invalid',
        loading && 'loading',
        dragOver && 'drag-over',
      ].filter(Boolean).join(' ')}
      aria-busy={loading}
      onDragEnter={() => {
        dragCounterRef.current += 1;
        if (dragCounterRef.current === 1) setDragOver(true);
      }}
      onDragLeave={() => {
        dragCounterRef.current -= 1;
        if (dragCounterRef.current === 0) setDragOver(false);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounterRef.current = 0;
        setDragOver(false);
        if (e.dataTransfer.files.length) {
          handleFileAdd(e.dataTransfer.files);
        }
      }}
    >
      <div className="bundle-loading-overlay" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <span className="sr-only">Loading photos…</span>
      </div>
      <div className="bundle-header">
        <div className="bundle-name-group">
          <input
            ref={inputRef}
            className="bundle-name-input"
            value={nameDraft}
            maxLength={120}
            disabled={loading}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={handleNameSave}
            onKeyDown={(e) => { if (e.key === 'Enter') handleNameSave(); }}
            aria-label="Bundle name"
          />
          <div className="bundle-stats">
            <span>{bundle.photos.length} photo{bundle.photos.length !== 1 ? 's' : ''}</span>
            <span className={invalid ? 'slide-count-error' : 'slide-count-ok'}>
              {slideCount} / {MAX_SLIDES} slides{invalid && ' — Too many!'}
            </span>
            {dragOver && <span className="drop-hint">Drop to add photos</span>}
          </div>
        </div>

        <div className="bundle-actions">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            multiple
            disabled={loading}
            onChange={(e) => {
              if (e.target.files?.length) {
                handleFileAdd(e.target.files);
                e.target.value = '';
              }
            }}
            id={`file-add-${bundle.id}`}
            className="sr-only"
          />
          <label htmlFor={`file-add-${bundle.id}`} className="btn-secondary btn-sm" aria-disabled={loading} title={loading ? 'Loading photos...' : 'Add photos'}>{loading ? 'Loading...' : '+ Add'}</label>

          <button
            className="btn-primary btn-sm"
            onClick={handleDownload}
            disabled={processing || loading || invalid}
            title={invalid ? 'Too many slides' : 'Download ZIP'}
          >
            {processing ? 'Exporting...' : 'Export ZIP'}
          </button>

          <button
            className="btn-text btn-sm"
            onClick={() => { if (confirm('Delete this entire bundle? This cannot be undone.')) removeBundle(bundle.id); }}
            disabled={loading}
            title="Delete bundle"
          >
            Delete
          </button>
        </div>
      </div>

      {error && <div className="bundle-error" role="alert">{error}</div>}

      <PhotoList bundle={bundle} disabled={loading} />
    </div>
  );
}
