// Payment utility functions
interface ConversionRates {
  rate: number; // LoveCoin to USD
  ng: number; // USD to Naira
}

export const sanitizeInput = (value: string): string => {
  return value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
};

export const parseValue = (value: string): number => {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
};

export const validateInputs = (loveCoin: number, usd: number): boolean => {
  return loveCoin > 0 && usd > 0 && loveCoin <= 10000 && usd <= 10000;
};

export const calculatePaymentAmounts = (
  coinAmount: number,
  rates: any
): { loveCoin: number; usd: number; naira: number } => {

  const usdValue = parseFloat((coinAmount * rates.user.rate).toFixed(2));
  const nairaValue = parseFloat((usdValue * rates.user.ng).toFixed(2));

  return {
    loveCoin: coinAmount,
    usd: usdValue,
    naira: nairaValue
  };
};

export const handleLoveCoinChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  conversionRate: number,
  nairaRate: number,
  setLoveCoin: (value: number) => void,
  setUsd: (value: number) => void,
  setNairaAmount: (value: number) => void
) => {
  const value = sanitizeInput(e.target.value);
  const parsedValue = parseValue(value);
  const usdValue = parseFloat((parsedValue * conversionRate).toFixed(3));
  
  if (parsedValue <= 0) {
    // Reset to defaults if cleared
    setLoveCoin(parseFloat((1 / conversionRate).toFixed(2)));
    setUsd(1);
    setNairaAmount(nairaRate);
  } else if (validateInputs(parsedValue, usdValue)) {
    setLoveCoin(parsedValue);
    setUsd(parseFloat(usdValue.toFixed(3)));
    setNairaAmount(usdValue * nairaRate);
  }
};