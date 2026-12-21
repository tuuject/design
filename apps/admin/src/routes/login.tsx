import { createFileRoute, redirect, useRouter } from '@tanstack/react-router';
import { Alert } from '@tuuject/koi-react/alert';
import { Button } from '@tuuject/koi-react/button';
import { Card } from '@tuuject/koi-react/card';
import { Field } from '@tuuject/koi-react/field';
import { Input } from '@tuuject/koi-react/input';
import { css } from '@tuuject/koi-react/styled-system/css';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../components/app-shell/LanguageToggle';
import {
  SAFE_BOTTOM,
  SAFE_END,
  SAFE_START,
  SAFE_TOP,
  TITLEBAR_HEIGHT,
  TOP_ROW_CLEAR_END,
} from '../components/app-shell/shared';
import { ThemeToggle } from '../components/app-shell/ThemeToggle';
import { errorMessage } from '../lib/errors';
import { mockLogin } from '../mock/api';
import { useAuthStore } from '../stores/auth';

export const Route = createFileRoute('/login')({
  staticData: { titleKey: 'login' },
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    // Only in-app paths may be redirected to (no //evil.com or https://).
    redirect: typeof search.redirect === 'string' && search.redirect.startsWith('/') ? search.redirect : undefined,
  }),
  beforeLoad: () => {
    if (useAuthStore.getState().user) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: LoginPage,
});

interface LoginValues {
  username: string;
  password: string;
}

function LoginPage() {
  const { t } = useTranslation();
  const search = Route.useSearch();
  const router = useRouter();
  const login = useAuthStore((st) => st.login);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginValues>({ defaultValues: { username: 'admin', password: '' } });
  // The error itself, not its text: the message is worked out when rendering, so it follows a language switch.
  const [failure, setFailure] = useState<unknown>(null);

  const submit = handleSubmit(async ({ username, password }) => {
    setFailure(null);
    try {
      const user = await mockLogin(username, password);
      login(user);
      router.history.push(search.redirect ?? '/dashboard');
    } catch (err) {
      setFailure(err);
    }
  });

  return (
    <div
      className={css({
        minHeight: '100%',
        display: 'grid',
        placeItems: 'center',
        paddingBlockStart: `max(token(spacing.4), ${SAFE_TOP})`,
        paddingInlineEnd: `max(token(spacing.4), ${SAFE_END})`,
        paddingBlockEnd: `max(token(spacing.4), ${SAFE_BOTTOM})`,
        paddingInlineStart: `max(token(spacing.4), ${SAFE_START})`,
      })}
    >
      {/* No header here: an empty strip as tall as the window controls (0 in a browser) moves the window. */}
      <div
        aria-hidden="true"
        data-app-region="drag"
        className={css({ position: 'fixed', top: 0, insetInline: 0, height: TITLEBAR_HEIGHT })}
      />
      {/* In the window's top strip, so it steps aside for window controls the way the shell's header row does. */}
      <div
        className={css({
          position: 'fixed',
          display: 'flex',
          gap: '2',
          top: `max(token(spacing.4), ${SAFE_TOP})`,
          insetInlineEnd: `max(token(spacing.4), ${TOP_ROW_CLEAR_END})`,
        })}
      >
        <LanguageToggle />
        <ThemeToggle />
      </div>
      <Card className={css({ width: 'min(400px, 100%)', boxSizing: 'border-box' })}>
        <div className={css({ display: 'flex', alignItems: 'center', gap: '3', marginBlockEnd: '6' })}>
          <span
            className={css({
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 'control-lg',
              height: 'control-lg',
              borderRadius: 'xl',
              bg: 'secondary-solid',
              color: 'on-secondary-solid',
              textStyle: 'heading-3',
              fontWeight: 'bold',
              flexShrink: '0',
            })}
          >
            K
          </span>
          <div>
            <h1 className={css({ margin: '0', textStyle: 'heading-2', fontWeight: 'bold', color: 'text' })}>
              Koi Admin
            </h1>
            <p className={css({ margin: '0', textStyle: 'small', color: 'text-muted' })}>{t('login.subtitle')}</p>
          </div>
        </div>
        {failure ? (
          <Alert tone="error" className={css({ marginBlockEnd: '4' })}>
            {errorMessage(failure, t('login.failed'))}
          </Alert>
        ) : null}
        <form className={css({ display: 'flex', flexDirection: 'column', gap: '4' })} onSubmit={submit}>
          <Field label={t('login.username')}>
            {/* An account name is usually Latin (the demo's is `admin`), but could be in any script: it takes the
                direction of what's typed. */}
            <Input {...register('username')} autoComplete="username" dir="auto" />
          </Field>
          <Field label={t('login.password')}>
            <Input type="password" {...register('password')} autoComplete="current-password" />
          </Field>
          <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
            {t('login.submit')}
          </Button>
        </form>
        <p
          className={css({
            margin: '0',
            marginBlockStart: '4',
            textStyle: 'small',
            color: 'text-muted',
            display: 'flex',
            justifyContent: 'center',
            gap: '3',
          })}
        >
          <span>{t('login.demoAccount', { username: 'admin' })}</span>
          <span>{t('login.demoPassword', { password: '123456' })}</span>
        </p>
      </Card>
    </div>
  );
}
