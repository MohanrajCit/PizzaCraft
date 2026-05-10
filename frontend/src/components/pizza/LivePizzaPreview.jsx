import { motion, AnimatePresence } from 'framer-motion';
import { pizzaAnimations, pizzaSizes } from './pizzaStyles';
import PizzaLayer from './PizzaLayer';
import ToppingRenderer from './ToppingRenderer';

// Assets
import baseCrust from '../../assets/pizza/bases/crust.png';

const LivePizzaPreview = ({ 
  selections, 
  ingredients 
}) => {
  const { base, cheese, sauce, veggies, meats, size } = selections;

  return (
    <div className="relative w-full max-w-[400px] md:max-w-[450px] aspect-square mx-auto flex items-center justify-center group">
      
      <motion.div
        variants={pizzaAnimations.pizza}
        initial="initial"
        animate="animate"
        className={`relative w-[90%] h-[90%] transition-transform duration-300 ease-out drop-shadow-[0_20px_40px_rgba(0,0,0,0.4)] ${pizzaSizes[size]} z-10`}
      >
        <AnimatePresence mode="popLayout">
          {/* Base Layer: True Asset Rendering */}
          {base ? (
            <PizzaLayer key="base" zIndex={10}>
              <img 
                src={baseCrust} 
                alt="Pizza Base" 
                className="w-full h-full object-contain"
                onError={(e) => {
                   e.target.style.display = 'none';
                }}
              />
              {/* Very lightweight tint overlay to simulate sauce/cheese presence */}
              {(sauce || cheese) && (
                <div className="absolute inset-0 rounded-full bg-orange-500/10 mix-blend-overlay pointer-events-none scale-[0.9]" />
              )}
            </PizzaLayer>
          ) : (
            <PizzaLayer key="empty" zIndex={5}>
              <div className="w-full h-full rounded-full border-2 border-dashed border-gray-500/30 flex items-center justify-center bg-gray-500/5">
                <div className="text-center">
                  <p className="text-gray-400 font-medium uppercase tracking-widest text-sm">Select a Base</p>
                </div>
              </div>
            </PizzaLayer>
          )}

          {/* Asset-Based Toppings Layer */}
          {base && (
            <ToppingRenderer 
              selectedToppings={[...veggies, ...meats]} 
              ingredients={ingredients}
            />
          )}

        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default LivePizzaPreview;
