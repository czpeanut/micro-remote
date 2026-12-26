/* 存檔服務設定（三選一，由上往下優先）：
 *  1. Supabase：填 supabaseUrl＋supabaseKey（anon 公開金鑰），先在 SQL Editor 執行 supabase.sql
 *  2. Google Apps Script：填 api（…/exec 網址），見 apps-script.gs
 *  3. 都空白＝本機模式：作品只存在這台電腦的瀏覽器裡（測試用） */
window.ARC_CONFIG = {
  supabaseUrl: "https://kxjiqgtyguzttwpniljs.supabase.co",
  supabaseKey: "sb_publishable_RO2Yh-7TjXysfGiB-KRMmg_uRjNukmj",
  api: "https://script.google.com/macros/s/AKfycbyvYQIzxaeeV1BDIp4wp6kO6_jxXFHEKTPHQGbNZMUM-f_2SZl2eaomBbJLMecHLkAw/exec",
};
