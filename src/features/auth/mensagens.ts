/**
 * Lê o erro que o Supabase coloca na URL quando um link de e-mail falha
 * (ex.: `#error=access_denied&error_code=otp_expired&...`). Retorna a mensagem
 * em português, ou undefined se não houver erro.
 */
export function erroDoLinkNaUrl(hash: string): string | undefined {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const codigo = params.get("error_code");
  if (!codigo && !params.get("error")) return undefined;
  if (codigo === "otp_expired") {
    return "Esse link já foi usado ou expirou. Se você já confirmou seu e-mail, é só entrar com sua senha.";
  }
  return traduzirErroAuth(params.get("error_description") ?? "O link de e-mail não funcionou.");
}

/** Traduz os erros do Supabase Auth para mensagens claras em português. */
export function traduzirErroAuth(erro: unknown): string {
  const mensagem = erro instanceof Error ? erro.message : String(erro ?? "");
  const m = mensagem.toLowerCase();

  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) {
    return "Seu e-mail ainda não foi confirmado. Abra o link que enviamos para sua caixa de entrada.";
  }
  if (m.includes("database error saving new user") || m.includes("não autorizado")) {
    return "Este e-mail não tem acesso ao sistema.";
  }
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "Já existe uma conta com esse e-mail. Use a opção Entrar.";
  }
  if (m.includes("password should be at least") || m.includes("weak password")) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes")) {
    return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
  }
  if (m.includes("same password") || m.includes("different from the old")) {
    return "A nova senha precisa ser diferente da anterior.";
  }
  if (m.includes("failed to fetch") || m.includes("network")) {
    return "Sem conexão com o servidor. Verifique sua internet.";
  }
  return mensagem || "Não foi possível concluir. Tente novamente.";
}
