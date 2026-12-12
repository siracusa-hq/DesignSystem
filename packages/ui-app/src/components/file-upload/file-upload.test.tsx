import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { axe } from 'vitest-axe';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadErrors,
  FileUploadList,
  FileUploadTrigger,
} from './file-upload';

beforeAll(() => {
  if (typeof URL.createObjectURL === 'undefined') {
    URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    URL.revokeObjectURL = vi.fn();
  }
});

// 名前・大きさ・更新日時が同じなら、同じファイルとして扱われる
function createFile(name: string, size: number, type: string): File {
  const buffer = new ArrayBuffer(size);
  return new File([buffer], name, { type, lastModified: 1 });
}

function createDtWithFiles(files: File[]) {
  return {
    dataTransfer: {
      files,
      items: files.map((file) => ({
        kind: 'file' as const,
        type: file.type,
        getAsFile: () => file,
      })),
      types: ['Files'],
    },
  };
}

function renderFileUpload(props?: Partial<React.ComponentProps<typeof FileUpload>>) {
  const defaultProps = {
    value: [] as File[],
    onValueChange: vi.fn(),
    multiple: true,
    ...props,
  };
  return {
    ...render(
      <FileUpload {...defaultProps}>
        <FileUploadDropzone />
        <FileUploadErrors />
        <FileUploadList />
      </FileUpload>,
    ),
    onValueChange: defaultProps.onValueChange,
  };
}

const zone = () => screen.getByLabelText('ファイルのドロップ領域');
const pdf = (name: string, size = 1024) => createFile(name, size, 'application/pdf');

describe('FileUpload', () => {
  it('renders the compact dropzone with a browse button', () => {
    renderFileUpload();
    expect(screen.getByText('ファイルをドラッグ＆ドロップ、または')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ファイルを選択' })).toBeInTheDocument();
  });

  it('renders as a presentation role with aria-label', () => {
    renderFileUpload();
    expect(zone()).toHaveAttribute('role', 'presentation');
    expect(screen.getByLabelText('ファイル')).toHaveAttribute('type', 'file');
  });

  it('shows the limits made from accept, maxSize and maxFiles', () => {
    renderFileUpload({
      accept: { 'application/pdf': ['.pdf'] },
      maxSize: 10 * 1024 * 1024,
      maxFiles: 10,
    });
    expect(
      screen.getByText('PDF・1 ファイル 10 MB まで・一度に 10 ファイルまで'),
    ).toBeInTheDocument();
  });

  it('hides the limits with hint={false}', () => {
    render(
      <FileUpload value={[]} maxSize={1024}>
        <FileUploadDropzone hint={false} />
      </FileUpload>,
    );
    expect(screen.queryByText(/まで/)).not.toBeInTheDocument();
  });

  it('handles file drop on dropzone', async () => {
    const { onValueChange } = renderFileUpload();
    const file = createFile('test.png', 1024, 'image/png');
    fireEvent.dragEnter(zone(), createDtWithFiles([file]));
    fireEvent.drop(zone(), createDtWithFiles([file]));
    await waitFor(() => {
      expect(onValueChange).toHaveBeenCalledWith([file]);
    });
  });

  it('shows the drop text while dragging', async () => {
    renderFileUpload();
    fireEvent.dragEnter(zone(), createDtWithFiles([pdf('a.pdf')]));
    expect(await screen.findByText('ここにドロップしてください')).toBeInTheDocument();
    expect(zone()).toHaveAttribute('data-drag-active', 'true');
  });

  it('opens the file dialog once from the keyboard', async () => {
    const user = userEvent.setup();
    const { container } = renderFileUpload();
    const click = vi.spyOn(
      container.querySelector<HTMLInputElement>('input[type="file"]')!,
      'click',
    );
    await user.tab();
    expect(screen.getByRole('button', { name: 'ファイルを選択' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('opens the file dialog from a FileUploadTrigger outside the dropzone', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FileUpload value={[]}>
        <FileUploadDropzone>
          <p>書類をここに置く</p>
        </FileUploadDropzone>
        <FileUploadTrigger>参照</FileUploadTrigger>
      </FileUpload>,
    );
    const click = vi.spyOn(
      container.querySelector<HTMLInputElement>('input[type="file"]')!,
      'click',
    );
    await user.click(screen.getByRole('button', { name: '参照' }));
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('displays file list when files are present', () => {
    renderFileUpload({
      value: [createFile('photo.jpg', 2048, 'image/jpeg'), pdf('doc.pdf', 4096)],
    });
    expect(screen.getByRole('list', { name: '選択したファイル' })).toBeInTheDocument();
    expect(screen.getByText('photo.jpg')).toBeInTheDocument();
    expect(screen.getByText('doc.pdf')).toBeInTheDocument();
    expect(screen.getByText('2 KB')).toBeInTheDocument();
    expect(screen.getByText('4 KB')).toBeInTheDocument();
  });

  it('removes file on remove button click', async () => {
    const user = userEvent.setup();
    const { onValueChange } = renderFileUpload({
      value: [createFile('test.png', 1024, 'image/png')],
    });
    await user.click(screen.getByLabelText('test.pngを除外'));
    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it('does not render file list when empty', () => {
    renderFileUpload({ value: [] });
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('does not add the same file twice', async () => {
    const a = pdf('a.pdf');
    const b = pdf('b.pdf', 2048);
    const { onValueChange } = renderFileUpload({ value: [a] });
    fireEvent.drop(zone(), createDtWithFiles([pdf('a.pdf'), b]));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith([a, b]));
  });

  it('counts maxFiles together with the files already selected', async () => {
    const onReject = vi.fn();
    const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((n) => pdf(`${n}.pdf`));
    const { onValueChange } = renderFileUpload({ value: [a, b], maxFiles: 3, onReject });
    fireEvent.drop(zone(), createDtWithFiles([c, d]));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith([a, b, c]));
    expect(onReject).toHaveBeenCalledWith([
      { file: d, errors: [{ code: 'too-many-files', message: 'Too many files' }] },
    ]);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '追加できないファイルがあります：d.pdf（3 ファイルを超過）',
    );
  });

  it('replaces the file in single mode, and keeps it when nothing is accepted', async () => {
    const onReject = vi.fn();
    const { onValueChange } = renderFileUpload({
      value: [pdf('a.pdf')],
      multiple: false,
      accept: { 'application/pdf': ['.pdf'] },
      onReject,
    });
    fireEvent.drop(zone(), createDtWithFiles([createFile('memo.txt', 10, 'text/plain')]));
    await waitFor(() => expect(onReject).toHaveBeenCalled());
    expect(onValueChange).not.toHaveBeenCalled();
    const b = pdf('b.pdf');
    fireEvent.drop(zone(), createDtWithFiles([b]));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith([b]));
  });

  it('tells which files were not added and why, until the next selection', async () => {
    renderFileUpload({ accept: { 'application/pdf': ['.pdf'] }, maxSize: 1024 });
    fireEvent.drop(
      zone(),
      createDtWithFiles([createFile('memo.txt', 10, 'text/plain'), pdf('big.pdf', 2048)]),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '追加できないファイルがあります：memo.txt（PDF 以外の形式）、big.pdf（1 KB を超過）',
    );
    fireEvent.dragEnter(zone(), createDtWithFiles([pdf('c.pdf')]));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('names image/* as 画像, whatever extensions are listed', async () => {
    renderFileUpload({ accept: { 'image/*': ['.png', '.jpg'] } });
    expect(screen.getByText('画像')).toBeInTheDocument();
    fireEvent.drop(zone(), createDtWithFiles([pdf('a.pdf')]));
    expect(await screen.findByRole('alert')).toHaveTextContent('a.pdf（画像以外の形式）');
  });

  it('applies disabled state to dropzone', () => {
    renderFileUpload({ disabled: true });
    expect(zone().className).toContain('opacity-50');
    expect(screen.getByRole('button', { name: 'ファイルを選択' })).toBeDisabled();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderFileUpload();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has no accessibility violations with files', async () => {
    const { container } = renderFileUpload({ value: [createFile('test.png', 1024, 'image/png')] });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has no accessibility violations with errors and an invalid dropzone', async () => {
    const { container } = render(
      <FileUpload value={[]} accept={{ 'application/pdf': ['.pdf'] }}>
        <FileUploadDropzone aria-invalid />
        <FileUploadErrors />
      </FileUpload>,
    );
    fireEvent.drop(
      screen.getByLabelText('ファイルのドロップ領域'),
      createDtWithFiles([createFile('memo.txt', 10, 'text/plain')]),
    );
    await screen.findByRole('alert');
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
