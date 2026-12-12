import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadErrors,
  FileUploadList,
  FileUploadTrigger,
} from '../components/file-upload';
import { Button } from '../components/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/dialog';

const meta: Meta<typeof FileUpload> = {
  title: 'Components/FileUpload',
  component: FileUpload,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof FileUpload>;

const MB = 1024 * 1024;

/** 既定の形。ドラッグ＆ドロップか［ファイルを選択］で選び、一覧の × で除外する */
export const Default: Story = {
  render: () => {
    const [files, setFiles] = React.useState<File[]>([]);
    return (
      <FileUpload value={files} onValueChange={setFiles}>
        <FileUploadDropzone />
        <FileUploadErrors />
        <FileUploadList />
      </FileUpload>
    );
  },
};

/** 受け付けるファイルの案内は accept・maxSize・maxFiles から作る。外れたファイルは FileUploadErrors が理由つきで出す */
export const WithLimits: Story = {
  render: () => {
    const [files, setFiles] = React.useState<File[]>([]);
    return (
      <FileUpload
        value={files}
        onValueChange={setFiles}
        accept={{ 'application/pdf': ['.pdf'] }}
        maxSize={10 * MB}
        maxFiles={10}
      >
        <FileUploadDropzone />
        <FileUploadErrors />
        <FileUploadList />
      </FileUpload>
    );
  },
};

/** 画像は、一覧に小さな見本を出す */
export const ImagesOnly: Story = {
  render: () => {
    const [files, setFiles] = React.useState<File[]>([]);
    return (
      <FileUpload
        value={files}
        onValueChange={setFiles}
        accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'] }}
        maxSize={10 * MB}
      >
        <FileUploadDropzone label="画像をドラッグ＆ドロップ、または" />
        <FileUploadErrors />
        <FileUploadList />
      </FileUpload>
    );
  },
};

/** 1 つだけ選ぶ。選び直すと置き換わる */
export const SingleFile: Story = {
  render: () => {
    const [files, setFiles] = React.useState<File[]>([]);
    return (
      <FileUpload value={files} onValueChange={setFiles} multiple={false}>
        <FileUploadDropzone />
        <FileUploadErrors />
        <FileUploadList />
      </FileUpload>
    );
  },
};

/** 窓の中で使う例（書類の取込） */
export const InDialog: Story = {
  render: () => {
    const [open, setOpen] = React.useState(false);
    const [files, setFiles] = React.useState<File[]>([]);
    return (
      <>
        <Button onClick={() => setOpen(true)}>書類を取り込む</Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>書類を取り込む</DialogTitle>
              <DialogDescription>選択した書類を読み取り、登録します。</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <FileUpload
                value={files}
                onValueChange={setFiles}
                accept={{ 'application/pdf': ['.pdf'] }}
                maxSize={10 * MB}
                maxFiles={10}
              >
                <FileUploadDropzone />
                <FileUploadErrors />
                <FileUploadList />
              </FileUpload>
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                キャンセル
              </Button>
              <Button disabled={!files.length} onClick={() => setOpen(false)}>
                取り込む
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  },
};

/** 枠の中身を自分で書くときは、FileUploadTrigger を置いてキーボードでも開けるようにする */
export const CustomContent: Story = {
  render: () => {
    const [files, setFiles] = React.useState<File[]>([]);
    return (
      <FileUpload value={files} onValueChange={setFiles} accept={{ 'text/csv': ['.csv'] }}>
        <FileUploadDropzone>
          <p className="text-sm font-medium">取引先の一覧（CSV）をドラッグ＆ドロップ</p>
          <FileUploadTrigger className="mt-2">CSV を選択</FileUploadTrigger>
        </FileUploadDropzone>
        <FileUploadErrors />
        <FileUploadList />
      </FileUpload>
    );
  },
};

/** 必須の項目が空のときなどは、枠に aria-invalid を付けると赤くなる */
export const Invalid: Story = {
  render: () => (
    <FileUpload value={[]}>
      <FileUploadDropzone aria-invalid />
      <p className="text-xs text-error-600">必須項目です</p>
    </FileUpload>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FileUpload value={[]} onValueChange={() => {}} disabled>
      <FileUploadDropzone />
      <FileUploadList />
    </FileUpload>
  ),
};
