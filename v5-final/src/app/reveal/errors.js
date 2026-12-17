import { AppError } from "../../common/error/error.js";

export const revealRequestNotExist = new AppError("Reveal Request Not Exist", 404);

export const revealRequestAlreadyExist = new AppError("Reveal Request Already Exist For This Message", 409);

export const revealRequestNotPending = new AppError("Reveal Request Is Already Handled", 409);

export const notYourRevealRequest = new AppError("You Are Not Allowed To Handle This Request", 403);

export const senderAlreadyRevealed = new AppError("Sender Identity Is Already Revealed", 409);

export const messageWithoutSender = new AppError("This Message Has No Sender", 400);
