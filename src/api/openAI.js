import axios from "axios";
const { apiKey } = require("../constants");

const client = axios.create({
    headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
    },
});

const chatGptEndpoint = "https://api.openai.com/v1/responses";
const dalleEndpoint = "https://api.openai.com/v1/images/generations";


const getText = (data) => {
  return (
    data?.output_text ||
    data?.output
      ?.flatMap(item => item.content || [])
      ?.find(content => content.type === "output_text")
      ?.text
  );
};

export const apiCall = async (prompt, messages = []) => {
    try {
        const res = await client.post(chatGptEndpoint, {
            model: "gpt-5-mini",
            input: [
                {
                    role: "user",
                    content: `Bu mesaj bir yapay zeka resmi, görseli, sanatı veya benzer bir şey oluşturmak istiyor mu? ${prompt}. Sadece evet veya hayır olarak cevap ver.`,
                },
            ],
        });

        let isArt = getText(res.data)?.trim().toLowerCase();

        console.log("isArt:", isArt);

        if (isArt?.includes("evet")) {
            console.log("dalle api call");
            return await dalleApiCall(prompt, messages);
        } else {
            console.log("chatgpt api call");
            return await chatgptApiCall(prompt, messages);
        }
    } catch (error) {
        console.log("error:", error.response?.data || error.message);

        return {
            success: false,
            msg: error.response?.data?.error?.message || error.message,
        };
    }
};

const chatgptApiCall = async (prompt, messages = []) => {
    try {
        const updatedMessages = [
            ...messages
        ];

        const res = await client.post(chatGptEndpoint, {
            model: "gpt-4.1-mini",
            input: updatedMessages,
        });

        const answer = res.data?.output_text || res.data?.output?.[0]?.content?.[0]?.text || res.data?.choices?.[0]?.message?.content;

        if (!answer) {
            return {
                success: false,
                msg: "Cevap alınamadı.",
            };
        }

        updatedMessages.push({
            role: "assistant",
            content: answer.trim(),
        });

        return {
            success: true,
            data: updatedMessages,
        };
    } catch (error) {
        console.log("error:", error.response?.data || error.message);

        return {
            success: false,
            msg: error.response?.data?.error?.message || error.message,
        };
    }
};

const dalleApiCall = async (prompt, messages = []) => {
    try {
        const res = await client.post(dalleEndpoint, {
            model: "dall-e-2",
            prompt,
            n: 1,
            size: "512x512",
        });

        const url = res?.data?.data?.[0]?.url;

        if (!url) {
            return {
                success: false,
                msg: "Görsel URL alınamadı.",
            };
        }

        console.log("got url of the image:", url);

        messages.push({
            role: "assistant",
            content: url,
        });

        return {
            success: true,
            data: messages,
        };
    } catch (error) {
        console.log("error:", error.response?.data || error.message);

        return {
            success: false,
            msg: error.response?.data?.error?.message || error.message,
        };
    }
};