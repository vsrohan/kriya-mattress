import { NextFunction, Request, Response } from 'express';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const requestsByAddress = new Map<string, number[]>();

export const limitEnquiryRequests = (req: Request, res: Response, next: NextFunction) => {
  const now = Date.now();
  const address = req.ip || req.socket.remoteAddress || 'unknown';
  const recentRequests = (requestsByAddress.get(address) || []).filter((time) => now - time < WINDOW_MS);

  if (recentRequests.length >= MAX_REQUESTS) {
    res.setHeader('Retry-After', String(Math.ceil((WINDOW_MS - (now - recentRequests[0])) / 1000)));
    return res.status(429).json({
      success: false,
      message: 'Too many enquiry attempts. Please wait a few minutes and try again.'
    });
  }

  recentRequests.push(now);
  requestsByAddress.set(address, recentRequests);

  if (requestsByAddress.size > 1000) {
    for (const [key, timestamps] of requestsByAddress) {
      if (!timestamps.some((time) => now - time < WINDOW_MS)) requestsByAddress.delete(key);
    }
  }

  next();
};
