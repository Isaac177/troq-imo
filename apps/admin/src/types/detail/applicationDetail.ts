export type ApplicationRecord = {
  id: string;
  recordNumber: string;
  cityId: string;
  displayName: string;
  kind: string;
  status: string;
  reasonCode: string | null;
  submittedAt: string | null;
  decidedAt: string | null;
  createdAt: string;
  applicantId: string;
  applicantName: string | null;
  applicantEmail: string | null;
  applicantPhone: string | null;
  decidedById: string | null;
  decidedByName: string | null;
  ownerId: string | null;
  ownerRecordNumber: string | null;
  figures: {
    documents: number;
    approvedDocuments: number;
    pendingDocuments: number;
    rejectedDocuments: number;
    previousApplications: number;
  };
};
