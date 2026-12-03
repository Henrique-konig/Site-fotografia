// Dados CLARAMENTE FICTÍCIOS para desenvolvimento. Não rodar em produção com conteúdo real.
// Imagens: conta de demonstração pública do Cloudinary, sem pessoas.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

const IMG = "https://res.cloudinary.com/demo/image/upload/sample.jpg";
const L = 864;
const A = 576;

async function main() {
  await db.configuracao.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });

  const nomesCategorias = ["Torneios", "Times", "Ensaios", "Retratos", "Aniversários"];
  const categorias = await Promise.all(
    nomesCategorias.map((nome, ordem) =>
      db.categoria.upsert({
        where: { slug: slugify(nome) },
        update: {},
        create: { nome, slug: slugify(nome), ordem },
      }),
    ),
  );

  const torneios = [
    { nome: "Copa Exemplo Sub-13 (FICTÍCIO)", cidade: "Cidade Exemplo", data: "2026-10-12", link: "https://example.com/loja-ficticia" },
    { nome: "Torneio Teste de Inverno (FICTÍCIO)", cidade: "Vila Modelo", data: "2026-07-20", link: null },
    { nome: "Taça Demonstração (FICTÍCIO)", cidade: "Cidade Exemplo", data: "2026-03-08", link: "https://example.com/loja-ficticia" },
  ];

  for (const t of torneios) {
    const slug = slugify(t.nome);
    const torneio = await db.torneio.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        nome: t.nome,
        cidade: t.cidade,
        local: "Ginásio Fictício",
        data: new Date(t.data),
        capaUrl: IMG,
        capaLargura: L,
        capaAltura: A,
        linkVenda: t.link,
        publicado: true,
      },
    });
    if ((await db.foto.count({ where: { torneioId: torneio.id } })) === 0) {
      await db.foto.createMany({
        data: Array.from({ length: 4 }, (_, i) => ({
          url: IMG,
          alt: `Foto de exemplo ${i + 1} do ${t.nome}`,
          largura: L,
          altura: A,
          ordem: i,
          destaque: i === 0,
          publicada: true,
          menorIdentificavel: false,
          categoriaId: categorias[0].id,
          torneioId: torneio.id,
        })),
      });
    }
  }
  console.log("Seed fictício aplicado.");
}

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
