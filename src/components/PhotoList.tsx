import { useStore } from '../store';
import type { ImageBundle } from '../core/types';
import { PhotoRow } from './PhotoRow';

export function PhotoList({ bundle, disabled = false }: { bundle: ImageBundle; disabled?: boolean }) {
  const reorderPhotos = useStore((s) => s.reorderPhotos);

  return (
    <div className="photo-list">
      {bundle.photos.map((photo, index) => (
        <PhotoRow
          key={photo.id}
          photo={photo}
          bundleId={bundle.id}
          index={index}
          isCover={index === 0}
          totalPhotos={bundle.photos.length}
          disabled={disabled}
          onMoveUp={index > 0 ? () => reorderPhotos(bundle.id, index, index - 1) : undefined}
          onMoveDown={index < bundle.photos.length - 1 ? () => reorderPhotos(bundle.id, index, index + 1) : undefined}
        />
      ))}
    </div>
  );
}
