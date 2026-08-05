import { useState } from 'react';
import { useStore } from '../store';
import type { BundlePhoto } from '../core/types';
import { MetadataEditor } from './MetadataEditor';

export function PhotoRow({
  photo,
  bundleId,
  index,
  isCover,
  totalPhotos,
  disabled,
  onMoveUp,
  onMoveDown,
}: {
  photo: BundlePhoto;
  bundleId: string;
  index: number;
  isCover: boolean;
  totalPhotos: number;
  disabled: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const removePhoto = useStore((s) => s.removePhoto);
  const [expanded, setExpanded] = useState(false);

  const handleRemove = () => {
    if (confirm(`Remove "${photo.file.name}" from this bundle?`)) {
      removePhoto(bundleId, photo.id);
    }
  };

  const cssClass = photo.width > photo.height ? 'orientation-landscape' : 'orientation-portrait';
  const metadataId = `metadata-${photo.id}`;

  return (
    <div className="photo-row">
      <div className="photo-thumb-wrap">
        <img
          src={photo.objectUrl}
          alt={photo.file.name}
          className="photo-thumb"
          loading="lazy"
        />
      </div>

      <div className="photo-info">
        <span className="photo-filename" title={photo.file.name}>{photo.file.name}</span>
        <span className="photo-dims">{photo.width} &times; {photo.height} <span className={cssClass}>{photo.width > photo.height ? 'landscape' : 'portrait'}</span></span>
        {isCover && <span className="cover-badge">Cover</span>}
      </div>

      <div className="photo-controls">
        <div className="order-controls">
          <button
            onClick={onMoveUp}
            disabled={disabled || !onMoveUp}
            aria-label="Move up"
            className="btn-icon"
          >
            &#9650;
          </button>
          <span className="order-index">{index + 1}/{totalPhotos}</span>
          <button
            onClick={onMoveDown}
            disabled={disabled || !onMoveDown}
            aria-label="Move down"
            className="btn-icon"
          >
            &#9660;
          </button>
        </div>

        <button
          className="btn-icon btn-expand"
          onClick={() => setExpanded(!expanded)}
          disabled={disabled}
          aria-label={expanded ? 'Collapse metadata' : 'Expand metadata'}
          aria-expanded={expanded}
          aria-controls={metadataId}
        >
          {expanded ? '▼ Meta' : '▶ Meta'}
        </button>

        <button
          className="btn-remove"
          onClick={handleRemove}
          disabled={disabled}
          aria-label={`Remove ${photo.file.name}`}
          title="Remove"
        >
          &times;
        </button>
      </div>

      {expanded && (
        <div className="photo-metadata-panel" id={metadataId}>
          <MetadataEditor bundleId={bundleId} photo={photo} disabled={disabled} />
        </div>
      )}
    </div>
  );
}
