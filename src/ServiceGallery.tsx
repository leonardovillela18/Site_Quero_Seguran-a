import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Service = { title: string; photos: string[] };

export function ServiceGallery({ service: { title, photos } }: { service: Service }) {
  const [index, setIndex] = useState(0);
  const move = (step: number) => setIndex(i => (i + step + photos.length) % photos.length);
  return (
    <section className="service-gallery" aria-label={title}>
      <img src={photos[index]} loading="lazy" alt={title} />
      {photos.length > 1 && <>
        <button type="button" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft /></button>
        <button type="button" aria-label="Próxima foto" onClick={() => move(1)}><ChevronRight /></button>
        <small aria-live="polite">{index + 1} / {photos.length}</small>
      </>}
    </section>
  );
}
