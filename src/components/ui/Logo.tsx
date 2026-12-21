import { useT } from '~/i18n'

/** Logo : le symbole (image fournie) + le nom en typographie. */
export function Logo({ tone = 'dark', compact = false }: { tone?: 'dark' | 'light'; compact?: boolean }) {
  const t = useT()
  return (
    <span className="inline-flex items-center gap-2 sm:gap-3">
      <span className={`grid shrink-0 place-items-center ${tone === 'light' ? 'size-14 rounded-2xl bg-cream p-1.5' : 'size-9 min-[360px]:size-10 sm:size-12'}`}>
        <picture>
          <source srcSet="/brand/logo-mark-240.webp" type="image/webp" />
          <img src="/brand/logo-mark-240.png" alt="" width={240} height={190} className="h-auto w-full" />
        </picture>
      </span>
      {!compact && (
        <span className={`font-display text-[0.9rem] min-[360px]:text-[1.05rem] sm:text-[1.25rem] font-bold leading-[1.05] tracking-[-0.02em] ${tone === 'light' ? 'text-cream' : 'text-fg'}`}>
          Semeurs
          <br />
          d'Espérance
          <span className="sr-only"> — {t.common.org.motto}</span>
        </span>
      )}
    </span>
  )
}
