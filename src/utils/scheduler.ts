import cron from 'node-cron';
import { Payment } from '../models/Payment';
import { topup } from './zendit';
import { TopUp } from '../models/TopUp';
import { IPlan } from '../models/Plan';
import { IUser } from '../models/User';
import mongoose from 'mongoose';

// Schedule recurring top-ups
export const scheduleTopUps = () => {
    // Run at every hour
    cron.schedule('0 * * * *', async () => {
        try {
            console.log('Running top-up scheduler');
            // Get all active payments
            const payments = await Payment.find({
                status: 'completed'
            }).populate(['user', 'plan']);

            // Process each payment
            for (const payment of payments) {
                try {
                    const plan: IPlan = payment.plan as unknown as IPlan;
                    const user: IUser = payment.user as unknown as IUser;

                    if (!plan || !user) {
                        console.error(`Plan or user not found for payment ${payment._id}`);
                        continue;
                    }

                    // Check if top-up is due based on cycle
                    const lastTopUp = payment.lastTopUpTimestamp;
                    const now = new Date();
                    let shouldTopUp = false;

                    switch (plan.topUpCycle) {
                        case 'weekly':
                            shouldTopUp = now.getTime() - (lastTopUp?.getTime() || 0) >= 7 * 24 * 60 * 60 * 1000;
                            break;
                        case 'monthly':
                            shouldTopUp = now.getTime() - (lastTopUp?.getTime() || 0) >= 30 * 24 * 60 * 60 * 1000;
                            break;
                        case 'yearly':
                            shouldTopUp = now.getTime() - (lastTopUp?.getTime() || 0) >= 365 * 24 * 60 * 60 * 1000;
                            break;
                        case '1 hour':
                            shouldTopUp = now.getTime() - (lastTopUp?.getTime() || 0) >= 1 * 60 * 60 * 1000;
                            break;
                        case '3 months':
                            shouldTopUp = now.getTime() - (lastTopUp?.getTime() || 0) >= 3 * 30 * 24 * 60 * 60 * 1000;
                            break;
                        case '6 months':
                            shouldTopUp = now.getTime() - (lastTopUp?.getTime() || 0) >= 6 * 30 * 24 * 60 * 60 * 1000;
                            break;
                    }

                    if (shouldTopUp && payment?.phone) {
                        const transactionId = new mongoose.Types.ObjectId()?.toString();
                        // Execute top-up via Zendit
                        const topupResponse = await topup(
                            payment?.phone || '',
                            // plan.topUpAmount,
                            plan.zenditOfferId,
                            transactionId,
                        );
                        if (topupResponse) {
                            // Update payment timestamp
                            await Payment.findByIdAndUpdate(payment._id, {
                                lastTopUpTimestamp: new Date(),
                            });

                            // Add top up
                            await TopUp.create({
                                user: user._id,
                                amount: plan.topUpAmount,
                                status: 'pending',
                                payment: payment?._id,
                                transactionId: transactionId || topupResponse?.transactionId,
                            });

                            console.log(`Successfully topped up for payment ${payment._id}`);
                        } else {
                            console.error(`Failed to top up for payment ${payment._id}`);
                        }
                    }

                } catch (error) {
                    console.error(`Failed to process top-up for payment ${payment._id}:`, error);
                }
            }
        } catch (error) {
            console.error('Error in top-up scheduler:', error);
        }
    });
};

