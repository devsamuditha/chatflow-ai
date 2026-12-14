import { RAGPipelineStage } from "@/types/ai-training";

export default function RAGPipeline({ stages }: { stages: RAGPipelineStage[] }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">RAG Processing Overview</h2>
          <p className="mt-1 text-xs text-gray-500">Simulated document preparation pipeline</p>
        </div>
        <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700">Demo</span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {stages.map((stage, index) => (
          <div
            key={stage.name}
            className="relative rounded-xl border border-gray-200 p-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  stage.status === "complete"
                    ? "bg-green-700 text-white"
                    : stage.status === "processing"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {stage.status === "complete" ? "✓" : index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-gray-900">{stage.name}</p>
                <p className="mt-1 text-[11px] text-gray-500">{stage.detail}</p>
              </div>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full ${
                  stage.status === "complete"
                    ? "bg-green-600"
                    : stage.status === "processing"
                    ? "bg-amber-500"
                    : "bg-gray-300"
                }`}
                style={{ width: `${stage.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
