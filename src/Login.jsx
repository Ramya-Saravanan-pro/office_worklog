
import { GoogleLogin } from "@react-oauth/google";

export default function Login({ onLogin }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
              W
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Work<span className="text-blue-600">Log</span>
              </h1>
              <p className="text-xs text-slate-500">
                Daily Work Report System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-medium text-slate-500 sm:block">
              Employee Login
            </span>

            <GoogleLogin
              onSuccess={onLogin}
              onError={() => {
                alert("Google login failed. Please try again.");
              }}
              theme="outline"
              size="medium"
              shape="rectangular"
              text="signin_with"
            />
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold tracking-wide text-blue-700">
            DAILY WORK MANAGEMENT
          </span>

          <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Work organized.
            <br />
            <span className="text-blue-600">
              Reports simplified.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">
            WorkLog helps employees record daily tasks, track working
            hours, and plan upcoming priorities in one simple workspace.
          </p>
        </div>

        <div className="mt-12 grid w-full max-w-4xl gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-800">
              Daily Tasks
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Record your work and track task progress.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-800">
              Working Hours
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Maintain your daily login and logout details.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-800">
              Email Reports
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Send completed reports directly to your manager.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <p className="text-sm text-slate-500">
            Sign in with your registered Google work account
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Each employee can access only their assigned report template.
          </p>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-6 py-4 text-center">
        <p className="text-xs text-slate-400">
          WorkLog · Daily reporting made simple
        </p>
      </footer>
    </div>
  );
}
