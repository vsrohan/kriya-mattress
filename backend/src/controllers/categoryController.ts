import { Request, Response } from 'express';
import { prisma } from '../db';

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        products: {
          some: { isPublished: true, variants: { some: {} } }
        }
      },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: { where: { isPublished: true, variants: { some: {} } } } }
        }
      }
    });

    return res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Failed to retrieve published mattress categories:', error);
    return res.status(500).json({ success: false, message: 'Mattress categories are unavailable.' });
  }
};
