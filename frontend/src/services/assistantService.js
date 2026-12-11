
import api from "./api";

const BASE_URL = "/api/v1/assistant";

export const sendAssistantMessage = async (question, history = []) => {
    const response = await api.post(`${BASE_URL}/chat`, {
        question,
        history,
    });

    return response.data;
};

export default {
    sendAssistantMessage,
};
