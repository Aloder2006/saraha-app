import { isValidObjectId } from "mongoose";
import * as conversationRepository from "../repository/conversation.repository.js";
import * as conversationErrors from "../errors.js";

function formatConversation(conversation) {
    return {
        id: conversation._id,
        message: conversation.message
            ? { id: conversation.message._id, content: conversation.message.content }
            : null,
        participants: conversation.participants.map((participant) => ({
            id: participant._id,
            name: participant.name,
            email: participant.email,
        })),
        createdAt: conversation.createdAt,
    };
}

function formatConversationMessage(message) {
    return {
        id: message._id,
        content: message.content,
        sender: message.sender
            ? {
                  id: message.sender._id,
                  name: message.sender.name,
                  email: message.sender.email,
              }
            : null,
        createdAt: message.createdAt,
    };
}

function isParticipant(conversation, userId) {
    return conversation.participants.some(
        (participant) => participant._id.toString() === userId.toString(),
    );
}

export async function getMyConversations(user) {
    const conversations = await conversationRepository.getConversationsByUser(
        user._id,
    );
    return conversations.map(formatConversation);
}

export async function getConversation(user, conversationId) {
    if (!isValidObjectId(conversationId)) throw conversationErrors.conversationNotExist;

    const conversation = await conversationRepository.getConversationById(conversationId);
    if (!conversation) throw conversationErrors.conversationNotExist;
    if (isParticipant(conversation, user._id) === false) throw conversationErrors.notYourConversation;

    const messages = await conversationRepository.getConversationMessages(
        conversation._id,
    );

    return {
        ...formatConversation(conversation),
        messages: messages.map(formatConversationMessage),
    };
}

export async function sendConversationMessage(user, conversationId, content) {
    if (!isValidObjectId(conversationId)) throw conversationErrors.conversationNotExist;

    const conversation = await conversationRepository.getConversationById(conversationId);
    if (!conversation) throw conversationErrors.conversationNotExist;
    if (isParticipant(conversation, user._id) === false) throw conversationErrors.notYourConversation;

    const message = await conversationRepository.createConversationMessage({
        conversation: conversation._id,
        sender: user._id,
        content: content,
    });
    await message.populate("sender", "name email");

    return formatConversationMessage(message);
}
