import { apiUrl } from './api';

export interface EnquirySubmission {
  submissionKey: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  productSlug: string;
  variantId: string;
  quantity: number;
  requirements: string;
  website: string;
}

export interface EnquirySubmissionResult {
  success: boolean;
  enquiryId: string;
  notificationStatus: 'SENT' | 'FAILED' | 'PENDING';
  message: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const readResponse = async (response: Response): Promise<EnquirySubmissionResult> => {
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok || !isRecord(data) || data.success !== true) {
    const message = isRecord(data) && typeof data.message === 'string'
      ? data.message
      : 'The enquiry request could not be completed.';
    throw new Error(message);
  }

  const status = data.notificationStatus;
  if (
    typeof data.enquiryId !== 'string' ||
    (status !== 'SENT' && status !== 'FAILED' && status !== 'PENDING') ||
    typeof data.message !== 'string'
  ) {
    throw new Error('The enquiry response was not in the expected format.');
  }
  return {
    success: true,
    enquiryId: data.enquiryId,
    notificationStatus: status,
    message: data.message
  };
};

export async function submitEnquiry(payload: EnquirySubmission): Promise<EnquirySubmissionResult> {
  const response = await fetch(apiUrl('enquiries'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return readResponse(response);
}
