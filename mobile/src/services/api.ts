import { Product } from '../types';

export const MOBILE_PRODUCTS: Product[] = [
  {
    id: 'prod-ortho-latex',
    name: 'Kriya Ortho Latex Mattress',
    slug: 'kriya-ortho-latex-mattress',
    tamilName: 'கிரியா ஆர்த்தோ லேடெக்ஸ் மேட்ரஸ்',
    tagline: 'Doctor-Recommended Precision Spinal Alignment & Natural Comfort',
    shortDescription: 'Specially engineered orthopedic mattress blending natural pin-core latex with high-resilience ortho rebound core.',
    description: 'The Kriya Ortho Latex Mattress combines certified organic natural latex with an advanced high-density orthopedic core. Scientifically configured to keep your spine in neutral posture throughout the night.',
    benefits: [
      'Clinically proven ergonomic spinal alignment',
      'Natural pin-core breathable ventilation',
      'Hypoallergenic, dust-mite and bacteria resistant',
      'Zero partner motion disturbance',
      'Durable anti-sag resilience backed by 10-year warranty'
    ],
    warrantyYears: 10,
    trialDays: 100,
    firmness: 'Medium Firm / Ortho (7.5/10)',
    material: 'Natural Latex + High Resilience Ortho Foam',
    isBestSeller: true,
    isNewArrival: false,
    basePrice: 14000,
    baseOriginalPrice: 17500,
    rating: 4.9,
    reviewCount: 348,
    image: require('../../assets/kriya-hero-banner.jpg'),
    variants: [
      { id: 'var-ol-k6', productId: 'prod-ortho-latex', size: 'King', dimensions: '78" x 72"', thickness: '6 Inches', price: 28000, originalPrice: 35000, stock: 45, sku: 'KM-OL-K7872-6' },
      { id: 'var-ol-q6', productId: 'prod-ortho-latex', size: 'Queen', dimensions: '78" x 60"', thickness: '6 Inches', price: 23000, originalPrice: 28750, stock: 60, sku: 'KM-OL-Q7860-6' },
      { id: 'var-ol-d6', productId: 'prod-ortho-latex', size: 'Double', dimensions: '78" x 48"', thickness: '6 Inches', price: 18000, originalPrice: 22500, stock: 35, sku: 'KM-OL-D7848-6' },
      { id: 'var-ol-s6', productId: 'prod-ortho-latex', size: 'Single', dimensions: '78" x 36"', thickness: '6 Inches', price: 14000, originalPrice: 17500, stock: 40, sku: 'KM-OL-S7836-6' },
      { id: 'var-ol-k8', productId: 'prod-ortho-latex', size: 'King', dimensions: '78" x 72"', thickness: '8 Inches', price: 31000, originalPrice: 38750, stock: 50, sku: 'KM-OL-K7872-8' },
      { id: 'var-ol-q8', productId: 'prod-ortho-latex', size: 'Queen', dimensions: '78" x 60"', thickness: '8 Inches', price: 25000, originalPrice: 31250, stock: 55, sku: 'KM-OL-Q7860-8' },
      { id: 'var-ol-d8', productId: 'prod-ortho-latex', size: 'Double', dimensions: '78" x 48"', thickness: '8 Inches', price: 22000, originalPrice: 27500, stock: 30, sku: 'KM-OL-D7848-8' },
      { id: 'var-ol-s8', productId: 'prod-ortho-latex', size: 'Single', dimensions: '78" x 36"', thickness: '8 Inches', price: 15500, originalPrice: 19375, stock: 38, sku: 'KM-OL-S7836-8' }
    ]
  },
  {
    id: 'prod-fully-latex',
    name: 'Kriya Fully Latex Mattress',
    slug: 'kriya-fully-latex-mattress',
    tamilName: 'கிரியா முழு இயற்கை லேடெக்ஸ் மேட்ரஸ்',
    tagline: '100% Pure Natural Organic Latex for Unparalleled Pure Sleep',
    shortDescription: 'The pinnacle of natural sleeping comfort. 100% pure organic latex harvested sustainably.',
    description: 'Handcrafted with 100% pure natural latex rubber sap without synthetic blenders or chemical polyurethane foam. Boasting self-ventilating pin-core cells, this mattress naturally repels dust mites and regulates temperature.',
    benefits: [
      '100% Pure Certified Natural Organic Latex',
      'Zero harmful toxic off-gassing, chemical-free',
      'Naturally buoyant float-like support',
      'Continuous cooling airflow',
      '12-year warranty with lasting structural integrity'
    ],
    warrantyYears: 12,
    trialDays: 100,
    firmness: 'Medium (6.5/10)',
    material: '100% Pure Natural Certified Organic Latex',
    isBestSeller: true,
    isNewArrival: false,
    basePrice: 21000,
    baseOriginalPrice: 26250,
    rating: 5.0,
    reviewCount: 412,
    image: require('../../assets/kriya-hero-banner.jpg'),
    variants: [
      { id: 'var-fl-k6', productId: 'prod-fully-latex', size: 'King', dimensions: '78" x 72"', thickness: '6 Inches', price: 42000, originalPrice: 52500, stock: 35, sku: 'KM-FL-K7872-6' },
      { id: 'var-fl-q6', productId: 'prod-fully-latex', size: 'Queen', dimensions: '78" x 60"', thickness: '6 Inches', price: 38000, originalPrice: 47500, stock: 45, sku: 'KM-FL-Q7860-6' },
      { id: 'var-fl-d6', productId: 'prod-fully-latex', size: 'Double', dimensions: '78" x 48"', thickness: '6 Inches', price: 32000, originalPrice: 40000, stock: 25, sku: 'KM-FL-D7848-6' },
      { id: 'var-fl-s6', productId: 'prod-fully-latex', size: 'Single', dimensions: '78" x 36"', thickness: '6 Inches', price: 21000, originalPrice: 26250, stock: 30, sku: 'KM-FL-S7836-6' },
      { id: 'var-fl-k8', productId: 'prod-fully-latex', size: 'King', dimensions: '78" x 72"', thickness: '8 Inches', price: 50000, originalPrice: 62500, stock: 40, sku: 'KM-FL-K7872-8' },
      { id: 'var-fl-q8', productId: 'prod-fully-latex', size: 'Queen', dimensions: '78" x 60"', thickness: '8 Inches', price: 44000, originalPrice: 55000, stock: 50, sku: 'KM-FL-Q7860-8' },
      { id: 'var-fl-d8', productId: 'prod-fully-latex', size: 'Double', dimensions: '78" x 48"', thickness: '8 Inches', price: 38000, originalPrice: 47500, stock: 28, sku: 'KM-FL-D7848-8' },
      { id: 'var-fl-s8', productId: 'prod-fully-latex', size: 'Single', dimensions: '78" x 36"', thickness: '8 Inches', price: 25000, originalPrice: 31250, stock: 32, sku: 'KM-FL-S7836-8' }
    ]
  },
  {
    id: 'prod-pocket-spring',
    name: 'Kriya Pocket Spring Hybrid Mattress',
    slug: 'kriya-pocket-spring-hybrid-mattress',
    tamilName: 'கிரியா பாக்கெட் ஸ்பிரிங் ஹைபிரிட் மேட்ரஸ்',
    tagline: 'Zero Partner Disturbance with Multi-Coil Pocket Support',
    shortDescription: 'Individually encased tempered pocket springs topped with natural latex for blissful zero-motion transfer sleep.',
    description: 'Engineered with over 800 high-tensile carbon steel pocket springs wrapped in non-woven acoustic fabric. Movement on one side does not ripple to the other.',
    benefits: [
      'Complete zero-motion isolation for couples',
      'Independent spring flex for 3D body contouring',
      'Enhanced perimeter edge support'
    ],
    warrantyYears: 10,
    trialDays: 100,
    firmness: 'Medium (6.5/10)',
    material: 'Pocket Springs + Natural Latex + Knitted Cover',
    isBestSeller: true,
    isNewArrival: false,
    basePrice: 19500,
    baseOriginalPrice: 24500,
    rating: 4.8,
    reviewCount: 189,
    image: require('../../assets/kriya-hero-banner.jpg'),
    variants: [
      { id: 'var-ps-k8', productId: 'prod-pocket-spring', size: 'King', dimensions: '78" x 72"', thickness: '8 Inches', price: 29500, originalPrice: 36900, stock: 30, sku: 'KM-PS-K7872-8' },
      { id: 'var-ps-q8', productId: 'prod-pocket-spring', size: 'Queen', dimensions: '78" x 60"', thickness: '8 Inches', price: 24500, originalPrice: 30600, stock: 40, sku: 'KM-PS-Q7860-8' },
      { id: 'var-ps-s8', productId: 'prod-pocket-spring', size: 'Single', dimensions: '78" x 36"', thickness: '8 Inches', price: 19500, originalPrice: 24500, stock: 25, sku: 'KM-PS-S7836-8' }
    ]
  }
];
