import crypto from "node:crypto";
// Link seguro: token aleatorio entregue ao cliente; no banco guarda-se apenas o SHA-256.
export function newBookingToken(){const token=crypto.randomBytes(32).toString("base64url");return{token,tokenHash:hashToken(token)};}
export function hashToken(token){return crypto.createHash("sha256").update(String(token)).digest("hex");}
export function bookingLink(baseUrl,bookingId,token){return `${baseUrl}/agendar/consulta/${bookingId}?t=${encodeURIComponent(token)}`;}
