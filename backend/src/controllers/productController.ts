import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import { prisma } from '../db';

const productSelection = {
  id: true,
  name: true,
  slug: true,
  tamilName: true,
  categoryId: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true
    }
  },
  variants: {
    select: {
      id: true,
      size: true,
      dimensions: true,
      thickness: true,
      price: true
    },
    orderBy: { price: 'asc' }
  },
  images: {
    select: {
      id: true,
      url: true,
      isPrimary: true,
      altText: true,
      order: true
    },
    orderBy: [{ isPrimary: 'desc' }, { order: 'asc' }]
  }
} satisfies Prisma.ProductSelect;

const getBoundedInteger = (value: unknown, fallback: number, max: number) => {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback;
};

const parsePrice = (value: unknown) => {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

export const getProducts = async (req: Request, res: Response) => {
  const minPrice = parsePrice(req.query.minPrice);
  const maxPrice = parsePrice(req.query.maxPrice);
  const page = getBoundedInteger(req.query.page, 1, 100000);
  const limit = getBoundedInteger(req.query.limit, 24, 60);
  const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  const search = rawSearch.replace(/\s+/g, ' ');

  if (minPrice === null || maxPrice === null || (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)) {
    return res.status(400).json({ success: false, message: 'The requested price range is invalid.' });
  }

  const where: Prisma.ProductWhereInput = {
    isPublished: true,
    variants: { some: {} }
  };
  const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 100) : '';
  const size = typeof req.query.size === 'string' ? req.query.size.trim().slice(0, 40) : '';
  const thickness = typeof req.query.thickness === 'string' ? req.query.thickness.trim().slice(0, 40) : '';

  if (category && category !== 'all') where.category = { slug: category };
  if (search) {
    const normalized = search.replace(/^kriya\s+/i, '').trim() || search;
    const slugSearch = normalized.toLowerCase().replace(/\s+/g, '-');
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { name: { contains: normalized, mode: 'insensitive' } },
      { slug: { contains: slugSearch, mode: 'insensitive' } },
      { tamilName: { contains: search, mode: 'insensitive' } },
      { category: { name: { contains: search, mode: 'insensitive' } } }
    ];
  }

  const variantFilter: Prisma.ProductVariantWhereInput = {};
  if (minPrice !== undefined || maxPrice !== undefined) {
    variantFilter.price = {
      ...(minPrice !== undefined ? { gte: minPrice } : {}),
      ...(maxPrice !== undefined ? { lte: maxPrice } : {})
    };
  }
  if (size) variantFilter.size = { contains: size, mode: 'insensitive' };
  if (thickness) variantFilter.thickness = { contains: thickness, mode: 'insensitive' };
  if (Object.keys(variantFilter).length) where.variants = { some: variantFilter };

  const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy : 'name';
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sortBy === 'price_asc'
      ? [{ basePrice: 'asc' }, { name: 'asc' }]
      : sortBy === 'price_desc'
        ? [{ basePrice: 'desc' }, { name: 'asc' }]
        : [{ name: 'asc' }];

  try {
    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        select: productSelection,
        orderBy,
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.product.count({ where })
    ]);

    return res.json({
      success: true,
      products,
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit)
    });
  } catch (error) {
    console.error('Failed to retrieve the published mattress catalogue:', error);
    return res.status(500).json({ success: false, message: 'The mattress catalogue is unavailable.' });
  }
};

export const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const product = await prisma.product.findFirst({
      where: { slug: req.params.slug, isPublished: true, variants: { some: {} } },
      select: productSelection
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Mattress not found.' });
    }
    return res.json({ success: true, product });
  } catch (error) {
    console.error('Failed to retrieve mattress details:', error);
    return res.status(500).json({ success: false, message: 'Mattress details are unavailable.' });
  }
};
