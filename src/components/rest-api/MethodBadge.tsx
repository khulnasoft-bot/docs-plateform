import { HttpMethod } from '../../types/restApi';

interface MethodBadgeProps {
  method: HttpMethod;
  size?: 'xs' | 'sm';
  className?: string;
}

const METHOD_STYLES: Record<HttpMethod, string> = {
  GET: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/70',
  POST: 'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900/70',
  PATCH: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/70',
  PUT: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/70',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/70',
};

export function MethodBadge({ method, size = 'sm', className = '' }: MethodBadgeProps) {
  const sizeClass =
    size === 'xs'
      ? 'w-[42px] px-1 py-0.5 text-[10px] leading-none'
      : 'px-2 py-0.5 text-[11px] leading-tight';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded border font-mono font-semibold tracking-wide ${sizeClass} ${METHOD_STYLES[method]} ${className}`}
    >
      {method}
    </span>
  );
}
