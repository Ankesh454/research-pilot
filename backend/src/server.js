import app from "./app.js";

import { env } from "./config/env.js";

import {
    connectDB,
    disconnectDB
} from "./config/database.js";


let server;
let shuttingDown = false;


const startServer = async () => {

    try {

        await connectDB();

        server = app.listen(
            env.PORT,
            "127.0.0.1",
            () => {

                console.log(
                    `ResearchAI running on port ${env.PORT}`
                );

                console.log(
                    `Environment: ${env.NODE_ENV}`
                );

            }
        );

        server.on("error", async (error) => {

            console.error("Startup failed:", {
                name: error.name,
                code: error.code,
                syscall: error.syscall
            });

            await disconnectDB();

            process.exit(1);

        });

    } catch (error) {

        console.error(
            "Startup failed:",
            error.name
        );

        process.exit(1);

    }
};


const shutdown = async (signal) => {

    if (shuttingDown) return;

    shuttingDown = true;

    console.log(`${signal} received`);

    const timeout = setTimeout(() => {
        process.exit(1);
    }, 15000);

    timeout.unref();

    try {

        if (server) {

            await new Promise((resolve, reject) => {

                server.close((error) => {

                    if (error) return reject(error);

                    resolve();

                });

            });

        }

        await disconnectDB();

        clearTimeout(timeout);

        process.exit(0);

    } catch (error) {

        console.error("Shutdown failed");

        process.exit(1);

    }
};


process.on("SIGINT", () => shutdown("SIGINT"));

process.on("SIGTERM", () => shutdown("SIGTERM"));


startServer();
