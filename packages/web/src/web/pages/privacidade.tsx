export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <a href="/" className="text-sm text-[#e63946] mb-8 inline-block hover:underline">← Voltar</a>
        <h1 className="text-4xl font-bold mb-8" style={{ fontFamily: "Sora, sans-serif" }}>Política de Privacidade</h1>

        <div className="text-[#adb5bd] leading-relaxed space-y-6">
          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Compromisso com a Privacidade</h2>
            <p>O #eucansei foi desenhado com privacidade como prioridade. Coletamos o mínimo necessário para operar a plataforma e nunca expomos dados pessoais publicamente.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. Dados que Coletamos</h2>
            <h3 className="font-semibold text-white mb-2">2.1 Dados da manifestação (obrigatórios)</h3>
            <ul className="list-disc list-inside space-y-1 ml-2 mb-4">
              <li>Texto do relato ("Eu cansei de…")</li>
              <li>Texto de mudança desejada (opcional)</li>
              <li>UF (estado) — opcional</li>
              <li>Data e hora da submissão</li>
            </ul>
            <h3 className="font-semibold text-white mb-2">2.2 Dados de contato (100% opcionais)</h3>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Nome — nunca exibido publicamente</li>
              <li>E-mail — nunca exibido publicamente</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. O que NÃO Coletamos</h2>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>CPF, RG ou qualquer documento de identificação</li>
              <li>Endereço residencial ou comercial</li>
              <li>Dados bancários ou financeiros</li>
              <li>Dados biométricos</li>
              <li>Localização GPS</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Como Tratamos os Dados</h2>
            <p className="mb-3">Todo relato submetido passa por análise de inteligência artificial que:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Gera um resumo anonimizado do conteúdo</li>
              <li>Remove referências a nomes de pessoas, endereços e dados identificáveis</li>
              <li>Classifica o tema da manifestação</li>
              <li>Detecta e bloqueia conteúdos que violam os termos</li>
            </ul>
            <p className="mt-3"><strong className="text-white">O texto bruto original nunca é exibido publicamente.</strong> Apenas o resumo anonimizado gerado pela IA pode aparecer no feed público.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">5. Dados Públicos</h2>
            <p>São exibidos publicamente apenas:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Resumo anonimizado gerado pela IA (sem nomes ou identificadores)</li>
              <li>UF (estado) — se fornecida pelo usuário</li>
              <li>Categoria temática da manifestação</li>
              <li>Estatísticas agregadas (totais por categoria, por estado, nuvem de palavras)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">6. Retenção e Exclusão</h2>
            <p>Manifestações rejeitadas pela IA não são exibidas publicamente mas são retidas internamente para fins de moderação e auditoria. Para solicitar a exclusão de dados, entre em contato conosco.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">7. Segurança</h2>
            <p>Adotamos medidas técnicas e organizacionais para proteger os dados armazenados contra acesso não autorizado, alteração, divulgação ou destruição.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">8. Seus Direitos (LGPD)</h2>
            <p>Conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018), você tem direito a:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Confirmar a existência de tratamento de dados</li>
              <li>Acessar seus dados</li>
              <li>Corrigir dados incompletos ou incorretos</li>
              <li>Solicitar anonimização ou exclusão</li>
              <li>Revogar consentimento a qualquer momento</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">9. Contato</h2>
            <p>Para exercer seus direitos ou tirar dúvidas sobre esta política, entre em contato através do e-mail disponível no rodapé da plataforma.</p>
          </section>

          <p className="text-sm text-[#555] border-t border-[#222] pt-4">
            Esta Política de Privacidade está em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD) — Lei Federal nº 13.709/2018.
          </p>
        </div>
      </div>
    </div>
  );
}
