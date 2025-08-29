const mongoose = require('mongoose');

const promoCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    discountPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 10,
    },
    validUntil: {
      type: Date,
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    // Reference to products (plans) that this promo code can be used with
    // If null/empty, the promo code can be used with any product
    applicableProducts: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
    }],
    // Reference to routes/markups that this promo code can be used with
    // If null/empty, the promo code can be used with any route
    applicableRoutes: [{
      type: String,
      enum: ['topup', 'paybill', 'backend-paybill'],
    }],
    // Description of the promo code
    description: {
      type: String,
      trim: true,
    },
    // Maximum number of times this promo code can be used
    maxUsage: {
      type: Number,
      min: 0,
      default: null, // null means unlimited
    },
    // Current usage count
    usageCount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
promoCodeSchema.index({ code: 1 });
promoCodeSchema.index({ active: 1 });
promoCodeSchema.index({ applicableProducts: 1 });
promoCodeSchema.index({ applicableRoutes: 1 });

// Method to check if promo code can be used with a specific product
promoCodeSchema.methods.canBeUsedWithProduct = function(productId) {
  // If no specific products are set, it can be used with any product
  if (!this.applicableProducts || this.applicableProducts.length === 0) {
    return true;
  }
  
  // Check if the product is in the applicable products list
  return this.applicableProducts.some(product => 
    product.toString() === productId.toString()
  );
};

// Method to check if promo code can be used with a specific route
promoCodeSchema.methods.canBeUsedWithRoute = function(route) {
  // If no specific routes are set, it can be used with any route
  if (!this.applicableRoutes || this.applicableRoutes.length === 0) {
    return true;
  }
  
  // Check if the route is in the applicable routes list
  return this.applicableRoutes.includes(route);
};

// Method to check if promo code can be used with a specific product and route combination
promoCodeSchema.methods.canBeUsedWithProductAndRoute = function(productId, route) {
  return this.canBeUsedWithProduct(productId) && this.canBeUsedWithRoute(route);
};

// Method to check if promo code is still valid
promoCodeSchema.methods.isValid = function() {
  const now = new Date();
  const isNotExpired = this.validUntil > now;
  const isActive = this.active;
  const hasUsageLeft = !this.maxUsage || this.usageCount < this.maxUsage;
  
  return isNotExpired && isActive && hasUsageLeft;
};

// Method to increment usage count
promoCodeSchema.methods.incrementUsage = function() {
  this.usageCount += 1;
  return this.save();
};

const PromoCode = mongoose.model('PromoCode', promoCodeSchema);

module.exports = { PromoCode }; 