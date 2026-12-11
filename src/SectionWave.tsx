export function SectionWave({ reverse = false, footer = false }: { reverse?: boolean; footer?: boolean }) {
  const className = ['section-wave', reverse && 'section-wave-reverse', footer && 'section-wave-footer']
    .filter(Boolean)
    .join(' ');

  return <div className={className} aria-hidden="true" />;
}
