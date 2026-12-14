/* ===== Clé TOTP de l'Espace Opérateur Be#flair (P65, 2026-12-13) =====
   Code à usage unique type FreeOTP / Google Authenticator.
   Cette clé se configure dans l'application d'authentification via la page
   pro-totp.html (QR). Pour changer la clé : générer une nouvelle valeur
   base32 (32 caractères A-Z 2-7), la coller ici ET dans pro-totp.html,
   puis incrémenter la version de kanshi.js dans les pages. */
var BE2_TOTP_SECRET = "XFMRDUA4U62ZAHFINZ5RJ4GI4C7Y22OY";
var BE2_TOTP_COMPTE = "Be#flair : Espace Opérateur";
var BE2_TOTP_EMETTEUR = "Be#flair";
