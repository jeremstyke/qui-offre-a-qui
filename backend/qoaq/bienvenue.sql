insert into tm_cfg(k,v) values ('qoaq_bienvenue_html',$H$<!doctype html><html lang="fr"><body style="margin:0;background:#f3f6f4"><div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;background:#fff;color:#1d2a26">
<div style="height:8px;background:repeating-linear-gradient(-45deg,#b3263a 0 12px,#ffffff 12px 18px,#1f6b4f 18px 30px,#ffffff 30px 36px)"></div>
<div style="padding:24px 24px 8px"><p style="margin:0 0 4px;font-size:13px;color:#5b6b66">Qui offre à qui</p><h1 style="font-size:22px;line-height:1.3;margin:0 0 16px">Bienvenue, et merci ! 🎁</h1><p style="margin:0 0 12px;font-size:15px;line-height:1.5">Merci, votre inscription est confirmée. Vous recevrez nos meilleures idées cadeaux avant les fêtes et les grandes occasions, et un rappel pour le tirage de l'an prochain.</p>
<p style="margin:0 0 8px;font-size:15px;line-height:1.5"><b>En attendant, tout est gratuit et sans compte :</b></p>
<p style="margin:0 0 6px;font-size:15px;line-height:1.5">🎲 <a href="https://qui-offre-a-qui.fr/?src=bienvenue" style="color:#b3263a;font-weight:bold">Faire un tirage au sort</a> pour Noël, le Nouvel An ou un anniversaire</p>
<p style="margin:0 0 6px;font-size:15px;line-height:1.5">💡 <a href="https://qui-offre-a-qui.fr/trouver-un-cadeau/?src=bienvenue" style="color:#b3263a;font-weight:bold">Trouver une idée cadeau</a> : décrivez la personne, 6 idées dans votre budget</p>
<p style="margin:0 0 6px;font-size:15px;line-height:1.5">📝 <a href="https://qui-offre-a-qui.fr/liste-de-noel-en-ligne/?src=bienvenue" style="color:#b3263a;font-weight:bold">Faire sa liste de Noël</a> et l'envoyer à ses proches</p>
<p style="margin:0 0 6px;font-size:15px;line-height:1.5">📱 <a href="https://apps.apple.com/fr/app/id6846871174" style="color:#b3263a;font-weight:bold">L'appli iPhone</a>, pour faire vos tirages depuis votre téléphone</p>
<p style="margin:18px 0 0;font-size:15px;line-height:1.5">Joyeuses fêtes !<br>L'équipe Qui offre à qui</p></div>
<div style="padding:16px 24px 24px;font-size:12px;line-height:1.5;color:#5b6b66;border-top:1px solid #e2e8e5">Vous recevez ce message car vous vous êtes inscrit sur qui-offre-a-qui.fr. <a href="__U__" style="color:#5b6b66">Se désinscrire en un clic</a>.</div></div></body></html>$H$),('qoaq_bienvenue_txt',$T$Bienvenue, et merci !

Votre inscription est confirmée. Vous recevrez nos meilleures idées cadeaux et un rappel pour le tirage de l'an prochain.

Faire un tirage : https://qui-offre-a-qui.fr/
Trouver une idée cadeau : https://qui-offre-a-qui.fr/trouver-un-cadeau/
L'appli iPhone : https://apps.apple.com/fr/app/id6846871174

Se désinscrire : __U__$T$) on conflict (k) do update set v=excluded.v;
create or replace function public.qoaq_bienvenue() returns trigger language plpgsql security definer set search_path=public as $f$
declare u text; cle text;
begin
  -- 17 déc 2026 (Jeremy) : e-mail de bienvenue à chaque nouvelle inscription confirmée (ou réinscription), jamais aux abonnés déjà actifs
  if new.actif and (tg_op='INSERT' or coalesce(old.actif,false)=false) then
    select v into cle from tm_cfg where tm_cfg.k='resend_qoaq';
    u := 'https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq?stop='||new.unsub;
    perform net.http_post(url:='https://api.resend.com/emails',
      headers:=jsonb_build_object('Authorization','Bearer '||cle,'Content-Type','application/json'),
      body:=jsonb_build_object('from','Qui offre à qui <tirage@qui-offre-a-qui.fr>','reply_to','contact@cvlibre.com','to',jsonb_build_array(new.email),
        'subject','Bienvenue sur Qui offre à qui 🎁',
        'html',replace((select v from tm_cfg where tm_cfg.k='qoaq_bienvenue_html'),'__U__',u),
        'text',replace((select v from tm_cfg where tm_cfg.k='qoaq_bienvenue_txt'),'__U__',u),
        'headers',jsonb_build_object('List-Unsubscribe','<'||u||'>')));
  end if;
  return new;
exception when others then return new;
end $f$;
drop trigger if exists qoaq_bienvenue on qoaq_abonnes;
create trigger qoaq_bienvenue after insert or update of actif on qoaq_abonnes for each row execute function public.qoaq_bienvenue();