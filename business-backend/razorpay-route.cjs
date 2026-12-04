'use strict';

function dealerSplit(amountPaise, businessId, accountConfig) {
  let accounts;
  try {
    accounts = JSON.parse(accountConfig || '{}');
  } catch {
    throw Object.assign(new Error('Dealer payout configuration is invalid.'), {status: 503});
  }
  const account = accounts && Object.hasOwn(accounts, businessId) ? accounts[businessId] : null;
  if (typeof account !== 'string' || !/^acc_[A-Za-z0-9]+$/.test(account)) {
    throw Object.assign(new Error('Online payments are unavailable until this dealer is connected to Razorpay Route.'), {status: 503});
  }
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 1) {
    throw Object.assign(new Error('The order total cannot be paid online.'), {status: 409});
  }

  const platformPaise = Math.round(amountPaise * 0.05);
  const feeAllowancePaise = Math.round(amountPaise * 0.0025);
  const dealerPaise = amountPaise - platformPaise - feeAllowancePaise;
  return {
    amounts: {platformPaise, feeAllowancePaise, dealerPaise},
    transfer: {account, amount: dealerPaise, currency: 'INR'},
  };
}

module.exports = {dealerSplit};
