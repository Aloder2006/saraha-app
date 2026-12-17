import { Conversation } from "../model/conversation.model.js";
import { ConversationMessage } from "../model/conversation.message.model.js";

export async function createConversation(conversationData) {
    return await Conversation.create(conversationData);
}

export async function getConversationByMessage(messageId) {
    return await Conversation.findOne({ message: messageId });
}

export async function getConversationById(conversationId) {
    return await Conversation.findOne({ _id: conversationId })
        .populate("participants", "name email")
        .populate("message", "content");
}

export async function getConversationsByUser(userId) {
    return await Conversation.find({ participants: userId })
        .sort({ createdAt: -1 })
        .populate("participants", "name email")
        .populate("message", "content");
}

export async function createConversationMessage(messageData) {
    return await ConversationMessage.create(messageData);
}

export async function getConversationMessages(conversationId) {
    return await ConversationMessage.find({ conversation: conversationId })
        .sort({ createdAt: 1 })
        .populate("sender", "name email");
}
