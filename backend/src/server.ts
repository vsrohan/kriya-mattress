import './config';
import express, { Request, Response } from 'express';
import cors from 'cors';

import { prisma } from './db';
import * as productController from './controllers/productController';
import * as categoryController from './controllers/categoryController';
import * as enquiryController from './controllers/enquiryController';
import { limitEnquiryRequests } from './middleware/enquiryRateLimit';

const app = express();
const PORT = process.env.PORT || 5001;
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false);
const configuredOrigins = process.env.CORS_ORIGIN;
if (process.env.NODE_ENV === 'production' && !configuredOrigins) {
  throw new Error('CORS_ORIGIN must list the deployed frontend origin in production.');
}
if (process.env.NODE_ENV === 'production' && configuredOrigins?.split(',').some((origin) => origin.trim() === '*')) {
  throw new Error('CORS_ORIGIN must not allow every origin in production.');
}
const allowedOrigins = (configuredOrigins || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    const isAllowed = !origin || allowedOrigins.includes(origin);
    callback(null, isAllowed);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '100kb' }));

// Health Check
app.get('/api/health', async (req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({
      status: 'healthy',
      database: 'connected',
      brand: 'Kriya Mattress (கிரியா மேட்ரஸ்)',
      tagline: 'Sleep Better, Wake Better.',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health check database query failed:', error);
    return res.status(503).json({ status: 'unavailable', database: 'unavailable' });
  }
});

// ----------------- PRODUCT ROUTES -----------------
app.get('/api/products', productController.getProducts);
app.get('/api/products/:slug', productController.getProductBySlug);

// ----------------- CATEGORY ROUTES -----------------
app.get('/api/categories', categoryController.getCategories);

// ----------------- CUSTOMER ENQUIRIES -----------------
app.post('/api/enquiries', limitEnquiryRequests, enquiryController.createEnquiry);

app.listen(PORT, () => {
  console.log(`Kriya Mattress enquiry API listening on port ${PORT}`);
});
