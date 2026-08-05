import { useEffect, useState, useCallback } from 'react';
import { useStore } from '../store';
import { isValidImageFile, loadPhoto } from '../core/photo';
import type { BundlePhoto } from '../core/types';
import { countGeneratedSlides, MAX_SLIDES } from '../core/geometry';
import { downloadBlob, generateMasterZip } from '../core/zip';
import { BundleCard } from './BundleCard';

export function App() {
  const { bundles, addBundle } = useStore();
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [exportingAll, setExportingAll] = useState(false);

  const processFiles = useCallback(async (files: FileList | File[]) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    const validFiles: File[] = [];
    const rejected: string[] = [];

    for (const file of files) {
      if (isValidImageFile(file)) {
        validFiles.push(file);
      } else {
        rejected.push(file.name);
      }
    }

    try {
      const photos: BundlePhoto[] = [];
      const loadErrors: string[] = [];

      for (const file of validFiles) {
        try {
          photos.push(await loadPhoto(file));
        } catch (e) {
          const msg = e instanceof Error ? e.message : 'Unknown error';
          loadErrors.push(`${file.name}: ${msg}`);
        }
      }

      if (photos.length > 0) addBundle(photos);
      const errors = [
        ...(rejected.length > 0
          ? [`Unsupported files: ${rejected.join(', ')}. Use JPEG, PNG, or WebP.`]
          : []),
        ...loadErrors,
      ];
      if (errors.length > 0) setError(errors.join('\n'));
    } finally {
      setLoading(false);
    }
  }, [addBundle, loading]);

  const handleExportAll = useCallback(async () => {
    setExportingAll(true);
    setError(null);
    try {
      downloadBlob(await generateMasterZip(bundles), 'shots2ig.zip');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Master export failed');
    } finally {
      setExportingAll(false);
    }
  }, [bundles]);

  const handleClearAll = useCallback(() => {
    if (confirm('Clear all bundles and photos? This cannot be undone.')) {
      useStore.getState().clearAll();
    }
  }, []);

  const hasInvalidBundle = bundles.some((bundle) => {
    const count = countGeneratedSlides(bundle.photos);
    return count === 0 || count > MAX_SLIDES;
  });

  useEffect(() => {
    const handleDragOver = (e: DragEvent) => { e.preventDefault(); };
    const handleDrop = (e: DragEvent) => { e.preventDefault(); };
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);
    return () => {
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
    };
  }, []);

  const clearError = () => setError(null);

  return (
    <div className="app">
      <header className="app-header">
        <h1>shots2ig</h1>
        <p className="subtitle">Generate Instagram-ready photo carousels. All processing stays on your device.</p>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <pre>{error}</pre>
          <button onClick={clearError} aria-label="Dismiss error">&times;</button>
        </div>
      )}

      {bundles.length === 0 ? (
        loading ? (
          <div className="drop-zone" aria-busy="true">
            <div className="loading-overlay" role="status" aria-live="polite">
              <div className="spinner spinner-lg" aria-hidden="true" />
              <p>Loading photos&hellip;</p>
            </div>
          </div>
        ) : (
          <DropZone
            dragOver={dragOver}
            setDragOver={setDragOver}
            onFiles={processFiles}
          />
        )
      ) : (
        <>
          <div className="bundles-grid">
            {bundles.map((bundle) => (
              <BundleCard key={bundle.id} bundle={bundle} />
            ))}
          </div>
          <div className="master-actions">
            <button
              className="btn-text"
              onClick={handleClearAll}
              disabled={loading || exportingAll}
            >
              Clear all
            </button>
            <button
              className="btn-primary"
              onClick={handleExportAll}
              disabled={loading || exportingAll || hasInvalidBundle}
            >
              {exportingAll ? 'Exporting all…' : 'Export all bundles'}
            </button>
          </div>
          <div
            className={`drop-zone-sm ${dragOver ? 'drag-over' : ''}`}
            aria-busy={loading}
            onDragEnter={() => setDragOver(true)}
            onDragLeave={() => setDragOver(false)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files.length) {
                processFiles(e.dataTransfer.files);
              }
            }}
          >
            {loading ? (
              <div className="loading-overlay loading-overlay-sm" role="status" aria-live="polite">
                <div className="spinner" aria-hidden="true" />
                <p>Loading photos&hellip;</p>
              </div>
            ) : (
              <>
                <p>Drop more photos here to create a new bundle</p>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  multiple
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length) {
                      processFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                  id="file-input-small"
                  className="sr-only"
                />
                <label htmlFor="file-input-small" className="btn-secondary">Select files</label>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function DropZone({
  dragOver,
  setDragOver,
  onFiles,
}: {
  dragOver: boolean;
  setDragOver: (v: boolean) => void;
  onFiles: (files: FileList) => void;
}) {
  return (
    <div
      className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
      onDragEnter={() => setDragOver(true)}
      onDragLeave={() => setDragOver(false)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files.length) {
          onFiles(e.dataTransfer.files);
        }
      }}
    >
      <div className="drop-zone-content">
        <p className="drop-zone-icon">&#128247;</p>
        <h2>Drop your photos here</h2>
        <p>JPEG, PNG, or WebP files</p>
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          multiple
          onChange={(e) => {
            if (e.target.files && e.target.files.length) {
              onFiles(e.target.files);
              e.target.value = '';
            }
          }}
          id="file-input"
          className="sr-only"
        />
        <label htmlFor="file-input" className="btn-primary">Select files</label>
      </div>
    </div>
  );
}
