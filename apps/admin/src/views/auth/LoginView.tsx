import { Navigate } from 'react-router-dom';
import { Button, Input, WavePattern } from '@mungini/ui-web';
import ForgotPasswordPanel from '@/views/auth/ForgotPasswordPanel';
import { useLoginView } from '@/hooks/auth/useLoginView';

export default function LoginView() {
  const view = useLoginView();

  if (view.authenticated) return <Navigate to="/" replace />;

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-muted px-4 py-8">
      <WavePattern />
      <section className="w-full rounded-card bg-card p-5 md:w-[420px] md:p-8">
        <img src="/brand/mungini-logo.svg" alt="" className="mb-5 h-10 w-auto" />
        <h1 className="text-title font-semibold md:text-[22px]">{view.labels.title}</h1>
        <p className="mt-1 text-label text-muted-foreground">{view.labels.subtitle}</p>
        {view.forgot ? (
          <ForgotPasswordPanel onClose={view.closeForgot} />
        ) : view.loading ? (
          <p className="mt-6 text-body text-muted-foreground">{view.labels.loading}</p>
        ) : (
          <form className="mt-5 flex flex-col gap-3" onSubmit={view.submit}>
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {view.labels.identifier}
              <Input
                value={view.identifier}
                onChange={(event) => view.setIdentifier(event.target.value)}
                placeholder={view.labels.identifierPlaceholder}
                autoComplete="username"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {view.labels.password}
              <Input
                type="password"
                value={view.password}
                onChange={(event) => view.setPassword(event.target.value)}
                placeholder={view.labels.passwordPlaceholder}
                autoComplete="current-password"
                required
              />
            </label>
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={view.openForgot}>{view.forgotLabel}</Button>
            </div>
            {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
            <Button type="submit" variant="primary" disabled={view.busy} className="mt-1 w-full">
              {view.busy ? view.labels.signingIn : view.labels.submit}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}
