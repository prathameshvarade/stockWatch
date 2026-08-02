import api from "./api";

export const searchStocks = async (query) => {
  try {
    const response = await api.get("/stocks/search", {
      params: {
        query,
      },
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getStockHistory = async (symbol) => {
  try {
    const response = await api.get(`/stocks/${symbol}/history`);

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};