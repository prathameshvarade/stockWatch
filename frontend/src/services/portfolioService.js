import api from "./api";

export const getPortfolioHoldings = async () => {
  try {
    const response = await api.get("/portfolio/holdings");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getPortfolioTransactions = async () => {
  try {
    const response = await api.get("/portfolio/transactions");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createTransaction = async (transactionData) => {
  try {
    const response = await api.post(
      "/portfolio/transactions",
      transactionData
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteTransaction = async (transactionId) => {
  try {
    const response = await api.delete(
      `/portfolio/transactions/${transactionId}`
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};