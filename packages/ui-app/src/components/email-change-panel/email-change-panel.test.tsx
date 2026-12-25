import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { EmailChangePanel, type EmailChangePanelProps } from './email-change-panel';

const CURRENT = 'mae@example.com';
const NEW = 'atarashii@example.com';

function setup(props: Partial<EmailChangePanelProps> = {}) {
  const requestCode = vi.fn<EmailChangePanelProps['requestCode']>(async () => ({ ok: true }));
  const confirmCode = vi.fn<EmailChangePanelProps['confirmCode']>(async () => ({
    ok: true,
    email: NEW,
    logoutHref: '/logout?to=login',
  }));
  const relogin = vi.fn<EmailChangePanelProps['relogin']>(async () => {});
  const view = render(
    <EmailChangePanel
      currentEmail={CURRENT}
      relogin={relogin}
      cancelHref="/home"
      requestCode={requestCode}
      confirmCode={confirmCode}
      {...props}
    />,
  );
  return { user: userEvent.setup(), relogin, requestCode, confirmCode, ...view };
}

/** 確認コードを送って、入力を待っているところまで進める */
async function setupWaitingForCode(props: Partial<EmailChangePanelProps> = {}) {
  const view = setup(props);
  await view.user.type(newEmail(), NEW);
  await view.user.click(button('確認コードを送る'));
  await screen.findByLabelText('確認コード（6 桁）');
  view.requestCode.mockClear();
  return view;
}

const button = (name: string) => screen.getByRole('button', { name });
const newEmail = () => screen.getByLabelText('新しいメールアドレス');
const codeField = () => screen.getByLabelText('確認コード（6 桁）');

afterEach(() => {
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('EmailChangePanel', () => {
  it('ログインから 10 分を過ぎていれば、ログアウトしてよいかを先に確認する', async () => {
    const { user, relogin, container } = setup({ requiresRelogin: true });
    expect(
      screen.getByText(
        'ログイン後 10 分間のみメールアドレス変更が可能です。ログアウトしてよろしいですか？',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'キャンセル' })).toHaveAttribute('href', '/home');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    expect(relogin).not.toHaveBeenCalled();
    await user.click(button('ログアウトする'));
    expect(relogin).toHaveBeenCalledOnce();
  });

  it('ログアウトできなければ知らせて、もう一度押せる', async () => {
    const { user } = setup({
      requiresRelogin: true,
      relogin: () => Promise.reject(new Error('503')),
    });
    await user.click(button('ログアウトする'));
    expect(screen.getByRole('alert')).toHaveTextContent('ログアウトできませんでした。');
    expect(button('ログアウトする')).toBeEnabled();
  });

  it('アドレス → 確認コード → 完了。全角の数字や空白が混じっていても読む', async () => {
    const { user, requestCode, confirmCode, container } = setup();
    expect(screen.getByText(CURRENT)).toBeInTheDocument();
    expect(newEmail()).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();

    await user.type(newEmail(), NEW);
    await user.click(button('確認コードを送る'));
    expect(requestCode).toHaveBeenCalledExactlyOnceWith(NEW);
    expect(screen.getByText(`${NEW} に確認コードを送りました。`)).toBeInTheDocument();
    expect(codeField()).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();

    await user.type(codeField(), '１２３ 456');
    await user.click(button('変更する'));
    expect(confirmCode).toHaveBeenCalledExactlyOnceWith('123456');
    expect(screen.getByText(`メールアドレスを ${NEW} に変更しました。`)).toBeInTheDocument();
    const next = screen.getByRole('link', { name: 'ログイン画面へ' });
    expect(next).toHaveAttribute('href', '/logout?to=login');
    expect(next).toHaveFocus();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('変わったら、5 秒後に自動でログアウトの URL へ移る', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const assign = vi.fn();
    vi.stubGlobal('location', { assign });
    const { user } = await setupWaitingForCode();
    await user.type(codeField(), '123456');
    await user.click(button('変更する'));
    await act(() => vi.advanceTimersByTimeAsync(4000));
    expect(assign).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1500));
    expect(assign).toHaveBeenCalledExactlyOnceWith('/logout?to=login');
  });

  it('6 桁の数字でなければ、送らずに知らせる', async () => {
    const { user, confirmCode } = await setupWaitingForCode();
    await user.type(codeField(), '12345');
    await user.click(button('変更する'));
    expect(screen.getByRole('alert')).toHaveTextContent(
      '確認コードは、6 桁の数字で入れてください。',
    );
    expect(codeField()).toBeInvalid();
    expect(confirmCode).not.toHaveBeenCalled();
  });

  it('コードを送り直せる。アドレスを入れ直すときは、前の入力が残る', async () => {
    const { user, requestCode } = await setupWaitingForCode();
    await user.click(button('コードを送り直す'));
    expect(requestCode).toHaveBeenCalledExactlyOnceWith(NEW);
    expect(screen.getByRole('status')).toHaveTextContent(`${NEW} に確認コードを送り直しました。`);
    await user.click(button('アドレスを入れ直す'));
    expect(newEmail()).toHaveValue(NEW);
  });

  it('コードを送った後に読み込み直しても、10 分のあいだは、届いたコードを入れられる', async () => {
    const first = await setupWaitingForCode();
    first.unmount();
    // ログインから 10 分を過ぎていても、コードを入れるだけなら、ログインし直さなくてよい
    const second = setup({ requiresRelogin: true });
    expect(codeField()).toBeInTheDocument();
    second.unmount();
    const other = setup({ currentEmail: 'betsunohito@example.com' });
    expect(newEmail()).toBeInTheDocument();
    other.unmount();
    vi.useFakeTimers({ now: Date.now() + 10 * 60 * 1000 });
    setup();
    expect(newEmail()).toBeInTheDocument();
  });

  it('アドレスを入れ直した後と、変わった後は、読み込み直しても最初からになる', async () => {
    const first = await setupWaitingForCode();
    await first.user.click(button('アドレスを入れ直す'));
    first.unmount();
    const second = await setupWaitingForCode();
    await second.user.type(codeField(), '123456');
    await second.user.click(button('変更する'));
    second.unmount();
    setup();
    expect(newEmail()).toHaveValue('');
  });

  it.each([
    [{ reason: 'in_use' }, '別のアカウントで使われているアドレスです。'],
    [{ reason: 'mismatch', remainingAttempts: 3 }, '確認コードが違います（あと 3 回）。'],
    [{ reason: 'cooldown', retryAfterSeconds: 42 }, '42 秒後に、もう一度送れます。'],
    [
      { reason: 'まだ知らない理由' },
      'うまくいきませんでした。時間をおいて、もう一度お試しください。',
    ],
    [{}, 'うまくいきませんでした。時間をおいて、もう一度お試しください。'],
  ])('断られた理由を、文で出す: %o', async (failure, message) => {
    const { user } = setup({ requestCode: async () => ({ ok: false, ...failure }) });
    await user.type(newEmail(), NEW);
    await user.click(button('確認コードを送る'));
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(newEmail()).toHaveValue(NEW);
    expect(button('確認コードを送る')).toBeEnabled();
  });

  it('途中で 10 分を過ぎたら、ログアウトの確認に戻る', async () => {
    const { user } = setup({
      requestCode: async () => ({ ok: false, reason: 'recent_login_required' }),
    });
    await user.type(newEmail(), NEW);
    await user.click(button('確認コードを送る'));
    expect(button('ログアウトする')).toBeInTheDocument();
  });

  it('通信が途切れたら、送るときは読み込み直し、変えるときは変わったかの確かめを案内する', async () => {
    const lost = async () => {
      throw new Error('network');
    };
    const sending = setup({ requestCode: lost });
    await sending.user.type(newEmail(), NEW);
    await sending.user.click(button('確認コードを送る'));
    expect(screen.getByRole('alert')).toHaveTextContent('通信できませんでした。');
    sending.unmount();
    const { user } = await setupWaitingForCode({ confirmCode: lost });
    await user.type(codeField(), '123456');
    await user.click(button('変更する'));
    expect(screen.getByRole('alert')).toHaveTextContent('変更できたかを確かめられませんでした。');
  });

  it('処理中は、もう一度押せない', async () => {
    const { user } = setup({ requestCode: () => new Promise(() => {}) });
    await user.type(newEmail(), NEW);
    await user.click(button('確認コードを送る'));
    expect(button('確認コードを送る')).toBeDisabled();
  });
});
