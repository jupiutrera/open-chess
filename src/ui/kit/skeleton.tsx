import { type CSSProperties } from 'react'
import { BoardLayout } from '../../board/BoardLayout'

/* Skeletons: shapes that match the content they stand in for, with a soft shimmer */
export function Skeleton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <div className={`skeleton rounded-md ${className}`} style={style} aria-hidden />
}

/** An inline bar the height of a line of text. */
export function SkeletonText({ width = '6ch', className = '' }: { width?: string | number; className?: string }) {
  return <span className={`skeleton inline-block h-[0.8em] translate-y-[0.1em] rounded ${className}`} style={{ width }} aria-hidden />
}

/** Placeholder rows shaped like the game list. */
export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-line" aria-busy>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="h-5 w-5 rounded-full" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-4" style={{ width: `${62 - ((i * 17) % 24)}%` }} />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-6 w-14" />
        </div>
      ))}
    </div>
  )
}

/** Board screen placeholder: player bars, board and side panel in the real layout. */
export function BoardScreenSkeleton({ side = true }: { side?: boolean }) {
  // BoardLayout pads the bars on phones; the bar's own padding only adds the desktop inset
  const bar = (
    <div className="flex h-12 items-center gap-2.5 lg:px-0.5">
      <Skeleton className="h-10 w-10" />
      <Skeleton className="h-4 w-28" />
      <Skeleton className="ml-auto h-9 w-24" />
    </div>
  )
  return (
    // display: contents keeps the layout as BoardLayout builds it
    <div className="contents" aria-busy>
      <BoardLayout
        top={bar}
        bottom={bar}
        board={<Skeleton className="aspect-square w-full rounded" />}
        side={
          side && (
            <div className="flex flex-col gap-3 rounded-ui-lg bg-panel p-4 lg:h-full">
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-5" style={{ width: `${88 - ((i * 13) % 30)}%` }} />
              ))}
              <div className="mt-auto grid grid-cols-4 gap-2">
                {Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="h-14 rounded-ui-lg" />
                ))}
              </div>
            </div>
          )
        }
      />
    </div>
  )
}

/** Hub page placeholder: title, a hero card and a grid of tiles. */
export function HubSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-8 pt-4 lg:px-6 lg:pt-6" aria-busy>
      <Skeleton className="mb-5 h-8 w-48" />
      <Skeleton className="mb-3 h-24 rounded-ui-lg" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-ui-lg" />
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-ui-lg bg-panel">
        <SkeletonRows count={4} />
      </div>
    </div>
  )
}

/** Setup screen placeholder (Play, a variant, two players): the start position beside the bot panel, as SetupLayout lays them out. */
export function SetupSkeleton() {
  return (
    <div className="mx-auto flex h-full max-w-6xl flex-col" aria-busy>
      <div className="flex shrink-0 items-center px-4 pb-3 pt-4 lg:px-6 lg:pt-6">
        <Skeleton className="h-8 w-40" />
      </div>
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-5 px-4 pb-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-6 lg:pb-6">
        <div className="hidden lg:block">
          <div className="mx-auto max-w-[min(100%,calc(100dvh-160px))]">
            <div className="mb-2 flex h-12 items-center gap-2.5">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="aspect-square w-full rounded" />
          </div>
        </div>
        <div className="flex min-h-0 flex-col overflow-hidden rounded-ui-lg bg-panel">
          <div className="flex shrink-0 items-center gap-3 border-b border-line p-3 lg:gap-4 lg:p-4">
            <Skeleton className="h-14 w-14 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-40 max-w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
          <div className="shrink-0 border-b border-line p-2 lg:p-3">
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="min-h-[132px] flex-1 space-y-2 overflow-hidden p-3">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
          <div className="shrink-0 space-y-3 border-t border-line p-3 lg:p-4">
            <Skeleton className="h-11 w-full" />
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
            </div>
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
