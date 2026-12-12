# Instituto Dacal

Site estático (GitHub Pages) + Supabase. Rode localmente com `Run_Localhost.cmd` e abra http://localhost:8080.
Os módulos JavaScript exigem `http://`: não abra `index.html` com duplo clique.

```
index.html              entrada do site (header, footer, #app)
pages/                  um template HTML por tela, carregado pelo roteador
partials/               header e footer compartilhados
css/                    base, layout, componentes, roda de quintas + um CSS por página
img/                    imagens do site
img/psd/                fontes de design (logo); não são carregadas pelo site
js/app.js               lista de rotas (js/core/router.js)
js/config.js            Supabase e WhatsApp — editar antes de publicar
js/data/                courses.js, bundles.js, projects.js, student-analyses.js, icons.js
js/core/                router, layout (header/footer), utils, conexão com o Supabase
js/components/          peças de interface reutilizáveis (roda de quintas, cards)
js/pages/               a lógica de cada tela pública e do portal do aluno
js/portal/               sessão do usuário, formatação, blocos de conteúdo das etapas
js/admin/                painel do professor: alunos e editor de cursos/etapas
supabase/schema.sql      tabelas, funções e regras de segurança (RLS)
supabase/001-remove-demo-tables.sql   rodar só se existirem as tabelas do protótipo antigo
```

## Portal do aluno

- **Aluno:** faz login em `#portal`, vê só os cursos que o professor liberou e, dentro de cada
  curso (`#study/<id>`), as etapas. Uma etapa só abre quando o professor a destrava; o título mostra
  a pontuação (ex.: `7,5 / 10 pts`) quando a etapa tem conteúdo prático, e nada quando não tem.
- **Professor (admin):** acessa `#admin` (conta marcada como `role = 'admin'` na tabela `profiles`).
  Na aba **Alunos**, libera cursos e etapas aluno por aluno, lança nota, feedback e marca a etapa como
  concluída. Na aba **Cursos e etapas**, cria e edita as etapas de cada curso: texto, vídeo (link do
  YouTube, Vimeo ou Google Drive) e formulário.

## Publicar no Supabase

1. Rode `supabase/schema.sql` no SQL Editor do projeto. Pode rodar de novo sem problema.
2. Crie sua conta pelo site e depois rode, com o seu e-mail:
   `update profiles set role = 'admin' where email = 'seu@email.com';`
3. Preencha `js/config.js` com a URL e a chave `anon` do projeto.

Se você já tinha rodado a versão de demonstração anterior (tabelas `enrollments`, `grades`,
`submissions`), rode antes `supabase/001-remove-demo-tables.sql` — ele apaga essas tabelas antigas.

## Conteúdo

Preços, benefícios e pacotes ficam em `js/data/`. Para publicar uma análise de aluno, adicione um
item a `js/data/student-analyses.js` com `course` (ID do curso), `student`, `focus` e `analysis`; use
só o que o aluno autorizou divulgar.
