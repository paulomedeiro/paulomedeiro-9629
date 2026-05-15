export default function TermosPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <a href="/" className="text-sm text-[#e63946] mb-8 inline-block hover:underline">← Voltar</a>
        <h1 className="text-4xl font-bold mb-8" style={{ fontFamily: "Sora, sans-serif" }}>Termos de Uso</h1>

        <div className="prose prose-invert max-w-none text-[#adb5bd] leading-relaxed space-y-6">
          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Aceitação dos Termos</h2>
            <p>Ao utilizar a plataforma #eucansei, você concorda com estes Termos de Uso e com nossa Política de Privacidade. Caso não concorde, não utilize a plataforma.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. O que é o #eucansei</h2>
            <p>O #eucansei é um movimento social digital, cívico, pacífico e apartidário. Funciona como repositório de manifestações de cidadãos brasileiros sobre problemas sistêmicos — corrupção, violência, má gestão pública, carga tributária, precariedade de serviços públicos, entre outros. A plataforma não tem filiação política, não apoia candidatos e não promove ideologias.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. Uso Permitido</h2>
            <p>O usuário poderá:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Submeter manifestações sobre problemas sistêmicos vivenciados como cidadão brasileiro.</li>
              <li>Consultar estatísticas agregadas e feed anonimizado público.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Uso Proibido</h2>
            <p>É vedado ao usuário:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Submeter conteúdo com ameaças, discurso de ódio, racismo, misoginia, homofobia ou qualquer forma de discriminação.</li>
              <li>Fazer acusações nominais contra pessoas físicas ou jurídicas sem que se trate de fato público e notório.</li>
              <li>Inserir dados pessoais de terceiros (CPF, RG, endereço, telefone, e-mail).</li>
              <li>Usar a plataforma para fins eleitorais, de propaganda política ou partidária.</li>
              <li>Enviar spam, conteúdo fraudulento ou de natureza comercial.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">5. Moderação e IA</h2>
            <p>Todas as manifestações são analisadas por inteligência artificial antes de qualquer exibição pública. A IA classifica o conteúdo e pode: (a) aprovar o resumo anonimizado para exibição; (b) encaminhar para revisão manual; (c) rejeitar definitivamente o conteúdo. Relatos brutos nunca são exibidos ao público.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">6. Privacidade</h2>
            <p>Não coletamos CPF, RG, endereço, documentos ou qualquer dado de identificação obrigatória. Nome e e-mail são opcionais. Consulte nossa Política de Privacidade para detalhes completos.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">7. Responsabilidade</h2>
            <p>O usuário é responsável pelo conteúdo que submete. A plataforma não se responsabiliza por manifestações que violem estes termos. Conteúdo ilegal será removido e, se aplicável, reportado às autoridades competentes.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">8. Alterações</h2>
            <p>Estes termos podem ser atualizados a qualquer momento. Recomendamos consulta periódica a esta página.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">9. Contato</h2>
            <p>Para dúvidas sobre estes termos, entre em contato através do e-mail disponível no rodapé da plataforma.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
