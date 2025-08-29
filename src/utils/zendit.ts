import { ZenditApi } from "@zenditplatform/zendit-sdk";
import { config } from "../config";

const zenditAPI = new ZenditApi(config.zenditApiKey || "");

export const getBalance = async () => {
  try {
    return await zenditAPI.balanceGet();
  } catch (error) {
    console.error(error.message);
    return 0;
  }
};

export const topup = async (
  phone: string,
  offerId: string,
  transactionId: string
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

export const getAllTopupTransactions = async (limit: number = 10, offset: number = 0) => {
  try {
    return await zenditAPI.topupsPurchasesGet(limit, offset);
  } catch (error) {
    console.error("Failed to get all topup transactions:", error.message);
    return [];
  }
};

export const getOfferById = async (offerId: string) => {
  try {
    return await zenditAPI.topupsOffersOfferIdGet(offerId);
  } catch (error) {
    console.error("Failed to get offer by ID:", error.message);
    return null;
  }
};

export const getTransactionDetails = async (transactionId: string) => {
  try {
    return await zenditAPI.topupsPurchasesTransactionIdGet(transactionId);
  } catch (error) {
    console.error("Failed to get transaction details:", error.message);
    return null;
  }
};