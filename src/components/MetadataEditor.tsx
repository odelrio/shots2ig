import { useStore } from '../store';
import type { BundlePhoto } from '../core/types';

export function MetadataEditor({
  bundleId,
  photo,
  disabled = false,
}: {
  bundleId: string;
  photo: BundlePhoto;
  disabled?: boolean;
}) {
  const updatePhotoMetadata = useStore((s) => s.updatePhotoMetadata);
  const { metadata } = photo;

  const fields = [
    { key: 'iso', label: 'ISO', maxLength: 24 },
    { key: 'focalLength', label: 'Focal Length', maxLength: 24 },
    { key: 'aperture', label: 'Aperture', maxLength: 24 },
    { key: 'shutterSpeed', label: 'Shutter', maxLength: 24 },
    { key: 'takenAt', label: 'Date', maxLength: 40 },
    { key: 'make', label: 'Make', maxLength: 80 },
    { key: 'model', label: 'Model', maxLength: 80 },
    { key: 'lensModel', label: 'Lens', maxLength: 80 },
  ] as const;

  return (
    <div className="metadata-editor">
      {fields.map(({ key, label, maxLength }) => (
        <label key={key} className="metadata-field">
          <span className="metadata-label">{label}</span>
          <input
            type="text"
            maxLength={maxLength}
            disabled={disabled}
            value={metadata[key as keyof typeof metadata]}
            onChange={(e) =>
              updatePhotoMetadata(bundleId, photo.id, { [key]: e.target.value })
            }
            className="metadata-input"
          />
        </label>
      ))}
    </div>
  );
}
