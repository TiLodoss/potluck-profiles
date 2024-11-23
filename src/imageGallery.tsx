import { ReactElement } from 'react';
import './styles/image-gallery.scss';
import { GeneratorResult } from './imageGenerator';

type ImageGalleryProps = {
  results?: GeneratorResult[];
}

export function ImageGallery({ results }: ImageGalleryProps): ReactElement {
  return <div className="image-gallery">
    {
      results?.map((result, index) => <div className="image" key={index}>
        <img src={result.imageUrl} alt="" />
        <div className="description">
          {result.description}
        </div>
      </div>
      )}
  </div>
}