import {authApi} from "./auth";
export const api={auth:authApi};
export type {User} from "./types";
export {setUnauthorizedHandler} from "./core";
