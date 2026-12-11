
import api from "./api";

const BASE_URL = "/api/v1/savings-goals";

export const getGoals = async () => {
    const response = await api.get(`${BASE_URL}/`);
    return response.data;
};

export const createGoal = async (goalData) => {
    const response = await api.post(`${BASE_URL}/`, goalData);
    return response.data;
};

export const updateGoal = async (goalId, goalData) => {
    const response = await api.patch(
        `${BASE_URL}/${goalId}`,
        goalData
    );
    return response.data;
};

export const deleteGoal = async (goalId) => {
    const response = await api.delete(`${BASE_URL}/${goalId}`);
    return response.data;
};

export const getGoalProgress = async (goalId) => {
    const response = await api.get(
        `${BASE_URL}/${goalId}/progress`
    );
    return response.data;
};
