
import {
    connectDB,
    disconnectDB
} from "./src/config/database.js";

import User from "./src/models/user.model.js";

import Document from "./src/models/document.model.js";

import Conversation from "./src/models/conversation.model.js";

import Message from "./src/models/message.model.js";

import Session from "./src/models/session.model.js";


const testDatabase = async () => {

    try {

        await connectDB();

        const models = [
            User,
            Document,
            Conversation,
            Message,
            Session
        ];

        for (const model of models) {

            await model.init();

            console.log(
                `Model initialized: ${model.modelName}`
            );

            const indexes = await model.listIndexes();

            console.log(
                "Indexes:",
                indexes.map(index => index.name)
            );

        }

        console.log(
            "Database test completed successfully"
        );

    }  catch (error) {

    console.error("Error Name:", error.name);
    console.error("Error Message:", error.message);
    console.error("Error Code:", error.code);

    process.exitCode = 1;

} finally {

    await disconnectDB();

}
};


testDatabase();
