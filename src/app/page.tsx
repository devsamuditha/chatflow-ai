export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-50 text-center">
      <div className="max-w-md space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Welcome to <span className="text-green-600">ChatFlow AI</span>
        </h1>
        <p className="text-gray-600">
          Build smarter customer conversations with AI-powered communication.
        </p>
        <div className="pt-4">
          <a
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-green-700 transition-colors"
          >
            Go to Dashboard &rarr;
          </a>
        </div>
      </div>
    </main>
  );
}
