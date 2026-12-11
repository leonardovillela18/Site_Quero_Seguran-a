import type { ComponentPropsWithoutRef } from 'react';

type PhotoProps = ComponentPropsWithoutRef<'img'> & { fallback?: string };

export function Photo({ fallback, ...props }: PhotoProps) {
  return (
    <img {...props} onError={event => {
      const image = event.currentTarget;
      if (fallback && image.getAttribute('src') !== fallback) image.src = fallback;
    }} />
  );
}
