import axios from "axios";
import { env } from "./env.js";

const aiClient = axios.create({
    baseURL: env.AI_SERVICE_URL,
    timeout: env.AI_SERVICE_TIMEOUT,
    headers: {
        "X-Internal-API-Key": env.AI_SERVICE_API_KEY
    }
});

export default aiClient;
