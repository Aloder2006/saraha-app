# DATABASE DESIGN

- User
    - name -> [String - required - max [20] - min [3] - trim:true]
    - email -> [String - required - unique - trim:true - lowercase:true]
    - password -> [String - required(if provider is local)]
    - provied -> [String - enum:['google', 'facebook', 'local'] - default:'local']
    - isDeleted -> [Boolean - default:false]
    - isVerified -> [Boolean - default:false]
    - date of birth [Date]
    - gender [String - enum:['male', 'female']]
    - createdAt [Date]
    - updatedAt [Date]

---------------------------------------

- Message
    - content -> [String - required - trim - max:200 - min:1]
    - receiver -> [ObjectId - required - ref: User]
    - sender -> [ObjectId - optional - ref: User - default:null]
    - isDeleted -> [Boolean - default:false]
    - createdAt -> [Date]
    - updatedAt -> [Date]

---------------------------------------

- OTP [one time password]:
    - code -> [String, required, length:6]
    - email -> [String, required, trim, lowercase]
    - expireAt -> [Date] e.g: 2026-11-24T02:15:00.701Z
    - createdAt -> [Date] e.g: 2026-11-24T02:10:00.701Z

---------------------------------------

- User [added fields]
    - twoFactorEnabled -> [Boolean - default:false]
    - failedLoginAttempts -> [Number - default:0]
    - lockUntil -> [Date - default:null]

---------------------------------------

- Message [added fields]
    - isRevealed -> [Boolean - default:false]

---------------------------------------

- RevealRequest
    - message -> [ObjectId - required - ref: Message - unique]
    - receiver -> [ObjectId - required - ref: User] the one who asked
    - sender -> [ObjectId - required - ref: User] the one who answers
    - status -> [String - enum:['pending', 'accepted', 'rejected'] - default:'pending']
    - conversation -> [ObjectId - ref: Conversation - default:null]
    - createdAt [Date]
    - updatedAt [Date]

---------------------------------------

- Conversation
    - message -> [ObjectId - required - ref: Message - unique] the original message
    - participants -> [ObjectId - required - ref: User] the sender and the receiver
    - createdAt [Date]
    - updatedAt [Date]

---------------------------------------

- ConversationMessage
    - conversation -> [ObjectId - required - ref: Conversation]
    - sender -> [ObjectId - required - ref: User]
    - content -> [String - required - trim - max:200 - min:1]
    - createdAt [Date]

---------------------------------------

- OTP [added fields]
    - purpose -> [String - enum:['verify-account', 'reset-password', '2fa-enable', '2fa-login'] - default:'verify-account']
