
import api from "./api";

const BASE_URL = "/api/v1/categories";

export const getCategories = async (type = null) => {
    const params = {};

    if (type) {
        params.category_type = type;
    }

    const response = await api.get(`${BASE_URL}/`, { params });

    return response.data;
};

export const createCategory = async (categoryData) => {
    const response = await api.post(`${BASE_URL}/`, categoryData);
    return response.data;
};

export const deleteCategory = async (categoryId) => {
    const response = await api.delete(`${BASE_URL}/${categoryId}`);
    return response.data;
};

export default {
    getCategories,
    createCategory,
    deleteCategory,
};
