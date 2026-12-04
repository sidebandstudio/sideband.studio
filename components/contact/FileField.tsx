'use client'

import { useRef, useState, type DragEvent } from 'react'
import Button from '@/components/ui/Button'
import { cx } from '@/components/ui/cx'
import { FILE_TYPES, MAX_FILES, fileSize } from './form'

interface FileFieldProps {
  files: File[]
  onChange: (files: File[]) => void
  error?: string
}

/**
 * The careers application's file picker: a button and a drop target, then
 * the chosen files with their sizes and a way to remove each. It only holds
 * the files. The form sends them, and the rules live in validateFiles().
 */
export default function FileField({ files, onChange, error }: FileFieldProps) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  // Picking the same file twice keeps one copy.
  const add = (list: FileList | null) => {
    const fresh = Array.from(list ?? []).filter(
      (file) =>
        !files.some((f) => f.name === file.name && f.size === file.size),
    )
    if (fresh.length) onChange([...files, ...fresh])
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setOver(false)
    add(e.dataTransfer.files)
  }

  return (
    <div
      role="group"
      aria-labelledby="files-label"
      aria-describedby={error ? 'files-error files-hint' : 'files-hint'}
      data-files
      className="sm:col-span-2"
    >
      <p
        id="files-label"
        className="block text-small font-medium text-sideband-text"
      >
        Resume or other files
      </p>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cx(
          'mt-2 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-inner border border-dashed px-4 py-4 transition-colors duration-hover ease-standard',
          error
            ? 'border-sideband-danger'
            : over
              ? 'border-sideband-accent bg-sideband-surface-2'
              : 'border-sideband-border-strong',
        )}
      >
        <Button variant="secondary" onClick={() => input.current?.click()}>
          Attach files
        </Button>
        <p className="text-small text-sideband-muted">or drop them here</p>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept={Object.keys(FILE_TYPES).join(',')}
          onChange={(e) => {
            add(e.target.files)
            // So the same file can be picked again after it is removed.
            e.target.value = ''
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-1">
          {files.map((file) => (
            <li
              key={`${file.name}-${file.size}`}
              className="flex items-center gap-3 text-small"
            >
              <span className="min-w-0 truncate text-sideband-text">
                {file.name}
              </span>
              <span className="shrink-0 tabular-nums text-sideband-muted">
                {fileSize(file.size)}
              </span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onChange(files.filter((f) => f !== file))}
                className="ml-auto shrink-0 rounded-full px-3 py-1.5 font-medium text-sideband-text-secondary transition-colors duration-hover ease-standard hover:bg-white/[0.05] hover:text-sideband-text"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <p
        id="files-hint"
        className={cx(
          'mt-2 text-small',
          error ? 'sr-only' : 'text-sideband-muted',
        )}
      >
        PDF, Word, text or image. Up to {MAX_FILES} files, 4 MB total.
      </p>
      {error && (
        <p id="files-error" className="mt-2 text-small text-sideband-danger">
          {error}
        </p>
      )}
    </div>
  )
}
