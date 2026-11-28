import { customAlphabet } from "nanoid";

/** newId alphabet: lowercase alnum excluding ambiguous `l` and `o`. */
export const ID_ALPHABET = "0123456789abcdefghijkmnpqrstuvwxyz";
/** Fixed length produced by `newId()`. */
export const ID_LENGTH = 14;

const gen = customAlphabet(ID_ALPHABET, ID_LENGTH);
const codeGen = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 8);

export const newId = () => gen();
/** Short, readable, unambiguous: used for invite codes and share links. */
export const newCode = () => codeGen();
