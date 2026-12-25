import type { Meta, StoryObj } from '@storybook/react';
import { AuthLayoutCentered } from '../components/auth-layout';
import { EmailChangePanel } from '../components/email-change-panel';

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

/**
 * 本人がログイン用のメールアドレスを変更する画面。ログイン画面と同じ見た目になるよう、`AuthLayoutCentered` の中に置く。
 *
 * 見本では、確認コードは `123456`。今と同じアドレスは断る。`000000` は、変わったかどうかが分からないときの見本。
 */
const meta: Meta<typeof EmailChangePanel> = {
  title: 'Form/EmailChangePanel',
  component: EmailChangePanel,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <AuthLayoutCentered variant="card">
        <Story />
      </AuthLayoutCentered>
    ),
  ],
  args: {
    currentEmail: 'yamada@example.com',
    relogin: async () => {
      await wait();
    },
    cancelHref: '#home',
    requestCode: async (email) => {
      await wait();
      return email === 'yamada@example.com'
        ? { ok: false, reason: 'same_as_current' }
        : { ok: true };
    },
    confirmCode: async (code) => {
      await wait();
      if (code === '000000') return { ok: false, reason: 'unknown_result' };
      return code === '123456'
        ? { ok: true, email: 'atarashii@example.com', logoutHref: '#logout' }
        : { ok: false, reason: 'mismatch', remainingAttempts: 4 };
    },
  },
};
export default meta;
type Story = StoryObj<typeof EmailChangePanel>;

/** ログインして 10 分以内。すぐに新しいアドレスを入れられる */
export const Default: Story = {};

/** ログインから 10 分を過ぎている。ログアウトしてよいかを先に確認する */
export const RequiresRelogin: Story = { args: { requiresRelogin: true } };
