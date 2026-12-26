import PageHeader from '@/components/common/PageHeader';

export default function UnauthorizedPage() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <PageHeader title="Access Denied" description="403" />

      <div className="mt-6 max-w-md space-y-6">
        <p className="text-base text-gray-600 dark:text-gray-400">
          You don't have permission to view this page. Please sign in with an
          authorized account or return to the homepage.
        </p>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 sm:w-auto dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            Sign In
          </a>

          <a
            href="/"
            className="inline-flex w-full items-center justify-center rounded-lg border border-gray-300 bg-transparent px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 sm:w-auto dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Back to Home
          </a>
        </div>
      </div>
    </section>
  );
}