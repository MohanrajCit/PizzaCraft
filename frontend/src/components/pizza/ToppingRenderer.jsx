import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { pizzaAnimations } from './pizzaStyles';

// Import topping images
import pepperoniImg from '../../assets/pizza/toppings/pepperoni.png';
import mushroomImg from '../../assets/pizza/toppings/mushroom.png';
import oliveImg from '../../assets/pizza/toppings/olive.png';

const getToppingAsset = (name) => {
  // Normalize all ingredients to match the pizza base lighting and warmth
  const baseFilter = 'contrast(1.1) brightness(0.95)';
  
  switch (name) {
    case 'Pepperoni': return { src: pepperoniImg, filter: `${baseFilter} saturate(1.1)` };
    case 'Mushroom': return { src: mushroomImg, filter: `${baseFilter} sepia(0.2) hue-rotate(-10deg)` };
    case 'Olive': return { src: oliveImg, filter: `${baseFilter} brightness(0.8)` };
    case 'Jalapeno': return { src: oliveImg, filter: `${baseFilter} hue-rotate(-70deg) saturate(2) brightness(1.1)` };
    case 'Capsicum': return { src: oliveImg, filter: `${baseFilter} hue-rotate(60deg) saturate(1.5) scale(1.1)` };
    case 'Onion': return { src: oliveImg, filter: `grayscale(1) brightness(1.2) contrast(1.2)` };
    case 'Chicken': return { src: mushroomImg, filter: `${baseFilter} sepia(0.6) hue-rotate(-15deg) saturate(1.5)` };
    case 'Sausage': return { src: pepperoniImg, filter: `${baseFilter} sepia(0.3) brightness(0.7) scale(0.9)` };
    case 'Bacon': return { src: pepperoniImg, filter: `${baseFilter} sepia(0.5) brightness(0.8) scaleX(1.1) scaleY(0.7)` };
    case 'Corn': return { src: mushroomImg, filter: `${baseFilter} sepia(1) hue-rotate(10deg) saturate(2.5) scale(0.6)` };
    case 'Paneer': return { src: mushroomImg, filter: `${baseFilter} grayscale(0.5) brightness(1.3) scale(0.8)` };
    default: return { src: mushroomImg, filter: baseFilter };
  }
};

const ToppingRenderer = ({ selectedToppings, ingredients }) => {
  const toppingPositions = useMemo(() => {
    const positions = {};
    const baseCount = 9; // Reduced density by 25%
    
    selectedToppings.forEach(toppingId => {
      const toppingData = [...(ingredients.veggies || []), ...(ingredients.meats || [])]
        .find(i => i._id === toppingId);
      
      if (toppingData) {
        const count = ['Corn', 'Olive', 'Jalapeno'].includes(toppingData.name) ? 12 : baseCount;
        
        positions[toppingId] = Array.from({ length: count }).map((_, i) => {
          // Organic distribution concentrating towards mid-radius
          const r = Math.random();
          // Concentrated between 15% and 65% of radius to avoid edges organically
          const radius = (r * 0.5 + 0.15) * 44; 
          const angle = Math.random() * Math.PI * 2;
          
          const x = 50 + radius * Math.cos(angle);
          const y = 50 + radius * Math.sin(angle);
          const rotation = Math.random() * 360;
          
          // Subtle scale variation (0.9 to 1.05)
          const scale = 0.9 + Math.random() * 0.15; 
          const zIndex = 40 + Math.floor(Math.random() * 20);
          
          // Very subtle opacity for melting effect
          const opacity = 0.88 + Math.random() * 0.08;
          
          return { x, y, rotation, scale, zIndex, opacity };
        });
      }
    });
    return positions;
  }, [selectedToppings, ingredients]);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
      <AnimatePresence>
        {selectedToppings.map(toppingId => {
          const toppingData = [...(ingredients.veggies || []), ...(ingredients.meats || [])]
            .find(i => i._id === toppingId);
          
          if (!toppingData) return null;

          const asset = getToppingAsset(toppingData.name);

          return (
            <div key={toppingId}>
              {toppingPositions[toppingId]?.map((pos, idx) => (
                <motion.div
                  key={`${toppingId}-${idx}`}
                  variants={pizzaAnimations.topping}
                  initial="initial"
                  animate="animate"
                  exit="initial"
                  // Reduced size by ~35% for premium realism
                  className="absolute w-5 h-5 md:w-7 md:h-7"
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    marginLeft: '-0.875rem',
                    marginTop: '-0.875rem',
                    rotate: pos.rotation,
                    scale: pos.scale,
                    zIndex: pos.zIndex,
                    opacity: pos.opacity,
                    // Multiply removes white halos/boxes flawlessly
                    mixBlendMode: 'multiply'
                  }}
                >
                  <img 
                    src={asset.src} 
                    alt={toppingData.name}
                    className="w-full h-full object-contain"
                    style={{ 
                      filter: `${asset.filter} drop-shadow(0 1px 1px rgba(0,0,0,0.12)) blur(0.3px)`,
                      // Clip-path eliminates hard edges on square assets if any
                      clipPath: 'circle(48%)'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </motion.div>
              ))}
            </div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default ToppingRenderer;
