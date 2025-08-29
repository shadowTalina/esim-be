const { ZenditApi } = require("@zenditplatform/zendit-sdk");
const { config } = require("../config.js");

const zenditAPI = new ZenditApi(config.zenditApiKey || "");

const getBalance = async () => {
  try {
    return await zenditAPI.balanceGet();
  } catch (error) {
    console.error(error.message);
    return 0;
  }
};

const topup = async (
  phone,
  offerId,
  transactionId
) => {
  try {
    const data = {
      offerId,
      recipientPhoneNumber: phone,
      transactionId,
      // value: {
      //   value: amount,
      //   type: DtoValueType.ValueTypePrice,
      // }
    }
    return await zenditAPI.topupsPurchasesPost(data);
  } catch (error) {
    console.error("Top-up failed:", error);
    return null;
  }
};

// export const getListOfOffers = async (limit: number = 10, offset: number = 0) => {
//   try {
//     /*
//     limit: number;
//     offset: number;
//     brand?: string;
//     country?: string;
//     regions?: TopupsOffersGetRegionsEnum;
//     subType?: string;
//     */
//     return await zenditAPI.topupsOffersGet(limit, offset, undefined, 'CU', 'Africa', 'Mobile Top Up');
//   } catch (error) {
//     console.error("Failed to get list of offers:", error.message);
//     return [];
//   }
// };

const getAllTopupTransactions = async (limit = 10, offset = 0) => {
  try {
    return await zenditAPI.topupsPurchasesGet(limit, offset);
  } catch (error) {
    console.error("Failed to get all topup transactions:", error.message);
    return [];
  }
};

const getOfferById = async (offerId) => {
  try {
    return await zenditAPI.topupsOffersOfferIdGet(offerId);
  } catch (error) {
    console.error("Failed to get offer by ID:", error.message);
    return null;
  }
};

const getTransactionDetails = async (transactionId) => {
  try {
    return await zenditAPI.topupsPurchasesTransactionIdGet(transactionId);
  } catch (error) {
    console.error("Failed to get transaction details:", error.message);
    return null;
  }
};

module.exports = {
  getBalance,
  topup,
  getAllTopupTransactions,
  getOfferById,
  getTransactionDetails
}; 