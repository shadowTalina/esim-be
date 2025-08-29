import { TopUp } from "../models/TopUp";
import { topup } from "./zendit";
import { randomUUID } from "crypto";
import { Payment } from "../models/Payment";

export const helperTopup = async (paymentId: string) => {
    const payment = await Payment.findById(paymentId).populate('plan');
    if (payment && payment.plan) {
        // Topup
        // Execute top-up via Zendit
        const topupResponse = await topup(
            payment?.phone || '',
            (payment.plan as any)?.zenditOfferId,
            payment?._id?.toString() || randomUUID(),
        );
        if (topupResponse) {
            // Update payment timestamp
            await Payment.findByIdAndUpdate(payment._id, {
                lastTopUpTimestamp: new Date()
            });

            await TopUp.create({
                user: payment.user,
                amount: (payment.plan as any)?.topUpAmount,
                status: 'completed',
                payment: payment?._id,
                transactionId: topupResponse.transactionId,
            });

            console.log(`Successfully topped up for payment ${payment._id}`);
        } else {
            console.error(`Failed to top up for payment ${payment._id}`);
        }
    }
}