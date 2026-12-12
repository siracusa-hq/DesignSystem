import * as React from 'react';
import { useDropzone, type Accept, type DropzoneOptions, type FileRejection } from 'react-dropzone';
import { FileUp, X, File as FileIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button, type ButtonProps } from '@/components/button';

/* ---------------------------------------------------------------
   Context
   --------------------------------------------------------------- */

interface FileUploadContextValue {
  files: File[];
  removeFile: (index: number) => void;
  /** 直近の選択で追加できなかったファイル（FileUploadErrors が出す） */
  rejections: FileRejection[];
  getRootProps: ReturnType<typeof useDropzone>['getRootProps'];
  getInputProps: ReturnType<typeof useDropzone>['getInputProps'];
  isDragActive: boolean;
  isDragAccept: boolean;
  isDragReject: boolean;
  open: () => void;
  disabled: boolean;
  /** 受け付けるファイルの条件（案内と知らせの文に使う） */
  accept?: Accept;
  minSize?: number;
  maxSize?: number;
  maxFiles: number;
  multiple: boolean;
}

const FileUploadContext = React.createContext<FileUploadContextValue | null>(null);

function useFileUploadContext() {
  const ctx = React.useContext(FileUploadContext);
  if (!ctx) throw new Error('FileUpload.* must be used within <FileUpload>');
  return ctx;
}

/* ---------------------------------------------------------------
   FileUpload (Root)
   --------------------------------------------------------------- */

export interface FileUploadProps
  extends Omit<DropzoneOptions, 'onDrop' | 'disabled'> {
  value?: File[];
  onValueChange?: (files: File[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

const sameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      value = [],
      onValueChange,
      onReject,
      disabled = false,
      children,
      className,
      ...dropzoneOptions
    },
    ref,
  ) => {
    const { accept, minSize, maxSize, maxFiles = 0, multiple = true, onDragEnter, onFileDialogOpen } =
      dropzoneOptions;
    const [rejections, setRejections] = React.useState<FileRejection[]>([]);

    // 同じファイル（名前・大きさ・更新日時）は 1 つにまとめる。maxFiles は、選んであるファイルと合わせて数え、
    // 超えた分は too-many-files として onReject に渡す
    const onDrop = React.useCallback(
      (accepted: File[], rejected: FileRejection[]) => {
        // 1 つだけのときは置き換える。新しく受け付けた物が無ければ、今の選択を残す
        const next = multiple || accepted.length === 0 ? [...value] : [];
        for (const file of accepted) if (!next.some((f) => sameFile(f, file))) next.push(file);
        const over = multiple && maxFiles > 0 ? next.splice(Math.max(maxFiles, value.length)) : [];
        const all = [
          ...rejected,
          ...over.map((file) => ({ file, errors: [{ code: 'too-many-files', message: 'Too many files' }] })),
        ];
        setRejections(all);
        if (next.length !== value.length || next.some((f, i) => f !== value[i])) onValueChange?.(next);
        if (all.length > 0) onReject?.(all);
      },
      [value, onValueChange, onReject, multiple, maxFiles],
    );

    // 次の選択を始めたら、前の知らせを消す
    const clear = () => setRejections((r) => (r.length ? [] : r));
    const handleDragEnter = React.useCallback(
      (e: React.DragEvent<HTMLElement>) => (clear(), onDragEnter?.(e)),
      [onDragEnter],
    );
    const handleDialogOpen = React.useCallback(() => (clear(), onFileDialogOpen?.()), [onFileDialogOpen]);

    const {
      getRootProps,
      getInputProps,
      isDragActive,
      isDragAccept,
      isDragReject,
      open,
    } = useDropzone({
      ...dropzoneOptions,
      maxFiles: 0,
      disabled,
      onDrop,
      onDragEnter: handleDragEnter,
      onFileDialogOpen: handleDialogOpen,
      noClick: true,
      noKeyboard: true,
    });

    const removeFile = React.useCallback(
      (index: number) => {
        const next = [...value];
        next.splice(index, 1);
        onValueChange?.(next);
      },
      [value, onValueChange],
    );

    const ctx = React.useMemo<FileUploadContextValue>(
      () => ({
        files: value,
        removeFile,
        rejections,
        getRootProps,
        getInputProps,
        isDragActive,
        isDragAccept,
        isDragReject,
        open,
        disabled,
        accept,
        minSize,
        maxSize,
        maxFiles,
        multiple,
      }),
      [value, removeFile, rejections, getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject, open, disabled, accept, minSize, maxSize, maxFiles, multiple],
    );

    return (
      <FileUploadContext.Provider value={ctx}>
        <div ref={ref} className={cn('flex flex-col gap-3', className)}>
          {children}
        </div>
      </FileUploadContext.Provider>
    );
  },
);
FileUpload.displayName = 'FileUpload';

/* ---------------------------------------------------------------
   FileUploadDropzone
   --------------------------------------------------------------- */

export interface FileUploadDropzoneProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** 1 行目の文（既定の中身のとき） */
  label?: React.ReactNode;
  /** ファイルを選ぶボタンの文 */
  browseLabel?: React.ReactNode;
  /** ドラッグ中の文 */
  dropLabel?: React.ReactNode;
  /** 2 行目の案内。既定は accept・maxSize・maxFiles から作る。false で出さない */
  hint?: React.ReactNode;
}

export const FileUploadDropzone = React.forwardRef<
  HTMLDivElement,
  FileUploadDropzoneProps
>(
  (
    {
      className,
      children,
      label = 'ファイルをドラッグ＆ドロップ、または',
      browseLabel = 'ファイルを選択',
      dropLabel = 'ここにドロップしてください',
      hint,
      ...props
    },
    ref,
  ) => {
    const ctx = useFileUploadContext();
    const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject, open, disabled } = ctx;
    const hintText = hint ?? describeLimits(ctx);

    // 枠はフォーカスを受けない（react-dropzone の noKeyboard）。キーボードでは中の FileUploadTrigger で開く
    return (
      <div
        ref={ref}
        {...getRootProps({
          onClick: disabled ? undefined : (e) => { e.stopPropagation(); open(); },
        })}
        role="presentation"
        aria-label="ファイルのドロップ領域"
        data-drag-active={isDragActive || undefined}
        className={cn(
          'relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-5 text-center transition-colors',
          'border-[var(--color-border-input)] bg-transparent',
          'hover:border-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-muted)]',
          'aria-[invalid=true]:border-error-500',
          isDragAccept && 'border-primary-500 bg-primary-500/5',
          isDragReject && 'border-error-500 bg-error-500/5',
          isDragActive && !isDragAccept && !isDragReject && 'border-primary-500 bg-primary-500/5',
          disabled && 'cursor-not-allowed opacity-50',
          className,
        )}
        {...props}
      >
        <input {...getInputProps()} aria-label="ファイル" />
        {children ?? (
          <>
            {/* ドラッグ中に文が変わっても、枠の高さは変えない（min-h-8＝ボタンの高さ） */}
            <div className="flex min-h-8 flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-medium text-[var(--color-on-surface)]">
              <FileUp aria-hidden className="size-5 text-[var(--color-on-surface-muted)]" />
              {isDragActive ? dropLabel : (
                <>
                  {label}
                  <FileUploadTrigger>{browseLabel}</FileUploadTrigger>
                </>
              )}
            </div>
            {hintText && <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">{hintText}</p>}
          </>
        )}
      </div>
    );
  },
);
FileUploadDropzone.displayName = 'FileUploadDropzone';

/* ---------------------------------------------------------------
   FileUploadTrigger
   --------------------------------------------------------------- */

export type FileUploadTriggerProps = ButtonProps;

/** ファイルを選ぶ窓を開くボタン。枠の中身を自分で書くときも、キーボードで開けるように置く */
export const FileUploadTrigger = React.forwardRef<HTMLButtonElement, FileUploadTriggerProps>(
  ({ children = 'ファイルを選択', variant = 'outline', size = 'sm', disabled, onClick, ...props }, ref) => {
    const { open, disabled: off } = useFileUploadContext();
    return (
      <Button
        ref={ref}
        type="button"
        variant={variant}
        size={size}
        disabled={off || disabled}
        onClick={(e) => {
          e.stopPropagation(); // 枠の onClick でもう一度開かないように
          onClick?.(e);
          if (!e.defaultPrevented) open();
        }}
        {...props}
      >
        {children}
      </Button>
    );
  },
);
FileUploadTrigger.displayName = 'FileUploadTrigger';

/* ---------------------------------------------------------------
   FileUploadList
   --------------------------------------------------------------- */

export interface FileUploadListProps
  extends React.HTMLAttributes<HTMLUListElement> {
  /** 除外ボタンの読み上げの名前 */
  removeLabel?: (fileName: string) => string;
}

export const FileUploadList = React.forwardRef<
  HTMLUListElement,
  FileUploadListProps
>(({ className, removeLabel = (name) => `${name}を除外`, ...props }, ref) => {
  const { files } = useFileUploadContext();
  if (files.length === 0) return null;

  return (
    <ul
      ref={ref}
      role="list"
      aria-label="選択したファイル"
      className={cn(
        'max-h-60 divide-y divide-[var(--color-border)] overflow-y-auto rounded-md border border-[var(--color-border)] bg-[var(--color-surface-raised)]',
        className,
      )}
      {...props}
    >
      {files.map((file, index) => (
        <FileUploadItem
          key={`${file.name}-${file.size}-${file.lastModified}`}
          file={file}
          index={index}
          removeLabel={removeLabel}
        />
      ))}
    </ul>
  );
});
FileUploadList.displayName = 'FileUploadList';

/* ---------------------------------------------------------------
   FileUploadItem (internal)
   --------------------------------------------------------------- */

function FileUploadItem({
  file,
  index,
  removeLabel,
}: {
  file: File;
  index: number;
  removeLabel: (fileName: string) => string;
}) {
  const { removeFile, disabled } = useFileUploadContext();
  const [preview, setPreview] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  // 1 ファイル 1 行（見本かアイコン・名前・大きさ・除外）
  return (
    <li className="flex items-center gap-2 py-1 pl-3 pr-1 text-sm">
      {preview ? (
        <img src={preview} alt="" className="size-6 shrink-0 rounded object-cover" />
      ) : (
        <FileIcon aria-hidden className="size-4 shrink-0 text-[var(--color-on-surface-muted)]" />
      )}
      <span className="min-w-0 flex-1 truncate text-[var(--color-on-surface)]">{file.name}</span>
      <span className="shrink-0 text-xs text-[var(--color-on-surface-muted)]">{formatBytes(file.size)}</span>
      <button
        type="button"
        aria-label={removeLabel(file.name)}
        disabled={disabled}
        onClick={() => removeFile(index)}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm text-[var(--color-on-surface-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-50 touch:min-h-[--touch-target-min] touch:min-w-[--touch-target-min]"
      >
        <X className="size-4" />
      </button>
    </li>
  );
}

/* ---------------------------------------------------------------
   FileUploadErrors
   --------------------------------------------------------------- */

export interface FileUploadErrorsProps
  extends React.HTMLAttributes<HTMLParagraphElement> {
  /** 先頭の文 */
  label?: React.ReactNode;
}

/** 直近の選択で追加できなかったファイルと理由を 1 行で出す。次の選択を始めると消える */
export const FileUploadErrors = React.forwardRef<HTMLParagraphElement, FileUploadErrorsProps>(
  ({ className, label = '追加できないファイルがあります', ...props }, ref) => {
    const ctx = useFileUploadContext();
    if (ctx.rejections.length === 0) return null;
    return (
      <p ref={ref} role="alert" className={cn('text-xs text-error-600 dark:text-error-400', className)} {...props}>
        {label}：{ctx.rejections.map((r) => `${r.file.name}（${describeRejection(r, ctx)}）`).join('、')}
      </p>
    );
  },
);
FileUploadErrors.displayName = 'FileUploadErrors';

/* ---------------------------------------------------------------
   Utilities
   --------------------------------------------------------------- */

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  // 数字と単位の間では改行しない（\u00a0）
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))}\u00a0${sizes[i]}`;
}

const KINDS: Record<string, string> = { image: '画像', video: '動画', audio: '音声', text: 'テキスト' };

/** accept を読める名前に（{ 'application/pdf': ['.pdf'] } → PDF。image/* は拡張子に関わらず画像すべてを通すので → 画像） */
function describeAccept(accept?: Accept): string | undefined {
  const names = Object.entries(accept ?? {}).flatMap(([mime, exts]) =>
    mime.endsWith('/*')
      ? [KINDS[mime.slice(0, -2)] ?? mime]
      : exts.length
        ? exts.map((x) => x.replace(/^\./, '').toUpperCase())
        : [(mime.split('/')[1] ?? mime).toUpperCase()],
  );
  return names.length ? [...new Set(names)].join('・') : undefined;
}

/** 受け付けるファイルの案内（例：PDF・1 ファイル 10 MB まで・一度に 10 ファイルまで） */
function describeLimits({ accept, maxSize, maxFiles, multiple }: FileUploadContextValue): string | undefined {
  const parts = [
    describeAccept(accept),
    maxSize ? `1\u00a0ファイル ${formatBytes(maxSize)} まで` : undefined,
    multiple && maxFiles > 0 ? `一度に ${maxFiles}\u00a0ファイルまで` : undefined,
  ].filter(Boolean);
  return parts.length ? parts.join('・') : undefined;
}

function describeRejection({ errors }: FileRejection, ctx: FileUploadContextValue): string {
  const code = errors[0]?.code;
  const types = describeAccept(ctx.accept);
  // 英数字のあとだけ空ける（PDF 以外・画像以外）
  if (code === 'file-invalid-type') return types ? `${types}${/[A-Za-z0-9]$/.test(types) ? ' ' : ''}以外の形式` : '対象外の形式';
  if (code === 'file-too-large' && ctx.maxSize) return `${formatBytes(ctx.maxSize)} を超過`;
  if (code === 'file-too-small' && ctx.minSize) return `${formatBytes(ctx.minSize)} 未満`;
  if (code === 'too-many-files') return `${ctx.multiple && ctx.maxFiles > 0 ? ctx.maxFiles : 1}\u00a0ファイルを超過`;
  return errors[0]?.message ?? '対象外のファイル';
}
