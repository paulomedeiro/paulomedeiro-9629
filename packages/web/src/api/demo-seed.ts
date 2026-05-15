import { db } from "./database";
import * as schema from "./database/schema";

const samples = [
  { tiredOf: "Cansei da corrupção que drena os cofres públicos enquanto hospitais fecham por falta de verba", stateUf: "RJ", status: "approved", categorySlug: "corrupcao", aiSummary: "Cansaço com corrupção que compromete recursos destinados à saúde pública", keywords: JSON.stringify(["corrupção","hospital","verba","cofre público"]) },
  { tiredOf: "Cansei da violência nas ruas que impede minha filha de brincar na calçada com segurança", stateUf: "SP", status: "approved", categorySlug: "violencia", aiSummary: "Insegurança pública que impede crianças de usarem espaços comuns com tranquilidade", keywords: JSON.stringify(["violência","segurança","rua","criança"]) },
  { tiredOf: "Cansei de esperar meses por uma consulta no SUS enquanto a doença avança", stateUf: "MG", status: "approved", categorySlug: "saude", aiSummary: "Longas filas de espera no sistema público de saúde prejudicam tratamentos essenciais", keywords: JSON.stringify(["SUS","consulta","espera","saúde"]) },
  { tiredOf: "Cansei da burocracia absurda para abrir uma empresa no Brasil, são meses e meses de papelada", stateUf: "RS", status: "approved", categorySlug: "burocracia", aiSummary: "Excesso burocrático dificulta abertura de negócios e empreendedorismo no Brasil", keywords: JSON.stringify(["burocracia","empresa","papelada","empreendedorismo"]) },
  { tiredOf: "Cansei de pagar mais de 35% de impostos e ver as ruas cheias de buracos e sem iluminação", stateUf: "BA", status: "approved", categorySlug: "impostos", aiSummary: "Alta carga tributária sem contrapartida em infraestrutura e serviços básicos", keywords: JSON.stringify(["impostos","infraestrutura","carga tributária","serviços"]) },
  { tiredOf: "Cansei do esgoto a céu aberto no meu bairro que existe há mais de dez anos sem solução", stateUf: "CE", status: "approved", categorySlug: "saneamento", aiSummary: "Ausência de saneamento básico em bairros residenciais sem perspectiva de solução", keywords: JSON.stringify(["saneamento","esgoto","bairro","saúde"]) },
  { tiredOf: "Cansei das escolas públicas sem professores, sem material didático e sem condições mínimas de ensino", stateUf: "PE", status: "approved", categorySlug: "educacao", aiSummary: "Precariedade estrutural e falta de profissionais nas escolas públicas brasileiras", keywords: JSON.stringify(["educação","escola","professor","ensino"]) },
  { tiredOf: "Cansei do abandono das praças e parques públicos, estruturas destruídas e sem manutenção há anos", stateUf: "GO", status: "approved", categorySlug: "abandono-urbano", aiSummary: "Espaços públicos de lazer abandonados e sem manutenção adequada", keywords: JSON.stringify(["abandono","praça","parque","manutenção"]) },
  { tiredOf: "Cansei de ver o crime organizado dominar bairros inteiros enquanto o estado é ausente", stateUf: "RJ", status: "approved", categorySlug: "crime-organizado", aiSummary: "Expansão do crime organizado em territórios com presença insuficiente do Estado", keywords: JSON.stringify(["crime","organizado","estado","domínio"]) },
  { tiredOf: "Cansei da falta de segurança pública e da sensação de que qualquer saída pode ser a última", stateUf: "SP", status: "approved", categorySlug: "seguranca-publica", aiSummary: "Insegurança crônica que compromete a qualidade de vida e a liberdade dos cidadãos", keywords: JSON.stringify(["segurança","polícia","medo","violência"]) },
  { tiredOf: "Cansei de pagar plano de saúde caro porque o SUS não consegue atender a demanda", stateUf: "MG", status: "approved", categorySlug: "saude", aiSummary: "Cidadãos forçados a custear saúde privada pela incapacidade do serviço público", keywords: JSON.stringify(["plano de saúde","SUS","custo","atendimento"]) },
  { tiredOf: "Cansei de ver recursos da educação desviados enquanto professores ganham salário insuficiente", stateUf: "PA", status: "approved", categorySlug: "educacao", aiSummary: "Desvios em recursos da educação enquanto profissionais do ensino recebem salários insuficientes", keywords: JSON.stringify(["educação","desvio","professor","recursos"]) },
  { tiredOf: "Cansei da impunidade dos casos de corrupção que nunca chegam a uma condenação efetiva", stateUf: "DF", status: "approved", categorySlug: "corrupcao", aiSummary: "Impunidade sistêmica em casos de corrupção sem consequências penais efetivas", keywords: JSON.stringify(["corrupção","impunidade","condenação","justiça"]) },
  { tiredOf: "Cansei de ruas esburacadas que destroem os carros e ninguém conserta", stateUf: "SP", status: "approved", categorySlug: "abandono-urbano", aiSummary: "Infraestrutura viária deteriorada sem manutenção adequada pelo poder público", keywords: JSON.stringify(["rua","buraco","infraestrutura","manutenção"]) },
  { tiredOf: "Cansei do tráfico de drogas dominando esquinas perto da minha casa e escola dos meus filhos", stateUf: "RJ", status: "approved", categorySlug: "crime-organizado", aiSummary: "Tráfico de entorpecentes próximo a residências e estabelecimentos de ensino", keywords: JSON.stringify(["tráfico","drogas","criança","escola"]) },
];

for (const s of samples) {
  await db.insert(schema.manifestations).values({
    tiredOf: s.tiredOf,
    stateUf: s.stateUf,
    status: s.status,
    categorySlug: s.categorySlug,
    aiSummary: s.aiSummary,
    keywords: s.keywords,
    processedAt: new Date(),
  } as any);
}
console.log("Demo data seeded! Total:", samples.length, "manifestações");
