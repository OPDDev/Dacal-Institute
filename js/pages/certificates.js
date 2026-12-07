import { db, isConfigured, NOT_CONFIGURED_MSG } from "../core/db.js";
import { courseName } from "../data/courses.js";
import { $, say, formatDate } from "../core/utils.js";

export function initCertificates() {
  $("#cert-btn").onclick = async () => {
    const out = $("#cert-out");
    const code = $("#cert-code").value.trim();
    if (!code) return say(out, "Digite o código do certificado.", "err");
    if (!isConfigured) return say(out, NOT_CONFIGURED_MSG, "err");
    say(out, "Verificando...");
    const { data, error } = await db.rpc("validate_certificate", { cert_code: code });
    if (error) return say(out, "Não foi possível verificar agora. Tente novamente.", "err");
    if (!data || !data.length) return say(out, "Certificado não encontrado. Confira o código e tente de novo.", "err");
    const c = data[0];
    say(out, `Certificado autêntico. ${c.student_name} concluiu ${courseName(c.course)} em ${formatDate(c.issued_at)}.`, "ok");
  };
}
