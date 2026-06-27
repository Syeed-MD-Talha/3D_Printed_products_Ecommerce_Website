# Authentication study notes

## JWT
- JSON Web Tokens are signed bearer tokens used to identify a user after login.
- The server issues an access token for short-lived authentication and a refresh token for renewing sessions.

## Cookies
- Cookies are a simple way to keep auth state on the browser without storing secrets in JavaScript.
- HttpOnly cookies reduce exposure to XSS attacks.

## Refresh tokens
- Refresh tokens are long-lived credentials that let the client request a new access token without logging in again.
- They should be rotated and stored as hashes instead of plaintext.

## Argon2
- Argon2 is a modern password hashing algorithm designed to resist brute-force attacks.
- Password hashes should be stored instead of raw passwords.

## Authentication vs authorization
- Authentication answers: who is this user?
- Authorization answers: what is this user allowed to do?
