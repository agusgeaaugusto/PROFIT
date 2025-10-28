# Storage: bucket `documents`

1) En Supabase → **Storage → Create new bucket**
   - Nombre: `documents`
   - Public bucket: **OFF** (privado)
2) **Policies** → agrega una policy similar a:
```sql
-- El usuario puede ver y manipular solo sus archivos (prefijo = su user.id)
create policy "documents per user"
on storage.objects
for all
to authenticated
using ( (bucket_id = 'documents') and (auth.uid()::text = split_part(object_name, '/', 1)) )
with check ( (bucket_id = 'documents') and (auth.uid()::text = split_part(object_name, '/', 1)) );
```
3) Listo. En la app, los archivos se suben bajo `user.id/archivo.ext`.
