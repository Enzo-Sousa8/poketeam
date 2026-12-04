
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { auth } from "./firebase";

export async function cadastrarUsuario(
  email: string,
  senha: string
) {
  return await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    senha
  );
}

export async function entrarUsuario(
  email: string,
  senha: string
) {
  return await signInWithEmailAndPassword(
    auth,
    email.trim(),
    senha
  );
}

export async function sairUsuario() {
  await signOut(auth);
}


export function traduzirErroAuth(erro: unknown): string {
  const codigo = (erro as { code?: string })?.code;

  switch (codigo) {
    case "auth/invalid-email":
      return "E-mail inválido.";

    case "auth/email-already-in-use":
      return "Este e-mail já está cadastrado.";

    case "auth/weak-password":
      return "A senha não atende aos requisitos mínimos.";

    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "E-mail ou senha incorretos.";

    case "auth/network-request-failed":
      return "Verifique sua conexão com a internet.";

    case "auth/too-many-requests":
      return "Muitas tentativas. Tente novamente mais tarde.";

    case "auth/operation-not-allowed":
      return "Método de autenticação não habilitado.";

    default:
      return "Ocorreu um erro. Tente novamente.";
  }
}
