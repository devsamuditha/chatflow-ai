import { TrainingDataset } from "@/types/ai-datasets";

export const mockTrainingDatasets: Record<string, TrainingDataset[]> = {
  "org-1": [
    {
      id: "ds-1",
      organizationId: "org-1",
      name: "Retail Support Replies",
      description: "Order, return, refund, and delivery examples for retail support.",
      category: "Customer Support",
      purpose: "Improve consistent retail customer support responses.",
      status: "Ready",
      createdDate: "Nov 30, 2026",
      updatedDate: "Dec 10, 2026",
      examples: [
        { id: "ex-1", question: "Where is my order?", idealResponse: "I can look up the order using the order number and confirm the latest delivery status.", category: "Orders", tags: ["tracking", "delivery"] },
        { id: "ex-2", question: "How do I return a damaged item?", idealResponse: "I am sorry the item arrived damaged. Please share the order number and a photo so we can prepare a replacement or refund.", category: "Returns", tags: ["damage", "refund"] },
      ],
      validation: { missingResponses: 0, duplicateExamples: 0, invalidExamples: 0, estimatedTokens: 11200, warnings: [] },
    },
    {
      id: "ds-2",
      organizationId: "org-1",
      name: "Product Recommendation Examples",
      description: "Sales conversation examples for guided product selection.",
      category: "Sales Conversations",
      purpose: "Help customers select products based on their needs.",
      status: "Draft",
      createdDate: "Dec 4, 2026",
      updatedDate: "Dec 6, 2026",
      examples: [
        { id: "ex-3", question: "Which laptop is best for student use?", idealResponse: "I can help with a few options. Please tell me your budget, software needs, and portability requirements.", category: "Sales", tags: ["laptop", "recommendation"] },
      ],
      validation: { missingResponses: 0, duplicateExamples: 0, invalidExamples: 1, estimatedTokens: 5800, warnings: ["One example needs a more specific response."] },
    },
  ],
  "org-2": [
    {
      id: "ds-3",
      organizationId: "org-2",
      name: "Travel Cancellation FAQ",
      description: "Cancellation, change, and refund questions for travel bookings.",
      category: "FAQ Responses",
      purpose: "Improve answers for booking policy questions.",
      status: "Ready",
      createdDate: "Nov 25, 2026",
      updatedDate: "Dec 9, 2026",
      examples: [
        { id: "ex-4", question: "Can I cancel my Goa booking?", idealResponse: "I can check the fare rules for the Goa booking. Please share the booking reference and I will confirm the cancellation options.", category: "Cancellations", tags: ["refund", "fare rules"] },
        { id: "ex-5", question: "Can I change the return flight?", idealResponse: "Change eligibility depends on the fare selected. I can review the booking and show available alternatives.", category: "Changes", tags: ["flight", "change"] },
      ],
      validation: { missingResponses: 0, duplicateExamples: 0, invalidExamples: 0, estimatedTokens: 14600, warnings: [] },
    },
  ],
  "org-3": [
    {
      id: "ds-4",
      organizationId: "org-3",
      name: "Appointment Support Examples",
      description: "Safe appointment scheduling and clinic FAQ responses.",
      category: "Business-Specific Responses",
      purpose: "Support appointment questions without providing clinical advice.",
      status: "Validating",
      createdDate: "Dec 2, 2026",
      updatedDate: "Dec 8, 2026",
      examples: [
        { id: "ex-6", question: "Can I move my appointment to Friday?", idealResponse: "I can check Friday appointment availability. Please tell me your preferred time and location.", category: "Appointments", tags: ["reschedule", "clinic"] },
      ],
      validation: { missingResponses: 0, duplicateExamples: 0, invalidExamples: 0, estimatedTokens: 4200, warnings: ["Validation is still in progress."] },
    },
  ],
};
