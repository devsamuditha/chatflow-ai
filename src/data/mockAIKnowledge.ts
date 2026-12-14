import { KnowledgeChunk, KnowledgeSource } from "@/types/ai-knowledge";

export const mockKnowledgeSources: Record<string, KnowledgeSource[]> = {
  "org-1": [
    { id: "ks-1", organizationId: "org-1", name: "Returns and Exchanges Policy", type: "PDF", location: "policy/returns.pdf", sizeOrUrl: "2.4 MB", dateAdded: "Dec 8, 2026", lastUpdated: "Dec 10, 2026", status: "Indexed", chunkCount: 184, indexingStatus: "Indexed", estimatedTokens: 42000 },
    { id: "ks-2", organizationId: "org-1", name: "Product FAQ", type: "FAQ", location: "faq/product", sizeOrUrl: "48 entries", dateAdded: "Dec 5, 2026", lastUpdated: "Dec 9, 2026", status: "Indexed", chunkCount: 96, indexingStatus: "Indexed", estimatedTokens: 22100 },
    { id: "ks-3", organizationId: "org-1", name: "Acme Retail Help Center", type: "Website Sitemap", location: "https://help.acmeretail.example/sitemap.xml", sizeOrUrl: "https://help.acmeretail.example", dateAdded: "Dec 2, 2026", lastUpdated: "Dec 8, 2026", status: "Processing", chunkCount: 412, indexingStatus: "Indexing", estimatedTokens: 98000 },
    { id: "ks-4", organizationId: "org-1", name: "Shipping and Delivery Guide", type: "DOCX", location: "guides/shipping.docx", sizeOrUrl: "860 KB", dateAdded: "Nov 28, 2026", lastUpdated: "Nov 28, 2026", status: "Failed", chunkCount: 0, indexingStatus: "Not indexed", estimatedTokens: 0, error: "The simulated document parser could not extract the final section." },
    { id: "ks-5", organizationId: "org-1", name: "Customer Loyalty Article", type: "Manual Article", location: "article/loyalty", sizeOrUrl: "5 sections", dateAdded: "Nov 24, 2026", lastUpdated: "Dec 1, 2026", status: "Draft", chunkCount: 0, indexingStatus: "Not indexed", estimatedTokens: 0 },
  ],
  "org-2": [
    { id: "ks-6", organizationId: "org-2", name: "Booking Terms", type: "Website Sitemap", location: "https://globaltravel.example/sitemap.xml", sizeOrUrl: "https://globaltravel.example", dateAdded: "Dec 7, 2026", lastUpdated: "Dec 10, 2026", status: "Indexed", chunkCount: 276, indexingStatus: "Indexed", estimatedTokens: 63100 },
    { id: "ks-7", organizationId: "org-2", name: "Cancellation FAQ", type: "FAQ", location: "faq/cancellation", sizeOrUrl: "32 entries", dateAdded: "Dec 4, 2026", lastUpdated: "Dec 9, 2026", status: "Indexed", chunkCount: 128, indexingStatus: "Indexed", estimatedTokens: 30200 },
    { id: "ks-8", organizationId: "org-2", name: "Corporate Travel Guide", type: "PDF", location: "guides/corporate-travel.pdf", sizeOrUrl: "3.1 MB", dateAdded: "Dec 1, 2026", lastUpdated: "Dec 2, 2026", status: "Queued", chunkCount: 0, indexingStatus: "Not indexed", estimatedTokens: 0 },
  ],
  "org-3": [
    { id: "ks-9", organizationId: "org-3", name: "Appointment Policies", type: "TXT", location: "policies/appointments.txt", sizeOrUrl: "124 KB", dateAdded: "Dec 6, 2026", lastUpdated: "Dec 8, 2026", status: "Indexed", chunkCount: 88, indexingStatus: "Indexed", estimatedTokens: 18400 },
    { id: "ks-10", organizationId: "org-3", name: "Patient FAQ", type: "FAQ", location: "faq/patient", sizeOrUrl: "22 entries", dateAdded: "Dec 3, 2026", lastUpdated: "Dec 5, 2026", status: "Processing", chunkCount: 54, indexingStatus: "Indexing", estimatedTokens: 11600 },
  ],
};

export const mockKnowledgeChunks: Record<string, KnowledgeChunk[]> = {
  "org-1": [
    { id: "chunk-001", organizationId: "org-1", sourceId: "ks-1", sourceName: "Returns and Exchanges Policy", content: "Unused items may be returned within thirty days of delivery. The original receipt or order confirmation is required.", tokenCount: 31, metadata: { section: "Returns", policy: "Standard" }, createdDate: "Dec 10, 2026" },
    { id: "chunk-002", organizationId: "org-1", sourceId: "ks-1", sourceName: "Returns and Exchanges Policy", content: "Items marked as final sale or used personal care products cannot be returned, except where local law requires otherwise.", tokenCount: 28, metadata: { section: "Exceptions", policy: "Standard" }, createdDate: "Dec 10, 2026" },
    { id: "chunk-003", organizationId: "org-1", sourceId: "ks-2", sourceName: "Product FAQ", content: "Customers can check an order by opening the tracking link in their confirmation email or by using the order number in the account page.", tokenCount: 27, metadata: { category: "Orders", audience: "Customer" }, createdDate: "Dec 9, 2026" },
  ],
  "org-2": [
    { id: "chunk-101", organizationId: "org-2", sourceId: "ks-6", sourceName: "Booking Terms", content: "Change fees depend on the fare type selected at booking. Refundable fares allow changes without a service fee.", tokenCount: 24, metadata: { section: "Changes", fare: "Standard" }, createdDate: "Dec 10, 2026" },
    { id: "chunk-102", organizationId: "org-2", sourceId: "ks-7", sourceName: "Cancellation FAQ", content: "Cancellation eligibility is shown in the booking confirmation and may vary based on supplier rules.", tokenCount: 18, metadata: { category: "Cancellations", supplier: "Travel partner" }, createdDate: "Dec 9, 2026" },
  ],
  "org-3": [
    { id: "chunk-201", organizationId: "org-3", sourceId: "ks-9", sourceName: "Appointment Policies", content: "Patients may reschedule an appointment up to four hours before the scheduled start time.", tokenCount: 17, metadata: { section: "Rescheduling", channel: "All" }, createdDate: "Dec 8, 2026" },
  ],
};
