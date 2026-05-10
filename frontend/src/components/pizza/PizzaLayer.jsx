import { motion } from 'framer-motion';
import { pizzaAnimations } from './pizzaStyles';

const PizzaLayer = ({ children, zIndex, className = '', style = {} }) => {
  return (
    <motion.div
      variants={pizzaAnimations.layer}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`absolute inset-0 w-full h-full rounded-full flex items-center justify-center pointer-events-none ${className}`}
      style={{ zIndex, ...style }}
    >
      {children}
    </motion.div>
  );
};

export default PizzaLayer;
