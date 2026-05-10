export const pizzaAnimations = {
  pizza: {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: { type: 'spring', stiffness: 120, damping: 20, mass: 1 }
  },
  layer: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  topping: {
    initial: { opacity: 0, scale: 0.5, y: -10 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.5 },
    transition: { type: 'spring', stiffness: 150, damping: 15, mass: 0.8 }
  },
  glow: {
    animate: {
      scale: [1, 1.05, 1],
      opacity: [0.4, 0.6, 0.4],
      transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
    }
  }
};

export const pizzaSizes = {
  small: 'scale-[0.85]',
  medium: 'scale-100',
  large: 'scale-[1.15]'
};
