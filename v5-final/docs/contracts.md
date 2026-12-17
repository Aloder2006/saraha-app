# API CONTRACTS

- every response is json
- success -> `{ message, success: true, data }`
- error -> `{ error, success: false }`
- guard `[auth]` means the request needs the access token, from the `access_token` cookie or from `Authorization: Bearer <token>`

---------------------------------------

- auth:
    - POST /auth/register [public]
        - body: name, email, password
        - sends an OTP to the email
        - 201: created user
    - PATCH /auth/verify-account [public]
        - body: email, code
        - 200: verified user
    - POST /auth/login [public]
        - body: email, password
        - 5 wrong passwords in a row -> account locked for 5 minutes (423)
        - two step verification off -> 200 with the token in the cookie and in `data.token`
        - two step verification on -> 200 with `data.requiresTwoFactor: true` and a code on the email, no token
    - POST /auth/login/verify-2fa [public]
        - body: email, code
        - 200: the token
    - POST /auth/send-otp [public]
        - body: email
    - PATCH /auth/reset-password [public]
        - body: email, code, newPassword
    - POST /auth/login-with-google [public]
        - body: idToken
    - POST /auth/2fa/enable [auth]
        - sends the OTP to enable two step verification
    - POST /auth/2fa/confirm [auth]
        - body: code
        - turns two step verification on
    - DELETE /auth/2fa [auth]
        - turns two step verification off

---------------------------------------

- message:
    - POST /message [auth]
        - body: content, and receiverId or receiverEmail
        - the sender is saved with the message but hidden from the receiver
        - 201: the created message
    - GET /message [auth]
        - the messages the logged user received, newest first
        - `sender` is null until the identity is revealed
    - GET /message/:messageId [auth]
        - the receiver or the sender only

---------------------------------------

- reveal:
    - POST /reveal/:messageId [auth]
        - the receiver asks for the identity of the sender
        - 201: the request with `status: "pending"`
    - GET /reveal [auth]
        - the requests the logged user received as a sender, newest first
        - query: `status` = pending | accepted | rejected
    - PATCH /reveal/:requestId [auth]
        - body: action = accept | reject
        - reject -> `status: "rejected"` and the sender stays hidden
        - accept -> `status: "accepted"` and a conversation is opened for the message

---------------------------------------

- conversation:
    - GET /conversation [auth]
        - the conversations of the logged user
    - GET /conversation/:conversationId [auth]
        - the conversation with its messages, participants only
    - POST /conversation/:conversationId/message [auth]
        - body: content
        - 201: the created message, participants only
