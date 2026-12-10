# Instituto Dacal

Site estático (GitHub Pages) + Supabase. Rode localmente com `Run_Localhost.cmd` e abra http://localhost:8080.

```
index.html            casca do site (header, footer, #app)
partials/             header e footer compartilhados
pages/                uma página HTML por tela
css/                  base, layout, components, wheel (ciclo de quintas) + pages/
js/config.js          Supabase e WhatsApp (editar antes de publicar)
js/data/              courses.js, bundles.js, projects.js, student-analyses.js, icons.js (preços, textos, pacotes e análises)
js/core/              router, utils, db
js/components/        wheel.js (ciclo de quintas), bundle-card.js, student-analysis-card.js
js/pages/             a lógica de cada tela
supabase/schema.sql   tabelas e regras de segurança do banco
```

Para publicar uma análise manualmente, adicione um item a `js/data/student-analyses.js` com `course` (ID do curso), `student`, `focus` e `analysis`. A homepage mostra a primeira análise de cada curso e a página do curso mostra todas as análises correspondentes. Use apenas informações que o aluno autorizou divulgar.
