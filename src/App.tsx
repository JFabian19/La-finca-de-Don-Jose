import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Plus, Minus, Trash2, X, ChevronRight, Phone } from 'lucide-react';
import menuData from './data/menu.json';
import { cn } from './lib/utils';

// --- Types ---
type MenuItem = {
  nombre: string;
  descripcion?: string;
  precio: number;
};

type CartItem = MenuItem & {
  quantity: number;
};

// --- Main App Component ---
function App() {
  const [activeCategory, setActiveCategory] = useState<string>(menuData.menu[0].categoria);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Cart Logic
  const cartTotal = useMemo(() => cart.reduce((total, item) => total + item.precio * item.quantity, 0), [cart]);
  const cartItemCount = useMemo(() => cart.reduce((count, item) => count + item.quantity, 0), [cart]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.nombre === item.nombre);
      if (existing) {
        return prev.map(i => i.nombre === item.nombre ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (nombre: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.nombre === nombre) {
        const newQuantity = item.quantity + delta;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (nombre: string) => {
    setCart(prev => prev.filter(item => item.nombre !== nombre));
  };

  const handleWhatsAppOrder = () => {
    const { telefono_whatsapp } = menuData.informacion_restaurante;
    const phone = telefono_whatsapp.replace(/\D/g, ''); // Remove non-digits
    
    let message = `*¡Hola! Quiero hacer un pedido en La Finca de Don José:*\n\n`;
    cart.forEach(item => {
      message += `- ${item.quantity}x ${item.nombre} (S/ ${(item.precio * item.quantity).toFixed(2)})\n`;
    });
    message += `\n*Total a pagar: S/ ${cartTotal.toFixed(2)}*`;
    
    const url = `https://wa.me/51${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  // Scroll to category
  const scrollToCategory = (category: string) => {
    setActiveCategory(category);
    const element = document.getElementById(`category-${category}`);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 180; // offset for sticky headers
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Intersection Observer for highlighting active category
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveCategory(entry.target.id.replace('category-', ''));
          }
        });
      },
      { rootMargin: '-200px 0px -60% 0px' }
    );

    menuData.menu.forEach((cat) => {
      const el = document.getElementById(`category-${cat.categoria}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);


  return (
    <div className="min-h-screen bg-[var(--color-background)] flex justify-center">
      <div className="w-full max-w-[500px] bg-white min-h-screen shadow-2xl relative pb-24">
        
        {/* Header */}
        <header className="sticky top-0 z-40 glass">
          <div className="px-4 py-3 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-[var(--color-primary)] font-[var(--font-title)] leading-tight">
                {menuData.informacion_restaurante.nombre}
              </h1>
              <p className="text-xs text-[var(--color-text-secondary)] font-medium tracking-wide">
                DESDE {menuData.informacion_restaurante.año_fundacion}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a href={`https://wa.me/51${menuData.informacion_restaurante.telefono_whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                <Phone className="w-4 h-4" />
              </a>
              <button 
                onClick={() => setIsCartOpen(true)}
                className="w-9 h-9 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center relative"
              >
                <ShoppingCart className="w-4 h-4" />
                {cartItemCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-[var(--color-accent)] text-[var(--color-text-secondary)] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </button>
            </div>
          </div>

          {/* Infinity Marquee */}
          <div className="bg-[var(--color-primary-dark)] text-white/90 text-xs py-1.5 overflow-hidden flex whitespace-nowrap">
            <motion.div 
              animate={{ x: [0, -1000] }}
              transition={{ repeat: Infinity, ease: "linear", duration: 20 }}
              className="flex gap-4 items-center"
            >
              {[...Array(3)].map((_, i) => (
                <span key={i} className="flex gap-4 items-center slogan tracking-wider font-semibold">
                  <span>FINCA AGROTURÍSTICA</span> • 
                  <span>LA FINCA PARRILLA</span> • 
                  <span>LA FINCA MARINA</span> • 
                  <span>RESERVAS Y DELIVERY: {menuData.informacion_restaurante.telefono_whatsapp}</span> • 
                  <span>DESDE {menuData.informacion_restaurante.año_fundacion}</span> •
                </span>
              ))}
            </motion.div>
          </div>

          {/* Banner */}
          <div className="w-full overflow-hidden">
            <img src="/banner.png" alt="Banner La Finca" className="w-full h-auto object-cover" />
          </div>

          {/* Category Navigation */}
          <div className="py-3 px-4 overflow-x-auto no-scrollbar border-b border-gray-100">
            <div className="flex gap-2">
              {menuData.menu.map((cat) => (
                <button
                  key={cat.categoria}
                  onClick={() => scrollToCategory(cat.categoria)}
                  className={cn(
                    "whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-300",
                    activeCategory === cat.categoria 
                      ? "bg-[var(--color-primary)] text-white shadow-md"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  )}
                >
                  {cat.categoria}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="px-4 py-6 text-center">
           <h2 className="text-3xl font-bold text-[var(--color-text-secondary)] font-[var(--font-title)] mb-2">Nuestro Menú</h2>
           <p className="text-sm text-gray-500 max-w-xs mx-auto">Disfruta de la mejor comida rústica, campestre y tradicional.</p>
        </div>

        {/* Main Content */}
        <main className="px-4 pb-12 space-y-12">
          {menuData.menu.map((category) => (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              key={category.categoria} 
              id={`category-${category.categoria}`}
              className="scroll-mt-48"
            >
              <div className="flex items-center gap-3 mb-6">
                <h3 className="text-xl font-bold text-[var(--color-primary)] font-[var(--font-title)]">
                  {category.categoria}
                </h3>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-[var(--color-primary)]/20 to-transparent rounded-full" />
                {category.promocion && (
                  <span className="text-xs font-bold bg-[var(--color-accent)] text-[var(--color-text-secondary)] px-2 py-0.5 rounded-md">
                    {category.promocion}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {category.items.map((item, itemIndex) => (
                  <motion.div
                    whileHover={{ y: -4 }}
                    key={itemIndex}
                    className="bg-white rounded-3xl p-3 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-gray-50 flex gap-4 items-center group relative overflow-hidden"
                  >
                    {/* Image */}
                    <div className="w-24 h-24 rounded-2xl bg-gray-100 shrink-0 flex items-center justify-center overflow-hidden relative">
                       <img src="/placeholder.png" alt={item.nombre} className="absolute inset-0 w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 min-w-0 py-1">
                      <h4 className="font-bold text-gray-800 text-sm leading-tight mb-1">
                        {item.nombre}
                      </h4>
                      {/* Type cast to any to handle optional fields from JSON properly */}
                      {(item as any).descripcion && (
                        <p className="text-xs text-[var(--color-text-secondary)]/70 italic line-clamp-2 mb-2 leading-relaxed">
                          {(item as any).descripcion}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-auto">
                        <span className="font-bold text-[var(--color-primary)]">
                          S/ {item.precio.toFixed(2)}
                        </span>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => addToCart(item)}
                          className="w-8 h-8 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center shadow-md hover:bg-[var(--color-secondary-dark)] transition-colors"
                        >
                          <Plus className="w-4 h-4 text-[var(--color-text-secondary)]" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          ))}
        </main>

        {/* Floating Cart Island */}
        <AnimatePresence>
          {cartItemCount > 0 && !isCartOpen && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-6 left-0 right-0 z-40 flex justify-center px-4"
            >
              <button
                onClick={() => setIsCartOpen(true)}
                className="w-full max-w-[400px] glass-dark text-white rounded-full p-1 pl-5 pr-2 flex items-center justify-between shadow-2xl relative overflow-hidden group"
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />
                
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                    {cartItemCount}
                  </div>
                  <span className="font-medium text-sm">Ver mi pedido</span>
                </div>
                <div className="bg-white text-[var(--color-primary)] px-4 py-2 rounded-full font-bold text-sm flex items-center gap-1 shadow-sm">
                  S/ {cartTotal.toFixed(2)}
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cart Modal */}
        <AnimatePresence>
          {isCartOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCartOpen(false)}
                className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-[2rem] max-h-[85vh] flex flex-col mx-auto max-w-[500px] shadow-2xl"
              >
                <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white rounded-t-[2rem] z-10">
                  <h2 className="text-xl font-bold text-[var(--color-primary)] font-[var(--font-title)]">Tu Pedido</h2>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="overflow-y-auto p-5 space-y-4 flex-1">
                  {cart.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 flex flex-col items-center">
                      <ShoppingCart className="w-12 h-12 mb-3 text-gray-300" />
                      <p>Tu carrito está vacío</p>
                    </div>
                  ) : (
                    cart.map((item, idx) => (
                      <div key={idx} className="flex gap-4 items-center bg-gray-50/50 p-3 rounded-2xl border border-gray-100">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-gray-800 line-clamp-1">{item.nombre}</h4>
                          <p className="font-bold text-[var(--color-primary)] text-sm">S/ {(item.precio * item.quantity).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-3 bg-white px-2 py-1 rounded-full shadow-sm border border-gray-100">
                          <button 
                            onClick={() => item.quantity === 1 ? removeFromCart(item.nombre) : updateQuantity(item.nombre, -1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                          </button>
                          <span className="w-4 text-center font-semibold text-sm">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.nombre, 1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-[var(--color-primary)] hover:bg-green-50 rounded-full transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="p-5 bg-gray-50 border-t border-gray-100 sticky bottom-0">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-gray-600 font-medium text-sm">Total a pagar</span>
                      <span className="text-2xl font-bold text-[var(--color-primary)]">S/ {cartTotal.toFixed(2)}</span>
                    </div>
                    <button
                      onClick={handleWhatsAppOrder}
                      className="w-full bg-[#25D366] hover:bg-[#1ebd5c] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 transition-all active:scale-[0.98]"
                    >
                      <Phone className="w-5 h-5" />
                      Enviar pedido por WhatsApp
                    </button>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

export default App;
