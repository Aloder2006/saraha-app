// schema
import {model, Schema} from 'mongoose';


const messageSchema = new Schema(
    {
        content:{
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
            minlength: 1
        },
        receiver:{
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        sender:{
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        isRevealed:{
            type: Boolean,
            default: false
        },
        isDeleted:{
            type: Boolean,
            default: false
        }
        
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        }
    }
)

messageSchema.index({ receiver: 1, createdAt: -1 });

// model

export const Message = model('Message', messageSchema);
