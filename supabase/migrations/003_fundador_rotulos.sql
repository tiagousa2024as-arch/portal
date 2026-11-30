-- O portal deixou de ter o nome e as metas do fundador escritos no código.
-- Grava esses rótulos no estado salvo do fundador (só se ainda não existirem e se a tabela existir).
do $$
begin
  if to_regclass('public.portal_state') is not null then
    update public.portal_state
    set data = jsonb_set(jsonb_set(jsonb_set(data, '{cfg,nome}', '"Tiago"'), '{cfg,metaNome}', '"Lance CB650R"'), '{cfg,banco}', '"Nubank"')
    where id = 'tiago' and data ? 'cfg' and not (data -> 'cfg' ? 'nome');
  end if;
end $$;
