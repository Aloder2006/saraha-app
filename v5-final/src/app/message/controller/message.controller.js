import * as messageService from "../service/message.service.js";
import { validateBody } from "../../../common/validation/validation.js";
import { sendMessageDTO } from "../dto/message.dto.js";

export async function sendMessage(req, res, next) {
    try {
        const data = validateBody(sendMessageDTO, req.body);
        const message = await messageService.sendAnonymousMessage(req.user, data);
        res.status(201).json({
            message: "Message sent successfully",
            success: true,
            data: message,
        });
    } catch (error) {
        next(error);
    }
}

export async function getReceivedMessages(req, res, next) {
    try {
        const messages = await messageService.getReceivedMessages(req.user);
        res.status(200).json({
            message: "Messages fetched successfully",
            success: true,
            data: messages,
        });
    } catch (error) {
        next(error);
    }
}

export async function getMessage(req, res, next) {
    try {
        const message = await messageService.getMessageById(req.user, req.params.messageId);
        res.status(200).json({
            message: "Message fetched successfully",
            success: true,
            data: message,
        });
    } catch (error) {
        next(error);
    }
}
