import { isValidObjectId } from "mongoose";
import * as messageRepository from "../repository/message.repository.js";
import * as authRepository from "../../auth/repository/auth.repository.js";
import * as userRepository from "../../user/repository/user.repository.js";
import * as messageErrors from "../errors.js";
import * as userErrors from "../../user/errors.js";

function getSenderId(message) {
    if (!message.sender) return null;
    if (message.sender._id) return message.sender._id;
    return message.sender;
}

function formatMessage(message, viewerId) {
    const senderId = getSenderId(message);
    const isSender = senderId ? senderId.toString() === viewerId.toString() : false;
    const canSeeSender = message.isRevealed === true || isSender;

    return {
        id: message._id,
        content: message.content,
        isRevealed: message.isRevealed,
        sender:
            canSeeSender === true && senderId
                ? {
                      id: senderId,
                      name: message.sender.name,
                      email: message.sender.email,
                  }
                : null,
        receiver: message.receiver,
        createdAt: message.createdAt,
    };
}

export async function sendAnonymousMessage(sender, data) {
    const receiver = data.receiverId
        ? await userRepository.getUserById(data.receiverId)
        : await authRepository.checkUserExistByEmail(data.receiverEmail);

    if (!receiver || receiver.isDeleted === true) throw userErrors.userNotExist;
    if (receiver._id.toString() === sender._id.toString()) throw messageErrors.canNotMessageYourself;

    const message = await messageRepository.createMessage({
        content: data.content,
        receiver: receiver._id,
        sender: sender._id,
    });
    await message.populate("sender", "name email");

    return formatMessage(message, sender._id);
}

export async function getReceivedMessages(user) {
    const messages = await messageRepository.getMessagesByReceiver(user._id);
    return messages.map((message) => formatMessage(message, user._id));
}

export async function getMessageById(user, messageId) {
    if (!isValidObjectId(messageId)) throw messageErrors.messageNotExist;

    const message = await messageRepository.getMessageById(messageId);
    if (!message) throw messageErrors.messageNotExist;

    const senderId = getSenderId(message);
    const isReceiver = message.receiver.toString() === user._id.toString();
    const isSender = senderId ? senderId.toString() === user._id.toString() : false;

    if (isReceiver === false && isSender === false) throw messageErrors.notYourMessage;

    return formatMessage(message, user._id);
}
