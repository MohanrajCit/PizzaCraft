import cron from 'node-cron';
import Inventory from '../models/Inventory.js';
import { sendStockAlertEmail } from './email.js';

const startStockAlertCron = () => {
  // Run every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    try {
      console.log('🔄 Running stock check cron job...');

      const lowStockItems = await Inventory.find({
        $expr: { $lte: ['$quantity', '$threshold'] },
        isAvailable: true,
      });

      if (lowStockItems.length > 0) {
        console.log(`⚠️ Found ${lowStockItems.length} low stock items`);
        await sendStockAlertEmail(lowStockItems);
      } else {
        console.log('✅ All stock levels normal');
      }
    } catch (error) {
      console.error('❌ Stock alert cron error:', error.message);
    }
  });

  console.log('⏰ Stock alert cron job scheduled (every 30 minutes)');
};

export default startStockAlertCron;
