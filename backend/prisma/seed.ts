import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const catalogue = [
  {
    name: 'Kriya Ortho Latex Mattress',
    slug: 'kriya-ortho-latex-mattress',
    category: { name: 'Orthopedic Mattress', slug: 'orthopedic-mattress', sortOrder: 1 },
    variants: [
      { size: 'King', dimensions: '78" x 72"', thickness: '6 Inches', price: 28000, sku: 'KM-OL-K7872-6' },
      { size: 'Queen', dimensions: '78" x 60"', thickness: '6 Inches', price: 23000, sku: 'KM-OL-Q7860-6' },
      { size: 'Double', dimensions: '78" x 48"', thickness: '6 Inches', price: 18000, sku: 'KM-OL-D7848-6' },
      { size: 'Single', dimensions: '78" x 36"', thickness: '6 Inches', price: 14000, sku: 'KM-OL-S7836-6' },
      { size: 'King', dimensions: '78" x 72"', thickness: '8 Inches', price: 31000, sku: 'KM-OL-K7872-8' },
      { size: 'Queen', dimensions: '78" x 60"', thickness: '8 Inches', price: 25000, sku: 'KM-OL-Q7860-8' },
      { size: 'Double', dimensions: '78" x 48"', thickness: '8 Inches', price: 22000, sku: 'KM-OL-D7848-8' },
      { size: 'Single', dimensions: '78" x 36"', thickness: '8 Inches', price: 15500, sku: 'KM-OL-S7836-8' }
    ]
  },
  {
    name: 'Kriya Fully Latex Mattress',
    slug: 'kriya-fully-latex-mattress',
    category: { name: 'Latex Mattress', slug: 'latex-mattress', sortOrder: 2 },
    variants: [
      { size: 'King', dimensions: '78" x 72"', thickness: '6 Inches', price: 42000, sku: 'KM-FL-K7872-6' },
      { size: 'Queen', dimensions: '78" x 60"', thickness: '6 Inches', price: 38000, sku: 'KM-FL-Q7860-6' },
      { size: 'Double', dimensions: '78" x 48"', thickness: '6 Inches', price: 32000, sku: 'KM-FL-D7848-6' },
      { size: 'Single', dimensions: '78" x 36"', thickness: '6 Inches', price: 21000, sku: 'KM-FL-S7836-6' },
      { size: 'King', dimensions: '78" x 72"', thickness: '8 Inches', price: 50000, sku: 'KM-FL-K7872-8' },
      { size: 'Queen', dimensions: '78" x 60"', thickness: '8 Inches', price: 44000, sku: 'KM-FL-Q7860-8' },
      { size: 'Double', dimensions: '78" x 48"', thickness: '8 Inches', price: 38000, sku: 'KM-FL-D7848-8' },
      { size: 'Single', dimensions: '78" x 36"', thickness: '8 Inches', price: 25000, sku: 'KM-FL-S7836-8' }
    ]
  }
];

async function main() {
  const publishedSlugs = catalogue.map((product) => product.slug);

  for (const productData of catalogue) {
    const category = await prisma.category.upsert({
      where: { slug: productData.category.slug },
      update: { name: productData.category.name, sortOrder: productData.category.sortOrder },
      create: productData.category
    });
    const basePrice = Math.min(...productData.variants.map((variant) => variant.price));

    const product = await prisma.product.upsert({
      where: { slug: productData.slug },
      update: {
        name: productData.name,
        tamilName: null,
        tagline: null,
        shortDescription: 'See available sizes and listed prices.',
        description: 'Available sizes, thicknesses, and listed prices are shown in the catalogue.',
        benefits: null,
        constructionLayers: null,
        warrantyYears: 0,
        trialDays: 0,
        firmness: 'Not specified',
        material: 'Not specified',
        idealFor: null,
        isBestSeller: false,
        isNewArrival: false,
        isFeatured: false,
        isPublished: true,
        basePrice,
        baseOriginalPrice: basePrice,
        rating: 0,
        reviewCount: 0,
        categoryId: category.id
      },
      create: {
        name: productData.name,
        slug: productData.slug,
        shortDescription: 'See available sizes and listed prices.',
        description: 'Available sizes, thicknesses, and listed prices are shown in the catalogue.',
        firmness: 'Not specified',
        material: 'Not specified',
        categoryId: category.id,
        isPublished: true,
        basePrice,
        baseOriginalPrice: basePrice,
        images: {
          create: [{
            url: '/brand/kriya-price-list.jpg',
            isPrimary: true,
            altText: `Official Kriya Mattress price list for ${productData.name}`,
            order: 0
          }]
        },
        variants: {
          create: productData.variants.map((variant) => ({
            ...variant,
            originalPrice: variant.price,
            stock: 0
          }))
        }
      }
    });

    for (const variant of productData.variants) {
      await prisma.productVariant.upsert({
        where: { sku: variant.sku },
        update: {
          productId: product.id,
          size: variant.size,
          dimensions: variant.dimensions,
          thickness: variant.thickness,
          price: variant.price,
          originalPrice: variant.price,
          stock: 0
        },
        create: {
          ...variant,
          productId: product.id,
          originalPrice: variant.price,
          stock: 0
        }
      });
    }

    await prisma.productImage.updateMany({
      where: { productId: product.id },
      data: {
        url: '/brand/kriya-price-list.jpg',
        altText: `Official Kriya Mattress price list for ${productData.name}`,
        isPrimary: false,
        order: 1
      }
    });
    const primaryImage = await prisma.productImage.findFirst({
      where: { productId: product.id },
      orderBy: { createdAt: 'asc' }
    });
    if (primaryImage) {
      await prisma.productImage.deleteMany({
        where: { productId: product.id, id: { not: primaryImage.id } }
      });
      await prisma.productImage.update({
        where: { id: primaryImage.id },
        data: { isPrimary: true, order: 0 }
      });
    } else {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: '/brand/kriya-price-list.jpg',
          altText: `Official Kriya Mattress price list for ${productData.name}`,
          isPrimary: true,
          order: 0
        }
      });
    }
  }

  await prisma.product.updateMany({
    where: { slug: { notIn: publishedSlugs } },
    data: { isPublished: false }
  });
  console.log('Kriya Mattress published catalogue seeded.');
}

main()
  .catch((error: unknown) => {
    console.error('Catalogue seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
