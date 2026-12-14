import StatsCard from "@/components/dashboard/StatsCard";

export default function OverviewStats({
  totalKnowledgeSources,
  indexedKnowledgeSources,
  totalKnowledgeChunks,
  trainingDatasets,
  fineTuningExperiments,
  activeAIModel,
}: {
  totalKnowledgeSources: number;
  indexedKnowledgeSources: number;
  totalKnowledgeChunks: number;
  trainingDatasets: number;
  fineTuningExperiments: number;
  activeAIModel: string;
}) {
  const stats = [
    { title: "Knowledge Sources", value: totalKnowledgeSources.toString(), description: "Demo organization sources" },
    { title: "Indexed Sources", value: indexedKnowledgeSources.toString(), description: "Ready for retrieval" },
    { title: "Knowledge Chunks", value: totalKnowledgeChunks.toLocaleString(), description: "Simulated text chunks" },
    { title: "Training Datasets", value: trainingDatasets.toString(), description: "Prepared examples" },
    { title: "Fine-Tuning Experiments", value: fineTuningExperiments.toString(), description: "Demo experiments" },
    { title: "Active AI Model", value: activeAIModel, description: "Organization configuration" },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => (
        <StatsCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          description={stat.description}
        />
      ))}
    </section>
  );
}
