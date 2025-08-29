const { Plan } = require('../models/Plan.js');
const { User } = require('../models/User.js');
const {
  getProductById,
  submitOrder,
  confirmOrder,
  validateAmount,
} = require('../utils/uquid');
const { sendNotification } = require('../utils/firebase.js');

class TopUpService {
  /**
   * Process topup for a user after successful payment
   * @param {Object} metadata - Stripe webhook metadata
   * @returns {Object} - Result of the topup operation
   */
  static async processTopup(metadata) {
    try {
      const { credits, productId, userId, phone } = metadata;
      
      // Convert credits to number and handle floating point precision
      const numericCredits = Math.round(parseFloat(credits));
      
      console.log('Processing topup with metadata:', metadata);
      console.log('Original credits:', credits, 'Converted to:', numericCredits);

      // Get the plan to find the uquidId
      const plan = await Plan.findById(productId);
      if (!plan) {
        throw new Error(`Plan with ID ${productId} not found`);
      }

      // Get the user with fcmToken
      const user = await User.findById(userId).select('+fcmToken');
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }

      // Get the Uquid product to understand its limits
      const uquidProduct = await getProductById(plan.uquidId);
      if (!uquidProduct) {
        throw new Error(`Uquid product with ID ${plan.uquidId} not found`);
      }

      console.log('Uquid product details:', uquidProduct);

      // Get the max limit from the product
      const maxLimit = uquidProduct.extra?.range?.max || 200; // Default to 200 if not specified
      const minLimit = uquidProduct.extra?.range?.min || 1;
      const step = uquidProduct.extra?.range?.step || 1;

      console.log(`Max limit: ${maxLimit}, Min limit: ${minLimit}, Step: ${step}`);

      // Calculate how many topups we need to perform
      const topupBatches = this.calculateTopupBatches(numericCredits, maxLimit, minLimit, step);
      
      console.log(`Need to perform ${topupBatches.length} topup batches:`, topupBatches);

      const results = [];
      const batchIds = [];

      // Process each batch
      for (let i = 0; i < topupBatches.length; i++) {
        const batchAmount = topupBatches[i];
        
        try {
          console.log(`Processing batch ${i + 1}/${topupBatches.length} with amount: ${batchAmount}`);

          // Submit order to Uquid
          const batchId = await submitOrder({
            productId: plan.uquidId,
            amount: batchAmount,
            mobileNumber: phone,
            quantity: 1
          });

          console.log(`Batch ${i + 1} submitted with batch ID: ${batchId}`);

          // Confirm the order
          const confirmResult = await confirmOrder(batchId);
          console.log(`Batch ${i + 1} confirmed:`, confirmResult);

          batchIds.push(batchId);
          results.push({
            batchNumber: i + 1,
            batchId,
            amount: batchAmount,
            status: 'success',
            result: confirmResult
          });

        } catch (error) {
          console.error(`Error processing batch ${i + 1}:`, error);
          results.push({
            batchNumber: i + 1,
            amount: batchAmount,
            status: 'failed',
            error: error.message
          });
        }
      }

      // Send notification to user after successful topup
      if (user.fcmToken) {
        try {
          const notificationTitle = 'Top-up Successful!';
          const notificationBody = `Your account has been topped up with ${numericCredits} credits.`;
          const notificationData = {
            type: 'topup_success',
            credits: numericCredits.toString(),
            phone: phone,
            planId: productId,
            userId: userId
          };

          const notificationResult = await sendNotification(
            user.fcmToken,
            notificationTitle,
            notificationBody,
            notificationData
          );

          console.log('Notification sent:', notificationResult);
        } catch (notificationError) {
          console.error('Error sending notification:', notificationError);
          // Don't fail the topup process if notification fails
        }
      } else {
        console.log('No FCM token found for user, skipping notification');
      }

      return {
        success: true,
        totalCredits: numericCredits,
        batches: results,
        message: `Topup processed with ${results.length} batches`
      };

    } catch (error) {
      console.error('Topup processing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Calculate the batches needed for topup based on max limit
   * @param {number} totalCredits - Total credits to topup
   * @param {number} maxLimit - Maximum amount per batch
   * @param {number} minLimit - Minimum amount per batch
   * @param {number} step - Step increment
   * @returns {Array} - Array of batch amounts
   */
  static calculateTopupBatches(totalCredits, maxLimit, minLimit, step) {
    console.log(`calculateTopupBatches called with: totalCredits=${totalCredits}, maxLimit=${maxLimit}, minLimit=${minLimit}, step=${step}`);
    const batches = [];
    let remainingCredits = totalCredits;

    while (remainingCredits > 0) {
      let batchAmount;

      if (remainingCredits >= maxLimit) {
        // Use max limit
        batchAmount = maxLimit;
      } else if (remainingCredits >= minLimit) {
        // Use remaining amount if it's within valid range
        batchAmount = Math.floor(remainingCredits / step) * step;
        if (batchAmount < minLimit) {
          batchAmount = minLimit;
        }
      } else {
        // If remaining is less than min, use min limit
        batchAmount = minLimit;
      }

             batches.push(batchAmount);
       remainingCredits -= batchAmount;
       console.log(`Added batch: ${batchAmount}, remaining: ${remainingCredits}`);

       // Safety check to prevent infinite loop
       if (batches.length > 10) {
         console.warn('Too many batches, stopping to prevent infinite loop');
         break;
       }
     }

     console.log(`Final batches:`, batches);
     return batches;
  }


}

module.exports = { TopUpService }; 