import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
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
  const panel = (changed: Partial<EmailChangePanelProps> = {}) => (
    <EmailChangePanel
      currentEmail={CURRENT}
      relogin={relogin}
      cancelHref="/home"
      requestCode={requestCode}
      confirmCode={confirmCode}
      {...props}
      {...changed}
    />
  );
  const view = render(panel());
  return {
    user: userEvent.setup(),
    relogin,
    requestCode,
    confirmCode,
    ...view,
    /** 同じ画面のまま、渡す値だけを変える */
    update: (changed: Partial<EmailChangePanelProps>) => view.rerender(panel(changed)),
  };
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
const RELOGIN_TEXT =
  'ログイン後 10 分間のみメールアドレス変更が可能です。ログアウトしてよろしいですか？';

afterEach(() => {
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('EmailChangePanel', () => {
  it('ログインから 10 分を過ぎていれば、ログアウトしてよいかを先に確認する', async () => {
    const { user, relogin, container } = setup({ requiresRelogin: true });
    // 開いたときは、フォーカスを動かさない
    expect(screen.getByText(RELOGIN_TEXT)).not.toHaveFocus();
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
    setup({ requiresRelogin: true });
    expect(codeField()).toBeInTheDocument();
  });

  it.each([
    ['10 分を過ぎた', { from: CURRENT, to: NEW, until: Date.now() }],
    ['ほかの人のもの', { from: 'betsunohito@example.com', to: NEW, until: Date.now() + 60_000 }],
    ['アドレスが無い', { from: CURRENT, until: Date.now() + 60_000 }],
    ['アドレスが文字でない', { from: CURRENT, to: { a: NEW }, until: Date.now() + 60_000 }],
    ['期限が数でない', { from: CURRENT, to: NEW, until: String(Date.now() + 60_000) }],
    ['控えの形でない', null],
  ])('使えなくなった控えは、開いたときに消す: %s', (_name, saved) => {
    sessionStorage.setItem('email-change-panel', JSON.stringify(saved));
    setup();
    expect(newEmail()).toHaveValue('');
    expect(sessionStorage).toHaveLength(0);
  });

  it('画面を開いたまま 10 分を過ぎても、控えたアドレスを残さない', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await setupWaitingForCode();
    await act(() => vi.advanceTimersByTimeAsync(9 * 60 * 1000));
    expect(sessionStorage).toHaveLength(1);
    await act(() => vi.advanceTimersByTimeAsync(60 * 1000));
    expect(sessionStorage).toHaveLength(0);
  });

  it('表示したまま利用者が替わったら、最初からになる。前の人の結果が後から届いても変わらない', async () => {
    let answer = (_result: { ok: true }) => {};
    const { user, requestCode, update } = await setupWaitingForCode();
    requestCode.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    await user.click(button('コードを送り直す'));

    update({ currentEmail: 'betsunohito@example.com' });
    expect(newEmail()).toHaveValue('');
    expect(screen.queryByText(NEW, { exact: false })).not.toBeInTheDocument();
    expect(button('確認コードを送る')).toBeEnabled();

    await act(async () => answer({ ok: true }));
    expect(newEmail()).toHaveValue('');
    expect(sessionStorage).toHaveLength(0);
  });

  it('JavaScript が動く前は送れない。送られても、入力した値は URL に入らない', () => {
    const page = document.createElement('div');
    page.innerHTML = renderToString(
      <EmailChangePanel
        currentEmail={CURRENT}
        relogin={async () => {}}
        cancelHref="/home"
        requestCode={async () => ({ ok: true })}
        confirmCode={async () => ({ ok: false })}
      />,
    );
    expect(page.querySelector('form')?.method).toBe('post');
    expect(page.querySelector('button[type="submit"]')).toBeDisabled();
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
    // 操作していたボタンは消えたので、確認の文から読めるようにする
    expect(screen.getByText(RELOGIN_TEXT)).toHaveFocus();
  });

  it('コードを送るときに通信が途切れたら、読み込み直しを案内する', async () => {
    const { user } = setup({ requestCode: () => Promise.reject(new Error('network')) });
    await user.type(newEmail(), NEW);
    await user.click(button('確認コードを送る'));
    expect(screen.getByRole('alert')).toHaveTextContent('通信できませんでした。');
    expect(newEmail()).toHaveValue(NEW);
  });

  it.each<[string, EmailChangePanelProps['confirmCode']]>([
    ['応答が途切れた', () => Promise.reject(new Error('network'))],
    ['サーバーにも分からない', async () => ({ ok: false, reason: 'unknown_result' })],
  ])('変わったか分からなければ、ログインし直す案内に替わる: %s', async (_name, confirmCode) => {
    const { user, relogin, container } = await setupWaitingForCode({ confirmCode });
    await user.type(codeField(), '123456');
    await user.click(button('変更する'));
    expect(screen.getByRole('alert')).toHaveTextContent('変更できたかを確かめられませんでした。');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'キャンセル' })).not.toBeInTheDocument();
    expect(button('ログイン画面へ')).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();

    relogin.mockRejectedValueOnce(new Error('503'));
    await user.click(button('ログイン画面へ'));
    expect(screen.getByText(/^ログイン画面へ移れませんでした。/)).toBeInTheDocument();
    await user.click(button('ログイン画面へ'));
    expect(relogin).toHaveBeenCalledTimes(2);
  });

  it('処理中は、もう一度押せない', async () => {
    const { user } = setup({ requestCode: () => new Promise(() => {}) });
    await user.type(newEmail(), NEW);
    await user.click(button('確認コードを送る'));
    expect(button('確認コードを送る')).toBeDisabled();
  });
});
