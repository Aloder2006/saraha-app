import { isValidObjectId } from "mongoose";
import * as revealRepository from "../repository/reveal.repository.js";
import * as messageRepository from "../../message/repository/message.repository.js";
import * as conversationRepository from "../../conversation/repository/conversation.repository.js";
import * as revealErrors from "../errors.js";
import * as messageErrors from "../../message/errors.js";

export async function requestSenderIdentity(receiver, messageId) {
    if (!isValidObjectId(messageId)) throw messageErrors.messageNotExist;

    const message = await messageRepository.getMessageById(messageId);
    if (!message) throw messageErrors.messageNotExist;
    if (message.receiver.toString() !== receiver._id.toString()) throw messageErrors.notYourMessage;
    if (!message.sender) throw revealErrors.messageWithoutSender;
    if (message.isRevealed === true) throw revealErrors.senderAlreadyRevealed;

    const exist = await revealRepository.getRevealRequestByMessage(message._id);
    if (exist) throw revealErrors.revealRequestAlreadyExist;

    const request = await revealRepository.createRevealRequest({
        message: message._id,
        receiver: receiver._id,
        sender: message.sender._id,
        status: "pending",
    });

    return {
        id: request._id,
        message: {
            id: message._id,
            content: message.content,
        },
        status: request.status,
        conversation: request.conversation,
        createdAt: request.createdAt,
    };
}

export async function getMyRevealRequests(sender, status) {
    const requests = await revealRepository.getRevealRequestsBySender(
        sender._id,
        status,
    );

    return requests.map((request) => ({
        id: request._id,
        message: request.message
            ? { id: request.message._id, content: request.message.content }
            : null,
        receiver: request.receiver
            ? {
                  id: request.receiver._id,
                  name: request.receiver.name,
                  email: request.receiver.email,
              }
            : null,
        status: request.status,
        conversation: request.conversation,
        createdAt: request.createdAt,
    }));
}

export async function respondToRevealRequest(sender, requestId, action) {
    if (!isValidObjectId(requestId)) throw revealErrors.revealRequestNotExist;

    const request = await revealRepository.getRevealRequestById(requestId);
    if (!request) throw revealErrors.revealRequestNotExist;
    if (request.sender.toString() !== sender._id.toString()) throw revealErrors.notYourRevealRequest;
    if (request.status !== "pending") throw revealErrors.revealRequestNotPending;

    if (action === "reject") {
        const rejected = await revealRepository.updateRevealRequest(request._id, {
            status: "rejected",
        });

        return {
            id: rejected._id,
            status: rejected.status,
            conversation: null,
        };
    }

    let conversation = await conversationRepository.getConversationByMessage(
        request.message._id,
    );

    if (!conversation) {
        conversation = await conversationRepository.createConversation({
            message: request.message._id,
            participants: [request.sender, request.receiver._id],
        });
    }

    await messageRepository.revealMessageSender(request.message._id);
    const accepted = await revealRepository.updateRevealRequest(request._id, {
        status: "accepted",
        conversation: conversation._id,
    });

    return {
        id: accepted._id,
        status: accepted.status,
        conversation: conversation._id,
    };
}
