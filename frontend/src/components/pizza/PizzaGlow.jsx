import { motion } from 'framer-motion';
import { pizzaAnimations } from './pizzaStyles';

const PizzaGlow = ({ active }) => {
  if (!active) return null;

  return (
    <motion.div
      variants={pizzaAnimations.glow}
      animate="animate"
      className="absolute inset-0 rounded-full bg-orange-500/30 blur-[60px] -z-20 pointer-events-none mix-blend-screen scale-110"
    />
  );
};

export default PizzaGlow;
