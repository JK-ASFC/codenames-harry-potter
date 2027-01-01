/* La partie en ligne vit sur l'appareil qui la crée. Les messages entre les téléphones
   passent par le relais en direct (Supabase Realtime) déjà utilisé par Loup Garou :
   aucune table, rien n'est enregistré. Cette clé « anon » est publique par nature.
   En cas de changement, mettre aussi à jour connect-src en haut de enligne.html. */
window.CN_CONFIG = {
  supabaseUrl: "https://dmcqeivddhosfzuttgzb.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtY3FlaXZkZGhvc2Z6dXR0Z3piIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQwNjgxODAsImV4cCI6MjEwOTY0NDE4MH0.OtasSnLUCjHxiW8u8VpEASfc35r8xIvHnCGcphkdc7o"
};
