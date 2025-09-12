// Payment utility functions
interface ConversionRates {
  conversionRate: number; // LoveCoin to USD
  nairaRate: number; // USD to Naira
}

export const calculatePaymentAmounts = (
  coinAmount: number,
  rates: ConversionRates
): { loveCoin: number; usd: number; naira: number } => {
  const usdValue = parseFloat((coinAmount * rates.conversionRate).toFixed(3));
  const nairaValue = parseFloat((usdValue * rates.nairaRate).toFixed(2));
  
  return {
    loveCoin: coinAmount,
    usd: usdValue,
    naira: nairaValue
  };
};
