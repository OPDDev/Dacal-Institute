# Instituto Dacal

Site estático (GitHub Pages) + Supabase. Rode localmente com `Run_Localhost.cmd` e abra http://localhost:8080.

```
index.html            casca do site (header, footer, #app)
partials/             header e footer compartilhados
pages/                uma página HTML por tela
css/                  base, layout, components, wheel (ciclo de quintas) + pages/
js/config.js          Supabase e WhatsApp (editar antes de publicar)
js/data/              courses.js, bundles.js, projects.js, icons.js (preços, textos, pacotes)
js/core/              router, utils, db
js/components/        wheel.js (ciclo de quintas), bundle-card.js
js/pages/             a lógica de cada tela
supabase/schema.sql   tabelas e regras de segurança do banco
```
