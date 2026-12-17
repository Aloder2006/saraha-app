import * as conversationService from "../service/conversation.service.js";
import { validateBody } from "../../../common/validation/validation.js";
import { sendConversationMessageDTO } from "../dto/conversation.dto.js";

export async function getMyConversations(req, res, next) {
    try {
        const conversations = await conversationService.getMyConversations(req.user);
        res.status(200).json({
            message: "Conversations fetched successfully",
            success: true,
            data: conversations,
        });
    } catch (error) {
        next(error);
    }
}

export async function getConversation(req, res, next) {
    try {
        const conversation = await conversationService.getConversation(
            req.user,
            req.params.conversationId,
        );
        res.status(200).json({
            message: "Conversation fetched successfully",
            success: true,
            data: conversation,
        });
    } catch (error) {
        next(error);
    }
}

export async function sendMessage(req, res, next) {
    try {
        const data = validateBody(sendConversationMessageDTO, req.body);
        const message = await conversationService.sendConversationMessage(
            req.user,
            req.params.conversationId,
            data.content,
        );
        res.status(201).json({
            message: "Message sent successfully",
            success: true,
            data: message,
        });
    } catch (error) {
        next(error);
    }
}
