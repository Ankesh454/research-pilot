import axios from "axios";

import { env } from "./env.js";

const aiClient = axios.create({

    baseURL: env.AI_SERVICE_URL,

    timeout: env.AI_SERVICE_TIMEOUT,

    headers: {
        "Content-Type": "application/json"
    }

});

export default aiClient;
