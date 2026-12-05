EDUSEX - PAQUETE CORREGIDO

1. Abre schema.sql y ejecuta TODO su contenido en Supabase > SQL Editor > New query > Run.
2. En Supabase, copia Project URL y Publishable key (o anon key).
3. Pega esos dos valores en supabase.js, sustituyendo PEGA_AQUI_TU_PROJECT_URL y PEGA_AQUI_TU_PUBLISHABLE_KEY.
   Nunca pongas una secret/service_role key en archivos del navegador.
4. Abre el proyecto con Live Server desde Visual Studio Code (no con file://).
5. Entra a index.html, pulsa Comenzar y elige Crear cuenta de usuario. Registra tu correo y contraseña.
6. Si Supabase pide confirmar el correo, confírmalo y luego inicia sesión.
7. Para dar permisos de administrador a TU cuenta, ejecuta en SQL Editor esta consulta, cambiando el correo:
   update public.perfiles set rol = 'admin', nombre = 'Admin'
   where email = 'TU_CORREO_DE_ADMIN';
8. Cierra sesión y entra desde "Acceso de administrador" con el mismo correo y contraseña.

FUNCIONES
- index.html lleva a la selección de acceso de usuario o administrador.
- Los usuarios pueden registrarse e iniciar sesión; su rol se asigna automáticamente como usuario.
- El acceso de administrador no tiene registro público. La cuenta se habilita manualmente en Supabase.
- El panel admin permite crear, editar y eliminar contenidos; estos quedan guardados en Supabase.
- inicio.html muestra los contenidos que publica administración.
- El panel admin consulta las cuentas registradas y los resultados de intentos.
- Las páginas informativas originales se conservaron.

IMPORTANTE
No se configuró una contraseña fija "Admin1234" ni se guardó ninguna contraseña en el código. Elige una contraseña privada y segura para la cuenta que registrarás como administradora.
El proyecto queda preparado, pero la conexión real se completa al pegar tu URL/Publishable key y ejecutar schema.sql.
