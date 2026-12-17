import { AppError } from "../../common/error/error.js";

export const messageNotExist = new AppError("Message Not Exist", 404);

export const notYourMessage = new AppError("You Are Not Allowed To Access This Message", 403);

export const canNotMessageYourself = new AppError("You Can Not Send A Message To Yourself", 400);
