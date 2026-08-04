export interface PhotoMetadata {
  iso: string;
  focalLength: string;
  aperture: string;
  shutterSpeed: string;
  takenAt: string;
  make: string;
  model: string;
  lensModel: string;
}

export interface BundlePhoto {
  id: string;
  file: File;
  objectUrl: string;
  width: number;
  height: number;
  metadata: PhotoMetadata;
}

export interface ImageBundle {
  id: string;
  name: string;
  photos: BundlePhoto[];
}
