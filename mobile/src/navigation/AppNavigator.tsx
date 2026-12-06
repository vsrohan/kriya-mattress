import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  TextInput, 
  SafeAreaView, 
  StatusBar,
  FlatList,
  Modal,
  Alert
} from 'react-native';
import { Colors } from '../theme/colors';
import { MOBILE_PRODUCTS } from '../services/api';
import { Product, ProductVariant, CartItem } from '../types';

export const AppNavigator: React.FC = () => {
  // Navigation State
  const [currentScreen, setCurrentScreen] = useState<string>('Home');
  const [selectedProduct, setSelectedProduct] = useState<Product>(MOBILE_PRODUCTS[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [trackingId, setTrackingId] = useState<string>('TRK-KRIYA-882041');

  // Cart & Wishlist State
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 'c1',
      product: MOBILE_PRODUCTS[0],
      variant: MOBILE_PRODUCTS[0].variants[0],
      quantity: 1
    }
  ]);
  const [wishlist, setWishlist] = useState<string[]>([MOBILE_PRODUCTS[0].id]);
  const [couponCode, setCouponCode] = useState<string>('WELCOME10');
  const [couponDiscount, setCouponDiscount] = useState<number>(3000);

  // Mattress Finder Quiz State
  const [quizStep, setQuizStep] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState({
    position: 'Back Sleeper',
    firmness: 'Medium Firm / Ortho',
    temperature: 'Sleep Warm / Hot',
    budget: '₹20,000 - ₹35,000',
    size: 'King (78" x 72")'
  });
  const [quizComplete, setQuizComplete] = useState(false);

  // Checkout State
  const [checkoutName, setCheckoutName] = useState('Sundar Ramanathan');
  const [checkoutPhone, setCheckoutPhone] = useState('9677863862');
  const [checkoutAddress, setCheckoutAddress] = useState('14, Temple View, Gandhi Nagar, Chennai 600020');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Cart Helpers
  const addToCart = (product: Product, variant: ProductVariant) => {
    setCartItems(prev => {
      const exists = prev.find(i => i.variant.id === variant.id);
      if (exists) {
        return prev.map(i => i.variant.id === variant.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: `${product.id}_${variant.id}`, product, variant, quantity: 1 }];
    });
    Alert.alert('Added to Cart', `${product.name} (${variant.size} - ${variant.thickness}) has been added.`);
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.variant.id === variantId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const deliveryFee = subtotal >= 5000 || cartItems.length === 0 ? 0 : 499;
  const netPayable = Math.max(0, subtotal - couponDiscount + deliveryFee);

  // ---------------- SCREEN 1: SPLASH SCREEN ----------------
  if (currentScreen === 'Splash') {
    return (
      <SafeAreaView style={[styles.container, styles.center, { backgroundColor: Colors.background }]}>
        <Image source={require('../../assets/kriya-logo.jpg')} style={styles.splashLogo} resizeMode="contain" />
        <Text style={styles.splashTagline}>ஆழ்ந்த உறக்கம், ஆரோக்கியமான வாழ்க்கை</Text>
        <Text style={styles.splashSubtag}>Sleep Better, Wake Better</Text>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => setCurrentScreen('Onboarding')}
        >
          <Text style={styles.primaryButtonText}>Get Started →</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ---------------- SCREEN 2: ONBOARDING ----------------
  if (currentScreen === 'Onboarding') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: Colors.surface, padding: 24, justifyContent: 'space-between' }]}>
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Image source={require('../../assets/kriya-logo.jpg')} style={{ width: 220, height: 90 }} resizeMode="contain" />
          <Image source={require('../../assets/kriya-hero-banner.jpg')} style={{ width: '100%', height: 240, borderRadius: 20, marginTop: 24 }} resizeMode="cover" />
          <Text style={[styles.heading, { marginTop: 20, textAlign: 'center' }]}>100% Pure Organic Latex & Orthopedic Mattresses</Text>
          <Text style={[styles.bodyMuted, { textAlign: 'center', marginTop: 8 }]}>
            Handcrafted in Tamil Nadu with doctor-recommended spinal alignment, zero chemical off-gassing, and 100 nights risk-free home trial.
          </Text>
        </View>

        <View style={{ gap: 12, marginBottom: 20 }}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => setCurrentScreen('Home')}
          >
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.outlineButton, { borderColor: Colors.primary }]}
            onPress={() => setCurrentScreen('Finder')}
          >
            <Text style={[styles.outlineButtonText, { color: Colors.primary }]}>Take Mattress Quiz</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ---------------- MAIN APP LAYOUT (With Header & Bottom Nav) ----------------
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => setCurrentScreen('Home')}>
          <Image source={require('../../assets/kriya-logo.jpg')} style={styles.headerLogo} resizeMode="contain" />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.headerIconBtn}
            onPress={() => setCurrentScreen('Search')}
          >
            <Text style={{ fontSize: 18 }}>🔍</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.headerIconBtn}
            onPress={() => setCurrentScreen('Wishlist')}
          >
            <Text style={{ fontSize: 18 }}>❤️</Text>
            {wishlist.length > 0 && (
              <View style={styles.badge}><Text style={styles.badgeText}>{wishlist.length}</Text></View>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.headerIconBtn}
            onPress={() => setCurrentScreen('Cart')}
          >
            <Text style={{ fontSize: 18 }}>🛍️</Text>
            {cartItems.length > 0 && (
              <View style={[styles.badge, { backgroundColor: Colors.accent }]}><Text style={styles.badgeText}>{cartItems.length}</Text></View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Dynamic Screen View */}
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        
        {/* ================= 4. HOME SCREEN ================= */}
        {currentScreen === 'Home' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
            {/* Announcement Banner */}
            <View style={styles.announcement}>
              <Text style={styles.announcementText}>🌿 100 Nights Free Home Trial • Free Delivery Across Tamil Nadu</Text>
            </View>

            {/* Hero Card */}
            <View style={styles.heroCard}>
              <Image source={require('../../assets/kriya-hero-banner.jpg')} style={styles.heroImg} resizeMode="cover" />
              <View style={styles.heroOverlay}>
                <Text style={styles.heroTamil}>ஆழ்ந்த உறக்கம், ஆரோக்கியமான வாழ்க்கை</Text>
                <Text style={styles.heroTitle}>Sleep Better, Wake Better</Text>
                <Text style={styles.heroSub}>100% Tree-Tapped Natural Organic Latex</Text>
                <TouchableOpacity 
                  style={[styles.primaryButton, { alignSelf: 'flex-start', marginTop: 10, paddingVertical: 8, paddingHorizontal: 16 }]}
                  onPress={() => setCurrentScreen('ProductList')}
                >
                  <Text style={styles.primaryButtonText}>Shop Ortho & Latex →</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick Categories Bar */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shop by Mattress Type</Text>
              <TouchableOpacity onPress={() => setCurrentScreen('Categories')}>
                <Text style={styles.seeAll}>See All →</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
              {['Orthopedic', 'Latex', 'Pocket Spring', 'Dual Comfort', 'Cooling'].map((cat, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.categoryChip}
                  onPress={() => {
                    setSelectedCategory(cat);
                    setCurrentScreen('ProductList');
                  }}
                >
                  <Text style={styles.categoryChipText}>🛏️ {cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Featured Best Sellers */}
            <View style={[styles.sectionHeader, { marginTop: 24 }]}>
              <Text style={styles.sectionTitle}>Flagship Mattresses</Text>
              <TouchableOpacity onPress={() => setCurrentScreen('ProductList')}>
                <Text style={styles.seeAll}>View All →</Text>
              </TouchableOpacity>
            </View>

            <View style={{ paddingHorizontal: 16, gap: 16 }}>
              {MOBILE_PRODUCTS.map((prod) => (
                <TouchableOpacity 
                  key={prod.id} 
                  style={styles.mobileCard}
                  onPress={() => {
                    setSelectedProduct(prod);
                    setCurrentScreen('ProductDetail');
                  }}
                >
                  <Image source={prod.image} style={styles.cardImg} resizeMode="cover" />
                  <View style={{ padding: 14 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={styles.cardTamil}>{prod.tamilName}</Text>
                      <Text style={styles.cardRating}>★ {prod.rating} ({prod.reviewCount})</Text>
                    </View>
                    <Text style={styles.cardTitle}>{prod.name}</Text>
                    <Text style={styles.cardFirmness}>Firmness: {prod.firmness}</Text>
                    
                    <View style={styles.cardPriceRow}>
                      <View>
                        <Text style={styles.cardPrice}>₹{prod.variants[0].price.toLocaleString('en-IN')}</Text>
                        <Text style={styles.cardOriginalPrice}>₹{prod.variants[0].originalPrice.toLocaleString('en-IN')}</Text>
                      </View>
                      <TouchableOpacity 
                        style={styles.quickAddBtn}
                        onPress={() => addToCart(prod, prod.variants[0])}
                      >
                        <Text style={styles.quickAddText}>+ Add</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Smart Mattress Finder Callout */}
            <TouchableOpacity 
              style={styles.finderBanner}
              onPress={() => setCurrentScreen('Finder')}
            >
              <Text style={styles.finderBadge}>✨ 60-Second Sleep Diagnostic</Text>
              <Text style={styles.finderTitle}>Find Your Perfect Mattress</Text>
              <Text style={styles.finderDesc}>Match your sleeping posture, firmness choice & budget with our exact mattress models.</Text>
              <Text style={styles.finderCta}>Take Quiz Now →</Text>
            </TouchableOpacity>

            {/* Official Support Desk Pill */}
            <View style={styles.supportPill}>
              <Text style={{ fontSize: 13, color: Colors.text }}>Need advice from our sleep technicians?</Text>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: Colors.primary, marginTop: 4 }}>
                📞 Call / WhatsApp: +91 96778 63862
              </Text>
            </View>
          </ScrollView>
        )}

        {/* ================= 5. CATEGORIES SCREEN ================= */}
        {currentScreen === 'Categories' && (
          <ScrollView style={{ padding: 16 }}>
            <Text style={styles.heading}>Mattress Categories</Text>
            <Text style={[styles.bodyMuted, { marginBottom: 16 }]}>Explore specialized ergonomic and organic mattresses</Text>
            {[
              { name: 'Orthopedic Mattress', desc: 'Spine-aligning support for lower back pain relief.' },
              { name: '100% Pure Latex Mattress', desc: 'Chemical-free natural rubber sap for buoyant comfort.' },
              { name: 'Pocket Spring Hybrid', desc: 'Zero partner disturbance with individual coil springs.' },
              { name: 'Dual Comfort Reversible', desc: 'Two firmness levels (soft & firm) in one mattress.' },
              { name: 'Pure Air Cooling', desc: 'Phase-changing thermal dispersal for hot climates.' },
              { name: 'Memory Foam Mattress', desc: 'Contouring ergonomic body hugging.' },
              { name: 'Kids Mattress', desc: 'Hypoallergenic spine support for growing children.' }
            ].map((cat, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.categoryRow}
                onPress={() => {
                  setSelectedCategory(cat.name);
                  setCurrentScreen('ProductList');
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 'bold', fontSize: 15, color: Colors.text }}>{cat.name}</Text>
                  <Text style={{ fontSize: 12, color: Colors.textMuted, marginTop: 2 }}>{cat.desc}</Text>
                </View>
                <Text style={{ fontSize: 18, color: Colors.primary }}>›</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* ================= 6. PRODUCT LISTING ================= */}
        {currentScreen === 'ProductList' && (
          <ScrollView style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <View>
                <Text style={styles.heading}>Kriya Catalogue</Text>
                <Text style={styles.bodyMuted}>Filter: {selectedCategory}</Text>
              </View>
              <TouchableOpacity 
                style={[styles.outlineButton, { paddingVertical: 6, paddingHorizontal: 12 }]}
                onPress={() => setSelectedCategory('All')}
              >
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: Colors.primary }}>Reset Filter</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 16, paddingBottom: 30 }}>
              {MOBILE_PRODUCTS.map((prod) => (
                <TouchableOpacity 
                  key={prod.id} 
                  style={styles.mobileCard}
                  onPress={() => {
                    setSelectedProduct(prod);
                    setCurrentScreen('ProductDetail');
                  }}
                >
                  <Image source={prod.image} style={styles.cardImg} resizeMode="cover" />
                  <View style={{ padding: 14 }}>
                    <Text style={styles.cardTamil}>{prod.tamilName}</Text>
                    <Text style={styles.cardTitle}>{prod.name}</Text>
                    <Text style={styles.cardFirmness}>Material: {prod.material}</Text>
                    <View style={styles.cardPriceRow}>
                      <Text style={styles.cardPrice}>From ₹{prod.variants[0].price.toLocaleString('en-IN')}</Text>
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: Colors.primary }}>View Sizes ›</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}

        {/* ================= 7. PRODUCT DETAIL SCREEN ================= */}
        {currentScreen === 'ProductDetail' && (
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
            <Image source={selectedProduct.image} style={{ width: '100%', height: 260 }} resizeMode="cover" />
            
            <View style={{ padding: 16, backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20 }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: Colors.primary }}>{selectedProduct.tamilName}</Text>
              <Text style={{ fontSize: 20, fontWeight: 'black', color: Colors.text, marginTop: 2 }}>{selectedProduct.name}</Text>
              <Text style={{ fontSize: 12, color: Colors.textMuted, marginTop: 4 }}>{selectedProduct.tagline}</Text>

              {/* Price Callout */}
              <View style={[styles.heroCard, { backgroundColor: Colors.background, padding: 16, marginTop: 14 }]}>
                <Text style={{ fontSize: 11, fontWeight: 'bold', color: Colors.textMuted }}>AUTHENTIC FACTORY PRICE</Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
                  <Text style={{ fontSize: 24, fontWeight: 'black', color: Colors.primary }}>
                    ₹{selectedProduct.variants[0].price.toLocaleString('en-IN')}
                  </Text>
                  <Text style={{ fontSize: 14, color: Colors.textMuted, textDecorationLine: 'line-through' }}>
                    ₹{selectedProduct.variants[0].originalPrice.toLocaleString('en-IN')}
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: Colors.error }}>20% OFF</Text>
                </View>
              </View>

              {/* Size Matrix */}
              <Text style={{ fontWeight: 'bold', fontSize: 13, marginTop: 16, marginBottom: 8 }}>Available Standard Dimensions:</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {selectedProduct.variants.slice(0, 4).map((v) => (
                  <View key={v.id} style={styles.variantBadge}>
                    <Text style={{ fontWeight: 'bold', fontSize: 12 }}>{v.size} ({v.dimensions})</Text>
                    <Text style={{ fontSize: 10, color: Colors.primary, fontWeight: 'bold' }}>₹{v.price.toLocaleString('en-IN')}</Text>
                  </View>
                ))}
              </View>

              {/* Benefits */}
              <Text style={{ fontWeight: 'bold', fontSize: 13, marginTop: 20, marginBottom: 8 }}>Key Health Benefits:</Text>
              {selectedProduct.benefits?.map((b, idx) => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 3 }}>
                  <Text style={{ color: Colors.primary, fontSize: 14 }}>✓</Text>
                  <Text style={{ fontSize: 12, color: Colors.text }}>{b}</Text>
                </View>
              ))}

              {/* Action Buttons */}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
                <TouchableOpacity 
                  style={[styles.outlineButton, { flex: 1 }]}
                  onPress={() => addToCart(selectedProduct, selectedProduct.variants[0])}
                >
                  <Text style={[styles.outlineButtonText, { color: Colors.primary }]}>Add to Cart</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.primaryButton, { flex: 1 }]}
                  onPress={() => {
                    addToCart(selectedProduct, selectedProduct.variants[0]);
                    setCurrentScreen('Checkout');
                  }}
                >
                  <Text style={styles.primaryButtonText}>Buy Now</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}

        {/* ================= 8. MATTRESS FINDER ================= */}
        {currentScreen === 'Finder' && (
          <ScrollView style={{ padding: 16 }}>
            <Text style={styles.heading}>Find Your Perfect Mattress</Text>
            <Text style={[styles.bodyMuted, { marginBottom: 16 }]}>Step {quizStep} of 4: Diagnostic Questionnaire</Text>

            {quizStep === 1 && (
              <View style={{ gap: 10 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 14 }}>What is your primary sleeping position?</Text>
                {['Back Sleeper', 'Side Sleeper', 'Stomach Sleeper', 'Combination Sleeper'].map((pos) => (
                  <TouchableOpacity
                    key={pos}
                    style={[styles.categoryRow, quizAnswers.position === pos && { borderColor: Colors.primary, borderWidth: 2 }]}
                    onPress={() => setQuizAnswers({ ...quizAnswers, position: pos })}
                  >
                    <Text style={{ fontWeight: 'bold', color: Colors.text }}>{pos}</Text>
                    {quizAnswers.position === pos && <Text style={{ color: Colors.primary }}>✓</Text>}
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.primaryButton} onPress={() => setQuizStep(2)}>
                  <Text style={styles.primaryButtonText}>Next →</Text>
                </TouchableOpacity>
              </View>
            )}

            {quizStep === 2 && (
              <View style={{ gap: 10 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 14 }}>What firmness do you prefer?</Text>
                {['Firm / Ortho (Spine Support)', 'Medium Firm (Balanced)', 'Medium Soft (Plush)'].map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[styles.categoryRow, quizAnswers.firmness === f && { borderColor: Colors.primary, borderWidth: 2 }]}
                    onPress={() => setQuizAnswers({ ...quizAnswers, firmness: f })}
                  >
                    <Text style={{ fontWeight: 'bold', color: Colors.text }}>{f}</Text>
                    {quizAnswers.firmness === f && <Text style={{ color: Colors.primary }}>✓</Text>}
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.primaryButton} onPress={() => setQuizStep(3)}>
                  <Text style={styles.primaryButtonText}>Next →</Text>
                </TouchableOpacity>
              </View>
            )}

            {quizStep === 3 && (
              <View style={{ gap: 10 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 14 }}>Do you sleep hot / experience night heat?</Text>
                {['Yes - Need Pin-Core Breathable Airflow', 'No - Normal Body Temp'].map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.categoryRow, quizAnswers.temperature === t && { borderColor: Colors.primary, borderWidth: 2 }]}
                    onPress={() => setQuizAnswers({ ...quizAnswers, temperature: t })}
                  >
                    <Text style={{ fontWeight: 'bold', color: Colors.text }}>{t}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.primaryButton} onPress={() => { setQuizStep(4); setQuizComplete(true); }}>
                  <Text style={styles.primaryButtonText}>View My Recommendation →</Text>
                </TouchableOpacity>
              </View>
            )}

            {quizStep === 4 && (
              <View style={{ gap: 14 }}>
                <View style={[styles.heroCard, { backgroundColor: Colors.surface, padding: 16 }]}>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: Colors.primary }}>98% COMPATIBILITY MATCH</Text>
                  <Text style={{ fontSize: 18, fontWeight: 'black', color: Colors.text, marginTop: 4 }}>
                    Kriya Ortho Latex Mattress
                  </Text>
                  <Text style={{ fontSize: 12, color: Colors.textMuted, marginTop: 4 }}>
                    Recommended for your {quizAnswers.position} posture with certified high resilience ortho core and open-cell natural pin-core ventilation.
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.primaryButton}
                  onPress={() => {
                    setSelectedProduct(MOBILE_PRODUCTS[0]);
                    setCurrentScreen('ProductDetail');
                  }}
                >
                  <Text style={styles.primaryButtonText}>Configure Size & Order →</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}

        {/* ================= 9. SEARCH SCREEN ================= */}
        {currentScreen === 'Search' && (
          <ScrollView style={{ padding: 16 }}>
            <Text style={styles.heading}>Search Mattresses</Text>
            <TextInput
              placeholder="Search ortho, latex, pocket spring..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={[styles.input, { marginTop: 12 }]}
            />
            <Text style={[styles.bodyMuted, { marginVertical: 12 }]}>Popular Searches: Ortho Latex, Fully Latex 78x60, King Size 8 Inch</Text>

            {MOBILE_PRODUCTS.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).map((prod) => (
              <TouchableOpacity
                key={prod.id}
                style={[styles.categoryRow, { marginVertical: 6 }]}
                onPress={() => {
                  setSelectedProduct(prod);
                  setCurrentScreen('ProductDetail');
                }}
              >
                <View>
                  <Text style={{ fontWeight: 'bold', color: Colors.text }}>{prod.name}</Text>
                  <Text style={{ fontSize: 11, color: Colors.primary }}>From ₹{prod.variants[0].price.toLocaleString('en-IN')}</Text>
                </View>
                <Text style={{ fontSize: 14, color: Colors.primary }}>View ›</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* ================= 10. WISHLIST SCREEN ================= */}
        {currentScreen === 'Wishlist' && (
          <ScrollView style={{ padding: 16 }}>
            <Text style={styles.heading}>My Saved Wishlist ({wishlist.length})</Text>
            {wishlist.length === 0 ? (
              <Text style={[styles.bodyMuted, { marginTop: 20, textAlign: 'center' }]}>Your wishlist is empty.</Text>
            ) : (
              MOBILE_PRODUCTS.filter(p => wishlist.includes(p.id)).map((prod) => (
                <View key={prod.id} style={[styles.categoryRow, { marginVertical: 8 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: 'bold', color: Colors.text }}>{prod.name}</Text>
                    <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: 'bold' }}>₹{prod.variants[0].price.toLocaleString('en-IN')}</Text>
                  </View>
                  <TouchableOpacity 
                    style={[styles.primaryButton, { paddingVertical: 6, paddingHorizontal: 12 }]}
                    onPress={() => addToCart(prod, prod.variants[0])}
                  >
                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>Move to Cart</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* ================= 11. CART SCREEN ================= */}
        {currentScreen === 'Cart' && (
          <ScrollView style={{ padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
            <Text style={styles.heading}>Shopping Cart ({cartItems.length})</Text>

            {cartItems.length === 0 ? (
              <View style={{ alignItems: 'center', marginTop: 40 }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Your cart is empty</Text>
                <TouchableOpacity 
                  style={[styles.primaryButton, { marginTop: 16 }]}
                  onPress={() => setCurrentScreen('ProductList')}
                >
                  <Text style={styles.primaryButtonText}>Shop Mattresses</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ marginTop: 14, gap: 14 }}>
                {cartItems.map((item) => (
                  <View key={item.id} style={[styles.categoryRow, { alignItems: 'flex-start' }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: 'bold', fontSize: 14 }}>{item.product.name}</Text>
                      <Text style={{ fontSize: 11, color: Colors.primary }}>{item.variant.size} • {item.variant.thickness}</Text>
                      <Text style={{ fontWeight: 'bold', fontSize: 14, marginTop: 4 }}>
                        ₹{(item.variant.price * item.quantity).toLocaleString('en-IN')}
                      </Text>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <TouchableOpacity 
                        style={styles.qtyBtn} 
                        onPress={() => updateCartQty(item.variant.id, -1)}
                      >
                        <Text style={{ fontWeight: 'bold' }}>-</Text>
                      </TouchableOpacity>
                      <Text style={{ fontWeight: 'bold', fontSize: 13 }}>{item.quantity}</Text>
                      <TouchableOpacity 
                        style={styles.qtyBtn} 
                        onPress={() => updateCartQty(item.variant.id, 1)}
                      >
                        <Text style={{ fontWeight: 'bold' }}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}

                {/* Bill Summary */}
                <View style={[styles.heroCard, { backgroundColor: Colors.surface, padding: 16, marginTop: 10 }]}>
                  <Text style={{ fontWeight: 'bold', fontSize: 13, marginBottom: 8 }}>Order Summary</Text>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 }}>
                    <Text style={{ fontSize: 12, color: Colors.textMuted }}>Subtotal</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold' }}>₹{subtotal.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 }}>
                    <Text style={{ fontSize: 12, color: Colors.primary }}>Coupon Discount (WELCOME10)</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: Colors.primary }}>-₹{couponDiscount.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 }}>
                    <Text style={{ fontSize: 12, color: Colors.textMuted }}>White-Glove Delivery</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: Colors.primary }}>FREE</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: Colors.border }}>
                    <Text style={{ fontSize: 14, fontWeight: 'black' }}>Payable Amount</Text>
                    <Text style={{ fontSize: 16, fontWeight: 'black', color: Colors.primary }}>₹{netPayable.toLocaleString('en-IN')}</Text>
                  </View>
                </View>

                <TouchableOpacity 
                  style={styles.primaryButton}
                  onPress={() => setCurrentScreen('Checkout')}
                >
                  <Text style={styles.primaryButtonText}>Proceed to Checkout →</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}

        {/* ================= 12 & 13. CHECKOUT & PAYMENT ================= */}
        {currentScreen === 'Checkout' && (
          <ScrollView style={{ padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
            <Text style={styles.heading}>White-Glove Checkout</Text>
            
            <View style={{ marginTop: 16, gap: 12 }}>
              <Text style={{ fontWeight: 'bold', fontSize: 13 }}>1. Contact Details</Text>
              <TextInput placeholder="Full Name" value={checkoutName} onChangeText={setCheckoutName} style={styles.input} />
              <TextInput placeholder="Mobile Phone" value={checkoutPhone} onChangeText={setCheckoutPhone} style={styles.input} keyboardType="phone-pad" />

              <Text style={{ fontWeight: 'bold', fontSize: 13, marginTop: 8 }}>2. Delivery Address</Text>
              <TextInput placeholder="Street Address" value={checkoutAddress} onChangeText={setCheckoutAddress} style={[styles.input, { height: 60 }]} multiline />

              <Text style={{ fontWeight: 'bold', fontSize: 13, marginTop: 8 }}>3. Payment Method</Text>
              <View style={{ gap: 8 }}>
                {['UPI (GPay, PhonePe, Paytm)', 'Card (Debit / Credit)', 'Cash on Delivery (COD)'].map((method) => (
                  <TouchableOpacity
                    key={method}
                    style={[styles.categoryRow, paymentMethod === method.split(' ')[0] && { borderColor: Colors.primary, borderWidth: 2 }]}
                    onPress={() => setPaymentMethod(method.split(' ')[0] as any)}
                  >
                    <Text style={{ fontWeight: 'bold' }}>{method}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity 
                style={[styles.primaryButton, { marginTop: 14 }]}
                onPress={() => {
                  setCartItems([]);
                  setCurrentScreen('Tracking');
                }}
              >
                <Text style={styles.primaryButtonText}>Confirm Order (₹{netPayable.toLocaleString('en-IN')})</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* ================= 15. ORDER TRACKING ================= */}
        {currentScreen === 'Tracking' && (
          <ScrollView style={{ padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 36 }}>📦</Text>
              <Text style={[styles.heading, { textAlign: 'center', marginTop: 4 }]}>Order Placed Successfully!</Text>
              <Text style={[styles.bodyMuted, { textAlign: 'center' }]}>Tracking #{trackingId}</Text>
            </View>

            <View style={[styles.heroCard, { backgroundColor: Colors.surface, padding: 16, gap: 14 }]}>
              <Text style={{ fontWeight: 'bold', fontSize: 14, color: Colors.primary }}>Shipment Timeline</Text>
              {[
                { title: 'Order Confirmed', desc: 'Registered in factory system', done: true },
                { title: 'Crafted & Quality Inspected', desc: 'Natural organic latex core verified', done: true },
                { title: 'Dispatched from Hub', desc: 'Loaded onto express logistics vehicle', done: false },
                { title: 'Out for Delivery', desc: 'White-glove unboxing to your bedroom', done: false }
              ].map((s, idx) => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                  <Text style={{ fontSize: 14, color: s.done ? Colors.primary : Colors.textMuted }}>{s.done ? '●' : '○'}</Text>
                  <View>
                    <Text style={{ fontWeight: s.done ? 'bold' : 'normal', color: Colors.text, fontSize: 13 }}>{s.title}</Text>
                    <Text style={{ fontSize: 11, color: Colors.textMuted }}>{s.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.primaryButton, { marginTop: 20 }]}
              onPress={() => setCurrentScreen('Home')}
            >
              <Text style={styles.primaryButtonText}>Return to Home Store</Text>
            </TouchableOpacity>
          </ScrollView>
        )}

        {/* ================= 16. USER PROFILE ================= */}
        {currentScreen === 'Profile' && (
          <ScrollView style={{ padding: 16 }}>
            <View style={{ alignItems: 'center', paddingVertical: 20 }}>
              <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 28, fontWeight: 'bold' }}>K</Text>
              </View>
              <Text style={{ fontSize: 18, fontWeight: 'bold', marginTop: 10 }}>Sundar Ramanathan</Text>
              <Text style={{ fontSize: 12, color: Colors.textMuted }}>+91 96778 63862 • Chennai</Text>
            </View>

            <View style={{ gap: 8 }}>
              <TouchableOpacity style={styles.categoryRow} onPress={() => setCurrentScreen('Tracking')}>
                <Text style={{ fontWeight: 'bold' }}>My Active Orders</Text>
                <Text>›</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.categoryRow} onPress={() => setCurrentScreen('Wishlist')}>
                <Text style={{ fontWeight: 'bold' }}>Wishlist</Text>
                <Text>›</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.categoryRow} onPress={() => Alert.alert('10-Year Warranty', 'Active 10-year structural warranty certificate is registered for your mobile number.')}>
                <Text style={{ fontWeight: 'bold' }}>10-Year Warranty Certificate</Text>
                <Text>›</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.categoryRow} onPress={() => setCurrentScreen('Support')}>
                <Text style={{ fontWeight: 'bold' }}>Customer Support Desk</Text>
                <Text>›</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* ================= 17. CUSTOMER SUPPORT ================= */}
        {currentScreen === 'Support' && (
          <ScrollView style={{ padding: 16 }}>
            <Text style={styles.heading}>Customer Support</Text>
            <Text style={[styles.bodyMuted, { marginBottom: 16 }]}>Direct connection with Kriya Mattress engineers</Text>

            <View style={[styles.heroCard, { backgroundColor: Colors.surface, padding: 16, gap: 12 }]}>
              <Text style={{ fontWeight: 'bold', fontSize: 15, color: Colors.primary }}>Call / WhatsApp Hotline</Text>
              <Text style={{ fontSize: 16, fontWeight: 'black', color: Colors.text }}>+91 96778 63862</Text>
              <Text style={{ fontSize: 12, color: Colors.textMuted }}>Operating 9:00 AM – 8:00 PM, 7 Days a week</Text>

              <Text style={{ fontWeight: 'bold', fontSize: 15, color: Colors.primary, marginTop: 10 }}>Email Support</Text>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: Colors.text }}>care@kriyamattress.com</Text>

              <Text style={{ fontWeight: 'bold', fontSize: 15, color: Colors.primary, marginTop: 10 }}>Official Address</Text>
              <Text style={{ fontSize: 12, color: Colors.text }}>Kriya Mattress Manufacturing Facility, Tamil Nadu, India.</Text>
            </View>
          </ScrollView>
        )}

      </View>

      {/* ================= BOTTOM NAVIGATION BAR ================= */}
      <View style={styles.bottomNav}>
        {[
          { id: 'Home', label: 'Home', icon: '🏠' },
          { id: 'ProductList', label: 'Shop', icon: '🛏️' },
          { id: 'Finder', label: 'Finder', icon: '✨' },
          { id: 'Cart', label: 'Cart', icon: '🛍️' },
          { id: 'Profile', label: 'Account', icon: '👤' }
        ].map((tab) => {
          const isActive = currentScreen === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.navItem}
              onPress={() => setCurrentScreen(tab.id)}
            >
              <Text style={{ fontSize: 18 }}>{tab.icon}</Text>
              <Text style={[styles.navText, isActive && styles.navTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLogo: {
    width: 140,
    height: 48,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconBtn: {
    padding: 6,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  announcement: {
    backgroundColor: Colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  announcementText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  heroCard: {
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: 200,
    opacity: 0.85,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  heroTamil: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: 'bold',
  },
  heroTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 2,
  },
  heroSub: {
    color: '#eee',
    fontSize: 11,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.text,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  categoryChip: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.text,
  },
  mobileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardImg: {
    width: '100%',
    height: 150,
  },
  cardTamil: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  cardRating: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Colors.accent,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.text,
    marginTop: 2,
  },
  cardFirmness: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  cardPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  cardPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.primary,
  },
  cardOriginalPrice: {
    fontSize: 11,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  quickAddBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  quickAddText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  finderBanner: {
    margin: 16,
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 20,
  },
  finderBadge: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: 'bold',
  },
  finderTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  finderDesc: {
    color: '#eee',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },
  finderCta: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 10,
  },
  supportPill: {
    marginHorizontal: 16,
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  heading: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
  },
  bodyMuted: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  categoryRow: {
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  variantBadge: {
    backgroundColor: Colors.surface,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  splashLogo: {
    width: 260,
    height: 120,
  },
  splashTagline: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: 12,
  },
  splashSubtag: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
    marginBottom: 24,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  navItem: {
    alignItems: 'center',
  },
  navText: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  navTextActive: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
});
