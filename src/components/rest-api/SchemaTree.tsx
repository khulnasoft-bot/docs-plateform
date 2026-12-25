import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { SchemaField } from '../../types/restApi';

interface SchemaTreeProps {
  fields: SchemaField[];
  depth?: number;
}

function SchemaRow({ field, depth }: { field: SchemaField; depth: number }) {
  const hasChildren = Array.isArray(field.children) && field.children.length > 0;
  const [expanded, setExpanded] = useState(depth === 0);

  return (
    <div className="border-t border-neutral-200/80 first:border-t-0 dark:border-neutral-800/80">
      <div
        className="flex flex-col gap-1 py-3"
        style={{ paddingLeft: `${depth * 16}px` }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {hasChildren ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={`${expanded ? 'Collapse' : 'Expand'} ${field.name} properties`}
              className="inline-flex items-center gap-1 rounded px-1 -ml-1 py-0.5 font-mono text-[13px] font-medium text-neutral-950 transition-colors hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />
              )}
              <span>{field.name}</span>
            </button>
          ) : (
            <span className="font-mono text-[13px] font-medium text-neutral-950 dark:text-white">
              {field.name}
            </span>
          )}

          <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
            {field.type}
          </span>

          {field.required && (
            <>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                ·
              </span>
              <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                required
              </span>
            </>
          )}
        </div>
        <p className="text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
          {field.description}
        </p>
      </div>

      {hasChildren && expanded && (
        <div className="border-t border-neutral-100 bg-neutral-50/50 px-3 dark:border-neutral-800/60 dark:bg-[#121212]/60">
          <SchemaTree fields={field.children!} depth={depth + 1} />
        </div>
      )}
    </div>
  );
}

export function SchemaTree({ fields, depth = 0 }: SchemaTreeProps) {
  return (
    <div>
      {fields.map((field) => (
        <SchemaRow key={`${depth}-${field.name}`} field={field} depth={depth} />
      ))}
    </div>
  );
}
