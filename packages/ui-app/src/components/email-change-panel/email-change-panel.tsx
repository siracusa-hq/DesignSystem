import * as React from 'react';
import { cn } from '@/lib/cn';
import { Alert, AlertDescription } from '@/components/alert';
import { Button, buttonVariants } from '@/components/button';
import {
  FormControl,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
} from '@/components/form-field';
import { Input } from '@/components/input';

/**
 * 断られたときの返事。`reason` には、変更の API が返した `details.reason` をそのまま入れる。
 * 知らない理由には「うまくいきませんでした」と出す。
 *
 * アプリの側で足せる理由は 2 つ。
 * - `account_switched`: 画面を開いた人と、いまログインしている人が違う（別のタブでアカウントが替わった）
 * - `unknown_result`: 変更の途中で応答が途切れ、変わったかどうかが分からない
 */
export interface EmailChangeFailure {
  ok: false;
  reason?: string;
  /** `cooldown` のとき: 次に送れるまでの秒数 */
  retryAfterSeconds?: number;
  /** `mismatch` のとき: コードを試せる残りの回数 */
  remainingAttempts?: number;
}

export type EmailChangeRequestResult = { ok: true } | EmailChangeFailure;

export type EmailChangeConfirmResult =
  | {
      ok: true;
      /** 新しいメールアドレス */
      email: string;
      /** ログアウトを済ませて、ログイン画面へ移る URL。5 秒後に自動で移る */
      logoutHref: string;
    }
  | EmailChangeFailure;

export interface EmailChangePanelProps extends React.HTMLAttributes<HTMLElement> {
  /** ログインしている人の、今のメールアドレス */
  currentEmail: string;
  /** ログインしてから 10 分を過ぎているか。過ぎていれば、ログアウトしてよいかを先に確認する */
  requiresRelogin?: boolean;
  /** ログアウトして、ログイン画面へ移る。ログインし直したら、この画面へ戻るようにする */
  relogin: () => Promise<void>;
  /** 変更せずに戻る先 */
  cancelHref: string;
  /** 新しいアドレスに確認コードを送る */
  requestCode: (newEmail: string) => Promise<EmailChangeRequestResult>;
  /** 確認コードを確かめて、メールアドレスを変更する */
  confirmCode: (code: string) => Promise<EmailChangeConfirmResult>;
}

type Step =
  | { name: 'relogin' }
  | { name: 'email'; email?: string }
  | { name: 'code'; email: string; resent?: boolean }
  | { name: 'done'; email: string; logoutHref: string };

const RETRY_LATER = '時間をおいて、もう一度お試しください。';
const RELOGIN_FAILED = `ログアウトできませんでした。${RETRY_LATER}`;
const NO_RESPONSE = '通信できませんでした。画面を読み込み直してください。';
const UNKNOWN_RESULT =
  '変更できたかを確かめられませんでした。新しいメールアドレスでログインできるか、お試しください。';

const MESSAGES: Record<string, string> = {
  invalid_email: 'メールアドレスの形が正しくありません。',
  same_as_current: '今のメールアドレスと同じです。',
  no_pending: 'この確認コードは、もう使えません。送り直してください。',
  expired: '確認コードの期限が切れました。送り直してください。',
  too_many_attempts: '確認コードを入れられる回数を超えました。送り直してください。',
  in_use: '別のアカウントで使われているアドレスです。',
  rejected:
    'このアカウントは、メールアドレスを変更できません。会社の管理者にお問い合わせください。',
  app_not_allowed: 'このアプリでは、メールアドレスを変更できません。',
  daily_limit: '今日は、これ以上送れません。明日、もう一度お試しください。',
  mail: `確認コードを送れませんでした。${RETRY_LATER}`,
  account_switched: '別のアカウントに切り替わっています。画面を読み込み直してください。',
  unknown_result: UNKNOWN_RESULT,
};

function messageFor({
  reason = '',
  retryAfterSeconds,
  remainingAttempts,
}: EmailChangeFailure): string {
  if (reason === 'mismatch') {
    return remainingAttempts === undefined
      ? '確認コードが違います。'
      : `確認コードが違います（あと ${remainingAttempts} 回）。`;
  }
  if (reason === 'cooldown') {
    return retryAfterSeconds === undefined
      ? '少し待ってから、もう一度送ってください。'
      : `${retryAfterSeconds} 秒後に、もう一度送れます。`;
  }
  return MESSAGES[reason] ?? `うまくいきませんでした。${RETRY_LATER}`;
}

const PENDING_KEY = 'email-change-panel';
/** 確認コードが使える時間（サーバーと同じ 10 分） */
const CODE_TTL_MS = 10 * 60 * 1000;

/**
 * コードを送ったアドレスを、タブに控える。メールを見に行っている間に画面が読み込み直されても（スマートフォンで
 * 起きる）、届いたコードを入れられるようにする。控えられないブラウザーでは、もう一度送ってもらう。
 */
const pendingStore = {
  read(currentEmail: string): string | undefined {
    try {
      const saved = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? 'null');
      return saved?.from === currentEmail && Date.now() < saved.until ? saved.to : undefined;
    } catch {
      return undefined;
    }
  },
  write(from: string, to: string) {
    try {
      sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify({ from, to, until: Date.now() + CODE_TTL_MS }),
      );
    } catch {
      // 控えられないだけで、変更は続けられる
    }
  },
  clear() {
    try {
      sessionStorage.removeItem(PENDING_KEY);
    } catch {
      // 期限で使われなくなる
    }
  },
};

/** 変わった後。ログアウトの続きは URL の先で済むので、5 秒後に自動で移る */
function Done({ email, logoutHref }: { email: string; logoutHref: string }) {
  const link = React.useRef<HTMLAnchorElement>(null);
  React.useEffect(() => {
    link.current?.focus();
    const timer = setTimeout(() => window.location.assign(logoutHref), 5000);
    return () => clearTimeout(timer);
  }, [logoutHref]);

  return (
    <>
      <Alert variant="success">
        <AlertDescription className="space-y-1 opacity-100">
          <p className="font-medium [overflow-wrap:anywhere]">
            メールアドレスを {email} に変更しました。
          </p>
          <p>新しいアドレスでログインしてください。</p>
          <p>5 秒後に、ログイン画面へ移ります。</p>
        </AlertDescription>
      </Alert>
      <a ref={link} href={logoutHref} className={buttonVariants()}>
        ログイン画面へ
      </a>
    </>
  );
}

/**
 * 本人がログイン用のメールアドレスを変更する画面。どのアプリでも同じ文と動きになるように、確認・入力・
 * エラー・完了までをこの部品が持つ。
 *
 * 1. ログインして 10 分を過ぎていれば、ログアウトしてよいかを確認する（`relogin`）
 * 2. 新しいアドレスを入れると、そのアドレスに 6 桁の確認コードが届く（`requestCode`）
 * 3. コードを入れると変わり（`confirmCode`）、5 秒後に自動でログアウトする（`logoutHref` へ）
 *
 * 通信は持たない。`requestCode`・`confirmCode` はアプリのサーバーを呼び、サーバーで次の 2 つを行う。
 * - 画面を開いた人と、今ログインしている人が同じことを確かめる（違えば `account_switched`）
 * - 変わったら、アプリのログインをその場で終わらせる（画面を閉じられても、前のログインが残らない）。このとき
 *   画面を描き直さない（Next.js の Server Action で Cookie を消すと描き直しが起き、完了の文が消える。
 *   Route Handler を `fetch` で呼ぶ）
 *
 * ログイン画面と同じ見た目になるよう、`AuthLayoutCentered` の中に置く。
 */
export const EmailChangePanel = React.forwardRef<HTMLElement, EmailChangePanelProps>(
  (
    {
      currentEmail,
      requiresRelogin = false,
      relogin,
      cancelHref,
      requestCode,
      confirmCode,
      className,
      ...props
    },
    ref,
  ) => {
    const [step, setStep] = React.useState<Step>(
      requiresRelogin ? { name: 'relogin' } : { name: 'email' },
    );
    const [error, setError] = React.useState<string>();
    const [pending, setPending] = React.useState(false);

    React.useEffect(() => {
      const email = pendingStore.read(currentEmail);
      if (email) setStep({ name: 'code', email });
    }, [currentEmail]);

    /** 1 回の操作。終わるまでボタンを押せなくし、途切れたら `onLost` を出す */
    async function run(onLost: string, action: () => Promise<void>) {
      setPending(true);
      setError(undefined);
      try {
        await action();
      } catch {
        setError(onLost);
      } finally {
        setPending(false);
      }
    }

    /** 断られた。ログインし直す必要があるときは確認の文に戻し、ほかは理由を出す */
    const refuse = (failure: EmailChangeFailure) => {
      if (failure.reason === 'recent_login_required') setStep({ name: 'relogin' });
      else setError(messageFor(failure));
    };

    const send = (email: string, resent = false) =>
      void run(NO_RESPONSE, async () => {
        const result = await requestCode(email);
        if (!result.ok) return refuse(result);
        pendingStore.write(currentEmail, email);
        setStep({ name: 'code', email, resent });
      });

    const confirm = (input: string) => {
      const code = input.normalize('NFKC').replace(/\s/g, '');
      if (!/^\d{6}$/.test(code)) {
        setError('確認コードは、6 桁の数字で入れてください。');
        return;
      }
      void run(UNKNOWN_RESULT, async () => {
        const result = await confirmCode(code);
        if (!result.ok) return refuse(result);
        pendingStore.clear();
        setStep({ name: 'done', email: result.email, logoutHref: result.logoutHref });
      });
    };

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const input = String(new FormData(event.currentTarget).get('value') ?? '').trim();
      if (step.name === 'code') confirm(input);
      else send(input);
    };

    const cancel = (
      <a href={cancelHref} className={buttonVariants({ variant: 'outline' })}>
        キャンセル
      </a>
    );

    return (
      // 幅の狭い所に置くので、日本語を文節で折り返す（対応していないブラウザーでは、今までどおり）
      <section
        ref={ref}
        className={cn('flex flex-col gap-5 [word-break:auto-phrase]', className)}
        {...props}
      >
        <h1 className="text-xl font-semibold text-[var(--color-on-surface)]">
          メールアドレスの変更
        </h1>

        {step.name === 'relogin' && (
          <>
            <p className="text-sm leading-relaxed text-[var(--color-on-surface)]">
              ログイン後 10 分間のみメールアドレス変更が可能です。ログアウトしてよろしいですか？
            </p>
            {error && (
              <p role="alert" className="text-xs text-error-600">
                {error}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                disabled={pending}
                onClick={() => void run(RELOGIN_FAILED, relogin)}
              >
                ログアウトする
              </Button>
              {cancel}
            </div>
          </>
        )}

        {(step.name === 'email' || step.name === 'code') && (
          <form key={step.name} onSubmit={submit} className="flex flex-col gap-5">
            <dl className="space-y-1 text-sm">
              <dt className="font-medium text-[var(--color-on-surface)]">今のメールアドレス</dt>
              <dd className="text-[var(--color-on-surface-secondary)] [overflow-wrap:anywhere]">
                {currentEmail}
              </dd>
            </dl>

            {step.name === 'email' ? (
              <>
                <FormField error={error}>
                  <FormLabel className="block">新しいメールアドレス</FormLabel>
                  <FormControl>
                    <Input
                      name="value"
                      type="email"
                      required
                      autoFocus
                      autoComplete="email"
                      maxLength={320}
                      defaultValue={step.email}
                    />
                  </FormControl>
                  <FormDescription>このアドレスに、確認コードを送ります。</FormDescription>
                  <FormMessage />
                </FormField>
                <div className="flex flex-col gap-2">
                  <Button type="submit" disabled={pending}>
                    確認コードを送る
                  </Button>
                  {cancel}
                </div>
              </>
            ) : (
              <>
                <FormField error={error}>
                  <FormLabel className="block">確認コード（6 桁）</FormLabel>
                  <FormControl>
                    <Input
                      name="value"
                      required
                      autoFocus
                      inputMode="numeric"
                      autoComplete="one-time-code"
                    />
                  </FormControl>
                  <FormDescription role="status" className="[overflow-wrap:anywhere]">
                    {step.email} に確認コードを{step.resent ? '送り直しました。' : '送りました。'}
                  </FormDescription>
                  <FormMessage />
                </FormField>
                <div className="flex flex-col gap-2">
                  <Button type="submit" disabled={pending}>
                    変更する
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => send(step.email, true)}
                  >
                    コードを送り直す
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => {
                      pendingStore.clear();
                      setError(undefined);
                      setStep({ name: 'email', email: step.email });
                    }}
                  >
                    アドレスを入れ直す
                  </Button>
                </div>
              </>
            )}
          </form>
        )}

        {step.name === 'done' && <Done email={step.email} logoutHref={step.logoutHref} />}
      </section>
    );
  },
);
EmailChangePanel.displayName = 'EmailChangePanel';
