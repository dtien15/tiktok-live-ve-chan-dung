function liveOptions(env=process.env){return{enableExtendedGiftInfo:false,processInitialData:false,...(env.TIKTOK_SIGN_API_KEY?{signApiKey:env.TIKTOK_SIGN_API_KEY}:{})};}
function describeLiveError(error){
  const raw=String(error?.message||error?.info||error||'Lỗi không xác định');
  const details=[raw,...(error?.config?.requestErrs||[]).map(e=>String(e.message||e))].join('\n');
  // A composite Room ID failure can include an Euler permission error as its last
  // fallback. Report the more specific TikTok response before that fallback.
  if(/user_not_found|19881007/i.test(details))return 'Chưa tìm được phòng LIVE cho username này (TikTok trả user_not_found). Kiểm tra đúng @username hoặc đường dẫn LIVE, và tài khoản đang phát trực tiếp.';
  if(/business plan|business subscription|premium|payment required/i.test(raw))return 'Dịch vụ ký Euler từ chối quyền truy cập cho tuyến kết nối này. Bản game đã tắt tải danh mục quà mở rộng; nếu vẫn gặp lỗi, cần kiểm tra quyền API của dịch vụ ký. Không phải lỗi nhập username.';
  if(/rate.limit|too many|429/i.test(details))return 'Dịch vụ TikTok/ký kết nối đang giới hạn số lần thử. Chờ một lúc rồi kết nối lại.';
  if(/offline|not live|isn.t online|not online/i.test(details))return 'Phòng TikTok này hiện chưa LIVE hoặc vừa kết thúc. Mở LIVE rồi thử lại.';
  if(/timed?.?out|timeout|ETIMEDOUT/i.test(details))return 'Kết nối TikTok hoặc dịch vụ ký bị quá thời gian. Kiểm tra mạng rồi thử lại.';
  if(/Failed to retrieve Room ID/i.test(raw))return 'Chưa lấy được mã phòng LIVE từ TikTok. Kiểm tra phòng đang phát, username và khả năng truy cập TikTok trên mạng này.';
  return raw.slice(0,400);
}
module.exports={liveOptions,describeLiveError};
