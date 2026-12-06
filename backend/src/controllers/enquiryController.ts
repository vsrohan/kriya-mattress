import { Request, Response } from 'express';
import { prisma } from '../db';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBMISSION_KEY_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const cleanText = (value: unknown, maxLength: number): string | null => {
  if (typeof value !== 'string') return null;
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  return cleaned && cleaned.length <= maxLength ? cleaned : null;
};

const normalizeIndianMobile = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  if (!/^\+?[\d\s()-]+$/.test(value.trim())) return null;
  const digits = value.replace(/\D/g, '');
  const nationalNumber = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(nationalNumber) ? `+91${nationalNumber}` : null;
};

const escapeHtml = (value: string): string => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const createEmailContent = (enquiry: {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  productName: string;
  mattressSize: string;
  quantity: number;
  requirements: string | null;
  submittedAt: Date;
}) => {
  const submittedAt = enquiry.submittedAt.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata'
  });
  const rows = [
    ['Customer', enquiry.customerName],
    ['Mobile', enquiry.customerPhone],
    ['Email', enquiry.customerEmail],
    ['Mattress', enquiry.productName],
    ['Size', enquiry.mattressSize],
    ['Quantity', String(enquiry.quantity)],
    ['Additional requirements', enquiry.requirements || 'None'],
    ['Submitted', `${submittedAt} IST`]
  ];

  return {
    text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
    html: `<!doctype html><html><body style="margin:0;background:#f7f5ee;font-family:Arial,sans-serif;color:#242820"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:28px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #e8e4d8;border-radius:16px;overflow:hidden"><tr><td style="background:#145c38;padding:24px 28px;color:#fff"><div style="font-size:12px;letter-spacing:1px;color:#e8d5a5">KRIYA MATTRESS</div><h1 style="font-size:22px;margin:8px 0 0">New mattress enquiry</h1></td></tr><tr><td style="padding:24px 28px"><p style="margin:0 0 18px">A customer has submitted an enquiry through the Kriya Mattress website.</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${rows.map(([label, value]) => `<tr><th align="left" valign="top" style="width:35%;padding:10px 8px;border-top:1px solid #eee9dc;color:#5e625a;font-size:13px">${escapeHtml(label)}</th><td style="padding:10px 8px;border-top:1px solid #eee9dc;font-size:13px;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`).join('')}</table><p style="margin:20px 0 0;color:#6b6f66;font-size:12px">Sleep Better, Wake Better.</p></td></tr></table></td></tr></table></body></html>`
  };
};

const existingSubmissionResponse = (res: Response, enquiry: {
  id: string;
  notificationStatus: string;
}) => res.status(enquiry.notificationStatus === 'SENT' ? 200 : 202).json({
  success: true,
  duplicate: true,
  enquiryId: enquiry.id,
  notificationStatus: enquiry.notificationStatus,
  message: enquiry.notificationStatus === 'SENT'
    ? 'Your enquiry was already received.'
    : 'Your enquiry is saved. The email notification has not been confirmed.'
});

export const createEnquiry = async (req: Request, res: Response) => {
  const submissionKey = cleanText(req.body?.submissionKey, 36);
  if (!submissionKey || !SUBMISSION_KEY_PATTERN.test(submissionKey)) {
    return res.status(400).json({ success: false, message: 'Please refresh the form and submit again.' });
  }
  if (typeof req.body?.website === 'string' && req.body.website.trim()) {
    return res.status(400).json({ success: false, message: 'The enquiry could not be accepted.' });
  }

  const customerName = cleanText(req.body?.customerName, 100);
  const customerPhone = normalizeIndianMobile(req.body?.customerPhone);
  const customerEmail = cleanText(req.body?.customerEmail, 254)?.toLowerCase() || null;
  const requirements = req.body?.requirements === '' || req.body?.requirements == null
    ? null
    : cleanText(req.body.requirements, 2000);
  const quantity = req.body?.quantity;

  if (!customerName || customerName.length < 2 || !customerPhone || !customerEmail || !EMAIL_PATTERN.test(customerEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Enter a valid name, Indian mobile number, and email address.'
    });
  }
  if (req.body?.requirements != null && req.body.requirements !== '' && requirements === null) {
    return res.status(400).json({ success: false, message: 'Additional requirements must be 2,000 characters or fewer.' });
  }
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    return res.status(400).json({ success: false, message: 'Quantity must be between 1 and 100.' });
  }

  try {
    const productSlug = cleanText(req.body?.productSlug, 160);
    const variantId = cleanText(req.body?.variantId, 80);
    if (!productSlug || !variantId) {
      return res.status(400).json({ success: false, message: 'Choose a mattress and size before submitting.' });
    }

    const product = await prisma.product.findFirst({
      where: { slug: productSlug, isPublished: true },
      include: { variants: true }
    });
    if (!product) {
      return res.status(400).json({ success: false, message: 'The selected mattress is no longer available. Please choose another product.' });
    }
    const variant = product.variants.find((candidate) => candidate.id === variantId);
    if (!variant) {
      return res.status(400).json({ success: false, message: 'Select a valid size and thickness for this mattress.' });
    }
    const productId = product.id;
    const productName = product.name;
    const mattressSize = `${variant.size} (${variant.dimensions}) — ${variant.thickness}`;

    const existing = await prisma.enquiry.findUnique({ where: { submissionKey } });
    if (existing) return existingSubmissionResponse(res, existing);

    const enquiry = await prisma.enquiry.create({
      data: {
        submissionKey,
        customerName,
        customerPhone,
        customerEmail,
        customerCity: '',
        productId,
        productName,
        mattressSize,
        quantity,
        requirements,
        notificationStatus: 'PENDING'
      }
    });

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const ownerEmail = process.env.OWNER_EMAIL?.trim();
    const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
    let notificationStatus = 'FAILED';
    let notificationError: string | null = null;

    if (!apiKey || !ownerEmail || !fromEmail) {
      notificationError = 'Resend configuration is incomplete.';
    } else {
      try {
        const content = createEmailContent(enquiry);
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [ownerEmail],
            reply_to: customerEmail,
            subject: `New mattress enquiry: ${productName.replace(/[\r\n]/g, ' ').slice(0, 200)}`,
            text: content.text,
            html: content.html
          }),
          signal: AbortSignal.timeout(10000)
        });

        const providerResult = await response.json().catch(() => null);
        if (response.ok && typeof providerResult?.id === 'string') {
          notificationStatus = 'SENT';
        } else {
          notificationError = `Resend rejected the notification (HTTP ${response.status}).`;
          console.error('Resend enquiry notification failed with status:', response.status);
        }
      } catch (error) {
        notificationError = 'Resend could not be reached.';
        console.error('Resend enquiry notification request failed:', error);
      }
    }

    try {
      await prisma.enquiry.update({
        where: { id: enquiry.id },
        data: { notificationStatus, notificationError }
      });
    } catch (error) {
      console.error('Failed to update enquiry email notification status:', error);
      return res.status(202).json({
        success: true,
        enquiryId: enquiry.id,
        notificationStatus: 'PENDING',
        message: 'Your enquiry is saved, but its email notification status could not be confirmed.'
      });
    }

    return res.status(notificationStatus === 'SENT' ? 201 : 202).json({
      success: true,
      enquiryId: enquiry.id,
      notificationStatus,
      message: notificationStatus === 'SENT'
        ? 'Your enquiry has been received and the team has been notified.'
        : 'Your enquiry is saved, but the team email notification could not be sent.'
    });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      try {
        const existing = await prisma.enquiry.findUnique({ where: { submissionKey } });
        if (existing) return existingSubmissionResponse(res, existing);
      } catch (lookupError) {
        console.error('Failed to check duplicate enquiry submission:', lookupError);
      }
    }
    console.error('Failed to save mattress enquiry:', error);
    return res.status(500).json({
      success: false,
      message: 'We could not save your enquiry. Please try again.'
    });
  }
};

